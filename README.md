# TESSERA — Event Ticket Booking Platform

Full-stack **TESSERA** (*Find your next great experience.*) Event Ticket Booking System built for the Incubyte TDD Kata assessment, combining a **React + Vite + Tailwind CSS** SPA frontend and a **Python FastAPI + PostgreSQL + SQLAlchemy 2.0 + Alembic** REST API backend.

## Key Features

### Frontend (`src/`)
- **Landing / Welcome Page (`/`)**: Hero section with staggered Motion reveals, leading Indian city quick-select strip, clickable category discovery cards (Concerts, Conferences, Sports, Theatre), featured upcoming events, and a three-step overview.
- **Select City (`/select-city` & Navbar City Modal)**: BookMyShow-inspired Indian location selector featuring 10 popular Indian metro hubs and a searchable directory covering all 28 Indian States and 8 Union Territories, plus an All India view.
- **Event Discovery (`/events`)**: Real-time search and filtering by city, event name, venue, category, date range, and price range, plus sorting by date or price without page reloads. Includes skeleton loading, empty states, and error recovery.
- **Event Details & Booking (`/events/:id`)**: Full event metadata, live seat availability, whole-number ticket quantity validation capped at available seats, disabled states for sold-out and past events, authentication gating, booking confirmation modal, and animated confirmation checkmark.
- **Authentication (`/login`, `/register`)**: Client-side Zod validation, password confirmation, show/hide password toggles, centralized `AuthContext`, and JWT authentication.
- **My Bookings (`/bookings`)**: Authenticated dashboard grouping Upcoming, Past, and Cancelled bookings, with confirmation dialog and seat restoration handling for eligible cancellations.
- **Admin Dashboard (`/admin`)**: Role-guarded management console displaying live API-computed metrics, full event CRUD, seat allocation (`add-seats`), and searchable bookings management.

### Backend (`backend/`)
- **FastAPI REST API & Swagger Docs (`/docs`)**: Clean separation of routes, Pydantic v2 schemas, service layer, and SQLAlchemy 2.0 models.
- **PostgreSQL + Alembic Migrations**: Relational `users`, `events`, and `bookings` tables with unique/check constraints, indexes, UTC timestamps, and `ON DELETE RESTRICT` referential integrity.
- **Authentication & RBAC**: Argon2 password hashing (`pwdlib`) and signed JWTs (`PyJWT`) with strict role checks (`user` vs `admin`).
- **Transactional Booking & Cancellation Engine**: Uses PostgreSQL row-level locking (`SELECT ... FOR UPDATE`) combined with atomic conditional `UPDATE` statements so concurrent booking attempts never oversell seats and repeated cancellations never double-restore seats.

---

## Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, React Router v7, Motion, Lucide React, Axios, React Hook Form, Zod, Vitest, React Testing Library
- **Backend**: Python 3.10+, FastAPI, Uvicorn, PostgreSQL, SQLAlchemy 2.0, Alembic, Pydantic v2, PyJWT, pwdlib (Argon2), Pytest, HTTPX, pytest-cov

---

## Running the Full Stack Locally

### 1. Start PostgreSQL & Backend API

See [backend/README.md](./backend/README.md) for full details.

```bash
cd backend
docker compose up -d postgres
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
alembic upgrade head
python -m scripts.create_admin --name "Tessera Admin" --email "admin@tessera.local" --password "StrongAdminPassword123"
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Start Frontend

```bash
npm install
copy .env.example .env
# Set VITE_API_BASE_URL=http://localhost:8000 in .env (or leave empty for isolated Development Mock Mode)
npm run dev
```

### Verification Commands

```bash
# Frontend tests, lint, and build
npm test
npm run lint
npm run build

