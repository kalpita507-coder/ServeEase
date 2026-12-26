# ServeEase — Product Requirements Document (PRD)

| Field | Detail |
|---|---|
| Project | ServeEase — Local Service Booking Platform |
| Programme | DevNest.code Fullstack Internship · Project 01 |
| Tagline | Discover • Book • Track • Review |
| Version | 1.0 (Draft for First Review) |
| Date | 24 Dec 2026 |
| Status | Frontend MVP implemented; backend phase planned |
| Document serves | Planning report for the first mentor review (2 days after briefing) |

---

## 1. Executive Summary

ServeEase connects customers with local service providers (electricians, plumbers,
cleaners, appliance technicians and more) through a single role-based platform.

- **Customers** discover and compare verified providers, book a fixed time slot,
  track the job live, pay after service, and review the work.
- **Service providers** register, get approved by an admin, manage services,
  prices, areas and availability, and accept/reject/track bookings.
- **Admins** approve providers, manage users and categories, monitor all
  bookings, and resolve complaints.

The product is built with a responsive React frontend, a Node.js/Express REST
backend, and a relational PostgreSQL database, secured with JWT authentication
and backend role/ownership checks.

## 2. Problem Statement

Hiring a local technician today is fragmented: customers rely on word of mouth,
cannot compare prices/ratings/availability in one place, cannot confirm a time
slot, and have no tracking or recourse after booking. Providers, in turn, manage
work over phone calls with no structured calendar, creating double-bookings and
missed requests.

**Problem to solve:** one trusted place to discover a provider, confirm an
available slot without conflicts, track the booking to completion, and review
the experience — governed by an admin so only verified providers are listed.

## 3. Goals & Non-Goals

### 3.1 Goals (MVP)

1. End-to-end booking flow: discover → book → accept → in-progress → complete → review.
2. No double-booking: a provider slot can hold only one Accepted booking, including under simultaneous requests.
3. Role-based dashboards for customer, provider, and admin with server-side permission checks.
4. Admin gatekeeping: unapproved/suspended providers never appear in search.
5. Clear status history and in-app notifications at every booking change.
6. Responsive UI with loading, empty, and error states on every screen.

### 3.2 Non-Goals (MVP)

- Online payments (initial model: **Pay after service**).
- Live GPS/location tracking.
- Multi-service bookings: **one service per booking**, fixed appointment slots only.
- Customer-to-provider chat.

These are listed as Phase 2 extensions in §14.

### 3.3 Success Metrics

| Metric | Target |
|---|---|
| Booking conflict escapes (double Accepted) | 0 |
| Invalid status-transition requests accepted by API | 0 |
| Second review on same booking accepted | 0 |
| Unapproved/suspended provider visible in search | 0 |
| Cross-role access (e.g. customer calling provider API) | 0 (all `403`) |
| Page load (discovery list, seeded data) | < 2 s on typical broadband |
| Mobile layout | Fully usable at 360 px width |

## 4. Target Users & Personas

### 4.1 Customer — "Priya, homeowner"

- Needs a plumber/electrician at a predictable time and price.
- Compares rating, price, area and reviews before booking.
- Wants to know: *Has my booking been accepted? Is the person on the way / working? When is it done?*
- Cancels from the dashboard if plans change; reviews only completed work.

### 4.2 Service Provider — "Rahul, FixPoint Electric"

- Independent electrician/business who wants steady, scheduled work.
- Registers with business details, category and service areas; waits for admin approval.
- Manages services/prices, marks days/slots unavailable, accepts or rejects
  requests, starts and completes jobs, and builds reputation via reviews.

### 4.3 Admin — ServeEase operations team

- Verifies provider registrations before they go live.
- Manages users (block/unblock), categories, and all bookings.
- Handles customer complaints and monitors platform activity.

## 5. User Flows

### 5.1 Customer flow: Discover → Book → Track → Review

