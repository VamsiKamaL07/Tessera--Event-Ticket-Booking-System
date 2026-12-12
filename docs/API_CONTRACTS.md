# Tessera Frontend API Contracts & Security Notes

This document records the backend API endpoints expected by the Tessera React frontend (`VITE_API_BASE_URL`) and the normalization rules implemented in `src/services/`.

## Environment Modes

- **Connected API Mode** (`VITE_API_BASE_URL` is set, e.g. `http://localhost:8000`):
  - All requests go directly to the FastAPI backend via `src/services/apiClient.js`.
  - Mock adapters in `src/mocks/` are completely bypassed.
- **Development Mock Preview Mode** (`VITE_API_BASE_URL` is empty or `VITE_USE_MOCK=true`):
  - Uses `src/mocks/mockBackend.js` with `sessionStorage` persistence so UI development and visual verification can run without a backend.
  - A persistent banner indicates that bookings and sessions are simulated local previews, not genuine backend confirmations.

## Endpoints & Assumed Payloads

### Authentication (`src/services/authService.js`)

- `POST /api/auth/register`
  - Request: `{ full_name, email, password }`
  - Expected response: `{ user?: { id, full_name, email, role }, access_token?: string, message?: string }`
- `POST /api/auth/login`
  - Request: `{ email, password }`
  - Expected response: `{ access_token?: string, token?: string, user: { id, full_name, email, role } }`

### Events (`src/services/eventService.js`)

- `GET /api/events` -> Array of event objects or `{ items / events: [...] }`
- `GET /api/events/search`
  - Query parameters: `q`, `city`, `category`, `venue`, `date_from`, `date_to`, `min_price`, `max_price`, `sort_by` (`date_asc | date_desc | price_asc | price_desc`)
- `POST /api/events` (Admin role required on backend)
- `PUT /api/events/:id` (Admin role required on backend)
- `DELETE /api/events/:id` (Admin role required on backend)
- `POST /api/events/:id/book`
  - Request: `{ quantity: number }`
  - Expected response: `{ booking, event?, available_seats? }`
- `POST /api/events/:id/add-seats` (Admin role required on backend)
  - Request: `{ seats: number }`
  - Expected response: updated event object or `{ event }`

Normalized event fields accepted (snake_case or camelCase):
`id`, `event_code`/`eventCode`, `name`/`title`, `venue`, `category`, `date`, `time`/`start_time`, `price`/`ticket_price`, `available_seats`/`availableSeats`, `description`, `image_url`/`imageUrl`.

### Bookings (`src/services/bookingService.js`)

- `GET /api/bookings/me` -> Array of bookings or `{ items / bookings: [...] }`
- `POST /api/bookings/:id/cancel` -> `{ booking, event?, available_seats? }`
- `GET /api/bookings` *(assumed Admin endpoint for Admin Bookings Management)* -> Array of all bookings with user and event details; if not yet implemented by the backend, the Admin Dashboard handles the error gracefully without blocking event management.

## Token Handling & Security Limitations

- `apiClient.js` sets `withCredentials: true` so the FastAPI backend can issue `HttpOnly; Secure; SameSite=Lax` cookies, which JavaScript cannot read or exfiltrate.
- If the backend instead returns a bearer JWT in the JSON body (`access_token`), the frontend stores it in module memory plus `sessionStorage` (`src/utils/tokenStorage.js`). Using `sessionStorage` limits persistence compared to `localStorage`, though any browser-readable token remains vulnerable to XSS if untrusted scripts execute. Moving to HttpOnly cookies for token transport is recommended for production.
- Client-side route guards (`ProtectedRoute`, `AdminRoute`) improve UX only. All authorization, seat concurrency checks, ownership verification, and cancellation eligibility are enforced exclusively by the FastAPI + PostgreSQL backend.
