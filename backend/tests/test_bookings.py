from datetime import datetime, timedelta, timezone


def _future_iso(days: int = 20) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).replace(microsecond=0).isoformat()


def _past_iso(days: int = 2) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).replace(microsecond=0).isoformat()


def _create_event(client, admin_headers, **overrides):
    payload = {
        "event_code": "BK-001",
        "name": "Symphony Night",
        "venue": "NCPA, Mumbai",
        "category": "concert",
        "description": "Orchestral evening.",
        "event_date": _future_iso(20),
        "ticket_price": "499.00",
        "seats_available": 10,
        **overrides,
    }
    res = client.post("/api/events", headers=admin_headers, json=payload)
    assert res.status_code == 201
    return res.json()


def test_successful_booking_and_multiple_tickets(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")
    _, user_headers = make_user(email="buyer@tessera.test", role="user")
    event = _create_event(client, admin_headers, seats_available=10, ticket_price="250.50")

    res = client.post(
        f"/api/events/{event['id']}/book",
        headers=user_headers,
        json={"tickets": 3},
    )
    assert res.status_code == 201
    body = res.json()
    assert body["event_id"] == event["id"]
    assert body["tickets"] == 3
    assert body["total_price"] == "751.50"
    assert body["status"] == "confirmed"
    assert body["booked_at"]

    # Seats should be reduced from 10 to 7
    events_list = client.get("/api/events").json()
    updated = next(e for e in events_list if e["id"] == event["id"])
    assert updated["seats_available"] == 7


def test_reject_invalid_ticket_quantities_without_modifying_inventory(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")
    _, user_headers = make_user(email="buyer@tessera.test", role="user")
    event = _create_event(client, admin_headers, seats_available=5)

    for bad_qty in (0, -2, 1.5):
        res = client.post(
            f"/api/events/{event['id']}/book",
            headers=user_headers,
            json={"tickets": bad_qty},
        )
        assert res.status_code == 422

    exceeding = client.post(
        f"/api/events/{event['id']}/book",
        headers=user_headers,
        json={"tickets": 6},
    )
    assert exceeding.status_code == 409

    # Inventory remains untouched at 5
    events_list = client.get("/api/events").json()
    assert next(e for e in events_list if e["id"] == event["id"])["seats_available"] == 5


def test_reject_booking_for_past_or_sold_out_events(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")
    _, user_headers = make_user(email="buyer@tessera.test", role="user")

    past_event = _create_event(
        client, admin_headers, event_code="PAST-BK", event_date=_past_iso(1), seats_available=10
    )
    sold_out_event = _create_event(
        client, admin_headers, event_code="SO-BK", event_date=_future_iso(10), seats_available=0
    )

    past_res = client.post(
        f"/api/events/{past_event['id']}/book",
        headers=user_headers,
        json={"tickets": 1},
    )
    assert past_res.status_code == 400

    sold_res = client.post(
        f"/api/events/{sold_out_event['id']}/book",
        headers=user_headers,
        json={"tickets": 1},
    )
    assert sold_res.status_code == 409


def test_booking_preserves_price_after_event_price_changes(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")
    _, user_headers = make_user(email="buyer@tessera.test", role="user")
    event = _create_event(client, admin_headers, ticket_price="200.00", seats_available=10)

    booking = client.post(
        f"/api/events/{event['id']}/book",
        headers=user_headers,
        json={"tickets": 2},
    ).json()
    assert booking["total_price"] == "400.00"

    # Admin raises event ticket price later
    upd = client.put(
        f"/api/events/{event['id']}",
        headers=admin_headers,
        json={
            "event_code": event["event_code"],
            "name": event["name"],
            "venue": event["venue"],
            "category": event["category"],
            "description": event["description"],
            "event_date": event["event_date"],
            "ticket_price": "350.00",
            "seats_available": 8,
        },
    )
    assert upd.status_code == 200

    history = client.get("/api/bookings/me", headers=user_headers).json()
    assert len(history) == 1
    assert history[0]["total_price"] == "400.00"
    assert history[0]["event"]["name"] == event["name"]


def test_booking_history_is_isolated_to_authenticated_user(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")
    _, alice_headers = make_user(email="alice@tessera.test", role="user")
    _, bob_headers = make_user(email="bob@tessera.test", role="user")
    event = _create_event(client, admin_headers, seats_available=20)

    client.post(f"/api/events/{event['id']}/book", headers=alice_headers, json={"tickets": 2})
    client.post(f"/api/events/{event['id']}/book", headers=bob_headers, json={"tickets": 1})

    alice_bookings = client.get("/api/bookings/me", headers=alice_headers).json()
    bob_bookings = client.get("/api/bookings/me", headers=bob_headers).json()
    assert len(alice_bookings) == 1
    assert alice_bookings[0]["tickets"] == 2
    assert len(bob_bookings) == 1
    assert bob_bookings[0]["tickets"] == 1

    # Admin can view all bookings, normal user cannot
    assert client.get("/api/bookings", headers=alice_headers).status_code == 403
    admin_all = client.get("/api/bookings", headers=admin_headers)
    assert admin_all.status_code == 200
    assert len(admin_all.json()) == 2


def test_cancel_booking_restores_seats_once_and_preserves_record(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")
    _, alice_headers = make_user(email="alice@tessera.test", role="user")
    _, bob_headers = make_user(email="bob@tessera.test", role="user")
    event = _create_event(client, admin_headers, seats_available=10)

    booking = client.post(
        f"/api/events/{event['id']}/book",
        headers=alice_headers,
        json={"tickets": 4},
    ).json()

    # Another user cannot cancel Alice's booking
    forbidden = client.post(f"/api/bookings/{booking['id']}/cancel", headers=bob_headers)
    assert forbidden.status_code == 403

    # Alice cancels her booking
    cancelled = client.post(f"/api/bookings/{booking['id']}/cancel", headers=alice_headers)
    assert cancelled.status_code == 200
    cancelled_body = cancelled.json()
    assert cancelled_body["status"] == "cancelled"
    assert cancelled_body["id"] == booking["id"]

    # Seats restored from 6 back to 10
    events_list = client.get("/api/events").json()
    assert next(e for e in events_list if e["id"] == event["id"])["seats_available"] == 10

    # Second cancellation attempt must fail with 409 and NOT restore seats again
    repeat = client.post(f"/api/bookings/{booking['id']}/cancel", headers=alice_headers)
    assert repeat.status_code == 409

    events_after_repeat = client.get("/api/events").json()
    assert next(e for e in events_after_repeat if e["id"] == event["id"])["seats_available"] == 10

    # Historical booking record is preserved in /api/bookings/me
    history = client.get("/api/bookings/me", headers=alice_headers).json()
    assert len(history) == 1
    assert history[0]["status"] == "cancelled"


def test_reject_cancellation_after_event_starts(client, db_session, make_user):
    from app.models.event import Event

    _, admin_headers = make_user(email="admin@tessera.test", role="admin")
    _, user_headers = make_user(email="buyer@tessera.test", role="user")
    event = _create_event(client, admin_headers, seats_available=10)

    booking = client.post(
        f"/api/events/{event['id']}/book",
        headers=user_headers,
        json={"tickets": 2},
    ).json()

    # Move event start time into the past to simulate started event
    db_event = db_session.get(Event, event["id"])
    db_event.event_date = datetime.now(timezone.utc) - timedelta(hours=1)
    db_session.commit()

    res = client.post(f"/api/bookings/{booking['id']}/cancel", headers=user_headers)
    assert res.status_code == 400