```mermaid
flowchart LR
  A[Landing page<br/>search: query + category + area] --> B[Discovery results<br/>filter / sort / paginate]
  B --> C[Provider profile<br/>services, prices, areas, reviews, slot picker]
  C --> D[Booking form<br/>address, phone, notes → Requested]
  D --> E[Track in dashboard<br/>status history timeline]
  E --> F{Provider<br/>responds}
  F -->|Accepted| G[In Progress → Completed]
  F -->|Rejected| H[Booking ends<br/>customer rebooks elsewhere]
  G --> I[Pay after service<br/>+ one review + optional complaint]
```

### 5.2 Provider flow: Onboard → Manage → Fulfil

```mermaid
flowchart LR
  A[Register as provider] --> B[Profile created<br/>status: Pending approval]
  B --> C{Admin approves?}
  C -->|Yes| D[Live in search<br/>manage services, prices, areas, availability]
  C -->|No| E[Not listed<br/>can re-apply after fixes]
  D --> F[Receive booking Requested]
  F --> G[Accept / Reject]
  G -->|Accepted| H[Start work → In Progress]
  H --> I[Complete job]
  D -.-> J[Toggle days off / slots not offered]
```

### 5.3 Admin flow

Register queue → Approve / Reject / Suspend provider → provider appears or
vanishes from search instantly. Separately: monitor all bookings by status,
block/unblock users, manage categories, resolve complaints (Open → Resolved).

### 5.4 Complaint flow

Customer files complaint against a booking → admin sees it in queue → admin
reviews with provider → sets Open/Resolved → customer is notified.

## 6. Functional Requirements

Priority key: **M** = Must have (MVP), **S** = Should have, **C** = Could have (Phase 2).

### 6.1 Authentication & Permissions

| ID | Pri | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-A1 | M | Register as customer or provider with name, email, password (+ provider: business, category, area) | Duplicate email rejected; password stored only as bcrypt hash |
| FR-A2 | M | Login returns JWT; `GET /auth/me` returns current user + role | Expired/invalid token → `401` |
| FR-A3 | M | Backend role middleware (`customer` / `provider` / `admin`) on every protected route | Wrong role → `403`, tested per endpoint |
| FR-A4 | M | Ownership checks: a booking/review/complaint can be acted on only by its owner (or admin) | Customer A acting on Customer B's booking → `403` |
| FR-A5 | S | Blocked users cannot log in | Admin blocks user → subsequent login `403` |

### 6.2 Service Discovery & Provider Profiles

| ID | Pri | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-D1 | M | Public search by text query (provider/business/service title) | Matches case-insensitively |
| FR-D2 | M | Filters: category, service area, max price, min rating; sort by rating, price low/high, jobs done; pagination | Combinations return correct subset; page size fixed (e.g. 6) |
| FR-D3 | M | Only approved + not suspended providers appear in search/profile | Pending/rejected/suspended → hidden everywhere public |
| FR-D4 | M | Provider profile: bio, experience, areas, response time, services with price + duration, aggregate rating + written reviews | Rating = mean of stored reviews, count matches |
| FR-D5 | S | Availability-aware filter: results free on a chosen date + slot only | Booked/off slots exclude the provider |

### 6.3 Availability & Booking

| ID | Pri | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-B1 | M | Fixed slots only: 09:00 AM, 11:00 AM, 01:00 PM, 03:00 PM, 05:00 PM, 07:00 PM; next 7 days bookable | Past slot/date not bookable |
| FR-B2 | M | Customer books one service from a provider profile with address, phone, optional notes | Booking created in `Requested`; provider notified |
| FR-B3 | M | Provider cannot accept a booking if another Accepted/In-Progress booking exists for same provider + date + slot | Second accept → `409`; holds even for simultaneous requests (DB transaction/unique constraint) |
| FR-B4 | M | Booked and provider-off slots are shown disabled in the slot picker | Customer cannot submit a disabled slot (server re-validates) |
| FR-B5 | S | "Rebook" a completed booking pre-fills service/provider | Creates a fresh `Requested` booking |

### 6.4 Booking Lifecycle

States: `Requested → Accepted → In Progress → Completed`, with `Rejected` and
`Cancelled` as terminal exits.

