"""
Idempotent CLI script to seed initial upcoming Indian events into PostgreSQL.

Usage (from backend/):
    $env:DATABASE_URL="postgresql+psycopg://..."
    python -m scripts.seed_events
"""
from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.event import Event

SEED_EVENTS = [
    {
        "event_code": "CON-2027-MB",
        "name": "Nordic & Hindustani Acoustic Evening",
        "venue": "NCPA Tata Theatre, Mumbai",
        "category": "concert",
        "description": "An intimate evening blending contemporary chamber strings with acoustic classical arrangements inside NCPA Tata Theatre.",
        "event_date": datetime(2027, 4, 17, 19, 30, tzinfo=timezone.utc),
        "ticket_price": Decimal("78.00"),
        "seats_available": 42,
    },
    {
        "event_code": "CNF-2027-BL",
        "name": "Systems & Craft Engineering Summit",
        "venue": "NIMHANS Convention Centre, Bengaluru",
        "category": "conference",
        "description": "A full-day technical conference focused on resilient distributed architecture, test-driven engineering, and high-craft product systems.",
        "event_date": datetime(2027, 5, 12, 9, 0, tzinfo=timezone.utc),
        "ticket_price": Decimal("240.00"),
        "seats_available": 85,
    },
    {
        "event_code": "SPT-2027-DL",
        "name": "Metro Cup Twilight Final",
        "venue": "JLN Stadium, New Delhi",
        "category": "sports",
        "description": "Championship fixture under floodlights at Jawaharlal Nehru Stadium with reserved lower-bowl seating.",
        "event_date": datetime(2027, 6, 5, 20, 0, tzinfo=timezone.utc),
        "ticket_price": Decimal("115.00"),
        "seats_available": 160,
    },
    {
        "event_code": "THT-2027-HY",
        "name": "The Glass Meridian - Opening Night",
        "venue": "Shilpakala Vedika, Hyderabad",
        "category": "theatre",
        "description": "An original modern drama staged in Hyderabad exploring memory, architecture, and ambition across three acts.",
        "event_date": datetime(2027, 4, 28, 19, 0, tzinfo=timezone.utc),
        "ticket_price": Decimal("95.00"),
        "seats_available": 24,
    },
    {
        "event_code": "CON-2027-PN",
        "name": "Solstice Amphitheatre Live",
        "venue": "Mahalakshmi Lawns, Pune",
        "category": "concert",
        "description": "Dusk-to-nightfall outdoor concert experience in Pune featuring live indie ensembles.",
        "event_date": datetime(2027, 7, 10, 18, 30, tzinfo=timezone.utc),
        "ticket_price": Decimal("65.00"),
        "seats_available": 50,
    },
    {
        "event_code": "THT-2027-KL",
        "name": "Monsoon Stage Ensemble",
        "venue": "Science City Auditorium, Kolkata",
        "category": "theatre",
        "description": "A celebrated repertory ensemble bringing contemporary Indian stagecraft and live percussion to Kolkata.",
        "event_date": datetime(2027, 5, 22, 18, 30, tzinfo=timezone.utc),
        "ticket_price": Decimal("60.00"),
        "seats_available": 54,
    },
    {
        "event_code": "SPT-2027-AH",
        "name": "Sabarmati Night Track Meet",
        "venue": "EKA Arena, Ahmedabad",
        "category": "sports",
        "description": "Floodlit track showcase and stadium spectator evening at EKA Arena in Ahmedabad.",
        "event_date": datetime(2027, 6, 19, 19, 0, tzinfo=timezone.utc),
        "ticket_price": Decimal("55.00"),
        "seats_available": 110,
    },
    {
        "event_code": "CNF-2027-CH",
        "name": "South India Design & Product Forum",
        "venue": "Music Academy Auditorium, Chennai",
        "category": "conference",
        "description": "Design systems, accessibility, and frontend architecture summit in Chennai.",
        "event_date": datetime(2027, 8, 14, 10, 0, tzinfo=timezone.utc),
        "ticket_price": Decimal("180.00"),
        "seats_available": 70,
    },
]


def seed_events() -> int:
    inserted = 0
    with SessionLocal() as db:
        for item in SEED_EVENTS:
            existing = db.scalar(
                select(Event).where(Event.event_code == item["event_code"])
            )
            if existing is not None:
                continue
            db.add(Event(**item))
            inserted += 1
        db.commit()
    return inserted


if __name__ == "__main__":
    count = seed_events()
    print(f"Seeded {count} new event(s).")
