# ETB Frontend — Event Ticket Booking System

Standalone React + Vite + Tailwind CSS + TypeScript SPA for the **Event Ticket Booking System**, built strictly against the backend API contract in [Docs/08-FRONTEND_API_AND_DESIGN.md](./Docs/08-FRONTEND_API_AND_DESIGN.md) and [Docs/EXECUTION_PLAN.md](./Docs/EXECUTION_PLAN.md).

---

## Features & Routes

- **Authentication (`/login`, `/register`):**
  - User registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with client-side validation and inline `ApiError` feedback.
  - Session hydration on boot via `GET /api/auth/me` and automatic logout on `401` for protected routes.
- **Upcoming Events & Search (`/events`):**
  - Lists upcoming events (`GET /api/events`) and filters across all 7 backend parameters (`name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`) via `GET /api/events/search`.
  - Disables **Book** when an event is sold out (`seatsAvailable <= 0`) or already started (`startsAt <= now`).
  - Whole-integer ticket validation (`BookTicketModal`) with live price calculation and `POST /api/events/{id}/book`.
- **My Bookings (`/bookings`):**
  - Lists authenticated user's bookings (`GET /api/bookings/me`) with `CONFIRMED` / `CANCELLED` status badges, snapshotted `totalPrice`, and single-flight **Cancel Booking** (`POST /api/bookings/{id}/cancel`).
- **Admin Console (`/admin`):**
  - Role-guarded (`ADMIN` only) management table to create (`POST /api/events`), edit (`PUT /api/events/{id}`), add seats (`POST /api/events/{id}/add-seats`), and delete events (`DELETE /api/events/{id}`) with `409` conflict handling.

---

## Local Setup & Running

### Prerequisites
- Node.js 20+ (verified on Node 22) and npm 10+
- Running ETB Spring Boot backend on `http://localhost:8080` (with CORS allowing `http://localhost:5173`)

### Commands
```bash
# 1. Install dependencies
npm install

# 2. Configure API base URL (optional, defaults to http://localhost:8080)
cp .env.example .env

# 3. Start Vite dev server (http://localhost:5173)
npm run dev

# 4. Run Vitest + React Testing Library test suite
npm test

# 5. Typecheck and build production bundle
npm run build
```

---

## My AI Usage

- **Tools Used:** Antigravity (Gemini) coding assistant.
- **How AI Was Used:**
  - Parsed the backend API contract (`Docs/08-FRONTEND_API_AND_DESIGN.md`) and Incubyte TDD assessment specification (`Docs/Event Ticket Booking System Incubyte Assessment (1).pdf`) to produce `Docs/EXECUTION_PLAN.md`.
  - Scaffolded the React + Vite + Tailwind CSS + TypeScript + Vitest workspace, typed DTOs, and `apiRequest` client.
  - Followed Red → Green → Refactor TDD to write Vitest + React Testing Library tests before implementing `AuthContext`, `LoginPage`, `RegisterPage`, `EventsPage`, `EventFilters`, `BookTicketModal`, `MyBookingsPage`, `AdminEventsPage`, `EventForm`, and `AppRoutes`.
- **Reflection:** Using AI accelerated boilerplate, TypeScript contract alignment, and edge-case test generation while keeping full verification grounded in `vitest` and `tsc -b` checks.
