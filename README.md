# ETB Tickets — Event Ticket Booking System (Frontend)

A modern, responsive **React + Vite + Tailwind CSS v4 + TypeScript** single-page application (SPA) for the **Event Ticket Booking System (ETB)**, built with Test-Driven Development (TDD) against the Spring Boot REST API contract in [Docs/08-FRONTEND_API_AND_DESIGN.md](./Docs/08-FRONTEND_API_AND_DESIGN.md).

---

## Project Overview

ETB Tickets enables users to discover upcoming live events, filter by multiple criteria, lock whole-number ticket reservations in real time, and manage or cancel bookings prior to event start. Administrators get a role-protected console to create, edit, allocate seats, and delete events with full conflict handling.

### Design System
- **Theme:** Warm Beige (`#F4EFE6` / `#FCFBF8`), Deep Forest Green (`#063B2F`), Soft Mint-Sage (`#EAF7EE`), and Lime (`#C8F35B`).
- **Typography:** `Fraunces` (editorial display headings), `Plus Jakarta Sans` (UI copy), and `JetBrains Mono` (event codes, prices, and pass IDs).

---

## Features & Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Editorial landing page with centered Mint-Sage hero, 3 capability pillars, featured pass preview, and animated Sign In / Create Account switcher (`AnimatedAuthCard`). |
| `/login` | Public | Split-layout Login page with `BotanicalPattern`, icon inputs, password reveal toggle, validation, and `ApiError` handling. |
| `/register` | Public | Split-layout Registration page enforcing name, email, and 6–100 char password validation plus `409` duplicate email handling. |
| `/events` | `USER` \| `ADMIN` | Upcoming events dashboard with geometric botanical category cards, quick category pills, custom `DateTimePicker` range filter, all 7 backend search parameters (`GET /api/events/search`), and `BookTicketModal`. |
| `/bookings` | `USER` \| `ADMIN` | Reservation wallet (`GET /api/bookings/me`) with `All` / `Confirmed` / `Cancelled` filter tabs, two-part perforated ticket-stub cards, and single-flight cancellation (`POST /api/bookings/{id}/cancel`). |
| `/admin` | `ADMIN` only | Role-guarded event management table for creating (`POST /api/events`), editing (`PUT /api/events/{id}`), adding seats (`POST /api/events/{id}/add-seats`), and deleting (`DELETE /api/events/{id}`) events with `409` conflict handling. |

---

## Backend API Integration (12 Endpoints)

All requests flow through [src/api/client.ts](./src/api/client.ts), which attaches `Authorization: Bearer <jwt>`, generates/forwards `X-Request-Id`, handles `204 No Content`, parses uniform `ApiError` (`{ status, message, requestId }`), and triggers automatic logout on `401` for protected routes.

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Events:** `GET /api/events`, `GET /api/events/search`, `POST /api/events`, `PUT /api/events/{id}`, `POST /api/events/{id}/add-seats`, `DELETE /api/events/{id}`
- **Bookings:** `POST /api/events/{id}/book`, `GET /api/bookings/me`, `POST /api/bookings/{id}/cancel`

---

## Folder Structure

```text
ETB-Frontend/
  public/
    favicon.svg             # Forest Green & Lime Ticket SVG tab icon
  Docs/
    08-FRONTEND_API_AND_DESIGN.md
    EXECUTION_PLAN.md
    TEST_REPORT.md          # Detailed Vitest suite results (22/22 passing)
    Event Ticket Booking System Incubyte Assessment (1).pdf
  src/
    api/                    # Typed DTOs, fetch wrapper, auth/events/bookings clients
    components/             # Navbar, Footer, DateTimePicker, BotanicalPattern, ErrorBanner, StatusBadge, ProtectedRoute
    features/
      home/                 # HomePage & tests
      auth/                 # AuthContext, AnimatedAuthCard, LoginPage, RegisterPage & tests
      events/               # EventsPage, EventFilters, BookTicketModal & tests
      bookings/             # MyBookingsPage & tests
      admin/                # AdminEventsPage, EventForm & tests
    routes/                 # AppRoutes & role-visibility tests
    utils/                  # Currency & UTC/local datetime formatting helpers
```

