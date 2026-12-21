# SUNRICH AQUA — Distributor Ordering App

A mobile-first B2B ordering app for SUNRICH AQUA water distributors in Andhra
Pradesh. Distributors request stock by case count, the factory calls back with
pricing, and the admin dashboard tracks every order from quote to delivery.

Built with Next.js 16 (App Router), React 19, Tailwind CSS 4, framer-motion,
lucide-react and Supabase. The v2 redesign gives the customer flow a
gradient/glass visual system with motion throughout, and turns the admin side
into a dark, console-style Command Center.

## Live demo

A deployment of this app (running in demo mode with sample data) is live at
**https://sunrich-aqua-v5m6.zai-ai.site** — the preview URL can change when the
app is redeployed. The admin Command Center is at `/admin`; its PIN is supplied
through the `ADMIN_PIN` environment variable at deploy time, so it is not
published here.

## Screenshots

| Landing | Order grid |
| --- | --- |
| ![Landing](docs/screenshots/01-landing.png) | ![Order grid](docs/screenshots/03-order-filled.png) |
| ![Checkout](docs/screenshots/04-checkout.png) | ![Success](docs/screenshots/05-success.png) |
| ![Complaints](docs/screenshots/06-complaints.png) | ![Admin login](docs/screenshots/07-admin-login.png) |

**Admin Command Center (desktop)**

![Admin dashboard](docs/screenshots/08-admin-dashboard.png)

![Admin complaints tab](docs/screenshots/09-admin-complaints.png)

## Pages

| Route | What it does |
| --- | --- |
| `/` | Landing page for distributors |
| `/order` | Selection grid — 200ml, 500ml, 1L, 1L SCR (cases) |
| `/checkout` | Contact details + district/town dropdowns, submits the quote request |
| `/success` | Order confirmation |
| `/admin` | PIN-protected Command Center: orders, statuses, complaints, live updates |
| `/complaints` | Distributors raise delivery/stock complaints |

## Two ways to run

### Demo mode (zero setup)

No configuration needed. Without Supabase keys the app runs entirely on a
server-side in-memory store seeded with sample data — orders, complaints and
status updates all work. Data resets when the dev server restarts.

```bash
npm install
npm run dev
```

Admin access in demo mode: `/admin`, PIN `2756` (the default; see below).

### Live mode (real Supabase project)

1. Create the tables and policies: run `supabase/schema.sql` in the Supabase
   SQL editor. It creates `orders` and `complaints`, enables row level
   security, allows anyone to *insert* orders/complaints, and restricts
   reads/updates to authenticated staff.
2. Copy `.env.example` to `.env.local` and fill in:

   | Variable | Purpose |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Your project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key (used for inserts) |
   | `SUPABASE_SERVICE_ROLE_KEY` | Optional but recommended — lets the server-side admin API read/update despite strict RLS. Server-only, never exposed to the browser. |
   | `ADMIN_PIN` | Admin dashboard PIN. **Change the default `2756`.** |
   | `ADMIN_SESSION_SECRET` | Any long random string used to sign the admin session cookie. |

3. Restart the dev server. The admin dashboard badge switches from
   "Demo Data" to "Supabase".

## Security model (what changed and why)

- **Admin PIN is verified server-side.** The old dashboard hardcoded the PIN
  in client JavaScript; anyone could read it from the bundle. Now the PIN
  lives in an env var, is checked by `/api/admin/login`, and success issues an
  HttpOnly, HMAC-signed session cookie that every `/api/admin/*` route
  verifies.
- **All database access goes through API routes.** The browser never talks to
  Supabase directly. Inputs are re-validated and totals recomputed on the
  server, so a crafted request cannot invent products or quantities.
- **Row level security** is documented in `supabase/schema.sql`: public
  insert-only for orders/complaints; reads and updates reserved for staff
  (service-role key on the server, or Supabase Auth sign-in for staff).

## Other fixes in this version

- Checkout no longer crashes on a malformed/stale order link (safe JSON parse
  plus an "empty order" guide-back screen).
- The email field is now actually saved with the order.
- Indian mobile numbers are validated (10 digits, starts 6-9) on both client
  and server, with inline errors instead of `alert()`.
- Orders can be moved through their lifecycle (Quote Requested, Contacted,
  Confirmed, Delivered, Cancelled) from the dashboard.
- Complaints are visible in the dashboard and can include contact details;
  previously they were written to the database and never read back.
- Dashboard stats fixed: Queue Depth counts open orders, Cases Today sums
  today's volume, Last Order shows the newest order time (was render time).
- Dashboard refreshes every 5 seconds and plays a chime when a new order
  arrives (Web Audio — no external audio file).
- Valid HTML: navigation links no longer nest a `<button>` inside an `<a>`.
- Page metadata and README updated; mojibake artifacts removed.

## Project structure

```
src/
  app/
    page.js                 landing
    order/                  product grid
    checkout/               review + submit quote request
    success/                confirmation
    complaints/             raise a complaint
    admin/                  PIN login + dashboard (orders/complaints tabs)
    api/
      orders/               POST — public order submission (validated)
      complaints/           POST — public complaint submission (validated)
      admin/login|logout|session/   PIN auth + signed session cookie
      admin/orders/         GET/PATCH — admin-only
      admin/complaints/     GET — admin-only
  lib/
    server-data.js          picks mock vs Supabase backend (server)
    mock-db.js              in-memory demo store with seed data (server)
    admin-auth.js           PIN check + HMAC session tokens (server)
    supabase.js             guarded browser client (optional/future use)
    products.js, districts.js, order-status.js   shared constants
supabase/schema.sql         tables + RLS policies + realtime
```

## Deploy on Vercel

Push the repo to GitHub and import it at vercel.com. Add the environment
variables from the table above in the project settings, then deploy. Set
`ADMIN_PIN` and `ADMIN_SESSION_SECRET` before going live.
