from datetime import datetime, timedelta, timezone
from decimal import Decimal

from app.models.booking import Booking
from app.models.event import Event


def _future_iso(days: int = 30) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).replace(microsecond=0).isoformat()


def _past_iso(days: int = 10) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).replace(microsecond=0).isoformat()


def test_admin_can_create_event(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")

    response = client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": "TESS-001",
            "name": "Summer Music Festival",
            "venue": "Hyderabad",
            "category": "concert",
            "description": "Live outdoor concert.",
            "event_date": _future_iso(20),
            "ticket_price": "499.00",
            "seats_available": 100,
        },
    )
    assert response.status_code == 201
    body = response.json()
    assert body["event_code"] == "TESS-001"
    assert body["name"] == "Summer Music Festival"
    assert body["category"] == "concert"
    assert body["ticket_price"] == "499.00"
    assert body["seats_available"] == 100


def test_normal_user_cannot_create_event(client, make_user):
    _, user_headers = make_user(email="member@tessera.test", role="user")

    response = client.post(
        "/api/events",
        headers=user_headers,
        json={
            "event_code": "TESS-002",
            "name": "Blocked Event",
            "venue": "Mumbai",
            "category": "concert",
            "event_date": _future_iso(15),
            "ticket_price": "150.00",
            "seats_available": 30,
        },
    )
    assert response.status_code == 403


def test_reject_duplicate_event_code(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")
    payload = {
        "event_code": "DUP-001",
        "name": "First Event",
        "venue": "Bengaluru",
        "category": "conference",
        "event_date": _future_iso(25),
        "ticket_price": "250.00",
        "seats_available": 80,
    }
    assert client.post("/api/events", headers=admin_headers, json=payload).status_code == 201

    dup = client.post(
        "/api/events",
        headers=admin_headers,
        json={**payload, "name": "Second Event"},
    )
    assert dup.status_code == 409


def test_update_event_and_reject_duplicate_code_on_update(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")
    e1 = client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": "EVT-A",
            "name": "Event Alpha",
            "venue": "Pune",
            "category": "theatre",
            "event_date": _future_iso(10),
            "ticket_price": "90.00",
            "seats_available": 40,
        },
    ).json()
    e2 = client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": "EVT-B",
            "name": "Event Beta",
            "venue": "Chennai",
            "category": "sports",
            "event_date": _future_iso(12),
            "ticket_price": "120.00",
            "seats_available": 60,
        },
    ).json()

    # Updating own event keeping same code should succeed
    ok = client.put(
        f"/api/events/{e1['id']}",
        headers=admin_headers,
        json={
            "event_code": "EVT-A",
            "name": "Event Alpha Updated",
            "venue": "Pune Grand",
            "category": "theatre",
            "event_date": _future_iso(11),
            "ticket_price": "95.00",
            "seats_available": 45,
        },
    )
    assert ok.status_code == 200
    assert ok.json()["name"] == "Event Alpha Updated"
    assert ok.json()["ticket_price"] == "95.00"

    # Updating to another event's code must return 409 Conflict
    conflict = client.put(
        f"/api/events/{e1['id']}",
        headers=admin_headers,
        json={
            "event_code": e2["event_code"],
            "name": "Event Alpha Collision",
            "venue": "Pune",
            "category": "theatre",
            "event_date": _future_iso(11),
            "ticket_price": "95.00",
            "seats_available": 45,
        },
    )
    assert conflict.status_code == 409


def test_delete_event_safely(client, db_session, make_user):
    user, admin_headers = make_user(email="admin@tessera.test", role="admin")
    ev1 = client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": "DEL-1",
            "name": "Deletable Event",
            "venue": "Kochi",
            "category": "concert",
            "event_date": _future_iso(30),
            "ticket_price": "75.00",
            "seats_available": 50,
        },
    ).json()
    ev2 = client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": "DEL-2",
            "name": "Booked Event",
            "venue": "Kolkata",
            "category": "concert",
            "event_date": _future_iso(35),
            "ticket_price": "75.00",
            "seats_available": 50,
        },
    ).json()

    # Unbooked event can be deleted
    del_ok = client.delete(f"/api/events/{ev1['id']}", headers=admin_headers)
    assert del_ok.status_code == 200

    # Event with historical booking must NOT be destroyed
    booking = Booking(
        user_id=user.id,
        event_id=ev2["id"],
        tickets=2,
        total_price=Decimal("150.00"),
        status="confirmed",
    )
    db_session.add(booking)
    db_session.commit()

    del_conflict = client.delete(f"/api/events/{ev2['id']}", headers=admin_headers)
    assert del_conflict.status_code == 409
    assert db_session.get(Event, ev2["id"]) is not None


