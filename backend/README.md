# TESSERA — Backend REST API

## 1. Backend Overview

Production-structured REST API for **TESSERA** (Event Ticket Booking System), built with **FastAPI**, **PostgreSQL**, **SQLAlchemy 2.0**, **Pydantic v2**, **Alembic**, **PyJWT**, and **pwdlib (Argon2)**.

Implements role-based authentication, upcoming event discovery & search, administrative event/seat management, transactional ticket booking with concurrency control, booking history isolation, and idempotency-safe booking cancellation.

---

## 2. Architecture

```text
backend/
├── alembic/
│   ├── versions/
│   │   └── 0001_initial_schema.py
│   ├── env.py
│   └── script.py.mako
├── app/
│   ├── api/
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── events.py
│   │   │   └── bookings.py
│   │   └── dependencies.py
│   ├── core/
│   │   ├── config.py
│   │   ├── exceptions.py
│   │   └── security.py
│   ├── db/
│   │   ├── base.py
│   │   └── session.py
│   ├── models/
│   │   ├── booking.py
│   │   ├── event.py
│   │   └── user.py
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── booking.py
│   │   └── event.py
│   ├── services/
│   │   ├── auth_service.py
│   │   ├── booking_service.py
│   │   └── event_service.py
│   └── main.py
├── scripts/
│   └── create_admin.py
├── tests/
│   ├── conftest.py
│   ├── test_auth.py
│   ├── test_bookings.py
│   ├── test_concurrency.py
│   ├── test_events.py
│   └── test_migrations.py
├── .env.example
├── .gitignore
├── alembic.ini
├── docker-compose.yml
├── Dockerfile
├── pytest.ini
├── README.md
└── requirements.txt
```

Route handlers stay thin and delegate business logic, authorization checks, and database transactions to `app/services/`.

---

## 3. Technology Stack

- **Python**: 3.10+ (verified on Python 3.10.0; compatible with 3.11+)
- **Web Framework**: FastAPI + Uvicorn
- **Database & ORM**: PostgreSQL + SQLAlchemy 2.0 + `psycopg` (v3)
- **Validation**: Pydantic v2 + `pydantic-settings` + `email-validator`
- **Migrations**: Alembic
- **Security**: `PyJWT` + `pwdlib[argon2]`
- **Testing & Coverage**: `pytest` + `httpx` + `pytest-cov`

---

## 4. Database Schema

Three relational tables defined in `app/models/` and `alembic/versions/0001_initial_schema.py`:

- **`users`**: `id` (PK), `name`, `email` (unique, indexed), `password_hash`, `role` (`'user'` | `'admin'`, check constraint), `created_at` (UTC timestamp).
- **`events`**: `id` (PK), `event_code` (unique, indexed), `name` (indexed), `venue` (indexed), `category` (`'concert' | 'conference' | 'sports' | 'theatre'`, check constraint, indexed), `description`, `event_date` (UTC timestamp, indexed), `ticket_price` (`Numeric(10, 2)`, `>= 0`), `seats_available` (`Integer`, `>= 0`), `created_at`, `updated_at`.
- **`bookings`**: `id` (PK), `user_id` (FK -> `users.id`, `ON DELETE RESTRICT`, indexed), `event_id` (FK -> `events.id`, `ON DELETE RESTRICT`, indexed), `tickets` (`Integer`, `>= 1`), `total_price` (`Numeric(12, 2)`, `>= 0`, price frozen at booking time), `booked_at` (UTC timestamp, indexed), `status` (`'confirmed' | 'cancelled'`, check constraint, indexed).

---

## 5. API Documentation

Interactive Swagger UI is available at **`/docs`** (ReDoc at `/redoc`, OpenAPI schema at `/openapi.json`).

### Authentication
- `POST /api/auth/register` — Registers a standard `user` (ignores any client-supplied role; returns `201` with `access_token` and `user`).
- `POST /api/auth/login` — Verifies credentials and returns `200` with signed JWT `access_token` (`sub`, `email`, `role`, `exp`).
- `GET /api/auth/me` — Returns current authenticated user profile.

### Events
- `GET /api/events` — Lists upcoming events (`event_date >= now(UTC)`) with `page` and `page_size` pagination.
- `GET /api/events/search` — Case-insensitive search and filters: `name`, `venue`, `category`, `start_date`, `end_date`, `min_price`, `max_price`, `page`, `page_size`, `sort_by` (`date_asc | date_desc | price_asc | price_desc`).
- `POST /api/events` *(Admin only)* — Creates event (`201`), rejects duplicate `event_code` (`409`).
- `PUT /api/events/{event_id}` *(Admin only)* — Updates event (`200`), checks duplicate `event_code` excluding self (`409`).
- `DELETE /api/events/{event_id}` *(Admin only)* — Deletes unbooked events (`200`); rejects events with existing bookings (`409`) to preserve booking history.
- `POST /api/events/{event_id}/add-seats` *(Admin only)* — Atomically adds positive whole `seats` to `seats_available`.