# Backend tests and coverage
cd backend
pytest --cov=app --cov-report=term-missing
```

## API Contracts & Security

See [docs/API_CONTRACTS.md](./docs/API_CONTRACTS.md) and [backend/README.md](./backend/README.md) for full endpoint documentation, database schema, deployment steps, and token-handling security notes.

---

## Free Cloud Deployment (Zero Cost)

This repository includes ready-to-use free-tier deployment and CI configurations:

- **1-Click Full-Stack Free Blueprint ([render.yaml](./render.yaml))**: Deploys the FastAPI backend (`tessera-api`, Free Web Service), managed PostgreSQL (`tessera-db`, Free Plan), and React SPA (`tessera-web`, Static Site) at `$0/month` on Render.
- **Free Static SPA Hosting ([vercel.json](./vercel.json) & [public/_redirects](./public/_redirects))**: Deploy the frontend free on **Vercel**, **Netlify**, or **Cloudflare Pages** with SPA routing preconfigured, paired with a free **Neon** or **Supabase** PostgreSQL database.
- **Free Automated CI ([.github/workflows/ci.yml](./.github/workflows/ci.yml))**: Runs frontend lint/tests/build and backend tests + PostgreSQL `alembic upgrade head` + `test_postgres_row_locking_concurrency` on every push to `main`.

---

## My AI Usage

### Which AI Tools Were Used
- **Antigravity (Google DeepMind agentic coding assistant / Gemini)** was used within the IDE workspace during frontend and backend development.

### Which Tasks They Assisted With
- Scaffolding the React SPA components, Tailwind CSS v4 design tokens, Motion transitions, Indian states/cities location selector, and Vitest/React Testing Library test suite.
- Structuring the FastAPI backend (`app/`), SQLAlchemy 2.0 relational models, Alembic initial migration (`0001_initial_schema.py`), TDD Pytest suites (`test_auth.py`, `test_events.py`, `test_bookings.py`, `test_concurrency.py`, `test_migrations.py`), and API compatibility alignment in `src/services/`.
- Diagnosing environment issues (e.g., pinning Pytest `<9.0.0` for Python 3.10 compatibility and resolving Git TLS backend issues when pushing to GitHub).

### Which Engineering Decisions Were Independently Reviewed
- Enforcing `role = "user"` unconditionally during public registration and isolating admin creation to an offline CLI script (`backend/scripts/create_admin.py`).
- Combining PostgreSQL `SELECT ... FOR UPDATE` row locking with atomic conditional `UPDATE ... WHERE seats_available >= tickets` and `WHERE status = 'confirmed'` transitions to guarantee concurrency safety and idempotent cancellation.
- Protecting booking history via `ON DELETE RESTRICT` foreign keys and `409 Conflict` responses when attempting to delete events that already have bookings.
- Preserving original booking `total_price` snapshots independent of subsequent event price updates.
- Keeping frontend mock preview mode (`src/mocks/`) strictly isolated from production API service modules (`src/services/`).

### How AI-Assisted Work Was Validated
- **TDD Red-Green-Refactor**: Auth, event, and booking test suites were executed in RED phase first to confirm expected `404` failures before implementing services and routes, then re-run to confirm GREEN.
- **Automated Test Execution**:
  - Frontend: `npm test` (`vitest run`) passed **6 test files / 21 tests**, `npm run lint` (`oxlint`) passed with **0 errors**, and `npm run build` (`vite build`) succeeded.
  - Backend: `pytest --cov=app --cov-report=term-missing` achieved **30 passed, 1 skipped** (`test_postgres_row_locking_concurrency` skipped locally without `TEST_DATABASE_URL`) and **94% coverage** across `app/`.
- **Manual Environment Transparency**: Confirmed locally that PostgreSQL is not installed on the assessment machine (`Test-NetConnection localhost:5432` returned `False`), so live PostgreSQL execution remains documented as pending a provisioned Postgres instance.

### Impact on Development
- Accelerated boilerplate setup across frontend pages, Alembic migrations, and comprehensive edge-case test coverage under tight assessment deadlines, allowing focus on transactional invariants, concurrency edge cases, and clean API alignment.
