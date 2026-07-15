# LUMIÈRE · Beauty Parlour Management System

An all-in-one, production-ready management suite for **beauty parlours, salons, makeup studios, spas and wellness centers** — no login required, demo data preloaded, direct dashboard access.

Built like a modern SaaS: **Next.js (App Router) · TypeScript · Tailwind CSS · PostgreSQL + Drizzle ORM · Recharts · Framer Motion · Lucide**.

## Modules

| Module | What you get |
| --- | --- |
| **Dashboard** | Daily revenue, today's appointments & customers, staff performance, popular services, pending dues, live activity feed, 14-day revenue chart |
| **Appointments** | Week-strip calendar, book / confirm / reschedule / cancel / no-show, staff & service assignment, one-tap *Complete & Invoice* |
| **Customers** | Searchable profiles, loyalty tiers (points auto-accrue), visit & service timeline, stylist notes, dues per customer |
| **Services** | Hair · Skin & Facial · Spa · Makeup · Nails · Custom catalogue with price, duration, enable/disable |
| **Staff** | Profiles, specialties, availability toggle, today/month bookings & revenue per member |
| **Billing** | GST invoices (CGST/SGST split), print/PDF invoice, paid / partial / unpaid tracking, one-click collection |
| **Payments** | Paid, unpaid, partial payments, outstanding balances, UPI/card/cash |
| **Inventory** | Stock levels, low-stock alerts, supplier tracking, quick adjust |
| **Marketing** | Birthday wishes + WhatsApp campaigns (`wa.me` deep links, no API keys), promo offers, 45-day win-back journeys |
| **Reports** | 6-month collections, revenue by category, staff leaderboard, top customers by lifetime value |

## Quick start (local)

```bash
# 1. Install
npm install

# 2. Configure environment
cp .env.example .env          # then set DATABASE_URL

# 3. Create tables + load demo data
npx drizzle-kit push
npx tsx --env-file=.env src/db/seed.ts

# 4. Run
npm run dev                   # http://localhost:3000
```

## Deploy to Vercel (GitHub-first, auto-deploy)

1. **Push to GitHub** — `git init && git add -A && git commit -m "LUMIÈRE suite" && git push`.
2. **Create a Postgres database** — Vercel Postgres, Neon, or Supabase (any works).
3. **Import the repo in Vercel** → add env var `DATABASE_URL=<your connection string>` → Deploy.
4. **Seed the demo data** (one-time, from your machine, pointing at the same `DATABASE_URL`):
   ```bash
   npx drizzle-kit push && npx tsx --env-file=.env src/db/seed.ts
   ```
5. Every subsequent `git push` auto-deploys. No other configuration needed.

## Project structure

```
src/
├── app/
│   ├── (main)/                # Sidebar shell
│   │   ├── page.tsx           # Dashboard
│   │   ├── appointments/      # Calendar board + status actions
│   │   ├── customers/         # List + [id] profile & timeline
│   │   ├── services/  staff/  # Catalogue & team boards
│   │   ├── billing/           # Invoices, payments, collections
│   │   ├── inventory/         # Stock & low-stock alerts
│   │   ├── marketing/         # WhatsApp campaigns, birthdays, win-back
│   │   └── reports/           # Revenue, category, staff, customer analytics
│   ├── (print)/print/invoice/[id]/   # Standalone GST invoice → print/PDF
│   ├── api/health/            # Health probe
│   ├── layout.tsx  globals.css
├── components/                # ui, dialog, forms, charts, sidebar, motion
├── db/                        # schema.ts (Drizzle), index.ts, seed.ts
└── lib/                       # actions.ts (server actions), queries.ts, utils.ts
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | Strict TypeScript check |
| `npx drizzle-kit push` | Sync DB schema (no migration files needed) |
| `npx tsx --env-file=.env src/db/seed.ts` | Reset & reload demo data |

## Notes

- **ORM**: ships with Drizzle ORM (type-safe, zero-codegen, ~7 kB) — the schema file plays the same role as a Prisma schema; swap in Prisma later if you prefer.
- **WhatsApp marketing** uses native `wa.me` deep links — works everywhere with no API keys; plug in the WhatsApp Business API later if you need bulk sending.
- **Invoice PDF** uses the browser's print dialog (*Save as PDF*) for pixel-perfect GST invoices.
