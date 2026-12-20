# KrishiHaat — Farm-to-Home Harvest Pre-Order Platform

**Live Client:** `https://krishi-hat-client.vercel.app`  
**Live API:** `https://krishi-hat-server.vercel.app`  
**Server repository:** `https://github.com/immoktarulislam/krishi-hat-server`

KrishiHaat is a full-stack, role-based pre-order marketplace where verified farmer groups (Operators) list an upcoming harvest before it is picked, city buyers pre-order in kilograms and pay online through **Stripe Checkout**, and the Admin manages crops, verifies operators and monitors platform analytics.

## Demo Accounts

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| Admin | `admin@krishihaat.com` | `Admin@1234` | Full admin dashboard |
| Operator (verified) | `barind@krishihaat.com` | `Operator@1234` | Barind Mango Growers |
| Operator (verified) | `sundarban@krishihaat.com` | `Operator@1234` | Sundarban Natural Collectors |
| Operator (unverified) | `pending@krishihaat.com` | `Operator@1234` | Shows verification banner |
| User (Buyer) | `buyer@krishihaat.com` | `Buyer@1234` | Has seeded paid orders |

## Tech Stack & Packages

**Client (`/client`)** — Next.js 15 (App Router), React 19, Tailwind CSS 3, JavaScript
- `next`, `react`, `react-dom`
- `better-auth` (email/password + Google OAuth session)
- `framer-motion` (hero and card animations)
- `recharts` (admin revenue-by-category chart)
- `sonner` (toasts), `lucide-react` (icons), `jspdf` (PDF invoice)
- `tailwindcss`, `postcss`, `autoprefixer`

**Server (`/server`)** — Node.js, Express 4 (modular feature-based), MongoDB + Mongoose
- `express`, `cors`, `dotenv`
- `mongoose`, `better-auth` + MongoDB adapter
- `jsonwebtoken` (JWT role-based auth)
- `stripe` (Checkout Sessions + webhook signature verification)
- `nodemon` (dev), `mongodb-memory-server` (zero-config local demo mode)

**External services**
- BetterAuth — authentication, MongoDB adapter, additional fields, Google OAuth
- Stripe — hosted Checkout payment, test/live modes, webhook confirmation
- Google Gemini — AI features, called server-side only

## Features

### Public
- Responsive navbar/footer, animated home page with latest open harvests, categories and operator CTA.
- **Harvest Batches (`/batches`)**: server-side search (title/crop), category & district filters, sort (price, harvest date), server-side pagination, URL-persisted filters, skeletons, sold-out badges.
- **Batch Details (`/batches/[id]`)**: availability progress, operator summary, live price summary, role/availability/date gating, custom 404.
- **AI Harvest Assistant (`/ai`)**: logged-in buyer chat grounded in live open-batch data via Gemini (key server-side only).
- About, Login, Register (role selection, 64 districts), Stripe payment success/fail/cancel pages.

### User (Buyer)
- Overview stats, My Orders with status filter, Payment History, PDF invoice, order tracking badges.

### Operator (Farmer group)
- Verification banner until admin-approved; Add Batch blocked for unverified operators.
- Add Batch with **AI Describe** and **AI Price**.
- My Batches: edit while open, delete only without confirmed orders, status transitions `open → dispatched → delivered`, cancel batch (`refund_pending` for paid orders), buyer list per batch.
- Operator stats via MongoDB aggregation (`$match`, `$group`, `$sum`).

### Admin
- Analytics cards + Recharts revenue-by-category chart from aggregation pipelines; pending operator count.
- Crops CRUD (delete blocked when used by a batch; activate/deactivate).
- Users list with role filter, verify/unverify operators.
- Read-only all batches, transactions with status filter and valid revenue total.

### Auth, Security & Business Rules
- BetterAuth with MongoDB adapter; additional fields `role`, `phone`, `district`, `address`, `farmName`, `isVerified`.
- Public signup can create only `user` or `operator` (never `admin`); new operators start unverified.
- JWT (`Authorization: Bearer`) minted for the active BetterAuth session; `verifyToken`, `verifyUser`, `verifyOperator`, `verifyAdmin` middlewares (401/403).
- All totals calculated on the server; quantity must be a whole number ≥ min order and ≤ available kg.
- **No overselling**: stock is reduced with one atomic conditional `findOneAndUpdate`. If it fails after a valid payment, the order becomes `cancelled` / `refund_pending` and the VALID payment record is retained.
- 5 own collections: `crops`, `batches`, `orders`, `payments` + BetterAuth `user` (plus its auth collections).
- Secrets live only in env files; Gemini and Stripe secret keys never reach the browser.

### AI Features (Google Gemini, server module `modules/ai`)
1. **Harvest Assistant** (`POST /api/ai/assistant`, buyers) — recommends from live open batches.
2. **AI Batch Description Writer** (`POST /api/ai/describe`, operators).
3. **AI Price Suggestion** (`POST /api/ai/price`, operators) — fair BDT/kg from current open prices.

If `GEMINI_API_KEY` is missing the server returns a friendly 503 message.

## Stripe Payment Flow