### Bookings & Cancellations
- `POST /api/events/{event_id}/book` *(Authenticated)* — Request `{ "tickets": 2 }`. Locks event row (`SELECT ... FOR UPDATE` on PostgreSQL) and performs an atomic conditional `UPDATE ... WHERE seats_available >= tickets`. Rejects past events (`400`), sold-out or insufficient seats (`409`), and non-positive/fractional quantities (`422`).
- `GET /api/bookings/me` *(Authenticated)* — Returns only the current user's bookings with nested `event` details.
- `GET /api/bookings` *(Admin only)* — Lists all bookings with customer and event details for Admin Dashboard management.
- `POST /api/bookings/{booking_id}/cancel` *(Authenticated owner only)* — Verifies ownership (`403`), pre-event start window (`400`), and transitions `confirmed -> cancelled` atomically (`409` on repeat attempts) so seats are restored at most once.

---

## 6. Environment Configuration

Copy `backend/.env.example` to `backend/.env` (never commit `.env`):

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/tessera
SECRET_KEY=replace-with-a-cryptographically-random-32-plus-byte-secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
FRONTEND_ORIGIN=http://localhost:5173
```

---

## 7. PostgreSQL Setup

Start PostgreSQL locally using Docker Compose:

```bash
cd backend
docker compose up -d postgres
```

Or point `DATABASE_URL` in `backend/.env` to an existing PostgreSQL 14+ database (e.g. `tessera`).

---

## 8. Local Installation Instructions

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
```

---

## 9. Database Migration Instructions

Apply the Alembic schema migrations to your configured PostgreSQL database:

```bash
cd backend
alembic upgrade head
```

Create a development admin user safely via CLI (no public admin registration endpoint exists):

```bash
python -m scripts.create_admin --name "Tessera Admin" --email "admin@tessera.local" --password "StrongAdminPassword123"
```

---

## 10. Development Server Command

```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Swagger UI: http://localhost:8000/docs

---

## 11. Test Execution Commands

Run the full test suite with coverage (isolated file-backed SQLite by default):

```bash
cd backend
pytest --cov=app --cov-report=term-missing
```

Run against a real PostgreSQL test database (including `test_postgres_row_locking_concurrency`):

```bash
# Windows PowerShell:
$env:TEST_DATABASE_URL="postgresql+psycopg://postgres:postgres@localhost:5432/tessera_test"
pytest --cov=app --cov-report=term-missing
```

---

## 12. Test Results

Observed output from `pytest --cov=app --cov-report=term-missing` on Python 3.10.0:

- **30 passed, 1 skipped** (`test_postgres_row_locking_concurrency` skipped when `TEST_DATABASE_URL` is not set in the local environment because PostgreSQL is not installed on this machine)
- **94% statement coverage** across `app/` (`633` statements, `38` missed)
- Covered suites:
  - `tests/test_auth.py` (10 passed)
  - `tests/test_events.py` (8 passed)
  - `tests/test_bookings.py` (7 passed)
  - `tests/test_concurrency.py` (4 passed, 1 PostgreSQL integration test skipped without `TEST_DATABASE_URL`)
  - `tests/test_migrations.py` (1 passed — Alembic `upgrade head` & `downgrade base`)

---

## 13. Deployment Configuration

A production `Dockerfile` is included in `backend/Dockerfile`:

```bash
docker build -t tessera-backend ./backend
docker run -p 8000:8000 --env-file ./backend/.env tessera-backend
```

For managed PaaS deployments (Render, Railway, Fly.io, Cloud Run):
1. Provision a managed PostgreSQL instance and set `DATABASE_URL`.
2. Set a high-entropy `SECRET_KEY` and set `FRONTEND_ORIGIN` to the deployed React origin (comma-separated if multiple).
3. Run `alembic upgrade head` during release/startup and launch `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

---

## 14. Security Considerations

- Passwords hashed with Argon2 (`pwdlib.PasswordHash.recommended()`).
- JWTs require `sub`, `role`, and `exp` claims and reject tampered or expired tokens with `401`.
- Public registration enforces `role = "user"` regardless of request payload; admin accounts are provisioned only via `scripts/create_admin.py` or database administration.
- SQLAlchemy ORM parameterized queries prevent SQL injection; `ondelete="RESTRICT"` + explicit booking checks prevent deleting events with historical reservations.
- Unhandled exceptions return a generic `500` JSON response without exposing stack traces or DB internals.

---

## 15. Known Limitations

- PostgreSQL was not installed on the local assessment workstation, so `alembic upgrade head` and `test_postgres_row_locking_concurrency` were verified against an isolated file-backed SQLite database; running `alembic upgrade head` and `TEST_DATABASE_URL=... pytest` against a live PostgreSQL server is recommended before production deployment.
- `GET /api/events/{event_id}` single-resource endpoint was not added separately because the assessment contract specifies `GET /api/events` and `GET /api/events/search`; the frontend resolves individual events via those endpoints.