---

## Local Setup & Running

### 1. Backend Prerequisite
By default, the frontend connects to the deployed **ETB Spring Boot backend** at `https://eventticketbooking-4.onrender.com` (or you can point `VITE_API_BASE_URL` to a local instance on `http://localhost:8080` with CORS enabled for `http://localhost:5173`; see [Docs/08-FRONTEND_API_AND_DESIGN.md](./Docs/08-FRONTEND_API_AND_DESIGN.md)).

### 2. Frontend Setup
```bash
# 1. Clone the repository
git clone https://github.com/hiteshbaghel/EventTicketBookingFrontend.git
cd EventTicketBookingFrontend

# 2. Install dependencies (Node.js 20+ and npm 10+ recommended)
npm install

# 3. Configure environment variables (defaults to https://eventticketbooking-4.onrender.com)
cp .env.example .env

# 4. Start the Vite development server (http://localhost:5173)
npm run dev
```

### 3. Testing & Production Build
```bash
# Run the full Vitest + React Testing Library suite
npm test

# Run tests with detailed case-by-case output
npx vitest run --reporter=verbose

# Typecheck (tsc -b) and build production bundle (dist/)
npm run build
```

---

## Test Report

All **7 test files (22 tests)** pass using Vitest + React Testing Library. See the full breakdown in [Docs/TEST_REPORT.md](./Docs/TEST_REPORT.md).

---

## Application Screenshots

> Capture and place final UI screenshots under `Docs/screenshots/` (or link them below) before final assessment submission:
> - **Home Page (`/`)** — Mint-Sage hero, featured pass preview, and animated Sign In / Create Account switcher
> - **Login & Register (`/login`, `/register`)** — Beige & Forest Green asymmetric split layout with `BotanicalPattern`
> - **Events Dashboard (`/events`)** — Geometric petal cards, quick category pills, and custom `DateTimePicker` filter bar
> - **My Bookings (`/bookings`)** — Perforated E-PASS ticket stubs with status filter tabs and cancel actions
> - **Admin Console (`/admin`)** — Role-guarded event CRUD, add seats, and 409 conflict handling

---

## Developer

Built by **Hitesh Baghel**
- LinkedIn: [Hitesh Baghel | LinkedIn](https://www.linkedin.com/in/hiteshbaghel/)
- Portfolio: https://www.hiteshbaghel.in

---

## My AI Usage

- **AI Tools Used:** Antigravity (Google Gemini) coding assistant.
- **How AI Was Used:**
  - Analyzed the Spring Boot API contract ([Docs/08-FRONTEND_API_AND_DESIGN.md](./Docs/08-FRONTEND_API_AND_DESIGN.md)) and the assessment specification ([Docs/Event Ticket Booking System Incubyte Assessment (1).pdf](./Docs/Event%20Ticket%20Booking%20System%20Incubyte%20Assessment%20(1).pdf)) to author [Docs/EXECUTION_PLAN.md](./Docs/EXECUTION_PLAN.md).
  - Scaffolded the React + Vite + Tailwind CSS v4 + TypeScript + Vitest workspace, typed DTOs (`src/api/types.ts`), and `apiRequest` client (`src/api/client.ts`).
  - Practiced Red → Green → Refactor TDD across all feature modules (`AuthContext`, `LoginPage`, `RegisterPage`, `HomePage`, `EventsPage`, `EventFilters`, `DateTimePicker`, `BookTicketModal`, `MyBookingsPage`, `AdminEventsPage`, `EventForm`, `Navbar`, `Footer`, and `AppRoutes`).
  - Iteratively refined the UI into a unified Beige & Forest Green design system, diagnosed a React Router `useNavigate` unmount timing issue during login from `HomePage`, and fixed test timeouts under parallel Vitest worker load.
- **Reflection:** AI significantly accelerated TypeScript DTO alignment, UI component iteration, and comprehensive Vitest test authoring, while keeping correctness verified continuously through automated tests (`npm test`) and strict TypeScript builds (`npm run build`).
