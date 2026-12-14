# Frontend Test Report — ETB (Event Ticket Booking System)

- **Frontend Repository:** [hiteshbaghel/EventTicketBookingFrontend](https://github.com/hiteshbaghel/EventTicketBookingFrontend)
- **Backend Repository:** [hiteshbaghel/EventTicketBooking](https://github.com/hiteshbaghel/EventTicketBooking)
- **Generated:** 2026-12-13 (`21:06:55` local run)
- **Runner:** Vitest `v3.2.7` + React Testing Library (`@testing-library/react`, `@testing-library/user-event`, `jsdom`)
- **Command:** `npx vitest run --reporter=verbose`
- **Overall Result:** **PASSED** — **7 / 7 test files**, **22 / 22 tests passed** (`0` failed, `0` skipped)
- **Total Duration:** `36.73s` (tests execution: `31.84s`, transform: `3.19s`, setup: `24.98s`)
- **Test Scope:** Unit and component integration tests with mocked `fetch` and `localStorage` validating API contract behavior, form validation, role guards, custom UI controls, and error states.

---

## Summary by Test Suite

| Test File | Suite | Tests | Status |
| --- | --- | --- | --- |
| `src/api/client.test.ts` | `apiRequest & client contract` | 6 | Passed |
| `src/features/auth/AuthPages.test.tsx` | `Auth flow, LoginPage, RegisterPage, and ProtectedRoute` | 5 | Passed |
| `src/features/home/HomePage.test.tsx` | `HomePage with Header, Footer, and animated Login/Register switcher` | 3 | Passed |
| `src/features/events/EventsPage.test.tsx` | `EventsPage, EventFilters, and BookTicketModal` | 3 | Passed |
| `src/features/bookings/MyBookingsPage.test.tsx` | `MyBookingsPage` | 2 | Passed |
| `src/features/admin/AdminEventsPage.test.tsx` | `AdminEventsPage and EventForm` | 2 | Passed |
| `src/routes/AppRoutes.test.tsx` | `AppRoutes & Navbar role visibility` | 1 | Passed |
| **Total** | **7 Files** | **22** | **22 Passed** |

---

## Detailed Case Results

### 1. `src/api/client.test.ts` (6 passed)
- `attaches Authorization Bearer token and X-Request-Id`
- `handles 204 No Content without attempting JSON parse`
- `parses ApiError JSON and invokes unauthorizedHandler on 401 for protected endpoints`
- `does NOT invoke unauthorizedHandler on 401 from /api/auth/login`
- `omits empty query parameters in buildEventSearchQuery`
- `uses deployed Render backend URL as default base URL without trailing slash`

### 2. `src/features/auth/AuthPages.test.tsx` (5 passed)
- `validates login fields and displays 401 ApiError without clearing inputs` — **1775ms**
- `logs in successfully, persists token & user, and redirects to /events` — **1232ms**
- `validates registration password length client-side and handles 409 conflict` — **1236ms**
- `hydrates persisted token via /api/auth/me and blocks USER role from /admin` — **14ms**
- `clears invalid token when /api/auth/me returns 401 on boot and redirects to /login` — **36ms**

### 3. `src/features/home/HomePage.test.tsx` (3 passed)
- `renders Header, Footer, Hero, and toggles smoothly between Login and Register tabs` — **1137ms**
- `submits Login from HomePage and navigates to /events on success` — **1773ms**
- `shows authenticated welcome actions on HomePage when already signed in` — **331ms**

### 4. `src/features/events/EventsPage.test.tsx` (3 passed)
- `disables Book button for sold-out and started events, and allows booking whole-number tickets` — **1789ms**
- `constructs search query omitting empty params and guards minPrice > maxPrice` — **1422ms**
- `opens custom DateTimePicker popover, picks day & time, and submits from query param` — **733ms**

### 5. `src/features/bookings/MyBookingsPage.test.tsx` (2 passed)
- `renders bookings, shows Cancel only for CONFIRMED, and updates status on cancel` — **1146ms**
- `displays 409 error message when cancellation fails after event start` — **195ms**

### 6. `src/features/admin/AdminEventsPage.test.tsx` (2 passed)
- `creates a new event and handles 409 duplicate eventCode conflict` — **2776ms**
- `adds seats and surfaces clear 409 message when deleting an event with bookings` — **527ms**

### 7. `src/routes/AppRoutes.test.tsx` (1 passed)
- `hides Admin nav link for USER role and shows it for ADMIN role` — **1070ms**

---

## TypeScript & Production Build Check

- **Command:** `npm run build` (`tsc -b && vite build`)
- **Result:** Strict TypeScript check (`tsc -b`) and Vite production bundle (`dist/`) succeeded with 0 errors.

---

## Verified UI Screenshots

Captured application screens corresponding to the tested flows are stored in [`Screenshot/`](../Screenshot):

| Flow Tested | Screenshot |
| --- | --- |
| Landing & Auth Switcher (`/`) | ![Home Page](../Screenshot/Home_Page.png) |
| Events Dashboard & Custom Picker (`/events`) | ![Events Display](../Screenshot/Events_Display.png) |
| Ticket Booking Confirmation | ![Booking Confirmation](../Screenshot/Event_Ticket_Booking_Confirmation.png) |
| My Bookings & Cancellation (`/bookings`) | ![My Bookings](../Screenshot/My_Bookings.png) |
| Admin Event Management (`/admin`) | ![Create and Update Events](../Screenshot/Create_And_Update_Events_By_Admin.png) |