1. Buyer submits the pre-order form → `POST /api/orders` validates the batch and recalculates the total on the server.
2. Server creates a **Stripe Checkout Session** (`lib/stripe.js`) with `orderId`, `tranId`, `buyerEmail` metadata and returns `gatewayUrl` (hosted Stripe page).
3. Buyer pays on Stripe with any test card (`4242 4242 4242 4242`, any future expiry/CVC).
4. Stripe redirects to `/payment/success?session_id=...&tranId=...`; the client calls `GET /api/payments/stripe/verify?session_id=...`.
5. Server retrieves the session from Stripe, verifies `payment_status === 'paid'`, amount and currency, writes a `VALID` record to the **payments** collection, atomically decrements `availableKg`, and sets the order to `confirmed` / `paid`.
6. The same finalizer is exposed through `POST /api/payments/stripe/webhook` (raw body + signature) for production reliability. Both paths are idempotent.
7. Cancelled checkout is marked `failed` / `CANCELLED` via `POST /api/payments/stripe/cancel`.

## Project Structure

```
krishi-hat/
├── client/                  # Next.js App Router frontend
│   ├── app/(main)/          # public pages, auth, payment result pages
│   ├── app/dashboard/       # role-protected dashboard layout + pages
│   ├── components/          # Navbar, Footer, BatchCard, DashboardShell, BatchForm, ui
│   └── lib/                 # api client, auth client, constants, utils
└── server/                  # Express API (modular)
    ├── api/index.js         # Vercel serverless entry
    ├── vercel.json          # rewrites all paths to the Express app
    └── src/
        ├── config/          # db, BetterAuth
        ├── lib/             # jwt, stripe, db helpers, http helpers
        ├── middleware/      # verifyToken / verifyUser / verifyOperator / verifyAdmin
        ├── modules/         # crop, batch, order, payment, ai, operator, admin, user
        └── seed.js          # 8 crops, 13 batches, orders/payments
```

## Local Setup

### 1. Server
```bash
cd server
npm install
npm run dev
```
API runs at `http://localhost:5000`. Copy `server/.env.example` to `server/.env` and fill values. For a zero-config local database set `USE_MEMORY_DB=true` (auto-seeds); for Atlas set `MONGO_URI` and `USE_MEMORY_DB=false`.

Seed a real database once:
```bash
npm run seed -- --force
```

### 2. Client
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:3000`. `client/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_AUTH=true
```

### 3. Stripe
Add to `server/.env`:
```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_CURRENCY=bdt
```
For local webhook forwarding: `stripe listen --forward-to localhost:5000/api/payments/stripe/webhook` and copy the printed `whsec_...` into `.env`. The success-page verify endpoint works even without a webhook, so payments still reach MongoDB in local development.

### 4. Google Login
1. Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client (Web).
2. Authorized JavaScript origin: `http://localhost:3000` and the deployed client URL.
3. Authorized redirect URI: `http://localhost:5000/api/auth/callback/google` and `https://<server-domain>/api/auth/callback/google`.
4. Put `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` in `server/.env`, set `NEXT_PUBLIC_GOOGLE_AUTH=true` in `client/.env.local`.

### 5. AI
```env
GEMINI_API_KEY=your_key
GEMINI_MODEL=gemini-3.8-flash
```

## Seed Data
- 8 crops: Mango, Lychee, Chinigura Rice, Sundarbans Honey, Padma Hilsa, Bogura Potato, Sylhet Pineapple, Natore Green Chili.
- 13 harvest batches (open, sold out, dispatched, delivered, cancelled).
- 13 orders + payments (12 VALID, 1 FAILED).
- 5 accounts: admin, 2 verified operators, 1 unverified operator, 1 buyer.

## Deployment (Vercel)

Both apps deploy independently to Vercel from this repository.

### Server project
- Root Directory: `server`
- Framework Preset: Other
- `server/vercel.json` rewrites every path to `server/api/index.js`, which exports the Express app; MongoDB connects once per warm instance.
- Environment variables:
```env
NODE_ENV=production
CLIENT_URL=https://<client-domain>
SERVER_URL=https://<server-domain>
ALLOWED_ORIGINS=https://<client-domain>
MONGO_URI=mongodb+srv://...
MONGODB_DB=krishihaat
USE_MEMORY_DB=false
BETTER_AUTH_SECRET=<long-random>
BETTER_AUTH_URL=https://<server-domain>
JWT_SECRET=<same-long-random>
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
STRIPE_SECRET_KEY=sk_test_... or sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_CURRENCY=bdt
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.8-flash
```

### Client project
- Root Directory: `client`
- Environment variables:
```env
NEXT_PUBLIC_API_URL=https://<server-domain>
NEXT_PUBLIC_SITE_URL=https://<client-domain>
NEXT_PUBLIC_GOOGLE_AUTH=true
```

### Post-deploy checklist
1. Add the deployed client origin to `CLIENT_URL` / `ALLOWED_ORIGINS` and the deployed server callback to Google OAuth redirect URIs, then redeploy.
2. Register the Stripe webhook endpoint `https://<server-domain>/api/payments/stripe/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.
3. Verify `GET https://<server-domain>/api/health`.
4. Log in with each demo account and test browse/filter/paginate, pre-order → Stripe success, operator batch CRUD, admin analytics/crops/verification.
5. Update the live URLs at the top of this README.

## GitHub

```bash
git init
git add .
git commit -m "feat: KrishiHaat full-stack marketplace with Stripe and Google login"
git branch -M main
git remote add origin https://github.com/<username>/krishi-hat.git
git push -u origin main
```
`.env`, `.env.local`, `node_modules`, `.next` and build output are git-ignored; only `.env.example` files are committed.
