from datetime import date, datetime, time, timezone
from decimal import Decimal

from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import AppException, ConflictError, NotFoundError
from app.models.booking import Booking
from app.models.event import Event
from app.schemas.event import (
    EventCreateRequest,
    EventSortOption,
    EventUpdateRequest,
    normalize_category_value,
)


def _utc_now() -> datetime:
    now = datetime.now(timezone.utc)
    return now


def list_upcoming_events(db: Session, *, page: int = 1, page_size: int = 20) -> list[Event]:
    now = _utc_now()
    offset = (page - 1) * page_size
    stmt = (
        select(Event)
        .where(Event.event_date >= now)
        .order_by(Event.event_date.asc(), Event.id.asc())
        .offset(offset)
        .limit(page_size)
    )
    return list(db.scalars(stmt).all())


def search_events(
    db: Session,
    *,
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    min_price: Decimal | None = None,
    max_price: Decimal | None = None,
    page: int = 1,
    page_size: int = 20,
    sort_by: EventSortOption = "date_asc",
) -> list[Event]:
    if start_date is not None and end_date is not None and start_date > end_date:
        raise AppException(
            "start_date must be earlier than or equal to end_date.",
            status_code=422,
            code="VALIDATION_ERROR",
        )
    if min_price is not None and max_price is not None and min_price > max_price:
        raise AppException(
            "min_price must be less than or equal to max_price.",
            status_code=422,
            code="VALIDATION_ERROR",
        )

    stmt = select(Event)

    if name and name.strip():
        stmt = stmt.where(Event.name.ilike(f"%{name.strip()}%"))
    if venue and venue.strip():
        stmt = stmt.where(Event.venue.ilike(f"%{venue.strip()}%"))
    if category and category.strip():
        try:
            normalized_cat = normalize_category_value(category)
        except ValueError as exc:
            raise AppException(str(exc), status_code=422, code="VALIDATION_ERROR") from exc
        stmt = stmt.where(Event.category == normalized_cat)
    if start_date is not None:
        start_dt = datetime.combine(start_date, time.min, tzinfo=timezone.utc)
        stmt = stmt.where(Event.event_date >= start_dt)
    if end_date is not None:
        end_dt = datetime.combine(end_date, time.max, tzinfo=timezone.utc)
        stmt = stmt.where(Event.event_date <= end_dt)
    if min_price is not None:
        stmt = stmt.where(Event.ticket_price >= min_price)
    if max_price is not None:
        stmt = stmt.where(Event.ticket_price <= max_price)

    order_map = {
        "date_asc": Event.event_date.asc(),
        "date_desc": Event.event_date.desc(),
        "price_asc": Event.ticket_price.asc(),
        "price_desc": Event.ticket_price.desc(),
    }
    stmt = stmt.order_by(order_map[sort_by], Event.id.asc())
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)
    return list(db.scalars(stmt).all())


def create_event(db: Session, payload: EventCreateRequest) -> Event:
    existing = db.scalar(
        select(Event).where(func.lower(Event.event_code) == payload.event_code.lower())
    )
    if existing is not None:
        raise ConflictError(f"Event code '{payload.event_code}' already exists.")

    event = Event(**payload.model_dump())
    db.add(event)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise ConflictError(f"Event code '{payload.event_code}' already exists.") from exc
    db.refresh(event)
    return event


def update_event(db: Session, event_id: int, payload: EventUpdateRequest) -> Event:
    event = db.get(Event, event_id)
    if event is None:
        raise NotFoundError(f"Event {event_id} was not found.")

    duplicate = db.scalar(
        select(Event).where(
            func.lower(Event.event_code) == payload.event_code.lower(),
            Event.id != event_id,
        )
    )
    if duplicate is not None:
        raise ConflictError(f"Event code '{payload.event_code}' is already assigned to another event.")

    for field, value in payload.model_dump().items():
        setattr(event, field, value)

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise ConflictError("Event update conflicts with an existing record.") from exc
    db.refresh(event)
    return event


def delete_event(db: Session, event_id: int) -> dict[str, bool | int]:
    event = db.get(Event, event_id)
    if event is None:
        raise NotFoundError(f"Event {event_id} was not found.")

    has_bookings = db.scalar(select(Booking.id).where(Booking.event_id == event_id).limit(1))
    if has_bookings is not None:
        raise ConflictError(
            "Cannot delete an event with existing booking records. Historical bookings must be preserved."
        )

    db.delete(event)
    db.commit()
    return {"deleted": True, "id": event_id}


def add_seats(db: Session, event_id: int, seats: int) -> Event:
    result = db.execute(
        update(Event)
        .where(Event.id == event_id)
        .values(seats_available=Event.seats_available + seats)
    )
    if result.rowcount == 0:
        db.rollback()
        raise NotFoundError(f"Event {event_id} was not found.")
    db.commit()
    updated = db.get(Event, event_id)
    assert updated is not None
    db.refresh(updated)
    return updated
