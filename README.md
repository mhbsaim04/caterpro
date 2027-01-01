# CaterPro

**CaterPro** is a centralized catering marketplace and event-management platform for Bangladesh. Customers discover and compare verified catering packages, submit booking requests, and pay securely **after** their event is delivered — all in BDT via SSLCommerz (bKash, Nagad, cards, bank).

## Live URLs

| Service | URL |
| --- | --- |
| Frontend (web app) | https://caterpro-beryl.vercel.app |
| Backend API | https://caterpro-server-roan.vercel.app |


## Purpose

Booking catering for weddings, birthdays, corporate meetings, and family gatherings is fragmented: customers must contact multiple businesses to compare packages, discuss menus, negotiate prices, and confirm availability — while caterers juggle inquiries, schedules, and payments manually. CaterPro centralizes this:

- Customers explore/compare fixed-price packages and book in minutes
- Catering managers run packages, menus, events, and revenue from one dashboard
- Admins oversee users, managers, categories, bookings, and transactions
- Transparent per-person pricing; payment only after service completion

## How it works

1. **Explore** verified packages by category, search, price range, and guest count.
2. **Submit a booking request** with event date, location, guests, and requirements. The backend calculates the total from the package’s fixed per-person price — the frontend cannot change it.
3. The manager **accepts** (Confirmed) or rejects. No payment is taken upfront.
4. Manager prepares → service in progress → marks the event **Completed**.
5. Customer **pays in full** via SSLCommerz; the backend verifies the payment server-side and marks it **Paid**.
6. Customer leaves a **verified review**; managers/admins see the revenue in their dashboards.

## Key features

- **Marketplace** — live package catalog with search, category/guest/price filters, sorting, pagination, and a full details page (gallery, complete menu items with descriptions/categories/images, caterer info, instant quotation)
- **Role-based dashboards** (Better Auth + RBAC)
  - Customer: `/dashboard/customer` — overview stats, explore packages, my bookings incl. payment history, booking tracking, profile editing
  - Manager: `/dashboard/manager` — overview/revenue stats, package CRUD with in-package menu-item editor (add/edit/remove dishes), booking requests, confirmed-events workflow, **event calendar**, payments & revenue, business profile
  - Admin: `/dashboard/admin` — platform stats, manager applications & accounts, customer management with role changes, all-packages moderation, category CRUD, all bookings with filters, transaction monitoring with refunds
- **Payments (SSLCommerz)** — pay-after-completion model, unique transaction IDs, server-side validation + IPN, Pending/Paid/Failed/Refunded statuses, duplicate-payment protection, admin refunds
- **AI Catering Assistant** — Gemini-powered chat widget (backend-streamed, key server-side) that extracts event type/guests/budget/preferences, matches **real** packages from MongoDB (never invents prices), suggests menu combinations, and answers booking/payment FAQs
- **PDF quotation download** for approved bookings
- **Email notifications** — booking submitted, quotation confirmed, event completed (payment unlocked), payment completed (customer + manager)
- **Image uploads** — drag-&-drop package images via ImgBB (proxied through the backend so the API key stays secret)
- **Authentication** — email/password + Google sign-in; self-registration is always Customer; managers are created only via admin-approved applications; only the two configured platform admins hold the Admin role

## Tech stack

- **Frontend:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui (Base UI) · Motion
- **Backend:** Node.js (ESM) · Express 5 · MongoDB (official driver) · Better Auth (Mongo adapter + JWT)
- **Payments:** SSLCommerz (`sslcommerz-lts`) · **AI:** Google Gemini (`@google/genai`, streaming) · **Mail:** Nodemailer (SMTP) · **Images:** ImgBB · **PDF:** jsPDF
- **Hosting:** Vercel (frontend + backend serverless via `api/index.js`), MongoDB Atlas

## npm packages

### Frontend (`caterpro/package.json`)

| Package | Purpose |
| --- | --- |
| `next` | React framework (App Router, SSR/API routes) |
| `react` / `react-dom` | UI runtime |
| `better-auth` | Authentication (also `@better-auth/mongo-adapter`) |
| `mongodb` | MongoDB driver (auth database + manager-applications API) |
| `motion` | Animations (fade/slide, hover, chat panel, counters) |
| `jspdf` | Client-side quotation PDF generation |
| `lucide-react` | Icons |
| `@base-ui/react` | Accessible UI primitives (shadcn/ui base) |
| `class-variance-authority`, `cn`, `shadcn`, `tw-animate-css` | Styling utilities |
| `next-themes` | Dark/light theming |
| `sslcommerz-lts` | Listed in frontend deps (payments are executed by the backend) |

Dev: `typescript`, `eslint` (+ `eslint-config-next`), `prettier` (+ Tailwind plugin), `@tailwindcss/postcss`, `@types/node`, `@types/react`, `@types/react-dom`.

### Backend (`caterpro-backend-server/package.json`)

| Package | Purpose |
| --- | --- |
| `express` | HTTP API server |
| `mongodb` | MongoDB driver (packages, bookings, transactions, notifications…) |
| `better-auth` + `@better-auth/mongo-adapter` | Auth sessions/JWT verification |
| `jose` | JWT verification (JWKS) for Bearer tokens |
| `sslcommerz-lts` | Payment initiation, validation, refund APIs |
| `@google/genai` | Gemini streaming chat + requirement extraction |
| `nodemailer` | Transactional email notifications |
| `multer` | Multipart image-upload handling (→ ImgBB) |
| `cors`, `dotenv` | CORS (credentialed, frontend origin) and env loading |

## Project structure

```
caterpro/                      # Frontend (Next.js)
  app/                         # Routes: /, /packages, /packages/[id], /login, /register,
                               #   /dashboard/{customer,manager,admin}/…, /bookings/[id],
                               #   /payment/success, /about, /contact …
  components/                  # Navbar, package cards, dashboards, AI chat widget, calendar…
  lib/                         # auth.ts, auth-client.ts, api-client (JWT), data provider, PDF…
caterpro-backend-server/       # Backend (Express API, deployed separately)
  index.js                     # All REST endpoints + lazy DB bootstrap; exports the app
  api/index.js                 # Vercel serverless entry (re-exports the app)
  auth.js / auth-middleware.js # Better Auth config; JWT + cookie session guard, RBAC
  db.js                        # Mongo connection + indexes
  payments.js                  # SSLCommerz init/verify/refund logic
  ai.js                        # Gemini assistant (extraction → DB match → stream)
  mailer.js                    # Email notifications (SMTP, log-only fallback)
  admins.js                    # Bootstrap of the two configured platform admins
```

## Local development

Prerequisites: Node.js 20+, a MongoDB database (Atlas or local), and the env vars below.

```bash
# 1) Backend (terminal 1)
cd caterpro-backend-server
npm install
npm run dev          # node --watch index.js → http://localhost:5000

# 2) Frontend (terminal 2)
cd caterpro
npm install
npm run dev          # http://localhost:3000
```

