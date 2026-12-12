from datetime import datetime, timezone
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator

VALID_CATEGORIES = ("concert", "conference", "sports", "theatre")

CATEGORY_ALIASES = {
    "concert": "concert",
    "concerts": "concert",
    "conference": "conference",
    "conferences": "conference",
    "sports": "sports",
    "sport": "sports",
    "theatre": "theatre",
    "theater": "theatre",
}


def normalize_category_value(raw: str) -> str:
    cleaned = raw.strip().lower()
    mapped = CATEGORY_ALIASES.get(cleaned)
    if mapped is None:
        raise ValueError("Category must be one of: concert, conference, sports, theatre.")
    return mapped


def ensure_utc_datetime(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


class EventBaseRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    event_code: str = Field(min_length=2, max_length=64)
    name: str = Field(min_length=2, max_length=180)
    venue: str = Field(min_length=2, max_length=180)
    category: str
    description: str | None = Field(default=None, max_length=4000)
    event_date: datetime
    ticket_price: Decimal = Field(ge=Decimal("0.00"), max_digits=10, decimal_places=2)
    seats_available: int = Field(ge=0, le=1_000_000)

    @field_validator("event_code", "name", "venue")
    @classmethod
    def strip_non_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Field must contain at least 2 non-whitespace characters.")
        return cleaned

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        return normalize_category_value(value)

    @field_validator("event_date")
    @classmethod
    def validate_event_date(cls, value: datetime) -> datetime:
        return ensure_utc_datetime(value)


class EventCreateRequest(EventBaseRequest):
    pass


class EventUpdateRequest(EventBaseRequest):
    pass


class AddSeatsRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    seats: int = Field(gt=0, le=100_000)


class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_code: str
    name: str
    venue: str
    category: str
    description: str | None = None
    event_date: datetime
    ticket_price: Decimal
    seats_available: int
    created_at: datetime
    updated_at: datetime

    @field_serializer("ticket_price")
    def serialize_price(self, value: Decimal) -> str:
        return f"{Decimal(value):.2f}"

    @field_serializer("event_date", "created_at", "updated_at")
    def serialize_dt(self, value: datetime) -> str:
        utc_dt = ensure_utc_datetime(value)
        return utc_dt.isoformat().replace("+00:00", "Z")


EventSortOption = Literal["date_asc", "date_desc", "price_asc", "price_desc"]