| ID | Pri | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-L1 | M | Only valid transitions allowed (table in §7) | e.g. `Requested → Completed` → `400` |
| FR-L2 | M | Actor rules: provider accepts/rejects/starts/completes; customer cancels (Requested/Accepted); admin may cancel any non-terminal booking | Wrong actor → `403`; wrong state → `400/409` |
| FR-L3 | M | Every transition appends to status history with timestamp and actor | Timeline visible to both parties |
| FR-L4 | M | Every transition creates a notification for the other party | Notification list updates; mark-all-read works |
| FR-L5 | S | `Requested` bookings auto-expire after a configurable window (e.g. 2 h) if provider does not respond | Expired → `Rejected` with system note; customer notified |
| FR-L6 | S | Provider can reject with a reason; customer can reschedule (new date/slot) while Requested/Accepted | Reason stored and shown to customer |

### 6.5 Reviews, Notifications & Complaints

| ID | Pri | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-R1 | M | Exactly one review per booking, only by its customer, only when `Completed` | Second review → `400/409`; review on non-completed → `400` |
| FR-R2 | M | Review = star rating (1–5) + optional text; appears on provider profile and updates aggregate rating | Rating visible immediately after submit |
| FR-N1 | M | In-app notifications for: booking created/accepted/rejected/status-changed/review submitted/complaint filed/provider pending approval | Unread count correct; read-all clears it |
| FR-C1 | M | Customer can file a complaint linked to a booking (subject + detail) | Admin queue receives it; customer notified |
| FR-C2 | M | Admin resolves/reopens complaints with status | Status change visible to customer |

### 6.6 Provider Dashboard

| ID | Pri | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-P1 | M | Overview: pending/active/completed counts, earnings from completed bookings | Counts match booking data |
| FR-P2 | M | Booking inbox with Accept/Reject → Start → Complete actions per lifecycle | Invalid actions hidden server-side, not just UI |
| FR-P3 | M | Service CRUD: add, edit price/duration, pause (inactive), delete | Paused/deleted services not bookable |
| FR-P4 | M | Availability: toggle days off and slots not offered; live profile preview | Off slots disabled for customers immediately |
| FR-P5 | S | Profile edit: business name, bio, areas, experience; avatar/image upload | Changes reflect on public profile |
| FR-P6 | C | Earnings/jobs chart (last 30 days) | Chart aggregates completed bookings |

### 6.7 Admin Dashboard

| ID | Pri | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-AD1 | M | Provider approvals: approve / reject / suspend | State changes immediately affect public search |
| FR-AD2 | M | User management: list users, block/unblock | Blocked user cannot log in or book |
| FR-AD3 | M | All-bookings monitoring with status filter | Filter by each of the 6 statuses |
| FR-AD4 | M | Complaint resolution queue | Open → Resolved → Reopen supported |
| FR-AD5 | M | Category management: create (name + tagline), list | New category usable in registration/search filters |
| FR-AD6 | S | Platform KPIs: total users/providers/bookings, open complaints, pending approvals | Counts correct vs DB |

### 6.8 UX Requirements

| ID | Pri | Requirement |
|---|---|---|
| FR-U1 | M | Loading skeletons, empty states (with reset action), and error states with retry on every list/detail screen |
| FR-U2 | M | All forms validated client-side **and** server-side (required fields, email format, price > 0, rating 1–5, phone) |
| FR-U3 | M | Responsive layouts for mobile, tablet, desktop; touch-friendly slot picker |
| FR-U4 | S | Toast feedback for every successful/failed mutation |
| FR-U5 | S | Accessible labels, focus states, and sufficient contrast (navy `#0E2A3D` + teal `#07808D` palette) |

## 7. Booking Rules (Business Logic)

### 7.1 Valid transitions

| From | To | Actor |
|---|---|---|
| — | Requested | Customer (creates booking) |
| Requested | Accepted | Provider (own booking) — blocked if slot already Accepted/In Progress |
| Requested | Rejected | Provider (own booking) |
| Requested | Cancelled | Customer (own) or Admin |
| Accepted | In Progress | Provider (own booking) |
| Accepted | Cancelled | Customer (own), Provider (own), or Admin |
| In Progress | Completed | Provider (own booking) |
| Completed / Rejected / Cancelled | — (terminal) | No further transitions |

