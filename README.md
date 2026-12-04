# Karoca Transporti

Website and operations system for Karoca Transporti, a towing and transport business in Rijeka, Croatia: cars, excavators and work machinery, boats, quick vehicle repair, trailer rental and crane services.

It has three parts that share one database:

| Part | Who uses it | Where |
| --- | --- | --- |
| **Public website** | Drivers who need help | `/hr`, `/en`, `/de`, `/it`, `/cs`, `/pl`, `/sl`, `/es` |
| **Staff console** | Our dispatchers and administrators | `/admin` |
| **Business area** | Insurers, fleets and garages that book and are invoiced | `/business` |

## What it does

**For a customer**
- Asks for a tow in five short steps, on a phone, with a map pin, "use my location" and address search. The request is saved, the business is alerted by email, and the customer sees a confirmation.
- Gets an email in their own language when the request is received and each time its status changes, with a link to a page that follows the job.
- Can always call. The call button is never more than one tap away.

**For our staff** (`/admin`)
- Overview with the day's numbers, a chart, what needs attention, a live map and recent activity.
- Jobs list with filters, search and sorting; a side panel to price a job, assign a driver, move it on, add notes or cancel it.
- Dispatch board: open jobs by stage, drag a card to a later column.
- Drivers, business customers, demo requests, invoices and team members.
- An alert (tab title, optional sound) when a new job is waiting.

**For a business customer** (`/business`)
- Books jobs for their callers, follows them live, and sees their invoices; administrators can dispute a line.

## Tech

Next.js (App Router, with Cache Components), React, TypeScript, Tailwind CSS, Drizzle ORM on Neon Postgres, Resend for email, MapLibre with OpenFreeMap tiles and the Photon address service, react-hook-form with zod, Vitest and Playwright for tests.

This version of Next.js has breaking changes from older releases. Read the relevant guide in `node_modules/next/dist/docs/` before changing routing, data fetching, caching or config (see `AGENTS.md`).

## Getting started

You need Node.js 22 or newer (24 is what the project is tested with) and a Neon Postgres database.

```bash
npm install
# create .env.local and fill in the settings listed below
npm run db:migrate             # creates the tables
npm run dev                    # http://localhost:3000
```

Then create the first administrator (PowerShell shown; use `NEW_USER_PASSWORD='…' npm run …` on macOS or Linux):

```powershell
$env:NEW_USER_PASSWORD='a password of at least 12 characters'
npm run user:create -- --email you@example.com --name "Your Name" --role admin
```

Sign in at `/sign-in`. More people can be added under **Team** in the console. A business customer's user needs `--org "Company name"` when created from the command line, or is added in the console after the business exists.

## Settings

Put these in `.env.local` for local work and in the host's environment variables for the live site.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Neon connection string (pooled). |
| `DATABASE_URL_UNPOOLED` | for migrations | Direct connection used by `npm run db:migrate`. Falls back to `DATABASE_URL`. |
| `RESEND_API_KEY` | for email | Sends every email. |
| `CONTACT_FROM_EMAIL` | for email | Sender, for example `Karoca Transporti <requests@yourdomain.hr>`. Must be on a domain verified in Resend. |
| `CONTACT_TO_EMAIL` | for email | Inbox for new-request alerts, contact messages and demo requests. |
| `NEXT_PUBLIC_SITE_URL` | live site | The real address. Used in email links, canonical URLs and the sitemap. |

Without the database the site still loads, but requests and sign-in report that they are unavailable. Without email settings a request is still saved and shown in the console; the admin Overview warns that no alert email went out.

Business facts (phone, address, legal details, VAT, card payments) live in one place: `lib/business.ts`. Nothing else should repeat them.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server. |
| `npm run build` / `npm start` | Production build and server. |
| `npm run lint` | ESLint. |
| `npx tsc --noEmit` | Type check. |
| `npm test` | Unit tests (no database needed). |
| `npm run test:e2e` | Browser tests against the running app; see below. |
| `npm run db:generate` | Create a migration after changing `lib/db/schema.ts`. |
| `npm run db:migrate` | Apply migrations. |
| `npm run user:create` | Create a staff or business user. |

### Browser tests

They drive the real site in Google Chrome and write real jobs, which they delete afterwards. Run them against a **test** database, never production, with the app already running:

```powershell
$env:E2E_ADMIN_EMAIL='admin@example.com'
$env:E2E_ADMIN_PASSWORD='the admin password'
npm run test:e2e
```

Set `E2E_BASE_URL` to test a different address, for example a production build served with `npm start`. Without the admin variables only the signed-out tests run. The suite signs in once and reuses the session, because sign-in is limited to a few attempts per quarter of an hour.

## How the code is organised

```
app/
  [lang]/            public website, one copy per language
    request/         customer request flow and the status page (request/[id])
  (staff)/           English-first staff and business areas, no language prefix
    admin/           staff console
    business/        business area and its public landing page
    sign-in/  account/
  api/places/        address search, proxied so visitors' IPs are not passed on
components/
  admin/             console and business-area components
  request/           the request flow
  ui/                shared building blocks
lib/
  admin/             console queries, formatting, options and its own i18n
  auth/              passwords, sessions, role checks
  db/                Drizzle schema and client
  i18n/              public site dictionaries (messages/<lang>.ts)
  tow-request/       request schema, customer emails, status page data
drizzle/             migrations
e2e/  test/          browser tests and test helpers
docs/DEPLOYMENT.md   go-live checklist
```

How a few things work:

- **Sign-in** is built in: scrypt password hashes, session tokens stored only as hashes, an HTTP-only cookie, and database-backed limits on attempts. Users with no organisation are our staff; users with one belong to a business customer and only ever see that organisation's jobs and invoices. Roles are `admin`, `dispatcher` and `viewer`.
- **Job history** (`job_events`) records every status change, price change, driver change, note and customer email. Customers see only the safe subset.
- **Requests are never lost.** A request is saved first; the alert email and the customer's confirmation are best effort and are logged if they fail.
- **Languages.** The public site has eight languages (Croatian is the default). The staff and business areas are in English and Croatian only (English by default, switchable in the top bar), with their own dictionaries under `lib/admin/i18n/`. Emails to customers still use the customer's own language.

## Rules for contributing

Read `PROJECT_RULES.md` before changing anything (and `AI_RULES.md` if an AI assistant is writing code). The ones that matter most day to day:

- Say only what is true. No invented prices, response times, service areas or reviews, and no placeholder text in production.
- Validate on the server with zod; keep secrets in environment variables; change the database only through migrations.
- Mobile first, accessible (WCAG 2.2 AA), design tokens from `app/globals.css`, Lucide icons only.
- Small, reviewed changes. Lint, type check and tests must pass before a change is done.

## Going live

Follow `docs/DEPLOYMENT.md`. In short: set the environment variables, migrate the production database, create the first administrator, and confirm the open business questions (VAT on invoices, card payments, service area) before the first real customer.
