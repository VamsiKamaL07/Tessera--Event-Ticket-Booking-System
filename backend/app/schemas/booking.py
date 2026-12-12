from datetime import datetime
from decimal import Decimal

from pydantic import AliasChoices, BaseModel, ConfigDict, Field, field_serializer

from app.schemas.event import ensure_utc_datetime


class BookingCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    tickets: int = Field(
        gt=0,
        le=100,
        validation_alias=AliasChoices("tickets", "quantity"),
    )


class BookingEventSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_code: str
    name: str
    venue: str
    category: str
    event_date: datetime
    ticket_price: Decimal
    seats_available: int

    @field_serializer("ticket_price")
    def serialize_price(self, value: Decimal) -> str:
        return f"{Decimal(value):.2f}"

    @field_serializer("event_date")
    def serialize_dt(self, value: datetime) -> str:
        return ensure_utc_datetime(value).isoformat().replace("+00:00", "Z")


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: Decimal
    status: str
    booked_at: datetime
    event: BookingEventSummary | None = None
    user_name: str | None = None
    user_email: str | None = None

    @field_serializer("total_price")
    def serialize_total(self, value: Decimal) -> str:
        return f"{Decimal(value):.2f}"

    @field_serializer("booked_at")
    def serialize_booked_at(self, value: datetime) -> str:
        return ensure_utc_datetime(value).isoformat().replace("+00:00", "Z")