Current UI constant: `TRANSITIONS` in `src/data.js:12-19`. The backend must re-enforce the same table.

### 7.2 Slot-conflict rule

> For a given provider, date and slot there may be **at most one** booking in
> `Accepted` or `In Progress`. Multiple `Requested` bookings may coexist;
> accepting the first wins, accepting any overlapping one is rejected — even if
> two accept requests arrive simultaneously. Implementation: DB transaction with
> a partial unique index on `(provider_id, date, slot) WHERE status IN ('Accepted','In Progress')`.

### 7.3 Cancellation policy

- Customer may cancel while `Requested` or `Accepted`, free of charge (Pay-after-service model, no payment held).
- Provider may cancel an `Accepted` booking; customer is notified immediately with the slot freed for others.
- `In Progress` bookings cannot be cancelled by either party.
- Every cancellation/rejection records actor, time, and optional reason in status history.

### 7.4 Review rule

One review per booking; booking must be `Completed`; reviewer must be the
booking's customer. Enforced by `UNIQUE(booking_id)` + server checks. Aggregate
provider rating is derived from reviews.

### 7.5 Pricing rule

Booking stores a **price snapshot** of the service price at booking time.
Later price edits by the provider do not change existing bookings. Payment
(taken directly after service in MVP) equals the snapshot price.

## 8. Non-Functional Requirements

| Area | Requirement |
|---|---|
| Security | bcrypt password hashing (cost ≥ 10); JWT with expiry; secret from env only; CORS restricted to frontend origin; rate-limit login; Helmet headers; all inputs validated server-side; no SQL string concatenation (parameterised queries/ORM) |
| Performance | Discovery list < 2 s; DB indexes on `bookings(provider_id, date, slot)`, `providers(category_id, is_approved)`, `reviews(provider_id)` |
| Reliability | Booking accept + history + notification written in one transaction |
| Scalability | Stateless API (JWT) allows multiple instances; file uploads to object storage (Cloudinary/S3) not local disk |
| Accessibility | Semantic HTML, labelled inputs, keyboard-operable slot buttons |
| Maintainability | Layered backend: routes → controllers → services → repositories; shared validation schemas |
| Compatibility | Modern browsers; production build served via CDN/static host |

## 9. Technology Stack (with rationale)

| Layer | Choice | Reason |
|---|---|---|
| Frontend | React (Vite) + custom CSS design system | Already built (`src/`); component model fits dashboards; Tailwind noted as optional in §15 |
| Backend | Node.js + Express.js | JavaScript end-to-end; brief's suggested stack |
| Database | **PostgreSQL** (Neon/Supabase free tier) | Relational integrity: FK + unique constraints directly enforce slot-conflict and one-review rules; transactions for simultaneous accepts. MongoDB possible but constraints/joins are weaker fits. |
| Auth | JWT + bcrypt | Stateless, role claim in token, standard for coursework |
| Validation | Zod (or Joi) shared schemas | One source of truth for API payload validation |
| Files | Multer → Cloudinary | Provider avatar/KYC document upload without local storage |
| Testing | Jest + Supertest; Postman collection | API-only tests for conflicts/permissions without UI |
| Docs | OpenAPI/Swagger or Postman collection | Deliverable required by brief |
| Deploy | Vercel/Netlify (frontend), Render/Railway (backend), Neon (Postgres) | Free tiers, HTTPS, env-based config |

## 10. System Architecture

```mermaid
flowchart TB
  subgraph Clients["Client interfaces (React SPA)"]
    C[Customer UI]
    P[Provider UI]
    A[Admin UI]
  end
  subgraph API["Backend — Node.js / Express"]
    R[REST routes] --> M[Auth + RBAC + ownership middleware]
    M --> S[Service layer<br/>booking lifecycle · slot-conflict guard]
    S --> DB[(PostgreSQL<br/>users · providers · services · availability<br/>bookings · history · reviews<br/>notifications · complaints · categories)]
    S --> N[Notification writer]
    S --> F[File storage<br/>Cloudinary]
  end
  C --> R
  P --> R
  A --> R
  N -.->|read via GET /notifications| C
```

