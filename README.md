# ETB Tickets — Event Ticket Booking System (Frontend)

A modern, responsive **React + Vite + Tailwind CSS v4 + TypeScript** single-page application (SPA) for the **Event Ticket Booking System (ETB)**, built with Test-Driven Development (TDD) against the Spring Boot REST API contract in [Docs/08-FRONTEND_API_AND_DESIGN.md](./Docs/08-FRONTEND_API_AND_DESIGN.md).

> **Source Code Repositories & Live API**
> - **Frontend Repository:** [hiteshbaghel/EventTicketBookingFrontend](https://github.com/hiteshbaghel/EventTicketBookingFrontend)
> - **Backend Repository:** [hiteshbaghel/EventTicketBooking](https://github.com/hiteshbaghel/EventTicketBooking)
> - **Deployed Backend API:** `https://eventticketbooking-2.onrender.com`

> **Admin Credentials (For Incubyte Review Team — Verify `/admin` Dashboard)**
> - **Admin Email:** `hiteshbaghel03@gmail.com`
> - **Admin Password:** `Hitesh123`
> - Sign in at `/login` (or the Home Page auth card) to access the **Admin Console (`/admin`)** for creating, updating, adding seats, and deleting events. Standard users can register directly via `/register`.

---

## Cloud Architecture & Tech Stack

This project is architected as a decoupled, multi-cloud full-stack system with end-to-end encrypted transport across every tier:

| Layer | Technology Stack | Cloud Hosting | Security & Connectivity |
| --- | --- | --- | --- |
| **Frontend (SPA)** | React 19, Vite 6, TypeScript, Tailwind CSS v4, React Router v7, Vitest & RTL | **Vercel** | Served over HTTPS; communicates with backend via `VITE_API_BASE_URL` with CORS + `Authorization: Bearer <jwt>` + `X-Request-Id` tracing |
| **Backend (REST API)** | Java, Spring Boot (`com.hitesh.tickets`), Spring Security, JWT | **Render** (`https://eventticketbooking-2.onrender.com`) | HTTPS endpoints, stateless JWT authentication, `USER` / `ADMIN` RBAC, strict input validation, and uniform `ApiError` responses |
| **Database** | PostgreSQL | **AWS RDS (PostgreSQL)** | Encrypted data sharing over the internet using **AWS RDS SSL Required (`sslmode=require`)** |

```mermaid
flowchart LR
    U["User Browser"] -->|"HTTPS"| FE["Frontend SPA (Vercel — React + Vite + Tailwind)"]
    FE -->|"HTTPS + JWT Bearer + CORS"| BE["Backend REST API (Render — Spring Boot)"]
    BE -->|"TLS / SSL Required (sslmode=require)"| DB[("Cloud Database (AWS RDS PostgreSQL)")]
```

### Security Highlights
- **End-to-End Encrypted Transport:** HTTPS between Vercel and Render, and mandatory **SSL/TLS (`sslmode=require`)** between Render and **AWS RDS PostgreSQL** for secure data transfer over the public internet.
- **Stateless Auth & RBAC:** JWT tokens validate identity on protected routes (`/api/auth/me`, events, bookings), with strict `ADMIN`-only guards for event management and owner-only enforcement for booking cancellations.
- **Request Correlation:** Every frontend request includes an `X-Request-Id` header echoed by the Spring Boot backend for end-to-end traceability.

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
The frontend connects to the deployed **ETB Spring Boot backend** ([hiteshbaghel/EventTicketBooking](https://github.com/hiteshbaghel/EventTicketBooking)) at `https://eventticketbooking-2.onrender.com` (configurable via `VITE_API_BASE_URL` with CORS enabled for your frontend origin; see [Docs/08-FRONTEND_API_AND_DESIGN.md](./Docs/08-FRONTEND_API_AND_DESIGN.md)).

### 2. Frontend Setup
```bash
# 1. Clone the repository
git clone https://github.com/hiteshbaghel/EventTicketBookingFrontend.git
cd EventTicketBookingFrontend

# 2. Install dependencies (Node.js 20+ and npm 10+ recommended)
npm install

# 3. Configure environment variables (defaults to https://eventticketbooking-2.onrender.com)
cp .env.example .env

# 4. Start the Vite development server (port 5173)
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

All screenshots are stored in [`Screenshot/`](./Screenshot):

### Landing, Authentication & Footer
| Landing Page (`/`) | Home Auth Portal (`/`) |
| --- | --- |
| ![Landing Page](./Screenshot/Landing_Page.png) | ![Home Page](./Screenshot/Home_Page.png) |

| Sign In (`/login`) | Create Account (`/register`) |
| --- | --- |
| ![Sign In](./Screenshot/Sign_In.png) | ![Create Account](./Screenshot/Create_Account.png) |

| Footer |
| --- |
| ![Footer](./Screenshot/Footer.png) |

### Events, Booking & My Bookings
| Events Dashboard (`/events`) | Events Cards & Display |
| --- | --- |
| ![Events Page](./Screenshot/Events_page.png) | ![Events Display](./Screenshot/Events_Display.png) |

| Book Event Tickets Modal | Booking Confirmation |
| --- | --- |
| ![Booking Event Tickets](./Screenshot/Booking_Event_Tickets.png) | ![Booking Confirmation](./Screenshot/Event_Ticket_Booking_Confirmation.png) |

| My Bookings (`/bookings`) |
| --- |
| ![My Bookings](./Screenshot/My_Bookings.png) |

### Admin Console
| Admin Home View | Admin Console (`/admin`) | Create & Update Events |
| --- | --- | --- |
| ![Admin Home Page](./Screenshot/Admin_Home_Page.png) | ![Admin Console](./Screenshot/Admin_Console.png) | ![Create and Update Events](./Screenshot/Create_And_Update_Events_By_Admin.png) |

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
