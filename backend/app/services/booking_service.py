from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import select, update
from sqlalchemy.orm import Session, joinedload

from app.core.exceptions import (
    BadRequestError,
    ConflictError,
    ForbiddenError,
    NotFoundError,
)
from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User
from app.schemas.booking import BookingEventSummary, BookingResponse
from app.schemas.event import ensure_utc_datetime


def _is_postgres(db: Session) -> bool:
    return db.bind is not None and db.bind.dialect.name == "postgresql"


def _to_booking_response(booking: Booking, *, include_user: bool = False) -> BookingResponse:
    event_summary = (
        BookingEventSummary.model_validate(booking.event) if booking.event is not None else None
    )
    return BookingResponse(
        id=booking.id,
        user_id=booking.user_id,
        event_id=booking.event_id,
        tickets=booking.tickets,
        total_price=booking.total_price,
        status=booking.status,
        booked_at=booking.booked_at,
        event=event_summary,
        user_name=booking.user.name if include_user and booking.user is not None else None,
        user_email=booking.user.email if include_user and booking.user is not None else None,
    )


def book_tickets(db: Session, *, user: User, event_id: int, tickets: int) -> BookingResponse:
    now = datetime.now(timezone.utc)

    try:
        stmt = select(Event).where(Event.id == event_id)
        if _is_postgres(db):
            stmt = stmt.with_for_update()

        event = db.scalar(stmt)
        if event is None:
            raise NotFoundError(f"Event {event_id} was not found.")

        if ensure_utc_datetime(event.event_date) <= now:
            raise BadRequestError("Cannot book tickets for an event that has already passed.")

        if event.seats_available <= 0:
            raise ConflictError("This event is sold out.")

        if tickets > event.seats_available:
            raise ConflictError(
                f"Only {event.seats_available} seats remain available for this event."
            )

        # Atomic conditional inventory decrement prevents overselling under concurrency
        decrement = db.execute(
            update(Event)
            .where(Event.id == event_id, Event.seats_available >= tickets)
            .values(seats_available=Event.seats_available - tickets)
        )
        if decrement.rowcount != 1:
            raise ConflictError("Insufficient seats available to complete this booking.")

        total_price = (Decimal(event.ticket_price) * Decimal(tickets)).quantize(Decimal("0.01"))
        booking = Booking(
            user_id=user.id,
            event_id=event.id,
            tickets=tickets,
            total_price=total_price,
            status="confirmed",
        )
        db.add(booking)
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.refresh(booking)
    loaded = db.scalar(
        select(Booking).options(joinedload(Booking.event)).where(Booking.id == booking.id)
    )
    assert loaded is not None
    return _to_booking_response(loaded)


def get_my_bookings(db: Session, *, user: User) -> list[BookingResponse]:
    stmt = (
        select(Booking)
        .options(joinedload(Booking.event))
        .where(Booking.user_id == user.id)
        .order_by(Booking.booked_at.desc(), Booking.id.desc())
    )
    bookings = db.scalars(stmt).all()
    return [_to_booking_response(b) for b in bookings]


def get_all_bookings_admin(db: Session) -> list[BookingResponse]:
    stmt = (
        select(Booking)
        .options(joinedload(Booking.event), joinedload(Booking.user))
        .order_by(Booking.booked_at.desc(), Booking.id.desc())
    )
    bookings = db.scalars(stmt).all()
    return [_to_booking_response(b, include_user=True) for b in bookings]


def cancel_booking(db: Session, *, user: User, booking_id: int) -> BookingResponse:
    now = datetime.now(timezone.utc)

    try:
        booking_stmt = select(Booking).where(Booking.id == booking_id)
        if _is_postgres(db):
            booking_stmt = booking_stmt.with_for_update()

        booking = db.scalar(booking_stmt)
        if booking is None:
            raise NotFoundError(f"Booking {booking_id} was not found.")

        if booking.user_id != user.id:
            raise ForbiddenError("You are not authorized to cancel another user's booking.")

        if booking.status == "cancelled":
            raise ConflictError("This booking has already been cancelled.")

        event_stmt = select(Event).where(Event.id == booking.event_id)
        if _is_postgres(db):
            event_stmt = event_stmt.with_for_update()

        event = db.scalar(event_stmt)
        if event is None:
            raise NotFoundError("Associated event could not be found.")

        if ensure_utc_datetime(event.event_date) <= now:
            raise BadRequestError("Bookings cannot be cancelled after the event has started.")

        # Atomic conditional status transition guarantees seats are restored at most once
        transition = db.execute(
            update(Booking)
            .where(Booking.id == booking_id, Booking.status == "confirmed")
            .values(status="cancelled")
        )
        if transition.rowcount != 1:
            raise ConflictError("This booking has already been cancelled.")

        db.execute(
            update(Event)
            .where(Event.id == booking.event_id)
            .values(seats_available=Event.seats_available + booking.tickets)
        )
        db.commit()
    except Exception:
        db.rollback()
        raise

    loaded = db.scalar(
        select(Booking).options(joinedload(Booking.event)).where(Booking.id == booking_id)
    )
    assert loaded is not None
    return _to_booking_response(loaded)