Key points for the architecture diagram deliverable: three interfaces, one API,
auth/permissions as middleware between routes and services, transactional
service layer, database as source of truth, notifications written inside the
same transaction as the triggering event, external file storage.

## 11. Data Model

```mermaid
erDiagram
  USERS ||--o| PROVIDER_PROFILES : "provider owns"
  USERS ||--o{ BOOKINGS : "customer books"
  USERS ||--o{ NOTIFICATIONS : receives
  USERS ||--o{ COMPLAINTS : files
  CATEGORIES ||--o{ PROVIDER_PROFILES : categorizes
  PROVIDER_PROFILES ||--o{ SERVICES : offers
  PROVIDER_PROFILES ||--o{ AVAILABILITY : sets
  PROVIDER_PROFILES ||--o{ AREAS_SERVED : covers
  PROVIDER_PROFILES ||--o{ BOOKINGS : "provider booked"
  SERVICES ||--o{ BOOKINGS : "booked service"
  BOOKINGS ||--o{ BOOKING_STATUS_HISTORY : "audit trail"
  BOOKINGS ||--o| REVIEWS : "one review"
  BOOKINGS ||--o{ COMPLAINTS : "may be disputed"

  USERS {
    uuid id PK
    string name
    string email UK
    string password_hash
    string phone
    string role "customer|provider|admin"
    boolean is_active
    timestamp created_at
  }
  PROVIDER_PROFILES {
    uuid id PK
    uuid user_id FK UK
    uuid category_id FK
    string business_name
    text bio
    int experience_years
    boolean is_approved
    boolean is_verified
    boolean is_suspended
    string avatar_url
    string document_url
  }
  SERVICES {
    uuid id PK
    uuid provider_id FK
    string title
    text description
    int price
    int duration_mins
    boolean is_active
  }
  AVAILABILITY {
    uuid id PK
    uuid provider_id FK
    int day_of_week "0-6 weekly template"
    string slot
    boolean is_available
  }
  BOOKINGS {
    uuid id PK
    uuid customer_id FK
    uuid provider_id FK
    uuid service_id FK
    date date
    string slot
    string status "Requested|Accepted|In Progress|Completed|Rejected|Cancelled"
    int price_snapshot
    text address
    text notes
    text reject_reason
    timestamp created_at
  }
  BOOKING_STATUS_HISTORY {
    uuid id PK
    uuid booking_id FK
    string from_status
    string to_status
    uuid changed_by FK
    timestamp changed_at
  }
  REVIEWS {
    uuid id PK
    uuid booking_id FK UK
    uuid provider_id FK
    uuid customer_id FK
    int rating "1-5"
    text comment
  }
  NOTIFICATIONS {
    uuid id PK
    uuid user_id FK
    string title
    text message
    boolean is_read
    timestamp created_at
  }
  COMPLAINTS {
    uuid id PK
    uuid booking_id FK
    uuid customer_id FK
    string subject
    text detail
    string status "Open|Resolved"
    text admin_note
  }
  CATEGORIES {
    uuid id PK
    string name UK
    string tagline
    string image_url
  }
```

Integrity rules enforced by the DB: unique email, unique review-per-booking,
partial unique index for accepted slots (§7.2), FK cascades restricted
(providers with bookings cannot be hard-deleted, only suspended).

## 12. API Specification (Overview)

Base: `/api`. All errors: `{ "error": { "code": "...", "message": "..." } }` with proper HTTP status. Auth header: `Authorization: Bearer <JWT>` where required.

