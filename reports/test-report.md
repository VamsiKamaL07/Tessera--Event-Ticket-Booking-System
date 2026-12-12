# TESSERA — Automated Test & Quality Assurance Report

Generated from observed automated test runs executed in this repository.

---

## 1. Summary

| Suite | Runner | Total Collected | Passed | Failed | Skipped | Coverage |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| Backend (`backend/tests/`) | `pytest -v --cov=app --cov-report=term-missing` | 34 | 33 | 0 | 1 | **94%** (`643` stmts, `37` missed) |
| Frontend (`src/tests/`) | `npm test` (`vitest run`) | 25 | 25 | 0 | 0 | N/A (not collected via coverage plugin) |
| Frontend Linter | `npm run lint` (`oxlint`) | 58 files | 58 | 0 errors | — | 10 warnings (fast-refresh / effect lints) |
| Frontend Production Build | `npm run build` (`vite build`) | — | Passed (`1.29s`) | 0 | — | Outputs to `dist/` |

---

## 2. Backend Test Details (`backend/tests/`)

- **`tests/test_auth.py` (10/10 passed)**
  - User registration defaults to `role="user"`, rejects admin role escalation, rejects duplicate emails (`409`), rejects invalid emails (`422`), rejects weak passwords (`422`).
  - Login validates credentials, issues signed JWT with `sub`, `email`, `role`, `exp`, rejects incorrect password (`401`) without exposing hashes.
  - Rejects invalid JWTs (`401`), expired JWTs (`401`), and prevents normal users from calling admin dependencies (`403`).
- **`tests/test_events.py` (8/8 passed)**
  - Admin event creation (`201`) and non-admin rejection (`403`).
  - Duplicate `event_code` rejection on create (`409`) and update excluding self (`409`).
  - Safe event deletion: deletes unbooked events (`200`) and blocks deletion (`409`) when historical bookings exist.
  - Seat addition (`POST /api/events/{id}/add-seats`) and rejection of zero/negative seat counts (`422`).
  - Upcoming-only listing with pagination (`GET /api/events`).
  - Case-insensitive search & filtering by `name`, `venue`, `category`, `start_date`/`end_date`, `min_price`/`max_price`, and invalid range rejection (`422`).
- **`tests/test_bookings.py` (7/7 passed)**
  - Single & multi-ticket booking (`201`), seat inventory decrement, and `total_price` calculation.
  - Rejects zero, negative, and fractional ticket quantities (`422`) and exceeding-inventory requests (`409`) without altering seats.
  - Rejects past events (`400`) and sold-out events (`409`).
  - Preserves booking `total_price` snapshot after admin updates event `ticket_price`.
  - Isolates `GET /api/bookings/me` to the authenticated user and restricts `GET /api/bookings` to admins (`403` for regular users).
  - Cancellation (`POST /api/bookings/{id}/cancel`): blocks other users (`403`), blocks post-start cancellation (`400`), rejects repeat cancellation (`409`), preserves cancelled booking record, and restores seats once.
- **`tests/test_concurrency.py` (4/5 passed, 1 skipped)**
  - Multi-threaded simultaneous booking for the last remaining seat (`ThreadPoolExecutor` + `Barrier`): exactly 1 succeeds, remaining fail with `ConflictError`, `seats_available == 0`.
  - Multi-threaded booking under `seats_available = 3` across 8 threads: exactly 3 succeed, `seats_available == 0`.
  - Multi-threaded simultaneous cancellation of the same booking across 5 threads: exactly 1 succeeds, seats restored exactly once.
  - Swagger `/docs` (`200`) and `/openapi.json` schema verification for all required routes.
  - `test_postgres_row_locking_concurrency` **SKIPPED** locally because `TEST_DATABASE_URL` was not set (PostgreSQL is not installed on this workstation; configured to execute automatically in `.github/workflows/ci.yml` against PostgreSQL 16).
- **`tests/test_migrations.py` (1/1 passed)**
  - Verifies Alembic `upgrade head` creates `users`, `events`, `bookings`, and `alembic_version`, and `downgrade base` rolls back cleanly.
