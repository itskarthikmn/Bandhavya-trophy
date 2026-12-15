# Bandhavya Trophy

Website for the Bandhavya Trophy cricket tournament run by MCC Juniors, Managondanahalli: player registration with payment, teams, owners, fixtures, live scores and an organiser admin panel. Each year is a separate season; past seasons stay online as an archive (`?season=2026`).

- **Website:** React + Vite + Tailwind
- **API:** Express, deployed as one Vercel function (`api/index.ts`)
- **Database and photos:** Supabase, free plan
- **Payments:** Razorpay

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev          # then open http://localhost:3000
```

There are two ways it can run:

- **Demo data (no `.env` file):** the site uses sample data held in memory, with the 2026 season pre-loaded. Nothing is saved; it resets every time the server restarts. Good for trying out the design or the admin panel safely.
- **Real data:** copy `.env.example` to `.env` and fill in `ADMIN_PASS`, `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` (see [Deploy on Vercel](#deploy-on-vercel) for where to find them). The terminal says `using Supabase` when it is connected.

**After changing `.env`, restart the server** (press `Ctrl+C`, then `npm run dev` again). The file is only read when the server starts.

| Command | What it does |
| --- | --- |
| `npm run dev` | Run the site locally on port 3000 (set `PORT` to change it) |
| `npm test` | Server tests: payments, signatures, admin login, privacy, the season flow |
| `npm run lint` | Type check |
| `npm run build` | Build the website into `dist/` |

## Organiser login (admin panel)

| Where | Address | Password |
| --- | --- | --- |
| On your computer | `http://localhost:3000/#/admin` | The `ADMIN_PASS` value in your `.env` file |
| On your computer, demo data | `http://localhost:3000/#/admin` | `demo-admin` |
| Live website | `https://<your-site>/#/admin` | The `ADMIN_PASS` environment variable in Vercel |

You can also reach it from **Organiser login** at the bottom of every page. Spaces typed before or after the password are ignored. After 8 wrong attempts from the same connection, login is blocked for 15 minutes.

To change the password, change `ADMIN_PASS` (in `.env` locally, or in Vercel then redeploy) and restart. Everyone who is signed in is signed out, because sign-ins are tied to the password. If `ADMIN_PASS` is missing, the admin panel stays switched off.