| Method & path | Auth | Description |
|---|---|---|
| `POST /auth/register` | public | Register customer/provider |
| `POST /auth/login` | public | Login → JWT |
| `GET /auth/me` | any | Current user profile + role |
| `GET /providers?search=&category=&area=&maxPrice=&minRating=&sort=&page=` | public | Discovery (approved only) |
| `GET /providers/:id` | public | Profile + services + reviews + availability for next 7 days |
| `PATCH /providers/me` | provider | Edit own profile/areas/upload avatar |
| `POST/PUT/DELETE /providers/me/services[/:id]` | provider | Service CRUD |
| `PUT /providers/me/availability` | provider | Day-off / slot-off toggles |
| `POST /bookings` | customer | Create booking (`Requested`), price snapshot |
| `GET /bookings?status=` | customer/provider/admin | Own bookings (or all for admin) |
| `PATCH /bookings/:id/status` | per §7.1 | Transition with conflict + history + notification, transactional |
| `POST /reviews` | customer (owner) | One review per Completed booking |
| `GET /notifications` · `PATCH /notifications/read-all` | any | List / mark read |
| `POST /complaints` | customer | File complaint on own booking |
| `GET /admin/*` | admin | Provider approve/reject/suspend, users block/unblock, bookings monitor, complaints resolve, categories CRUD, KPIs |

Full request/response schemas will be published as a Postman collection and/or
OpenAPI doc (deliverable).

## 13. Notification Events

| Event | Recipient |
|---|---|
| Booking created | Provider |
| Booking Accepted / Rejected / Cancelled | Customer |
| Moved to In Progress / Completed | Customer |
| Review submitted | Provider |
| Complaint filed / resolved | Admin / Customer |
| New provider awaiting approval | Admin |

## 14. Scope Phasing

**Phase 1 — MVP (this submission):** §6 requirements marked M, Pay-after-service,
in-app notifications, file upload for provider documents.

**Phase 2 — Extensions (only after Phase 1 is deployed and tested):**

1. Online payments (Razorpay test mode) + optional refund on cancellation.
2. Email notifications (Nodemailer) mirroring in-app events.
3. "On the way" status + map view (Leaflet/Google Maps) and distance-based sort.
4. Customer↔provider booking chat (Socket.IO).
5. Requested-booking auto-expiry, saved addresses, favourites, promo codes, recurring/AMC plans.

## 15. Current Implementation Status (traceability)

| Area | Frontend (done) | Backend (to build) |
|---|---|---|
| Landing, discovery, filters, pagination | ✅ `src/pages/Home.jsx`, `src/pages/Discover.jsx` | Wire to `GET /providers` |
| Provider profile + slot picker | ✅ `src/pages/ProviderDetail.jsx` (7 days × 6 slots, `src/data.js:7`,`:104`) | Availability API + server revalidation |
| Auth UI + role dashboards guard | ✅ `src/pages/Auth.jsx`, guard in `src/App.jsx:210` | JWT + bcrypt + middleware (FR-A1–A4) |
| Customer dashboard + cancel + review + complaint | ✅ `src/pages/CustomerDashboard.jsx` | Bookings/reviews/complaints APIs |
| Provider dashboard: bookings, services, availability | ✅ `src/pages/ProviderDashboard.jsx` | Transactional lifecycle (FR-B3, FR-L1–L3) |
| Admin: approvals, users, categories, complaints, monitoring | ✅ `src/pages/AdminDashboard.jsx` | `/admin/*` APIs |
| Notifications UI | ✅ navbar dropdown, `src/App.jsx:70-85` | Notifications table + writer in transactions |
| Persistence | `localStorage` demo store (`src/App.jsx:15-52`) | **PostgreSQL — source of truth** |

Known deliberate gap: client-side rules (transitions, slot conflict, one-review)
are duplicated server-side in Phase 1; the server copy is authoritative.

## 16. Testing Plan

