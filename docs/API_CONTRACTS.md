# Tessera API Contracts & Integration Notes

This document records the REST API contract between the **TESSERA** React frontend (`VITE_API_BASE_URL`) and the FastAPI + PostgreSQL backend (`backend/`).

## Environment Modes

- **Connected API Mode** (`VITE_API_BASE_URL` is set, e.g. `http://localhost:8000`):
  - All requests go directly to the FastAPI backend via `src/services/apiClient.js`.
  - Mock adapters in `src/mocks/` are completely bypassed.
- **Development Mock Preview Mode** (`VITE_API_BASE_URL` is empty or `VITE_USE_MOCK=true`):
  - Uses `src/mocks/mockBackend.js` with `sessionStorage` persistence so frontend UI development can run independently without a live backend.
  - A persistent banner indicates that bookings and sessions are simulated local previews, not genuine backend confirmations.

## Endpoints & Payloads

### Authentication (`src/services/authService.js` <-> `backend/app/api/routes/auth.py`)

- `POST /api/auth/register`
  - Request: `{ "name": string, "email": string, "password": string }` (backend also accepts `full_name` alias)
  - Response (`201`): `{ "access_token": string, "token_type": "bearer", "user": { "id": number, "name": string, "email": string, "role": "user", "created_at": string } }`
- `POST /api/auth/login`
  - Request: `{ "email": string, "password": string }`
  - Response (`200`): `{ "access_token": string, "token_type": "bearer", "user": { "id": number, "name": string, "email": string, "role": "user" | "admin", "created_at": string } }`
- `GET /api/auth/me`
  - Response (`200`): `{ "id": number, "name": string, "email": string, "role": "user" | "admin", "created_at": string }`

### Events (`src/services/eventService.js` <-> `backend/app/api/routes/events.py`)

- `GET /api/events` -> Array of upcoming event objects (`page`, `page_size`)
- `GET /api/events/search`
  - Query parameters: `name`, `venue`, `category`, `start_date`, `end_date`, `min_price`, `max_price`, `page`, `page_size`, `sort_by` (`date_asc | date_desc | price_asc | price_desc`)
- `POST /api/events` *(Admin role required)*
  - Request: `{ "event_code", "name", "venue", "category", "description", "event_date", "ticket_price", "seats_available" }`
- `PUT /api/events/{event_id}` *(Admin role required)*
- `DELETE /api/events/{event_id}` *(Admin role required; returns `409` if bookings exist)*
- `POST /api/events/{event_id}/add-seats` *(Admin role required)*
  - Request: `{ "seats": number }`
- `POST /api/events/{event_id}/book` *(Authenticated)*
  - Request: `{ "tickets": number }` (backend also accepts `quantity` alias)
  - Response (`201`): `{ "id", "user_id", "event_id", "tickets", "total_price", "status": "confirmed", "booked_at", "event": { ... } }`

### Bookings (`src/services/bookingService.js` <-> `backend/app/api/routes/bookings.py`)

- `GET /api/bookings/me` -> Array of authenticated user's bookings with nested `event`
- `POST /api/bookings/{booking_id}/cancel` -> Updated booking object (`status: "cancelled"`) with updated nested `event.seats_available`
- `GET /api/bookings` *(Admin role required)* -> Array of all bookings with `event`, `user_name`, and `user_email`

## Token Handling & Security Limitations

- `apiClient.js` attaches `Authorization: Bearer <token>` from `src/utils/tokenStorage.js` (`sessionStorage` + in-memory cache) and sets `withCredentials: true`.
- Client-side route guards (`ProtectedRoute`, `AdminRoute`) improve UX only. All JWT signature/expiry validation, role authorization, row-level seat locking (`SELECT ... FOR UPDATE` + atomic conditional `UPDATE`), ownership checks, and cancellation idempotency are enforced exclusively by the FastAPI + PostgreSQL backend.
