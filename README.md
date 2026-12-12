# TESSERA – Event Ticket Booking System

## 1. Project Overview

**TESSERA** (*Find your next great experience.*) is a full-stack Event Ticket Booking System built for the Incubyte TDD Kata assessment. It combines a responsive **React + Vite + Tailwind CSS + Motion** Single Page Application (SPA) with a **Python FastAPI + PostgreSQL + SQLAlchemy 2.0 + Alembic** REST API.

---

## 2. Problem Statement

Event discovery and ticket booking platforms must ensure transparent discovery across locations and categories while maintaining strict inventory consistency under concurrent bookings, immutable booking price records, isolated personal booking histories, and safe administrative event management. TESSERA solves this with clean client-side validation paired with authoritative server-side JWT authorization, PostgreSQL row-level locking, and atomic conditional SQL updates.

---

## 3. Key Features

- **Welcome & Indian Location Discovery (`/`, `/select-city`, Navbar City Modal)**:
  - Landing page with staggered Motion animations, category cards (`Concerts`, `Conferences`, `Sports`, `Theatre`), featured upcoming events, and a three-step overview.
  - BookMyShow-inspired **Select City** flow covering 10 popular Indian metros and a searchable directory across all **28 Indian States and 8 Union Territories**, plus an All India filter.
- **Event Discovery (`/events`)**: Search by event name/venue/category, filter by city, category, venue, date range, and price range, sort by date or price, with skeleton loading, empty states, and error recovery.
- **Event Details & Transactional Booking (`/events/:id`)**: Quantity validation (positive whole integers up to available seats), disabled booking for sold-out/past events, authentication gating, booking confirmation modal, and animated confirmation checkmark.
- **Authentication & RBAC (`/login`, `/register`)**: React Hook Form + Zod validation, Argon2 password hashing (`pwdlib`), signed JWTs (`PyJWT`), unconditional `role="user"` on public registration, and offline CLI admin creation (`backend/scripts/create_admin.py`).
- **My Bookings (`/bookings`)**: Upcoming, Past, and Cancelled tabs with confirmation dialog, ownership verification, pre-event cancellation window enforcement, and idempotent seat restoration.
- **Admin Dashboard (`/admin`)**: Role-protected metrics overview, event creation/edit/safe deletion (`409 Conflict` if bookings exist), seat addition (`add-seats`), and searchable bookings table.

---

## 4. Technology Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4, React Router v7, Motion, Lucide React, Axios, React Hook Form, Zod
- **Backend**: Python 3.10+ (3.11+ compatible), FastAPI, Uvicorn, SQLAlchemy 2.0, Pydantic v2, Alembic, PyJWT, pwdlib (Argon2), python-dotenv
- **Database**: PostgreSQL (with `psycopg` v3)
- **Testing & Quality**: Vitest, React Testing Library, oxlint, Pytest, HTTPX, pytest-cov

---

## 5. System Architecture

```text
+-----------------------------------+        HTTPS / JSON + Bearer JWT        +-----------------------------------+
|      TESSERA React SPA (Vite)     | --------------------------------------> |       FastAPI REST API            |
|  Welcome -> Select City -> Events |                                         |  Routes -> Services -> Models     |
|  AuthContext / CityContext / API  | <-------------------------------------- |  JWT Auth, RBAC, Swagger (/docs)  |
+-----------------------------------+                                         +-----------------------------------+
                                                                                                |
                                                                                      SQLAlchemy 2.0 + Alembic
                                                                                                |
                                                                                                v
                                                                              +-----------------------------------+
                                                                              |           PostgreSQL              |
                                                                              |   users | events | bookings       |
                                                                              |   Row Locks + Atomic Updates      |
                                                                              +-----------------------------------+
```

*(When `VITE_API_BASE_URL` is unset during standalone frontend development, `src/services/index.js` routes to an isolated `sessionStorage` preview layer in `src/mocks/` with a clear Development Mock Mode banner.)*

---

## 6. Database Design

