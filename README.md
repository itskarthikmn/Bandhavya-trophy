# Bandhavya Trophy

Website for the Bandhavya Trophy cricket tournament run by MCC Juniors, Managondanahalli: player registration with payment, teams, owners, fixtures, live scores and an organiser admin panel. Each year is a separate season; past seasons stay online as an archive (`?season=2026`).

- **Website:** React + Vite + Tailwind
- **API:** Express, deployed as one Vercel function (`api/index.ts`)
- **Database and photos:** Supabase, free plan
- **Payments:** Razorpay

## Run it on your computer

```bash
npm install
npm run dev          # http://localhost:3000
```

Without a `.env` file the site runs on **demo data** in memory, with the 2026 season pre-loaded. The admin panel is at `http://localhost:3000/#/admin` and the password is `demo-admin`. Demo data resets each time the server restarts.

To use the real database, copy `.env.example` to `.env` and fill it in.

| Command | What it does |
| --- | --- |
| `npm test` | Server tests: payments, signatures, admin login, privacy, the season flow |
| `npm run lint` | Type check |
| `npm run build` | Build the website into `dist/` |

## Deploy on Vercel

The project is set up by `vercel.json`, which builds the site and serves the API at `/api/*` from the Mumbai region. In **Vercel → Project → Settings → Environment Variables**, add:

| Name | Required | Value |
| --- | --- | --- |
| `ADMIN_PASS` | Yes | A long, new password. The old 2026 password is visible in this public repository's history, so don't reuse it. |
| `SUPABASE_URL` | Yes | Supabase → Project Settings → API → Project URL |
| `SUPABASE_SERVICE_KEY` | Yes | Supabase → Project Settings → API → `service_role` key. Keep it secret; it is only used on the server. |
| `RAZORPAY_KEY_ID` | Yes, to open registration | Razorpay Dashboard → Account & Settings → API Keys |
| `RAZORPAY_KEY_SECRET` | Yes, to open registration | Shown once when you generate the key |
| `RAZORPAY_WEBHOOK_SECRET` | Recommended with Razorpay | The secret you type when creating the webhook (below) |
| `CACHE_SECONDS` | No | How long public data is cached; default 10 |

Redeploy after changing variables. Then open `/#/admin`: the **Overview → System check** shows whether the database, tables and Razorpay are set up.

> Vercel's free Hobby plan is meant for non-commercial use. If registration fees count as commercial use, consider Vercel Pro for the tournament months.

## Database (Supabase)

Run the SQL files in **Supabase → SQL Editor**, in order.

Run `000_base_schema.sql`, then `001_fix_schema.sql`, then `002_seasons.sql`. This is the same for the existing 2026 project and for a new one: `000` only creates tables that are missing, and your 2026 players and owners are kept and become the 2026 season.

Each file is safe to run again. Photos go to a public storage bucket called `player-photos`, which the server creates if it is missing.

**Free plan notes.** Supabase pauses a free project after about a week with no activity. The GitHub Action in `.github/workflows/keep-alive.yml` pings the site twice a week to prevent this. Set the repository variable `APP_URL` (GitHub → Settings → Secrets and variables → Actions → Variables), for example `https://bandhavya-trophy-2026.vercel.app`. The other free-plan measures:

- Player photos are shrunk in the browser to about 50 KB before upload.
- The site refreshes data every 30 seconds, and only while the page is open.

## Payments

Players pay the entry fee online with **Razorpay** (UPI apps, cards, net banking, wallets) and get their player number automatically when the payment succeeds. There is no manual UPI/UTR option any more.

Registration is open only when **both** of these are true:

- **Registration open** is switched on in **Admin → Season settings**.
- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are set in Vercel.

Until the keys are added, the registration page says "Registration opens soon". Players paying cash at the ground can still be added under **Admin → Registrations → Add player**; they are confirmed straight away.

### Setting up Razorpay

1. Complete Razorpay KYC and activate the account.
2. **Test first:** generate *Test mode* keys, put them in Vercel, redeploy, and register with a [test card or UPI ID](https://razorpay.com/docs/payments/payments/test-card-upi-details/). The player should be confirmed with a code automatically.
3. Add the webhook in **Razorpay → Account & Settings → Webhooks**:
   - URL: `https://<your-site>/api/payments/webhook`
   - Secret: any long random text, also saved as `RAZORPAY_WEBHOOK_SECRET`
   - Events: `payment.captured` and `order.paid`

   The webhook confirms a payment even if the player closes the page before returning to the site.
4. Make sure **Payment Capture** is set to automatic (the default for new accounts).
5. Switch to *Live mode* keys in Vercel and redeploy. Repeat the steps above for live mode; webhooks are set separately for test and live.

The server checks every Razorpay signature. A payment is never confirmed because of anything the browser says on its own.

## Each new year

1. **Admin → Season settings → Start new season.** Choose whether to copy teams (squads start empty) and owners. Settings are copied, winners are cleared, and registration starts closed.
2. Update the dates, fee, prizes and venue, then turn **Registration open** on.
3. Player codes start again from 001. The old season stays on the website under **Seasons** in the footer.

## Privacy

Phone numbers, Aadhaar numbers and payment references are only visible in the admin panel. The public API strips them out, and owner contact details stay private. Supabase row-level security is switched on, so the tables can be reached only through the server's service key.

## Project layout

```
api/index.ts        Vercel function: the Express app
server/             app.ts (routes), store.ts (Supabase / demo), payments.ts, auth.ts, validation.ts
shared/             types and 2026 archive data used by both sides
src/                website: pages/, pages/admin/, components/, lib/
supabase/migrations SQL to run in Supabase
test/               server tests (npm test)
node-server.ts      local / self-hosted server
```