| ID | Scenario | Expected |
|---|---|---|
| TC-01 | Register + login as each role | JWT issued; `/auth/me` returns correct role |
| TC-02 | Customer calls provider-only endpoint | `403` |
| TC-03 | Customer A cancels Customer B's booking | `403` |
| TC-04 | `Requested → Completed` transition | `400` invalid transition |
| TC-05 | Two simultaneous Accepts, same provider/date/slot | Exactly one succeeds; other `409` |
| TC-06 | Accept overlapping an existing Accepted slot | `409` |
| TC-07 | Review a non-Completed booking | `400` |
| TC-08 | Second review on same booking | `400/409` (unique constraint) |
| TC-09 | Pending/suspended provider in search | Absent from `GET /providers` |
| TC-10 | Book a past slot / provider-off slot | `400` |
| TC-11 | Price edit after booking | Existing booking price unchanged |
| TC-12 | Blocked user login | `403` |
| TC-13 | Complaint lifecycle Open → Resolved | Customer notified, status persisted |
| TC-14 | Discovery filters combined (category+area+maxPrice+minRating) | Correct subset + pagination |

Tools: Jest + Supertest for API tests (TC-02–TC-12 automated), Postman for
manual verification, manual responsive checks at 360/768/1280 px.

## 17. Deployment Plan

| Piece | Host | Notes |
|---|---|---|
| Frontend | Vercel / Netlify | Build `npm run build` → static dist; env `VITE_API_URL` |
| Backend | Render / Railway | Forever-running Node process; env `DATABASE_URL`, `JWT_SECRET`, `CLOUDINARY_*`, `CORS_ORIGIN` |
| Database | Neon (Postgres) | Migrations run on deploy; seed script for demo accounts/data |
| Repo | GitHub | `main` protected; feature branches per sprint; PR review before merge |

## 18. Milestones & Timeline

Aligned to the brief's 2-day review cycle:

| Sprint | Deliverable |
|---|---|
| Sprint 0 (done) | Frontend MVP with demo data — PRD (this document) |
| Sprint 1 | Postgres schema + migrations; Auth (register/login/me, bcrypt, JWT); RBAC + ownership middleware; Providers/Services/Availability APIs; Postman collection v1 |
| Sprint 2 | Bookings API with transactional slot-conflict guard + lifecycle + history + notifications; Reviews + Complaints APIs; automated tests TC-02–TC-12 |
| Sprint 3 | Admin APIs + KPIs; file upload; frontend migrated from `localStorage` to real APIs (React Router URLs if time permits) |
| Sprint 4 | Deployment (frontend + backend + DB); OpenAPI/Postman final; ER + architecture diagrams; test report; demo video script & recording |

## 19. Risks, Assumptions & Dependencies

| Item | Impact / mitigation |
|---|---|
| Simultaneous-accept race is the hardest requirement | Mitigate with partial unique index + transaction (§7.2); test TC-05 early in Sprint 2 |
| Scope creep into payments/chat/maps | Phase 2 only (§14); MVP must deploy first |
| Free-tier hosting cold starts | Acceptable for demo; document in setup guide; keep seed script one command |
| Provider KYC documents are sensitive | Store in Cloudinary with admin-only signed access; never expose URLs publicly for documents |
| Assumption: one provider = one account; one service per booking; fixed 6 slots/day; Pay-after-service | Matches brief's initial scope; revisit only in Phase 2 |
| Dependency: Cloudinary + Neon accounts in Sprint 1 | Create in week 0 of backend work |

## 20. Open Questions for Mentor Review

1. Approve PostgreSQL over MongoDB for constraint enforcement (§9)?
2. Cancellation/expiry windows: customer cancel free while Requested/Accepted; provider non-response expiry at 2 hours — acceptable defaults?
3. Is Tailwind migration expected, or is the current custom CSS design system acceptable if documented?
4. Admin KPI chart (FR-P6/FR-AD6): in scope for MVP, or Phase 2?

## 21. Final Deliverables Checklist

- [ ] Deployed website (frontend + backend URLs)
- [ ] GitHub repository with setup guide (`.env.example`, seed + run commands)
- [ ] API documentation (Postman collection / OpenAPI)
- [ ] Database schema (this §11 + migration files)
- [ ] Project report & architecture diagram (§10)
- [ ] Test results (TC-01–TC-14 evidence)
- [ ] Demo video (all three roles, end-to-end booking lifecycle)

---

*Version history: v1.0 — initial PRD for first mentor review, based on the
DevNest.code ServeEase brief and the implemented frontend in `README.md:29-56`.*
