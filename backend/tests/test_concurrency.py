from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from decimal import Decimal
import os
import threading

import pytest
from sqlalchemy import select

from app.core.exceptions import ConflictError
from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User
from app.services import booking_service


def _seed_event_and_users(session_factory, *, seats_available: int, user_count: int):
    with session_factory() as db:
        event = Event(
            event_code=f"CONC-{seats_available}-{user_count}",
            name="High Demand Concert",
            venue="NCPA, Mumbai",
            category="concert",
            description="Limited seating.",
            event_date=datetime.now(timezone.utc) + timedelta(days=15),
            ticket_price=Decimal("500.00"),
            seats_available=seats_available,
        )
        db.add(event)
        users = []
        for idx in range(user_count):
            user = User(
                name=f"User {idx}",
                email=f"conc_user_{idx}@tessera.test",
                password_hash="hashed-for-test",
                role="user",
            )
            db.add(user)
            users.append(user)
        db.commit()
        db.refresh(event)
        for u in users:
            db.refresh(u)
        return event.id, [u.id for u in users]


def test_simultaneous_booking_for_last_seat_allows_only_one(session_factory):
    event_id, user_ids = _seed_event_and_users(session_factory, seats_available=1, user_count=6)
    barrier = threading.Barrier(len(user_ids))

    def attempt(uid: int):
        with session_factory() as db:
            user = db.get(User, uid)
            assert user is not None
            barrier.wait(timeout=5)
            try:
                booking = booking_service.book_tickets(db, user=user, event_id=event_id, tickets=1)
                return ("ok", booking.id)
            except ConflictError as exc:
                return ("conflict", str(exc))

    with ThreadPoolExecutor(max_workers=len(user_ids)) as pool:
        results = list(pool.map(attempt, user_ids))

    successes = [r for r in results if r[0] == "ok"]
    conflicts = [r for r in results if r[0] == "conflict"]

    assert len(successes) == 1
    assert len(conflicts) == len(user_ids) - 1

    with session_factory() as db:
        event = db.get(Event, event_id)
        assert event is not None
        assert event.seats_available == 0
        bookings = db.scalars(select(Booking).where(Booking.event_id == event_id)).all()
        assert len(bookings) == 1


def test_simultaneous_bookings_never_exceed_available_inventory(session_factory):
    event_id, user_ids = _seed_event_and_users(session_factory, seats_available=3, user_count=8)
    barrier = threading.Barrier(len(user_ids))

    def attempt(uid: int):
        with session_factory() as db:
            user = db.get(User, uid)
            assert user is not None
            barrier.wait(timeout=5)
            try:
                booking = booking_service.book_tickets(db, user=user, event_id=event_id, tickets=1)
                return ("ok", booking.id)
            except ConflictError:
                return ("conflict", None)

    with ThreadPoolExecutor(max_workers=len(user_ids)) as pool:
        results = list(pool.map(attempt, user_ids))

    successes = [r for r in results if r[0] == "ok"]
    assert len(successes) == 3

    with session_factory() as db:
        event = db.get(Event, event_id)
        assert event is not None
        assert event.seats_available == 0
        confirmed = db.scalars(
            select(Booking).where(Booking.event_id == event_id, Booking.status == "confirmed")
        ).all()
        assert len(confirmed) == 3


def test_simultaneous_cancellation_restores_seats_exactly_once(session_factory):
    event_id, user_ids = _seed_event_and_users(session_factory, seats_available=5, user_count=1)
    user_id = user_ids[0]

    with session_factory() as db:
        user = db.get(User, user_id)
        assert user is not None
        created = booking_service.book_tickets(db, user=user, event_id=event_id, tickets=3)
        booking_id = created.id

    workers = 5
    barrier = threading.Barrier(workers)

    def attempt_cancel(_idx: int):
        with session_factory() as db:
            user = db.get(User, user_id)
            assert user is not None
            barrier.wait(timeout=5)
            try:
                res = booking_service.cancel_booking(db, user=user, booking_id=booking_id)
                return ("ok", res.status)
            except ConflictError:
                return ("conflict", None)

    with ThreadPoolExecutor(max_workers=workers) as pool:
        results = list(pool.map(attempt_cancel, range(workers)))

    successes = [r for r in results if r[0] == "ok"]
    conflicts = [r for r in results if r[0] == "conflict"]
    assert len(successes) == 1
    assert len(conflicts) == workers - 1

    with session_factory() as db:
        event = db.get(Event, event_id)
        assert event is not None
        assert event.seats_available == 5


@pytest.mark.postgres
def test_postgres_row_locking_concurrency(session_factory):
    if not os.getenv("TEST_DATABASE_URL", "").startswith("postgresql"):
        pytest.skip("Set TEST_DATABASE_URL to a PostgreSQL database to run PostgreSQL row-lock verification.")

    event_id, user_ids = _seed_event_and_users(session_factory, seats_available=1, user_count=4)
    barrier = threading.Barrier(len(user_ids))

    def attempt(uid: int):
        with session_factory() as db:
            user = db.get(User, uid)
            assert user is not None
            barrier.wait(timeout=5)
            try:
                booking = booking_service.book_tickets(db, user=user, event_id=event_id, tickets=1)
                return ("ok", booking.id)
            except ConflictError:
                return ("conflict", None)

    with ThreadPoolExecutor(max_workers=len(user_ids)) as pool:
        results = list(pool.map(attempt, user_ids))

    assert len([r for r in results if r[0] == "ok"]) == 1
    with session_factory() as db:
        event = db.get(Event, event_id)
        assert event is not None
        assert event.seats_available == 0


def test_swagger_and_openapi_endpoints_exposed(client):
    docs_res = client.get("/docs")
    assert docs_res.status_code == 200
    assert "swagger" in docs_res.text.lower()

    openapi_res = client.get("/openapi.json")
    assert openapi_res.status_code == 200
    paths = openapi_res.json()["paths"]
    for required_path in (
        "/api/auth/register",
        "/api/auth/login",
        "/api/events",
        "/api/events/search",
        "/api/events/{event_id}",
        "/api/events/{event_id}/book",
        "/api/events/{event_id}/add-seats",
        "/api/bookings/me",
        "/api/bookings/{booking_id}/cancel",
    ):
        assert required_path in paths
