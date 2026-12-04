# Going live: deployment checklist

Work through this top to bottom. Each step says how to check it worked.

## 1. Accounts and settings

| Setting | Where | What it is for |
| --- | --- | --- |
| `DATABASE_URL` | Vercel → Settings → Environment Variables | The Neon database (use the pooled connection string). |
| `DATABASE_URL_UNPOOLED` | local `.env.local` only | Used by `npm run db:migrate`. Not needed on Vercel. |
| `RESEND_API_KEY` | Vercel | Sends every email. |
| `CONTACT_FROM_EMAIL` | Vercel | The sender, for example `Karoca Transporti <requests@yourdomain.hr>`. Must be on a domain verified in Resend, or mail reaches nobody but the Resend account owner. |
| `CONTACT_TO_EMAIL` | Vercel | The inbox that receives new-request alerts, contact messages and demo requests. |
| `NEXT_PUBLIC_SITE_URL` | Vercel | The real address, for example `https://www.yourdomain.hr`. The links in customer emails and the sitemap use it. |
| `NEXT_PUBLIC_SENTRY_DSN` | Vercel | Optional. The DSN of a Sentry project; with it, errors on the site and server are reported with their stack trace. Without it, nothing is sent. Reports carry no cookies, headers, form data, query strings or ids (see `lib/sentry.ts`). Add Sentry to the privacy notice before turning it on. |

Set each variable for **Production** (and **Preview** if you test there). Redeploy after changing any of them.

Check: after deploying, submit a request on the live site with your own email. You should get an alert at `CONTACT_TO_EMAIL` and a confirmation at your address, and the admin Overview must not show "website requests have no alert email".

## 2. Database

1. Make a production database (a separate Neon branch from the one used for testing).
2. Point `DATABASE_URL` in `.env.local` at it, then run `npm run db:migrate`.
3. Check: `drizzle.__drizzle_migrations` lists every file in `drizzle/` (currently six).

Never run the end-to-end tests against the production database.

## 3. First administrator

```
NEW_USER_PASSWORD='a long password' npm run user:create -- --email you@example.com --name "Your Name" --role admin
```

Run it with `DATABASE_URL` pointing at production. Then sign in at `/sign-in`, open **Account** and change the password to one only you know. Add everyone else under **Team**.

## 4. Business facts to confirm before launch

These are marked in `lib/business.ts` and `PROJECT_RULES.md`:

- **VAT on invoices.** The business is VAT-registered, so invoices cannot be printed until `invoiceVat` is set (rate, and whether job prices include VAT). Ask the accountant. Also ask whether the printed invoice meets your invoicing and fiscalisation duties, because it is a list of jobs billed, not a fiscalised document.
- **Card payments.** `cardOnSite` stays `false` until drivers really take cards.
- **Opening hours.** `openAllHours` only after round-the-clock service is confirmed.
- **Service area.** Address search is limited to the box in `lib/maps/config.ts` (`searchBounds`). Change it if you work beyond Croatia, or want it tighter.
- **Business email and Google reviews link** (`email`, `googleReviewsUrl`) stay hidden while empty.
- **Privacy text.** Have the privacy page checked by someone who can judge the legal wording, especially how long requests are kept.

## 5. Before the first real customer

- [ ] Delete all test jobs (Admin → Jobs → open a new or cancelled job → **Delete job…**), test businesses and test users.
- [ ] Set the arrival target and billing address and tax number of each business customer (Admin → Businesses).
- [ ] Add your drivers (Admin → Drivers).
- [ ] On a phone, submit a request in Croatian and in English, from the home page and from `/request`.
- [ ] On a phone, tap **Use my location** and check the address that appears.
- [ ] Turn on **Sound** in the admin top bar on the dispatch computer and make a test request to hear the alert. Browsers only play sound after one click on the page.
- [ ] Check that `/admin`, `/business/overview` and `/account` send a signed-out visitor to `/sign-in`.

## 6. After launch

- **Address search speed.** The free address service can take several seconds. If customers complain, switch `lib/maps/places.ts` to a paid provider or a self-hosted instance.
- **Backups.** Turn on Neon point-in-time restore for the production branch.
- **Abuse.** The public forms are limited per address and per email. If spam gets through, add a captcha (for example Cloudflare Turnstile) to the request and demo forms.
- **Sign-in attempts.** Counters live in the `rate_limits` table. If a real person is locked out, they can try again after 15 minutes.

## Analytics

The public site records visits in your own database (table `analytics_events`): no cookies, no IP address, no third party. Each browser tab gets a random number that is gone when it closes. Nothing is recorded on `localhost` or for visitors who send Do Not Track. Events older than 180 days are deleted automatically. Run `npm run db:migrate` once to create the table.

Staff see the results in **Analytics** in the console. Events sent by the public site:

| Event | Sent when | Properties |
| --- | --- | --- |
| `Page view` | A page is shown | `device`, and on the first page of a visit `from` (the referring site or `direct`) |
| `Home form continued` | The home page form is sent on | `language`, `choseSituation` |
| `Request opened` | The request flow opens | `language`, `entry` (`home` or `direct`) |
| `Request step` | A step is reached, once per visit | `step`, `language`, `entry` |
| `Request sent` | A request was saved | `language`, `entry`, `situation`, `vehicle`, `destination`, `gaveEmail` |
| `Request failed` | The server refused or failed a send | `language`, `error`, `entry` |
| `Contact tapped` | A phone, SMS or WhatsApp link is tapped | `kind` (`call`, `sms`, `whatsapp`) |
| `Error shown` | An error or not-found screen is shown | `screen` |
| `Web vital` | The browser measured loading speed | `metric`, `value`, `rating`, `device` |

Jobs, arrival times, cancellations, revenue and drivers come from the jobs tables, not from events. Events never carry names, phone numbers, emails or addresses, and the server drops any property that is not on the list in `lib/analytics-events.ts`. Keep it that way. The privacy notice describes this; update it if it changes.

**Uptime.** Point an uptime monitor (for example UptimeRobot or Better Stack) at `/api/health`. It answers 200 when the database is reachable and 503 when it is not, and returns no details.

## Running the tests

```
npm test            # fast unit tests, no database needed
npm run test:e2e    # browser tests; the app must be running
```

For the browser tests, set `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` to a staff administrator on a **test** database. They create a request through the public form and delete it again. The suite signs in once and reuses the session, because sign-in is limited to a few attempts per quarter of an hour.
