# ETB Frontend — API Request/Response & Execution Plan

> Derived directly from [08-FRONTEND_API_AND_DESIGN.md](./08-FRONTEND_API_AND_DESIGN.md) and [Event Ticket Booking System Incubyte Assessment (1).pdf](./Event%20Ticket%20Booking%20System%20Incubyte%20Assessment%20(1).pdf).

---

## 1. Purpose & Current Setup Status

This repository hosts the standalone **React + Vite + Tailwind CSS + TypeScript** frontend for the **Event Ticket Booking System (ETB)** talking to the Spring Boot backend (`https://eventticketbooking-2.onrender.com`, configurable via `VITE_API_BASE_URL`).

> **Source Code Repositories & Cloud Stack**
> - **Frontend Repository:** [hiteshbaghel/EventTicketBookingFrontend](https://github.com/hiteshbaghel/EventTicketBookingFrontend) — React + Vite + Tailwind CSS + TypeScript (deployed on **Vercel**)
> - **Backend Repository:** [hiteshbaghel/EventTicketBooking](https://github.com/hiteshbaghel/EventTicketBooking) — Spring Boot REST API (deployed on **Render** at `https://eventticketbooking-2.onrender.com`)
> - **Database:** **AWS RDS PostgreSQL** connected over the internet with **SSL Required (`sslmode=require`)**

### Already Scaffolded & Ready to Test
- **Tooling:** Vite 6, React 19, TypeScript (strict), Tailwind CSS v4, React Router v7, Vitest + React Testing Library + `jsdom`.
- **API Layer (`src/api/`):**
  - `types.ts`: Exact TypeScript DTOs & enums (`Role`, `EventCategory`, `BookingStatus`, `ApiError`, `RegisterRequest`, `LoginRequest`, `AuthResponse`, `MeResponse`, `EventRequest`, `EventResponse`, `EventSearchParams`, `AddSeatsRequest`, `BookRequest`, `BookingResponse`).
  - `client.ts`: Typed `apiRequest` wrapper handling `VITE_API_BASE_URL`, `Authorization: Bearer <jwt>`, `X-Request-Id` generation & echo capture, `204 No Content`, uniform `ApiRequestError` parsing, and `401` session expiration handling (excluding `/api/auth/login` and `/api/auth/register`).
  - `traceStore.ts`: Captures live HTTP request/response traces (headers, payload, status, echoed `X-Request-Id`, latency).
  - `auth.ts`, `events.ts`, `bookings.ts`: Endpoint modules for all 12 backend APIs.
- **Interactive Frontend API Tester (`src/features/api-tester/ApiTesterPage.tsx`):**
  - Available on `/` and `/api-tester` (`npm run dev` on port `5173`).
  - Allows testing all **12 backend endpoints** individually with editable JSON bodies, path IDs, query params, custom `X-Request-Id`, automatic JWT persistence, and a **1-click E2E Auth & Booking Flow Runner** plus **Live Request & Response Trace Log**.

---

## 2. Backend API Contract & Request/Response Matrix

### 2.1 Global Transport & Data Rules
| Rule | Specification |
| --- | --- |
| Base URL | `VITE_API_BASE_URL` (default `https://eventticketbooking-2.onrender.com`, no trailing slash) |
| CORS Origin | Configured `ALLOWED_ORIGINS` (`GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`) |
| Auth Header | `Authorization: Bearer <jwt-token>` (required on 10/12 endpoints; omitted on `register`/`login`) |
| Correlation Header | Request: `X-Request-Id` (optional, max 40 chars); Response: always echoes `X-Request-Id` |
| Timestamps (`Instant`) | ISO-8601 UTC (`"2030-05-01T18:00:00Z"`). Convert `<input type="datetime-local">` via `.toISOString()` |
| Money (`BigDecimal`) | JSON decimal numbers (e.g. `1500.00`). Render consistently (e.g. `₹1,500.00`) |
| Whole Numbers (`int`) | `tickets`, `seats`, `seatsAvailable` MUST be JSON whole integers (`accept-float-as-int=false`) |
| Error Shape (`ApiError`) | `{ "status": number, "message": string, "requestId": string }` for `400`, `401`, `403`, `404`, `409` |

### 2.2 All 12 Endpoints

| # | Group | Method & Path | Access | Request Shape / Params | Success Response | Key Error Codes |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Auth | `POST /api/auth/register` | Public | `{ name, email, password (6–100) }` | `201` `AuthResponse` (`token, name, email, role`) | `400` validation, `409` duplicate email |
| 2 | Auth | `POST /api/auth/login` | Public | `{ email, password }` | `200` `AuthResponse` | `400` invalid input, `401` bad credentials |
| 3 | Auth | `GET /api/auth/me` | `USER` \| `ADMIN` | None (Bearer JWT) | `200` `MeResponse` (`id, email, role`) | `401` missing/expired JWT |
| 4 | Events | `GET /api/events` | `USER` \| `ADMIN` | None | `200` `EventResponse[]` (upcoming, `startsAt ASC`) | `401` |
| 5 | Events | `GET /api/events/search` | `USER` \| `ADMIN` | Query: `name, venue, category, from, to, minPrice, maxPrice` | `200` `EventResponse[]` | `400` (`from > to`, `minPrice > maxPrice`, invalid type), `401` |
| 6 | Events | `POST /api/events` | `ADMIN` only | `EventRequest` (`eventCode` max 30, `name`, `venue`, `category`, `startsAt`, `price >= 0`, `seatsAvailable >= 0` int) | `201` `EventResponse` (`eventCode` UPPERCASE) | `400`, `401`, `403`, `409` duplicate `eventCode` |
| 7 | Events | `PUT /api/events/{id}` | `ADMIN` only | Path `id` + `EventRequest` | `200` `EventResponse` | `400`, `401`, `403`, `404`, `409` duplicate `eventCode` |
| 8 | Events | `POST /api/events/{id}/add-seats` | `ADMIN` only | Path `id` + `{ seats >= 1 }` (int) | `200` `EventResponse` | `400`, `401`, `403`, `404` |
| 9 | Events | `DELETE /api/events/{id}` | `ADMIN` only | Path `id` | `204 No Content` (empty body) | `401`, `403`, `404`, `409` event has bookings |
| 10 | Bookings | `POST /api/events/{id}/book` | `USER` \| `ADMIN` | Path `id` + `{ tickets >= 1 }` (int) | `201` `BookingResponse` (`CONFIRMED`, `totalPrice`) | `400`, `401`, `404`, `409` insufficient seats / past event |
| 11 | Bookings | `GET /api/bookings/me` | `USER` \| `ADMIN` | None | `200` `BookingResponse[]` (`bookedAt DESC, id DESC`) | `401` |
| 12 | Bookings | `POST /api/bookings/{id}/cancel` | Booking Owner only | Path `id` | `200` `BookingResponse` (`CANCELLED`, `cancelledAt`) | `401`, `403` non-owner, `404`, `409` already cancelled / event started |

---

## 3. End-to-End Request & Response Flows

```mermaid
sequenceDiagram
    autonumber
    actor U as User / Admin
    participant FE as React Frontend (apiRequest)
    participant BE as Spring Boot API (:8080)

    Note over FE,BE: Flow A — Auth & Session Hydration
    U->>FE: Submit Register or Login
    FE->>BE: POST /api/auth/login { email, password } + X-Request-Id
    BE-->>FE: 200 AuthResponse { token, name, email, role } + X-Request-Id
    FE->>FE: Persist token & user in localStorage + AuthContext
    FE->>BE: GET /api/auth/me (Authorization: Bearer <token>)
    BE-->>FE: 200 MeResponse { id, email, role } (or 401 -> clear storage & /login)

    Note over FE,BE: Flow B — Browse, Search & Book
    FE->>BE: GET /api/events (or GET /api/events/search?...)
    BE-->>FE: 200 EventResponse[]
    U->>FE: Select tickets (whole int >= 1, <= seatsAvailable) & Book
    FE->>BE: POST /api/events/{id}/book { tickets }
    BE-->>FE: 201 BookingResponse { id, status: "CONFIRMED", totalPrice }
    FE->>BE: GET /api/events (refresh seatsAvailable)

    Note over FE,BE: Flow C — My Bookings & Cancel
    U->>FE: Open /bookings -> click Cancel
    FE->>BE: POST /api/bookings/{id}/cancel
    BE-->>FE: 200 BookingResponse { status: "CANCELLED", cancelledAt }

    Note over FE,BE: Flow D — Admin Event Lifecycle
    U->>FE: Admin Create / Edit / Add Seats / Delete
    FE->>BE: POST /api/events | PUT /api/events/{id} | POST .../add-seats | DELETE /api/events/{id}
    BE-->>FE: 201 / 200 EventResponse | 204 No Content (or 409 Conflict)
```

### Critical Frontend Business & Error Rules
1. **Whole-Integer Guard:** Reject decimals (`1.5`), `0`, or negative values before sending `tickets`, `seats`, or `seatsAvailable` (backend rejects floats with `400`).
2. **Book Button State:** Disable when `seatsAvailable <= 0` (`"Sold Out"`) or `new Date(startsAt).getTime() <= Date.now()` (`"Started"`).
3. **Search Filter Guard:** Omit empty filters; if all filters are empty call `GET /api/events`. Validate `from <= to` and `minPrice <= maxPrice` client-side before sending.
4. **Cancel Rule:** Render **Cancel** only when `booking.status === "CONFIRMED"`. Lock button while in flight to prevent double-cancel `409`.
5. **Admin Guard:** Hide Admin navigation link for `USER`; block `/admin` route via `ProtectedRoute requiredRole="ADMIN"`. Surface `409` on delete clearly when bookings exist.
6. **401 Behavior:** Only non-auth endpoints (`!/api/auth/login`, `!/api/auth/register`) trigger automatic logout/redirect to `/login` on `401`.

---

## 4. Phased TDD Execution Plan (Red -> Green -> Refactor)

### Phase 0 — Project Setup & API Test Harness (`DONE`)
- [x] Initialize React 19 + Vite 6 + Tailwind v4 + TypeScript + React Router + Vitest + RTL.
- [x] Implement `src/api/types.ts`, `src/api/client.ts`, `src/api/traceStore.ts`, `src/api/auth.ts`, `src/api/events.ts`, `src/api/bookings.ts`.
- [x] Build interactive **API Request & Response Tester** (`src/features/api-tester/ApiTesterPage.tsx`) to test all 12 endpoints + live E2E flow directly against `https://eventticketbooking-2.onrender.com`.
- [x] Verify unit tests (`src/api/client.test.ts`, `src/features/api-tester/ApiTesterPage.test.tsx`) & production build.

### Phase 1 — Auth Context, Protected Routes & Auth Pages
- **TDD Red -> Green:**
  - Tests: `LoginPage.test.tsx`, `RegisterPage.test.tsx`, `ProtectedRoute.test.tsx` (validation errors, `401`/`409` `ApiError` display without wiping form fields, token storage, boot hydration via `GET /api/auth/me`, `ADMIN` role guard).
  - Implement:
    - `src/features/auth/AuthContext.tsx` (token + user state, boot validation via `GET /api/auth/me`, registers `setUnauthorizedHandler`).
    - `src/features/auth/LoginPage.tsx` (`/login`).
    - `src/features/auth/RegisterPage.tsx` (`/register`).
    - `src/components/ProtectedRoute.tsx`, `src/components/Navbar.tsx`, `src/components/ErrorBanner.tsx`, `src/components/StatusBadge.tsx`.
  - **Screenshots:** [Landing Page](../Screenshot/Landing_Page.png) · [Home Auth Portal](../Screenshot/Home_Page.png) · [Sign In](../Screenshot/Sign_In.png) · [Create Account](../Screenshot/Create_Account.png) · [Footer](../Screenshot/Footer.png)

### Phase 2 — Events Dashboard & Search Filters
- **TDD Red -> Green:**
  - Tests: `EventsPage.test.tsx`, `EventFilters.test.tsx` (omits empty params, client validation on `from > to` and `minPrice > maxPrice`, disables **Book** when `seatsAvailable === 0` or `startsAt <= now`, empty state rendering).
  - Implement:
    - `src/features/events/EventFilters.tsx` (all 7 filters + Reset + custom `DateTimePicker`).
    - `src/features/events/EventsPage.tsx` (`/events` list/grid with formatted local dates and currency).
  - **Screenshots:** [Events Page](../Screenshot/Events_page.png) · [Events Display](../Screenshot/Events_Display.png)

### Phase 3 — Ticket Booking Modal & Seat Decrement Flow
- **TDD Red -> Green:**
  - Tests: `BookTicketModal.test.tsx` (rejects `0`, negative, float `1.5`, or `> seatsAvailable`; displays live `tickets * price`; submits `POST /api/events/{id}/book`; handles `409` `"Not enough seats available"` / `"Cannot book a past or started event"`; updates event list).
  - Implement:
    - `src/features/events/BookTicketModal.tsx`.
  - **Screenshots:** [Book Event Tickets](../Screenshot/Booking_Event_Tickets.png) · [Booking Confirmation](../Screenshot/Event_Ticket_Booking_Confirmation.png)

### Phase 4 — My Bookings & Cancellation Flow
- **TDD Red -> Green:**
  - Tests: `MyBookingsPage.test.tsx` (renders `CONFIRMED` & `CANCELLED` badges, snapshotted `totalPrice`, `cancelledAt`; shows Cancel only for `CONFIRMED`; prevents double-click while pending; handles `409` `"Cannot cancel a booking after the event has started"`).
  - Implement:
    - `src/features/bookings/MyBookingsPage.tsx` (`/bookings`).
  - **Screenshots:** [My Bookings](../Screenshot/My_Bookings.png)

### Phase 5 — Admin Console (Create, Edit, Add Seats, Delete)
- **TDD Red -> Green:**
  - Tests: `AdminEventsPage.test.tsx`, `EventForm.test.tsx` (blocks `USER` role; converts local datetime to `.toISOString()`; surfaces `409` `"Event code already exists"`; tests `add-seats` whole integer validation; handles `409` delete conflict when bookings exist).
  - Implement:
    - `src/features/admin/EventForm.tsx`.
    - `src/features/admin/AdminEventsPage.tsx` (`/admin`).
    - `src/routes/AppRoutes.tsx` wiring `/`, `/login`, `/register`, `/events`, `/bookings`, `/admin`.
  - **Screenshots:** [Admin Home Page](../Screenshot/Admin_Home_Page.png) · [Admin Console](../Screenshot/Admin_Console.png) · [Create & Update Events](../Screenshot/Create_And_Update_Events_By_Admin.png)

### Phase 6 — Live Backend Integration Verification & Assessment Deliverables
1. **Live Frontend-to-Backend Verification:**
   - Start Spring Boot backend on `:8080` and React frontend on `:5173`.
   - Execute `/api-tester` **Run E2E Auth & Booking Flow** + manually verify Admin CRUD, Add Seats, 409 conflicts, and `X-Request-Id` round-trip in the Trace Log.
   - Verify responsive mobile + desktop layouts across all routes.
2. **TDD & Git Hygiene (per Assessment PDF):**
   - Initialize fresh Git repo (`git init`), commit cleanly in Red → Green → Refactor increments.
   - Include AI co-authorship trailer (`Co-authored-by: ...`) on commits assisted by AI.
3. **Final Deliverables:**
   - Comprehensive `README.md` (setup/run instructions for backend & frontend, embedded screenshots from [`Screenshot/`](../Screenshot), test report summary, and mandatory **"My AI Usage"** section).
   - Export unedited AI chat sessions into `prompts/` at repo root.
   - Generate/verify test suite output (`npm test` + `npm run build`) and create GitHub repo or `git bundle create <your-full-name>.bundle --all`.
