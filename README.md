# TESSERA — Event Ticket Booking Platform (Frontend)

Frontend Single Page Application (SPA) for **TESSERA** (*Find your next great experience.*), built with React, Vite, Tailwind CSS, Motion, React Router, React Hook Form, Zod, Axios, and Vitest/React Testing Library.

Designed to integrate with a Python FastAPI + PostgreSQL backend via `VITE_API_BASE_URL`, with an isolated local development mock preview layer (`src/mocks/`) when no backend URL is configured.

## Key Features

- **Landing / Welcome Page (`/`)**: Hero section with staggered Motion reveals, leading Indian city quick-select strip, clickable category discovery cards (Concerts, Conferences, Sports, Theatre), featured upcoming events, and a three-step overview.
- **Select City (`/select-city` & Navbar City Modal)**: BookMyShow-inspired Indian location selector featuring 10 popular Indian metro hubs and a searchable directory covering all 28 Indian States and 8 Union Territories, plus an All India view.
- **Event Discovery (`/events`)**: Real-time search and filtering by city, event name, venue, category, date range, and price range, plus sorting by date or price without page reloads. Includes skeleton loading, empty states, and error recovery.
- **Event Details & Booking (`/events/:id`)**: Full event metadata, live seat availability, whole-number ticket quantity validation capped at available seats, disabled states for sold-out and past events, authentication gating, booking confirmation modal, and animated confirmation checkmark.
- **Authentication (`/login`, `/register`)**: Client-side Zod validation, password confirmation, show/hide password toggles, centralized `AuthContext`, and JWT bearer / `HttpOnly` cookie support (`withCredentials: true`).
- **My Bookings (`/bookings`)**: Authenticated dashboard grouping Upcoming, Past, and Cancelled bookings, with confirmation dialog and seat restoration handling for eligible cancellations.
- **Admin Dashboard (`/admin`)**: Role-guarded management console displaying live API-computed metrics, full event CRUD, seat allocation (`add-seats`), and searchable bookings management.

## Tech Stack

- **UI & Routing**: React 19, Vite 8, Tailwind CSS v4, React Router v7, Motion, Lucide React
- **Forms & Validation**: React Hook Form, Zod
- **Networking**: Axios (`src/services/apiClient.js`)
- **Testing**: Vitest, React Testing Library, User Event, jsdom

## Getting Started

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
VITE_API_BASE_URL=http://localhost:8000
```

- When `VITE_API_BASE_URL` is set, all requests go to the FastAPI backend through `src/services/`.
- When `VITE_API_BASE_URL` is left empty (or `VITE_USE_MOCK=true`), the app runs against `src/mocks/mockBackend.js` and displays a **Development Mock Mode** banner indicating that simulated bookings are local previews rather than backend-confirmed reservations.

### Scripts

- Development server: `npm run dev`
- Production build: `npm run build`
- Preview production build: `npm run preview`
- Run test suite: `npm test`
- Linter: `npm run lint`

## Backend API Contracts & Security Notes

See [docs/API_CONTRACTS.md](./docs/API_CONTRACTS.md) for expected request/response schemas and token-handling security trade-offs.

## Transparency Note

Initial frontend architecture, components, and tests were built with AI coding assistance and verified via automated Vitest suites, ESLint/oxlint checks, and Vite production builds.
