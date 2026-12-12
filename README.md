# StagePass: Event Ticket Booking System

A full-stack event ticket booking application built test-first for the Incubyte TDD kata.

Users browse and search upcoming events, book tickets and cancel their own bookings. Admins manage the event catalogue and add seats.

| Layer    | Stack                                                                                        |
| -------- | -------------------------------------------------------------------------------------------- |
| Backend  | Node.js (JavaScript, ES modules), Express 5, Prisma 6, PostgreSQL 17, Zod, JWT, bcrypt        |
| Frontend | React 19, Vite, Tailwind CSS v4, React Router 7, TanStack Query 5, lucide-react               |
| Testing  | Vitest + Supertest against a real PostgreSQL test database; Vitest + Testing Library (jsdom)  |
| Tooling  | Docker Compose (PostgreSQL), npm workspaces                                                  |

**Status:** 262 automated tests pass (142 backend, 120 frontend). Line coverage is 98.0% on the backend and 94.8% on the frontend. See [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [Demo accounts](#demo-accounts)
- [API reference](#api-reference)
- [Business rules and how they are enforced](#business-rules-and-how-they-are-enforced)
- [Architecture](#architecture)
- [Testing](#testing)
- [TDD workflow and commit history](#tdd-workflow-and-commit-history)
- [My AI Usage](#my-ai-usage)

---

## Features

### Users

- Register and log in. A JWT is stored in the browser and expired sessions are handled gracefully.
- Passwords need at least 8 characters with a lowercase and an uppercase letter, a number and a symbol. A live checklist under the password field ticks off each rule. After signing up, users go to the login page with their email filled in.
- A profile page (click your name in the navbar) to upload or remove a profile photo, edit name, email and phone, and change the password. Photos are cropped and resized in the browser before upload, and open in a larger view when clicked.
- A light/dark theme toggle in the navbar and on the login and register pages. The choice is remembered, and the system setting is used until one is made.
- Browse upcoming events on a responsive card grid. Category, date, venue, price and seats left are shown on each card, with a "Few left" badge at 10 seats or fewer.
- Search by name and filter by venue, category, date range and price range.
  - Filters sit in a sidebar on desktop and in a popup behind a "Filters" button on smaller screens.
  - Filters are debounced and kept in the URL, so a filtered view can be bookmarked or shared.
- Book tickets in a modal with a quantity stepper and a live total.
  - The Book button is disabled, with a clear label, when the event is sold out or has started.
- View "My Bookings" in Upcoming, Past and Cancelled tabs, then cancel a booking after a confirmation dialog. The seats return to the event immediately and the booking moves to Cancelled, with the date it was cancelled.

### Admins

- A dashboard with summary stats (upcoming events, sold out, few left, total seats available) and an event table with a seats-open summary.
- Create, edit and delete events. Edits send only the fields that changed.
- Add seats to an event inline.

### Quality

- Accessible UI:
  - labelled form fields with linked error messages
  - focus-trapped modals that close on Esc and restore focus
  - `role="alert"` and `role="status"` messages, visible focus rings, reduced-motion support
- Server errors are shown next to the field they belong to, such as a duplicate event code. Every other failure gets a friendly toast or alert.

## Screenshots

> Screenshots live in [`docs/screenshots/`](docs/screenshots/).

| Events dashboard | Booking modal |
| --- | --- |
| ![Events dashboard with filters](docs/screenshots/events.png) | ![Booking modal with quantity stepper](docs/screenshots/booking-modal.png) |

| My Bookings | Admin dashboard |
| --- | --- |
| ![My Bookings with cancel](docs/screenshots/my-bookings.png) | ![Admin dashboard](docs/screenshots/admin.png) |

| Login | Mobile |
| --- | --- |
| ![Login page](docs/screenshots/login.png) | ![Mobile layout](docs/screenshots/mobile.png) |

## Getting started

### Prerequisites

- **Node.js 22 or newer.** Developed on Node 24.
- **Docker Desktop**, used for PostgreSQL. A PostgreSQL 17 server you already run also works if you point `DATABASE_URL` at it.

### 1. Install dependencies

```bash
git clone <this-repo-url>
cd <repo-folder>
npm install            # installs backend and frontend (npm workspaces)
```

### 2. Configure environment variables

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

The defaults work as-is for local development.

> **Port note:** Docker publishes PostgreSQL on host port **5433**, not 5432, so it does not clash with a locally installed PostgreSQL. `backend/.env.example` already uses 5433.

### 3. Start the database, run migrations, seed demo data

```bash
npm run db:up          # starts postgres:17 in Docker; also creates the ticketing_test database
npm run db:migrate     # applies Prisma migrations
npm run db:seed        # admin + demo user + 6 sample events (safe to re-run)
```

### 4. Run the app

Run these in two terminals:

```bash
npm run dev:backend    # API on http://localhost:4000/api
npm run dev:frontend   # SPA on http://localhost:5173
```

Open <http://localhost:5173> and log in with one of the demo accounts below.

### Useful scripts (from the repo root)

| Script                  | What it does                                                    |
| ----------------------- | --------------------------------------------------------------- |
| `npm test`              | Runs the backend and frontend test suites                       |
| `npm run test:coverage` | Runs both suites with coverage                                  |
| `npm run test:report`   | Regenerates [docs/TEST_REPORT.md](docs/TEST_REPORT.md)          |
| `npm run build`         | Production build of the frontend (`frontend/dist`)              |
| `npm run db:down`       | Stops the database container (data persists in a volume)        |

Backend tests need the Docker database running. The test database is migrated automatically before the suite starts.

## Demo accounts

Created by `npm run db:seed`:

| Role  | Email               | Password      |
| ----- | ------------------- | ------------- |
| Admin | `admin@example.com` | `Admin@12345` |
| User  | `user@example.com`  | `User@12345`  |

The admin credentials come from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env`. Self-registration always creates a regular user.

The seed data includes:

- an almost sold-out event (`T20-FINAL`, 5 seats)
- a sold-out event (`HAMLET-PRITHVI`)

These make the disabled states easy to see.

## API reference

**Base URL:** `http://localhost:4000/api`.

Every endpoint except `/auth/*` and `/health` requires `Authorization: Bearer <token>`.

Errors share one shape:

```json
{ "error": { "message": "Only 3 seats are available", "details": [{ "field": "tickets", "message": "..." }] } }
```

`details` is present only for validation errors.

| Method | Path                           | Access | Success | Notable errors                                                         |
| ------ | ------------------------------ | ------ | ------- | ---------------------------------------------------------------------- |
| GET    | `/health`                      | Public | 200     |                                                                        |
| POST   | `/auth/register`               | Public | 201     | 400 invalid input, 409 email already registered                        |
| POST   | `/auth/login`                  | Public | 200     | 400 invalid input, 401 invalid email or password                       |
| GET    | `/events`                      | User   | 200     | Lists upcoming events, soonest first                                   |
| GET    | `/events/search`               | User   | 200     | 400 invalid filter (e.g. `minPrice > maxPrice`)                        |
| GET    | `/events/:id`                  | User   | 200     | 404                                                                    |
| POST   | `/events`                      | Admin  | 201     | 400, 403, 409 duplicate event code                                     |
| PUT    | `/events/:id`                  | Admin  | 200     | 400, 403, 404, 409 duplicate event code                                |
| DELETE | `/events/:id`                  | Admin  | 204     | 403, 404                                                               |
| POST   | `/events/:id/add-seats`        | Admin  | 200     | Body `{ "seats": n }`, n ≥ 1. 400, 403, 404                            |
| POST   | `/events/:id/book`             | User   | 201     | Body `{ "tickets": n }`. 400, 404, 409 sold out / not enough seats / started |
| GET    | `/bookings/me`                 | User   | 200     | The caller's bookings, newest first                                    |
| PATCH  | `/users/me`                    | User   | 200     | Any of `name`, `email`, `phone`, `avatarUrl` (base64 image data URL, or `null` to remove). 400, 409 email taken |
| PUT    | `/users/me/password`           | User   | 204     | Body `{ "currentPassword", "newPassword" }`. 400 wrong current password or weak new one |
| POST   | `/bookings/:id/cancel`         | Owner  | 200     | 403 not your booking, 404, 409 already cancelled / event started       |

Login and register return `{ user, token }`.

**Search parameters:**

- `name` and `venue`: case-insensitive "contains" matches.
- `category`: one of concert, conference, sports, theatre, comedy, festival, other.
- `dateFrom` and `dateTo`: `YYYY-MM-DD` (inclusive whole days) or an ISO date-time.
- `minPrice` and `maxPrice`.

All filters are optional and combine with AND. Empty values are ignored, and only upcoming events are returned.

## Business rules and how they are enforced

| Rule | Enforcement |
| --- | --- |
| Event codes are unique | Stored upper-cased with a unique index, so `rock-night` and `ROCK-NIGHT` clash. A duplicate returns 409. |
| Tickets must be a whole number ≥ 1 and ≤ seats available | Zod validates the shape (400). The seat check runs inside a transaction (409). A DB `CHECK (tickets >= 1)` is the last line of defence. |
| Invalid requests never change seats | Booking runs in one transaction that locks the event row (`SELECT … FOR UPDATE`) and validates before decrementing. A `CHECK ("seatsAvailable" >= 0)` constraint makes overselling impossible, even outside the API. Concurrency tests fire parallel bookings for the last seats. |
| Events that have started cannot be booked | Checked against `startsAt` inside the same locked transaction. The UI also disables the button. |
| Booking records user, event, tickets, total price, date, status | `Booking` stores `unitPrice` (a snapshot taken at booking time), `totalPrice = unitPrice × tickets`, `bookedAt`, `status` and `cancelledAt`. Later price edits do not change existing bookings. |
| Only the owner can cancel | 403 for anyone else, including admins. |
| No cancelling after the event starts, and never twice | 409 in both cases. The booking row is locked so two concurrent cancels cannot both succeed. |
| Cancelling returns the seats | Seats are incremented atomically in the same transaction as the status change. |
| Only admins manage events and add seats | `requireRole('ADMIN')` middleware returns 403. The role is re-read from the database on every request, not trusted from the token. |

**Other design decisions:**

- **Money is exact.** Prices are `Decimal(10,2)` in PostgreSQL. The API rejects prices with more than 2 decimal places instead of rounding silently.
- **`cancellable` comes from the server.** Each booking in `/bookings/me` carries a `cancellable` flag, so the UI never re-implements the rule.
- **Deleting an event cascades to its bookings.** This keeps the catalogue consistent. Admins confirm the delete in a dialog first.
- **One login error message.** "Invalid email or password" is returned whether the email or the password is wrong, so the response does not reveal which accounts exist.
- **The production config is guarded.** The server refuses to start in production without a real `JWT_SECRET`.

## Architecture

```text
.
├── backend/
│   ├── prisma/                 # schema, migrations (with CHECK constraints), seed
│   ├── src/
│   │   ├── app.js              # composition root: wires services into routers (dependency injection)
│   │   ├── server.js
│   │   ├── config.js
│   │   ├── errors.js           # AppError hierarchy → HTTP status codes
│   │   ├── lib/                # prisma client, JWT helpers, Prisma error helpers, shared schemas
│   │   ├── middleware/         # authenticate / requireRole, validate (Zod), error handler
│   │   └── modules/
│   │       ├── auth/           # schemas · service · routes · presenter
│   │       ├── events/
│   │       └── bookings/
│   └── tests/                  # Supertest integration tests + unit tests, real Postgres
├── frontend/
│   └── src/
│       ├── api/                # fetch client (ApiError, 401 handling) and endpoint functions
│       ├── context/            # AuthContext, ToastContext
│       ├── hooks/              # TanStack Query hooks (queries + mutations with cache invalidation)
│       ├── components/         # ui/ primitives, events/, bookings/, admin/
│       ├── pages/              # route-level screens (+ their tests)
│       ├── utils/              # formatting, categories, session storage
│       └── test/               # fetch mock "fake backend", render helpers, fixtures
├── design/stitch-export/       # Google Stitch mockups + design system the UI was built from
├── docs/TEST_REPORT.md
├── scripts/test-report.mjs
└── docker-compose.yml
```

**Backend layering.** Each module is split into four parts:

- **routes:** HTTP only
- **schemas:** Zod validation
- **service:** business rules and transactions
- **presenter:** the shape of the JSON response

Services receive their dependencies (`prisma`) through factory functions, so they stay decoupled and testable. Domain errors are thrown as typed classes and translated to HTTP responses in one place (`middleware/errorHandler.js`).

**Frontend.** Server state lives in TanStack Query. Mutations invalidate the affected queries, so seat counts refresh after booking, cancelling or adding seats. Auth state lives in a small context. Design tokens from the Stitch design system are declared once in Tailwind's `@theme`.

## Testing

```bash
npm test                 # both suites
npm run test:report      # both suites with coverage → docs/TEST_REPORT.md
```

**Backend (116 tests).** Integration tests drive the real Express app through Supertest against a dedicated `ticketing_test` PostgreSQL database. Tables are truncated between tests. Coverage includes:

- authentication and role checks for every protected route
- validation edge cases
- every search filter and their combination
- the price snapshot
- concurrency: parallel bookings for the last seats, and double cancellation

**Frontend (88 tests).** Pages and components are tested the way a user uses them: Testing Library queries by role and label, and user-event for typing and clicking. `fetch` is replaced by a small in-memory fake backend, so the tests assert on both what the user sees and which requests were sent. Formatting tests run in a fixed timezone (`Asia/Kolkata`) so they are deterministic.

| Suite    | Statements | Branches | Functions | Lines  |
| -------- | ---------- | -------- | --------- | ------ |
| Backend  | 98.37%     | 93.26%   | 100%      | 98.58% |
| Frontend | 96.42%     | 88.21%   | 96.09%    | 97.41% |

The full per-file output is in [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## TDD workflow and commit history

Every feature was built in red → green (→ refactor) steps, and the commit log shows each step:

- `test(...): ... (RED)`: failing tests that describe the next behaviour. These were committed on their own and confirmed to fail.
- `feat(...): ... (GREEN)`: the smallest implementation that makes them pass.
- `refactor: ... (REFACTOR)`: cleanup with the suite still green. Examples: extracting presenters, and sharing the id-param schema and row-lock helpers.

```bash
git log --oneline --reverse
```

Near the end of the backend work, a coverage pass added tests for the error handler and the production config guard. One of them failed and exposed a real bug: an empty `JWT_SECRET` slipped past the guard. That fix went through its own RED (`055d4bf`) and GREEN (`a2707e1`) commits.

## My AI Usage

> **Note to reviewers:** this section describes how AI tools were used on this project. The raw, unedited chat transcripts are in [`prompts/`](prompts/). Personal details and local paths are redacted.

### Tools used

- **Claude Code (Claude Opus 5.5)**, an AI coding agent in VS Code. It was the main implementation partner for the backend, the frontend, the tests and this documentation.
- **Google Stitch**, used to generate the visual design: screen mockups and a design system for "StagePass". The export is committed in [`design/stitch-export/`](design/stitch-export/).

### How I used them

- **Understanding the brief.** I gave Claude Code the assessment PDF and discussed the tech stack with it. I chose JavaScript over TypeScript and PostgreSQL in Docker over SQLite.
- **Test-first implementation.** Claude Code wrote each slice as a failing test commit (RED), then the implementation (GREEN), then refactors. It ran the suites after each step. Every AI-assisted commit carries a `Co-Authored-By` trailer.
- **Design.** I asked Claude Code to write a design prompt for Google Stitch and used Stitch to produce the mockups. Claude Code then built the React UI from that export, porting the colours, typography and component styles into Tailwind tokens.
- **Debugging and environment issues.** These included a port clash with a locally installed PostgreSQL (moved Docker to 5433), Prisma version pinning, and a timezone-dependent test.
- **Documentation.** Claude Code drafted this README and the test-report script.

### Reflection

- **Speed and coverage.** AI made it practical to write far more tests than I would have by hand: concurrency cases, validation edge cases and accessibility-focused UI tests. The RED-then-GREEN discipline kept the generated code honest, because every behaviour had to be pinned down by a test before it existed.
- **Verifying what AI tools claim.** Early on, I asked Google Stitch to build the frontend. It replied with a detailed report of components it had "built and tested", but nothing had actually been generated. Checking the real output, rather than trusting the summary, became a habit for the rest of the project. I only used Stitch for what it actually produced: design mockups.
- **Where human judgement mattered.** Choosing the stack, deciding on trade-offs (cascade deletes, server-side `cancellable`, price snapshots), and reviewing that the business rules matched the brief were decisions I owned, with the AI proposing options.
- **What I'd do differently.** <!-- TODO: add your own thoughts here before submitting -->