In the admin panel you can manage registrations (including adding cash payers), matches and live scores, teams and squads, owners, and the season settings (dates, fee, prizes, notice, opening registration, starting a new season).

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
| `GMAIL_USER` | Recommended | `managondanahalliboys@gmail.com`: the account that sends the confirmation emails |
| `GMAIL_APP_PASSWORD` | Recommended | A Gmail app password for that account (see [Confirmation emails](#confirmation-emails)) |
| `SITE_URL` | No | Your website address for links in emails, for example a custom domain. Vercel's production address is used if empty. |
| `CACHE_SECONDS` | No | How long public data is cached; default 10 |

Redeploy after changing variables. Then open `/#/admin`: the **Overview → System check** shows whether the database, tables and Razorpay are set up.

> Vercel's free Hobby plan is meant for non-commercial use. If registration fees count as commercial use, consider Vercel Pro for the tournament months.

## Database (Supabase)

Run the SQL files in **Supabase → SQL Editor**, in order.

Run `000_base_schema.sql`, then `001_fix_schema.sql`, then `002_seasons.sql`, then `003_player_email.sql` (adds the player email column). This is the same for the existing 2026 project and for a new one: `000` only creates tables that are missing, and your 2026 players and owners are kept and become the 2026 season.

Each file is safe to run again. Photos go to a public storage bucket called `player-photos`, which the server creates if it is missing.

**Free plan notes.** Supabase pauses a free project after about a week with no activity, and the site then shows the "Rain delay" page. The GitHub Action in `.github/workflows/keep-alive.yml` pings the site twice a week to prevent this, **but only once you set the repository variable `APP_URL`** (GitHub → Settings → Secrets and variables → Actions → Variables), for example `https://bandhavya-trophy-2026.vercel.app`. The other free-plan measures:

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

### Confirmation emails

When a registration is paid, the player gets a "You're in!" email with their player number, the tournament dates and venue, and a link to their status page. Players added at the ground get one too if you enter their email. If a player didn't receive it, use the envelope button next to them in **Admin → Registrations** to send it again.

Set it up once:

1. Sign in to `managondanahalliboys@gmail.com` and turn on **2-Step Verification** (Google Account → Security).
2. Open <https://myaccount.google.com/apppasswords>, create an app password named "Bandhavya website" and copy the 16 letters.
3. In Vercel add `GMAIL_USER` and `GMAIL_APP_PASSWORD`, then redeploy. For your computer, put the same two lines in `.env` and restart.
4. Run `supabase/migrations/003_player_email.sql` in Supabase if you haven't.

**Admin → Overview → System check → Confirmation emails** turns green when everything is ready. Email is sent in the background, so a Gmail problem never blocks a payment or a player number. A free Gmail account can send about 500 emails a day, which is far more than a registration rush needs.

## Checks against mistakes and abuse

- **Aadhaar numbers** are checked with the official check digit, so most typos are caught before payment.
- **Duplicates:** the same phone number or Aadhaar can't register twice in a season.
- **Last places:** a payment in progress holds its place for 15 minutes, so two people can't pay for the last place.
- **Rate limit:** one device can start at most 12 registrations in 15 minutes, which stops spam without affecting families registering together.
- **Player numbers** come from the database's unique index, so two payments at the same moment never get the same number.

## Capacity and cost

For 200 to 300 players and around 50 visitors a day, the free plans are enough:

| Service | Free plan | Your use |
| --- | --- | --- |
| Supabase | 500 MB database, 1 GB photo storage, 5 GB data transfer a month | About 300 rows and 15 MB of photos |
| Vercel Hobby | 100 GB bandwidth a month and plenty of function calls | Well under 1 GB |
| Gmail | About 500 emails a day | At most a few hundred in total |
| Razorpay | No monthly fee; about 2% of each payment (₹2 on ₹100) | |

Things worth doing:

- Set **Max players** to 300 in **Admin → Season settings**.
- Set the `APP_URL` repository variable so the keep-alive stops Supabase pausing (see [Database](#database-supabase)).
- Optional: a custom domain (about ₹800 a year, for example `bandhavyatrophy.in`) looks more trustworthy than a `vercel.app` address and in emails.
- Optional: Vercel Pro (US$20 a month) only for the months when fees are collected, if you treat the fees as commercial use.

## Policy pages and link preview

The footer links to **Contact us**, **Terms**, **Refunds** and **Privacy** (`#/contact`, `#/terms`, `#/refunds`, `#/privacy`). Razorpay reviews these pages before it activates live payments, and the registration form links to them. The organiser name, phone, email and address on them come from **Admin → Season settings → Contact details**; give the full postal address with PIN code there.

`public/og.jpg` is the picture shown when the site is shared on WhatsApp, Instagram or Facebook. The build fills in the site address automatically on Vercel (or from `SITE_URL`).

## Each new year

1. **Admin → Season settings → Start new season.** Choose whether to copy teams (squads start empty) and owners. Settings are copied, winners are cleared, and registration starts closed.
2. Update the dates, fee, prizes and venue, then turn **Registration open** on.
3. Player codes start again from 001. The old season stays on the website under **Seasons** in the footer.

## Design

The look is a **village cricket festival poster**: cream paper, Karnataka yellow and red, warm ink-black type and the condensed *Anton* poster font, with Kannada set in *Noto Sans Kannada*. Recurring pieces:

- a yellow poster hero with a red cricket ball and the year in outlined poster numerals
- a green ground **scoreboard** with hanging number plates (countdown, live score or champion)
- a scrolling **ticker** of the latest results, or the key details before the season starts
- **ticket stubs** for key facts and prizes, a rubber **stamp** for champions, and rows of cricket-ball **stitching** between sections
- teams as **pennant flags** in their own colours, players as tilted photo **stickers**
- a bottom tab bar on phones

Colours, fonts and these pieces live in `src/index.css`; shared building blocks (page header, section titles, buttons, cards) are in `src/components/ui.tsx`. Animations switch off when the visitor's device asks for reduced motion.

## Troubleshooting

| What you see | Cause and fix |
| --- | --- |
| **"Rain delay"** page, or nothing loads | The site can't reach the database. Open `/api/health`. If it is not `Connected`, the Supabase free project has probably been paused: open the Supabase dashboard, choose **Restore project**, wait a few minutes and refresh. To stop it happening again, set up the keep-alive described under [Database](#database-supabase). |
| Admin says **Incorrect password** | Check `ADMIN_PASS` in `.env` (or Vercel), then restart the server or redeploy. |
| Admin says **Admin access is off** | `ADMIN_PASS` is not set. |
| Registration says **opens soon** | Razorpay keys are missing. See [Payments](#payments). |
| Players don't get the email | Check **System check → Confirmation emails**. A wrong app password shows as "[email] not sent" in the Vercel logs. Resend from **Admin → Registrations** once it is fixed. |
| `Port 3000 is already in use` | Another copy of the site is running. Close it, or start this one with a different `PORT`. |

## Privacy

Phone numbers, emails, Aadhaar numbers and payment references are only visible in the admin panel. The public API strips them out, and owner contact details stay private. Supabase row-level security is switched on, so the tables can be reached only through the server's service key.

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