Defined in [backend/app/models/](file:///d:/Tessera/backend/app/models) and [0001_initial_schema.py](file:///d:/Tessera/backend/alembic/versions/0001_initial_schema.py):

- **`users`**: `id` (PK), `name`, `email` (unique, indexed), `password_hash`, `role` (`'user' | 'admin'`, check constraint), `created_at` (UTC).
- **`events`**: `id` (PK), `event_code` (unique, indexed), `name` (indexed), `venue` (indexed), `category` (`'concert' | 'conference' | 'sports' | 'theatre'`, indexed), `description`, `event_date` (UTC, indexed), `ticket_price` (`Numeric(10, 2)`, `>= 0`), `seats_available` (`Integer`, `>= 0`), `created_at`, `updated_at`.
- **`bookings`**: `id` (PK), `user_id` (FK → `users.id`, `ON DELETE RESTRICT`), `event_id` (FK → `events.id`, `ON DELETE RESTRICT`), `tickets` (`>= 1`), `total_price` (`Numeric(12, 2)`, frozen at booking time), `booked_at` (UTC), `status` (`'confirmed' | 'cancelled'`).

---

## 7. API Documentation

Interactive Swagger UI is served at `/docs` (OpenAPI JSON at `/openapi.json`, health check at `GET /health`).

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Events**: `GET /api/events`, `GET /api/events/search`, `POST /api/events` *(Admin)*, `PUT /api/events/{event_id}` *(Admin)*, `DELETE /api/events/{event_id}` *(Admin)*, `POST /api/events/{event_id}/add-seats` *(Admin)*
- **Bookings**: `POST /api/events/{event_id}/book`, `GET /api/bookings/me`, `GET /api/bookings` *(Admin)*, `POST /api/bookings/{booking_id}/cancel`

Full request/response contracts are documented in [docs/API_CONTRACTS.md](./docs/API_CONTRACTS.md) and [backend/README.md](./backend/README.md).

---

## 8. Project Structure

```text
Tessera/
├── .github/workflows/ci.yml
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── api/routes/ (auth.py, events.py, bookings.py)
│   │   ├── core/ (config.py, security.py, exceptions.py)
│   │   ├── db/ (base.py, session.py)
│   │   ├── models/ (user.py, event.py, booking.py)
│   │   ├── schemas/ (auth.py, event.py, booking.py)
│   │   ├── services/ (auth_service.py, event_service.py, booking_service.py)
│   │   └── main.py
│   ├── scripts/create_admin.py
│   ├── tests/ (conftest.py, test_auth.py, test_events.py, test_bookings.py, test_concurrency.py, test_migrations.py, test_config.py)
│   ├── alembic.ini
│   ├── docker-compose.yml
│   ├── Dockerfile
│   ├── pytest.ini
│   ├── requirements.txt
│   └── README.md
├── docs/
│   ├── API_CONTRACTS.md
│   └── DEPLOYMENT.md
├── prompts/
│   └── README.md
├── public/
│   └── _redirects
├── reports/
│   └── test-report.md
├── screenshots/
├── src/
│   ├── components/
│   ├── context/
│   ├── data/indianLocations.js
│   ├── hooks/
│   ├── layouts/
│   ├── mocks/
│   ├── pages/
│   ├── services/
│   ├── styles/
│   ├── tests/
│   └── utils/
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── render.yaml
├── vercel.json
└── vite.config.js
```

---

## 9. Getting Started

Clone the repository and install dependencies for both frontend and backend (requires Node.js 20+, Python 3.10+, and PostgreSQL 14+):

```bash
git clone https://github.com/VamsiKamaL07/Tessera--Event-Ticket-Booking-System.git
cd Tessera--Event-Ticket-Booking-System
npm install
```

---

## 10. Environment Variables

- **Frontend (`.env` from `.env.example`)**:
  ```env
  VITE_API_BASE_URL=http://localhost:8000
  ```
- **Backend (`backend/.env` from `backend/.env.example`)**:
  ```env
  DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/tessera
  SECRET_KEY=replace-with-a-cryptographically-random-32-plus-byte-secret
  ALGORITHM=HS256
  ACCESS_TOKEN_EXPIRE_MINUTES=30
  FRONTEND_ORIGIN=http://localhost:5173
  ```

Never commit real `.env` files or production secrets.

---

## 11. Running Locally

### Backend
```bash
cd backend
docker compose up -d postgres
python -m venv venv
# Windows: venv\Scripts\activate  |  macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env
alembic upgrade head
python -m scripts.create_admin --name "Tessera Admin" --email "admin@tessera.local" --password "StrongAdminPassword123"
uvicorn app.main:app --reload
```
Swagger UI: `http://127.0.0.1:8000/docs`

### Frontend
```bash
npm run dev
```
App URL: `http://localhost:5173/`

---

## 12. Database Migrations

```bash
cd backend
alembic upgrade head       # Apply schema migrations
alembic downgrade base     # Roll back schema (development only)
```

---

## 13. Testing

```bash
# Frontend tests, lint, and production build
npm test
npm run lint
npm run build

# Backend tests and coverage report
cd backend
pytest -v --cov=app --cov-report=term-missing
```

---

## 14. Test Report

Full details are saved in [reports/test-report.md](./reports/test-report.md):

- **Backend (`pytest -v --cov=app --cov-report=term-missing`)**: **33 passed, 1 skipped, 0 failed**, **94% coverage** (`643` statements, `37` missed). `test_postgres_row_locking_concurrency` skipped locally because `TEST_DATABASE_URL` was not set (no local PostgreSQL server).
- **Frontend (`npm test`)**: **7 test files passed, 25 tests passed, 0 failed**.
- **Frontend Linter & Build**: `oxlint` **0 errors**; `vite build` **succeeded (`1.29s`)**.

---

## 15. Screenshots

Genuine screenshots captured from the live running SPA (in Development Mock Mode) are stored in [screenshots/](./screenshots):

- Landing Page: [01-landing-page.png](./screenshots/01-landing-page.png)
- Select City (Indian States & Cities): [02-select-city.png](./screenshots/02-select-city.png)
- Explore Events: [03-explore-events.png](./screenshots/03-explore-events.png)
- Event Details: [04-event-details.png](./screenshots/04-event-details.png)
- Login Page: [05-login-page.png](./screenshots/05-login-page.png)
- Registration Page: [06-register-page.png](./screenshots/06-register-page.png)
- Booking Confirmation Modal: [07-booking-confirmation.png](./screenshots/07-booking-confirmation.png)
- My Bookings: [08-my-bookings.png](./screenshots/08-my-bookings.png)
- Admin Dashboard: [09-admin-dashboard.png](./screenshots/09-admin-dashboard.png)
- Admin Event Management Modal: [10-admin-event-management.png](./screenshots/10-admin-event-management.png)
- Mobile Responsive View (`375px`): [11-mobile-responsive.png](./screenshots/11-mobile-responsive.png)

---

## 16. Deployment

Deployment configurations are prepared in [render.yaml](./render.yaml), [vercel.json](./vercel.json), [public/_redirects](./public/_redirects), [backend/Dockerfile](./backend/Dockerfile), and [.github/workflows/ci.yml](./.github/workflows/ci.yml), with step-by-step instructions in [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md).

- **Live Frontend URL (Vercel)**: https://tessera-event-ticket-booking-system.vercel.app/
- **Live Backend URL (Render)**: https://tessera-api-6kt7.onrender.com/
- **Live Swagger API Docs**: https://tessera-api-6kt7.onrender.com/docs
- **Live Health Check**: https://tessera-api-6kt7.onrender.com/health
- **PostgreSQL Database**: Render Managed PostgreSQL (`tessera-db`)

---

## 17. My AI Usage

### AI Tools Used
- **Antigravity (Google DeepMind agentic coding assistant / Gemini)** inside the IDE workspace.

### Tasks Assisted With
- **Frontend**: Scaffolding React components, Tailwind CSS v4 design tokens, Motion page/modal/checkmark animations, the BookMyShow-inspired Indian States & Cities selector, Vitest + React Testing Library suites, and API service alignment.
- **Backend**: Structuring the FastAPI modules, SQLAlchemy 2.0 relational models, Alembic initial migration (`0001_initial_schema.py`), Red-Green-Refactor Pytest suites (`test_auth.py`, `test_events.py`, `test_bookings.py`, `test_concurrency.py`, `test_migrations.py`, `test_config.py`), and Render/Neon `DATABASE_URL` normalization.
- **Debugging & DevOps**: Resolving Pytest 9.x incompatibility on Python 3.10 by pinning `pytest<9.0.0`, switching Git TLS backend to `openssl` for GitHub push, writing deployment blueprints, and capturing real Chromium screenshots via Playwright.

### Review & Validation
- Executed RED-phase test runs before implementing Auth, Events, and Bookings routes to confirm expected `404` failures, followed by GREEN-phase verification.
- Ran `pytest -v --cov=app --cov-report=term-missing`, `npm test`, `npm run lint`, and `npm run build` after changes, plus verified live `uvicorn app.main:app` `/health` & `/docs` and headless Chrome console logs (`0` console errors).

### Independently Evaluated Engineering Decisions
- Enforcing `role="user"` on `/api/auth/register` and keeping admin provisioning offline in `backend/scripts/create_admin.py`.
- Combining `SELECT ... FOR UPDATE` (PostgreSQL) with atomic conditional `UPDATE ... WHERE seats_available >= tickets` and `WHERE status = 'confirmed'` transitions for concurrency and idempotency.
- Protecting historical bookings via `ON DELETE RESTRICT` and `409 Conflict` on deleting booked events, and freezing `total_price` at booking time.

### Impact on Development Workflow
- Accelerated full-stack scaffolding, migration authoring, and comprehensive edge-case test coverage while keeping focus on transactional invariants, concurrency safety, and transparent verification.

---

## 18. Known Limitations

1. **Initial Production Catalog Empty Until Admin Seeds Events**: The production PostgreSQL database starts empty after `alembic upgrade head`. Provision an admin account via `python -m scripts.create_admin ...` (in Render Shell or against the production `DATABASE_URL`) and create initial upcoming events from `/admin`.
2. **Local PostgreSQL Not Installed**: PostgreSQL is not installed on the local assessment workstation, so `test_postgres_row_locking_concurrency` was skipped locally (`33 passed, 1 skipped`). It runs against `postgres:16-alpine` in GitHub Actions CI ([.github/workflows/ci.yml](./.github/workflows/ci.yml)).
3. **Render Free Tier Cold Starts**: Free Render web services spin down after inactivity; the first request after idle may take ~20–40 seconds (handled by a 45-second timeout in `src/services/apiClient.js`).
4. **AI Chat Export**: [prompts/README.md](./prompts/README.md) is in place; the raw unmodified AI conversation history must be exported/saved by the user into `prompts/` prior to final submission.

---

## 19. Future Improvements

- Add refresh-token rotation and `HttpOnly` cookie session endpoints in FastAPI for enhanced XSS resistance.
- Add pagination controls in the React `ExplorePage` and `AdminDashboardPage` tables for large event catalogs.
- Add seat-map selection and email ticket confirmation delivery.
