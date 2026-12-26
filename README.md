# ServeEase — Local Service Booking Platform (Frontend)

**DevNest.code Fullstack Internship · Project 01** — Discover • Book • Track • Review

A responsive, role-based frontend where customers find and book electricians, plumbers,
cleaners and appliance technicians, while providers manage their work and admins run the platform.

> Frontend-only build: data persists in `localStorage` and mimics the REST API described below,
> so every flow works without a backend. Swap the store layer for `fetch` calls when the API lands.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
```

## Demo accounts (one-click on the login page)

| Role | Email | Password | Lands on |
|---|---|---|---|
| Provider | `provider@demo.com` | `demo1234` | Provider dashboard (Verma Electric Works, p1) |
| Admin | `admin@serveease.com` | `demo1234` | Admin console (2 pending providers, complaints) |

Use the floating **Reset demo data** button (bottom-left) to restore the seed state.

## What's implemented

**Public**
- Landing page: hero search (query + category + area), trust stats, category cards,
  How-it-works (Discover→Book→Track→Review), booking lifecycle strip, featured providers,
  three-roles section, testimonials, provider CTA, FAQ accordion, footer.
- Service discovery: text search, category / area / max-price / min-rating filters,
  sorting, pagination, loading skeletons, empty states with reset.
- Provider profiles: services with prices & durations, ratings, areas, experience,
  written reviews, and a **fixed-slot picker** (7 days × 6 slots; booked/off slots disabled).
- Booking modal with validation → creates a `Requested` booking. *Pay after service.*

**Customer** — stats, status-tabbed booking list (Requested…Cancelled), status-history
timeline per booking, cancel (Requested/Accepted), **one review per completed booking**,
complaint filing, in-app notifications at every status change.

**Provider** — overview (pending/active/earnings), booking actions enforcing valid
transitions (Accept/Reject → Start → Complete), service CRUD (add, edit price, pause, delete),
availability toggles (days off / slots not offered), live profile preview.

**Admin** — provider approvals (approve / reject / suspend — suspended & pending providers
vanish from search), user management (block/unblock), all-bookings monitoring with status
filter, complaint resolution (open/resolve/reopen), category management.

**Rules enforced in the UI** (to be re-enforced server-side):
valid lifecycle transitions only · a slot can hold only one Accepted/In-Progress booking
(simultaneous acceptance is blocked) · one review per completed booking · role & ownership
checks on dashboards · loading / empty / error states throughout.

## Project structure

```
src/
  main.jsx               entry
  App.jsx                routing, persisted store, booking lifecycle + conflict guard, toasts
  data.js                seed data, statuses & TRANSITIONS, categories/slots
  styles.css             design system (brief palette: navy #0E2A3D + teal #07808D), responsive
  components/
    Layout.jsx           Navbar (notifications), Footer, Icon set, Stars, StatusPill, Avatar
    ProviderCard.jsx     provider card + skeleton
  pages/
    Home.jsx  Discover.jsx  ProviderDetail.jsx  Auth.jsx
    CustomerDashboard.jsx  ProviderDashboard.jsx  AdminDashboard.jsx
```

## API map (for the Node/Express + PostgreSQL-or-MongoDB phase)

| Area | Endpoints (planned) |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` (JWT, hashed passwords) |
| Discovery | `GET /providers?search=&category=&area=&maxPrice=&minRating=&sort=&page=` |
| Providers | `GET /providers/:id`, `PATCH /providers/me`, services CRUD, availability |
| Bookings | `POST /bookings`, `PATCH /bookings/:id/status` (transition + overlap checks, transactional) |
| Reviews | `POST /reviews` (unique per booking, completed bookings only) |
| Notifications | `GET /notifications`, `PATCH /notifications/read-all` |
| Admin | provider approve/reject/suspend, users, categories, complaints resolve |

Suggested stack per brief: **React • Tailwind CSS • Node.js • Express.js • PostgreSQL or MongoDB • JWT • Postman**
Core entities: users, provider profiles, services, availability, bookings, reviews, notifications, complaints.