- **`tests/test_config.py` (3/3 passed)**
  - Normalizes `postgres://` and `postgresql://` connection strings (preserving `?sslmode=require`) to `postgresql+psycopg://`, parses comma-separated `FRONTEND_ORIGIN` CORS origins, and verifies `GET /health`.

---

## 3. Frontend Test Details (`src/tests/`)

- **`src/tests/auth.test.jsx` (3/3 passed)**: Login email/password validation, password visibility toggle, and registration full-name/password-confirmation validation.
- **`src/tests/events.test.jsx` (3/3 passed)**: `EventCard` rendering & link target, `ExplorePage` category filtering + debounced search, and `EventImage` broken-URL fallback.
- **`src/tests/bookingRules.test.jsx` (5/5 passed)**: Whole-number ticket quantity validation, quantity cap & live total calculation, sold-out disabled button, past-event disabled button, and confirmed booking flow updating remaining seats.
- **`src/tests/bookingsAndAdmin.test.jsx` (5/5 passed)**: `Cancel Booking` visibility rules, unauthenticated redirect from `/admin`, non-admin block on `/admin`, admin rendering of `AdminDashboardPage`, and cancellation response merging preserving event metadata.
- **`src/tests/apiErrorHandling.test.jsx` (3/3 passed)**: Axios/FastAPI `422` validation error normalization (`ApiError`), `ExplorePage` error alert + retry, and `LoginPage` backend error alert.
- **`src/tests/locationFlow.test.jsx` (2/2 passed)**: Verifies all 28 Indian States and 8 Union Territories in `indianLocations.js` and the Welcome (`/`) → Select City (`/select-city`) → Explore Events (`/events`) flow.
- **`src/tests/serviceContracts.test.js` (4/4 passed)**: Verifies `authService`, `eventService`, and `bookingService` request payloads and response normalization against the FastAPI schemas.

---

## 4. Browser E2E & Console Check (Local Vite Dev Server)

- Automated Playwright headless Chrome walkthrough across `/`, `/select-city`, `/events`, `/events/evt-101`, `/login`, `/register`, booking confirmation modal, `/bookings`, `/admin`, and `375x812` mobile viewport in Development Mock Mode:
  - **Browser console errors**: `0`
  - **Uncaught page errors**: `0`
  - **Screenshots captured**: 11 PNG files in `screenshots/`.

---

## 5. Live Production Verification (Vercel + Render + PostgreSQL)

Verified directly against the deployed production endpoints:
- **Frontend**: `https://tessera-event-ticket-booking-system.vercel.app/` (`200 OK`, nested `/events` refresh `200 OK`, built bundle points to `https://tessera-api-6kt7.onrender.com`, no Development Mock Mode banner).
- **Backend**: `https://tessera-api-6kt7.onrender.com/` (`200 OK`), `/health` (`200 OK`), `/docs` (`200 OK`), `/api/events` (`200 OK`).
- **CORS**: `OPTIONS /api/auth/login` and `GET /api/events` with `Origin: https://tessera-event-ticket-booking-system.vercel.app` returned `200 OK` with `access-control-allow-origin: https://tessera-event-ticket-booking-system.vercel.app`.
- **Headless Chrome Live Check on Vercel**: `0` console errors, `0` page errors, connection error resolved.

---

## 6. Known Testing Limitations

1. **PostgreSQL concurrency & migration runtime**: PostgreSQL is not installed on the local assessment workstation, so `test_postgres_row_locking_concurrency` was skipped locally and SQLite file-backed tests were used for local `pytest` runs. GitHub Actions CI (`.github/workflows/ci.yml`) is configured with a `postgres:16-alpine` service to run `alembic upgrade head` and `test_postgres_row_locking_concurrency` against real PostgreSQL.
2. **Production Seed Data**: Production database starts empty until an admin user is provisioned via `python -m scripts.create_admin` and events are created via `/admin`.
