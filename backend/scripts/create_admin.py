"""
Development CLI utility to create or promote an administrator account safely
without exposing any public admin-registration endpoint.

Usage (from backend/):
    python -m scripts.create_admin --name "Admin User" --email "admin@example.com" --password "StrongPassword123"
"""
import argparse

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.user import User


def create_or_promote_admin(name: str, email: str, password: str) -> User:
    normalized_email = email.strip().lower()
    with SessionLocal() as db:
        existing = db.scalar(select(User).where(User.email == normalized_email))
        if existing is not None:
            existing.name = name.strip()
            existing.password_hash = hash_password(password)
            existing.role = "admin"
            db.commit()
            db.refresh(existing)
            return existing

        admin = User(
            name=name.strip(),
            email=normalized_email,
            password_hash=hash_password(password),
            role="admin",
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
        return admin


def main() -> None:
    parser = argparse.ArgumentParser(description="Create or promote a TESSERA admin user.")
    parser.add_argument("--name", required=True, help="Full name of the administrator")
    parser.add_argument("--email", required=True, help="Email address of the administrator")
    parser.add_argument("--password", required=True, help="Administrator password")
    args = parser.parse_args()

    admin = create_or_promote_admin(args.name, args.email, args.password)
    print(f"Admin account ready: id={admin.id} email={admin.email} role={admin.role}")


if __name__ == "__main__":
    main()
