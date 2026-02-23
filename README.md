# ZolSport — חנות ספורט ישראלית 🏃

חנות ספורט מלאה עם ממשק עברי (RTL), ניהול מלאי, סל קניות חי ותשלום מאובטח דרך Stripe.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14+ (App Router), TypeScript, TailwindCSS, shadcn/ui |
| Backend API | Fastify, TypeScript, tsx |
| Database | Supabase Postgres + Prisma ORM |
| Payments | Stripe (test mode) |
| State | Zustand (cart) |
| Monorepo | pnpm workspaces |

---

## Prerequisites

- **Node.js** 18+
- **pnpm** 8+ — `npm install -g pnpm`
- A **Supabase** account (free tier works) — [supabase.com](https://supabase.com)
- A **Stripe** account (test mode) — [stripe.com](https://stripe.com)

---

## 1 · Supabase Setup (No Docker Required)

### 1.1 Create a Supabase Project

1. Go to [app.supabase.com](https://app.supabase.com) → **New project**
2. Choose a name (e.g. `zolsport`), set a strong database password, choose your region
3. Wait ~2 minutes for provisioning

### 1.2 Get Your Connection Strings

In the Supabase dashboard → **Settings → Database**:

| Variable | Where to find |
|----------|--------------|
| `DATABASE_URL` | **Connection pooling** → Mode: **Transaction** → copy the URI, append `?pgbouncer=true&connection_limit=1` |
| `DIRECT_URL` | **Connection string** (direct, not pooled) — URI starting with `postgresql://postgres:...` |

> **Why two URLs?** Prisma Migrate needs a direct connection; the app uses the pooled connection for performance.

### 1.3 Get API Keys

In Supabase → **Settings → API**:

| Variable | Where to find |
|----------|--------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL (e.g. `https://xyz.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` / `public` key |
| `SUPABASE_SERVICE_ROLE_KEY` | `service_role` key (**keep this secret — server only**) |

### 1.4 Create Storage Bucket

1. Supabase dashboard → **Storage** → **New bucket**
2. Name: `product-images`
3. **Public bucket**: ✅ (toggle on for MVP — images are served publicly)
4. Click **Create bucket**

---

## 2 · Environment Variables

### API (`apps/api/.env`)

```env
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1
DIRECT_URL=postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres

SUPABASE_URL=https://[ref].supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

JWT_SECRET=generate-with-openssl-rand-hex-32

STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...   # See section 5

PORT=4000
FRONTEND_URL=http://localhost:3000

# Optional email (console fallback if not set)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=noreply@zolsport.co.il
```

### Web (`apps/web/.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=https://[ref].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...

NEXT_PUBLIC_API_URL=http://localhost:4000

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

NEXT_PUBLIC_GA4_ID=          # Optional — Google Analytics 4
NEXT_PUBLIC_WHATSAPP_NUMBER=972501234567
NEXT_PUBLIC_WHATSAPP_PREFILL_TEXT=שלום, אשמח לקבל פרטים על המוצרים שלכם
```

> **JWT_SECRET** — generate securely: `openssl rand -hex 32`

---

## 3 · Local Development

```bash
# 1. Clone / enter project
cd ecommerce_site_Claude

# 2. Install all workspace dependencies
pnpm install

# 3. Copy env files and fill in your values
cp .env.example apps/api/.env
cp .env.example apps/web/.env.local
# Then edit both files with your actual credentials

# 4. Run database migrations (creates all tables)
pnpm db:migrate

# 5. Seed database (admin user + 4 categories + 6 brands + 20 products)
pnpm db:seed

# 6. Start both apps in parallel
pnpm dev
```

- **Frontend**: http://localhost:3000
- **API**: http://localhost:4000
- **API Health**: http://localhost:4000/health

---

## 4 · Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@zolsport.co.il` | `Admin123!` |

Admin dashboard: http://localhost:3000/admin/login

---

## 5 · Stripe Webhooks (Local Development)

Install the Stripe CLI and forward events to your local API:

```bash
stripe listen --forward-to http://localhost:4000/webhooks/stripe
```

Copy the `whsec_...` value printed by the CLI into `STRIPE_WEBHOOK_SECRET` in `apps/api/.env`.

**Test card:** `4242 4242 4242 4242` · Any future expiry · Any CVC

---

## 6 · Scripts Reference

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start web (port 3000) + API (port 4000) concurrently |
| `pnpm db:migrate` | Run Prisma migrations against Supabase |
| `pnpm db:seed` | Seed admin user, categories, brands, 20 products |
| `pnpm test` | Run Jest unit tests (cart store) |
| `pnpm --filter web exec playwright test` | Run Playwright E2E tests |
| `pnpm --filter api build` | Type-check & compile API |
| `pnpm --filter web build` | Build Next.js production bundle |

---

## 7 · Project Structure

```
ecommerce_site_Claude/
├── apps/
│   ├── api/                     # Fastify REST API
│   │   ├── prisma/
│   │   │   ├── schema.prisma    # Database models
│   │   │   └── seed.ts          # Seed script
│   │   └── src/
│   │       ├── routes/          # Products, cart, checkout, orders, auth…
│   │       ├── middleware/       # JWT auth guard
│   │       └── lib/             # Prisma, Supabase, Stripe, email clients
│   └── web/                     # Next.js storefront + admin
│       ├── app/
│       │   ├── (info)/          # Static info pages (About, FAQ, …)
│       │   ├── admin/           # Admin dashboard (auth-guarded)
│       │   ├── cart/            # Cart page
│       │   ├── checkout/        # Stripe checkout flow
│       │   └── products/        # Product listing + detail pages
│       ├── components/
│       │   ├── cart/            # MiniCart (sheet), CartBadge
│       │   ├── layout/          # Header, Footer, WhatsApp button
│       │   └── ui/              # shadcn/ui primitives
│       └── lib/
│           ├── cart-store.ts    # Zustand cart (badge, mini-cart state)
│           ├── api-client.ts    # Typed fetch wrapper
│           └── utils.ts         # formatPrice (agorot → ₪), cn()
└── packages/
    └── shared/                  # Shared TypeScript types + Zod validators
```

---

## 8 · Key Features

### 🛒 Cart (Non-Negotiable)
- **Live badge** on header icon — shows total item quantity, updates instantly on every page
- **Mini-cart sheet** (drawer from right, RTL-aware) — opens on badge click
  - +/- quantity controls with optimistic updates
  - Remove item with revert-on-error
  - Sticky footer: subtotal, **"לתשלום"** button → checkout, **"צפה בעגלה"** → cart page
  - ESC to close (Radix Dialog), keyboard-accessible focus trap
- Cart persisted server-side via `zs_cart_id` httpOnly cookie (survives page refresh)

### 🔒 Admin
- JWT auth with httpOnly cookie (argon2 password hashing)
- Dashboard: sales stats, recent orders
- Full product CRUD (variants, images, pricing in ₪)
- Order management + status updates
- Shipping settings configuration

### 🌐 RTL & Hebrew
- `<html lang="he" dir="rtl">` at root
- Google Fonts: **Assistant** (excellent Hebrew support)
- All copy in Hebrew; prices displayed as `₪XX.XX` (stored as agorot integers)

### 📦 Payments
- Stripe Elements with Hebrew locale
- Two-step: contact/shipping info → Stripe payment
- Webhook handler for `payment_intent.succeeded`
- Automatic stock deduction on order confirm

---

## 9 · Environment Variable Quick Reference

| Variable | Used By | Required |
|----------|---------|----------|
| `DATABASE_URL` | API (Prisma, pooled) | ✅ |
| `DIRECT_URL` | API (Prisma migrations) | ✅ |
| `SUPABASE_URL` | API | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | API (storage uploads) | ✅ |
| `JWT_SECRET` | API (admin auth) | ✅ |
| `STRIPE_SECRET_KEY` | API | ✅ |
| `STRIPE_WEBHOOK_SECRET` | API | ✅ |
| `PORT` | API | Optional (default: 4000) |
| `FRONTEND_URL` | API (CORS) | ✅ |
| `SMTP_*` / `EMAIL_FROM` | API (emails) | Optional |
| `NEXT_PUBLIC_SUPABASE_URL` | Web | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Web | ✅ |
| `NEXT_PUBLIC_API_URL` | Web | ✅ |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Web (Stripe Elements) | ✅ |
| `NEXT_PUBLIC_GA4_ID` | Web (analytics) | Optional |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Web | Optional |
| `NEXT_PUBLIC_WHATSAPP_PREFILL_TEXT` | Web | Optional |

---

## 10 · Production Deployment Notes

1. **Database**: Use Supabase pooled connection string (`pgbouncer=true`) for `DATABASE_URL`; use direct URL only during migrations
2. **Storage**: The `product-images` bucket is set to public for the MVP. For production, consider using signed URLs.
3. **Stripe**: Switch from `sk_test_` and `pk_test_` to live keys; update webhook endpoint in Stripe dashboard
4. **Admin password**: Change the default admin password immediately after first login
5. **CORS**: Update `FRONTEND_URL` in the API to your production domain
6. **Rate limiting**: The API has rate limiting on `/auth/login` (10 req/min); adjust `@fastify/rate-limit` settings as needed

---

## 11 · Running Tests

```bash
# Unit tests (Jest — cart store badge correctness)
pnpm test

# E2E tests (Playwright — requires running dev server)
pnpm dev &   # start dev server first
pnpm --filter web exec playwright test
```

The unit tests cover:
- Badge count is 0 for empty cart
- Badge count equals sum of all item quantities
- `loadCart` sets badge correctly
- `addItem` increments badge
- `updateItem` changes badge
- `removeItem` decrements badge
- Optimistic remove (instant UI, revert on error)
- `openCart` / `closeCart` toggle `isOpen`
- `subtotal()` computed correctly
- `addItem` reverts on server error

---

Built with ❤️ for ZolSport
