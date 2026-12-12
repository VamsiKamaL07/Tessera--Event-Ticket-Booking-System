from datetime import datetime, timedelta, timezone

import jwt

from app.core.config import get_settings


def test_register_user_success(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Ananya Sharma",
            "email": "ananya@example.com",
            "password": "StrongPassword123",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["user"]["name"] == "Ananya Sharma"
    assert data["user"]["email"] == "ananya@example.com"
    assert data["user"]["role"] == "user"
    assert "password" not in data["user"]
    assert "password_hash" not in data["user"]
    assert data["access_token"]
    assert data["token_type"] == "bearer"


def test_register_ignores_admin_role_escalation(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Sneaky User",
            "email": "sneaky@example.com",
            "password": "StrongPassword123",
            "role": "admin",
        },
    )
    assert response.status_code == 201
    assert response.json()["user"]["role"] == "user"


def test_register_duplicate_email_rejected(client):
    payload = {
        "name": "Rohan Verma",
        "email": "rohan@example.com",
        "password": "StrongPassword123",
    }
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    second = client.post("/api/auth/register", json=payload)
    assert second.status_code == 409


def test_register_invalid_email_rejected(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Invalid Email",
            "email": "not-an-email",
            "password": "StrongPassword123",
        },
    )
    assert response.status_code == 422


def test_register_weak_password_rejected(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Weak Pass",
            "email": "weak@example.com",
            "password": "123",
        },
    )
    assert response.status_code == 422


def test_login_success_and_jwt_claims(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Priya Nair",
            "email": "priya@example.com",
            "password": "StrongPassword123",
        },
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "priya@example.com", "password": "StrongPassword123"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["user"]["email"] == "priya@example.com"
    assert body["user"]["role"] == "user"
    assert "password_hash" not in body["user"]

    settings = get_settings()
    claims = jwt.decode(body["access_token"], settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    assert claims["email"] == "priya@example.com"
    assert claims["role"] == "user"
    assert "sub" in claims
    assert "exp" in claims


def test_login_incorrect_password_rejected(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Karan Mehta",
            "email": "karan@example.com",
            "password": "StrongPassword123",
        },
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "karan@example.com", "password": "WrongPassword999"},
    )
    assert response.status_code == 401
    assert "invalid" in response.json()["detail"].lower()


def test_invalid_jwt_rejected(client):
    response = client.get(
        "/api/auth/me",
        headers={"Authorization": "Bearer not-a-valid-token"},
    )
    assert response.status_code == 401


def test_expired_jwt_rejected(client):
    settings = get_settings()
    expired_token = jwt.encode(
        {
            "sub": "1",
            "email": "expired@example.com",
            "role": "user",
            "exp": datetime.now(timezone.utc) - timedelta(minutes=5),
        },
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )
    response = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {expired_token}"},
    )
    assert response.status_code == 401


def test_normal_user_cannot_access_admin_operations(client, db_session):
    from app.api.dependencies import require_admin
    from app.core.exceptions import ForbiddenError
    from app.models.user import User

    reg = client.post(
        "/api/auth/register",
        json={
            "name": "Regular Member",
            "email": "member@example.com",
            "password": "StrongPassword123",
        },
    )
    assert reg.status_code == 201
    user = db_session.get(User, reg.json()["user"]["id"])

    try:
        require_admin(current_user=user)
        assert False, "Expected ForbiddenError for non-admin user"
    except ForbiddenError as exc:
        assert exc.status_code == 403