def test_add_seats_and_reject_non_positive(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")
    ev = client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": "SEAT-1",
            "name": "Seat Expansion Concert",
            "venue": "Mumbai",
            "category": "concert",
            "event_date": _future_iso(20),
            "ticket_price": "100.00",
            "seats_available": 20,
        },
    ).json()

    added = client.post(
        f"/api/events/{ev['id']}/add-seats",
        headers=admin_headers,
        json={"seats": 50},
    )
    assert added.status_code == 200
    assert added.json()["seats_available"] == 70

    for bad_seats in (0, -5):
        bad = client.post(
            f"/api/events/{ev['id']}/add-seats",
            headers=admin_headers,
            json={"seats": bad_seats},
        )
        assert bad.status_code == 422


def test_list_upcoming_events_excludes_past_and_supports_pagination(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")

    client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": "PAST-1",
            "name": "Archived Past Event",
            "venue": "Delhi",
            "category": "conference",
            "event_date": _past_iso(5),
            "ticket_price": "100.00",
            "seats_available": 10,
        },
    )
    for idx in range(3):
        client.post(
            "/api/events",
            headers=admin_headers,
            json={
                "event_code": f"UP-{idx}",
                "name": f"Upcoming Event {idx}",
                "venue": "Bengaluru",
                "category": "concert",
                "event_date": _future_iso(5 + idx),
                "ticket_price": "120.00",
                "seats_available": 30,
            },
        )

    page1 = client.get("/api/events?page=1&page_size=2")
    assert page1.status_code == 200
    items1 = page1.json()
    assert len(items1) == 2
    assert all("Past" not in item["name"] for item in items1)

    page2 = client.get("/api/events?page=2&page_size=2")
    assert page2.status_code == 200
    assert len(page2.json()) == 1


def test_search_and_filter_events(client, make_user):
    _, admin_headers = make_user(email="admin@tessera.test", role="admin")

    events = [
        {
            "event_code": "SRC-1",
            "name": "Acoustic Night",
            "venue": "NCPA, Mumbai",
            "category": "concert",
            "event_date": _future_iso(10),
            "ticket_price": "100.00",
            "seats_available": 50,
        },
        {
            "event_code": "SRC-2",
            "name": "Systems Summit",
            "venue": "NIMHANS, Bengaluru",
            "category": "conference",
            "event_date": _future_iso(30),
            "ticket_price": "400.00",
            "seats_available": 100,
        },
        {
            "event_code": "SRC-3",
            "name": "Twilight Cup",
            "venue": "JLN Stadium, New Delhi",
            "category": "sports",
            "event_date": _future_iso(50),
            "ticket_price": "220.00",
            "seats_available": 200,
        },
    ]
    for ev in events:
        assert client.post("/api/events", headers=admin_headers, json=ev).status_code == 201

    # Search by name (case-insensitive)
    by_name = client.get("/api/events/search?name=acoustic")
    assert by_name.status_code == 200
    assert [e["event_code"] for e in by_name.json()] == ["SRC-1"]

    # Search by venue
    by_venue = client.get("/api/events/search?venue=bengaluru")
    assert by_venue.status_code == 200
    assert [e["event_code"] for e in by_venue.json()] == ["SRC-2"]

    # Filter by category
    by_cat = client.get("/api/events/search?category=sports")
    assert by_cat.status_code == 200
    assert [e["event_code"] for e in by_cat.json()] == ["SRC-3"]

    # Filter by date range
    start = (datetime.now(timezone.utc) + timedelta(days=20)).date().isoformat()
    end = (datetime.now(timezone.utc) + timedelta(days=40)).date().isoformat()
    by_date = client.get(f"/api/events/search?start_date={start}&end_date={end}")
    assert by_date.status_code == 200
    assert [e["event_code"] for e in by_date.json()] == ["SRC-2"]

    # Filter by price range
    by_price = client.get("/api/events/search?min_price=150&max_price=300")
    assert by_price.status_code == 200
    assert [e["event_code"] for e in by_price.json()] == ["SRC-3"]

    # Reject invalid price range
    bad_price = client.get("/api/events/search?min_price=500&max_price=100")
    assert bad_price.status_code == 422

    # Reject invalid date range
    bad_date = client.get(f"/api/events/search?start_date={end}&end_date={start}")
    assert bad_date.status_code == 422
