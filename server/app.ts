import crypto from "crypto";
import express from "express";
import type {
  AdminStatus, Match, MatchStatus, Owner, Player, PublicConfig, PublicPlayer,
  RegistrationResult, Team, TournamentSettings,
} from "../shared/types.js";
import { JERSEY_SIZES, PLAYER_ROLES } from "../shared/types.js";
import { CONTACT_DEFAULTS } from "../shared/contact.js";
import { SETTINGS_2026 } from "../shared/season2026.js";
import { checkPassword, issueToken, LoginLimiter, verifyToken } from "./auth.js";
import {
  closedReason, createRazorpayOrder, PAYMENT_HOLD_MS, razorpayReady, readRazorpayEnv, resolvePaymentMode,
  verifyCheckoutSignature, verifyWebhookSignature,
} from "./payments.js";
import { ConflictError, createStore, type SeasonRow, type Store } from "./store.js";
import { EMAIL_RE, validateRegistration } from "./validation.js";
import { isEmailConfigured, sendRegistrationEmail } from "./email.js";

class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

type Handler = (req: express.Request, res: express.Response) => Promise<unknown>;
const route = (fn: Handler): express.RequestHandler => (req, res, next) => { fn(req, res).catch(next); };

/** Small per-instance cache so many viewers don't multiply Supabase reads (free-plan friendly). */
class TtlCache {
  private map = new Map<string, { at: number; value: unknown }>();
  constructor(private ttlMs: number) {}
  async get<T>(key: string, load: () => Promise<T>): Promise<T> {
    const hit = this.map.get(key);
    if (hit && Date.now() - hit.at < this.ttlMs) return hit.value as T;
    const value = await load();
    this.map.set(key, { at: Date.now(), value });
    return value;
  }
  clear() { this.map.clear(); }
}

export function toPublicPlayer(p: Player): PublicPlayer {
  return {
    id: p.id, season: p.season, player_code: p.player_code, name: p.name, age: p.age, village: p.village,
    jersey_size: p.jersey_size, role: p.role, photo_url: p.photo_url, payment_status: p.payment_status,
    created_at: p.created_at,
  };
}

/** A blank season template based on the last one: closed registration, no results. */
export function nextSeasonSettings(prev: TournamentSettings, year: number): TournamentSettings {
  const shift = (d: string) => (/^\d{4}-/.test(d) ? `${year}${d.slice(4)}` : d);
  return {
    ...prev,
    edition_en: "",
    start_date: shift(prev.start_date),
    end_date: shift(prev.end_date),
    registration_open: false,
    winners: { champion: "", runner_up: "", third: "" },
    streams: prev.streams.map((s) => ({ label: s.label, url: "" })),
    scoring_url: "",
  };
}

function cleanSettings(input: any, current: TournamentSettings): TournamentSettings {
  // Older seasons have no contact fields yet; start them from the defaults so they can be saved.
  const base: TournamentSettings = { ...CONTACT_DEFAULTS, ...current };
  const out: any = { ...base };
  for (const key of Object.keys(base) as (keyof TournamentSettings)[]) {
    if (!(key in (input || {}))) continue;
    const v = input[key];
    const b = base[key];
    if (typeof b === "string" && typeof v === "string") out[key] = v.slice(0, 2000);
    else if (typeof b === "number" && Number.isFinite(Number(v))) out[key] = Math.max(0, Math.round(Number(v)));
    else if (typeof b === "boolean") out[key] = Boolean(v);
    else if (key === "prizes" && Array.isArray(v)) {
      out.prizes = v.slice(0, 10).map((p: any) => ({ label: String(p?.label || "").slice(0, 60), amount: String(p?.amount || "").slice(0, 60) }));
    } else if (key === "streams" && Array.isArray(v)) {
      out.streams = v.slice(0, 10).map((s: any) => ({ label: String(s?.label || "").slice(0, 60), url: String(s?.url || "").slice(0, 500) }));
    } else if (key === "winners" && v && typeof v === "object") {
      out.winners = {
        champion: String(v.champion || "").slice(0, 100),
        runner_up: String(v.runner_up || "").slice(0, 100),
        third: String(v.third || "").slice(0, 100),
      };
    }
  }
  // Manual UPI settings from 2026 are no longer used.
  delete out.payment_mode; delete out.upi_id; delete out.upi_payee_name;
  // Only allow web links (no javascript: URLs) in anything rendered as a link.
  for (const k of ["instagram_url", "scoring_url", "logo_url"] as const) {
    if (out[k] && !/^https:\/\//.test(out[k])) out[k] = "";
  }
  out.streams = out.streams.filter((s: any) => !s.url || /^https:\/\//.test(s.url));
  return out;
}

const MATCH_STATUSES: MatchStatus[] = ["Upcoming", "Live", "Completed", "Abandoned"];

function cleanMatch(body: any, season: number): Match {
  const s = (v: unknown, max = 120) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const num = Number(body?.matchNumber);
  if (!Number.isInteger(num) || num < 1 || num > 500) throw new HttpError(400, "Match number must be 1–500.");
  const team1 = s(body.team1), team2 = s(body.team2);
  if (!team1 || !team2) throw new HttpError(400, "Both teams are required.");
  const status = MATCH_STATUSES.includes(body.status) ? body.status : "Upcoming";
  return {
    season, matchNumber: num, day: s(body.day, 20) || "day1", date: s(body.date, 40), stage: s(body.stage, 40) || "league",
    stageNameEn: s(body.stageNameEn), stageNameKn: s(body.stageNameKn), timeSlot: s(body.timeSlot, 40), team1, team2,
    team1Score: s(body.team1Score, 20) || null, team1Overs: s(body.team1Overs, 20) || null,
    team2Score: s(body.team2Score, 20) || null, team2Overs: s(body.team2Overs, 20) || null,
    resultSummary: s(body.resultSummary, 200) || null, status, highlight: Boolean(body.highlight),
    matchType: s(body.matchType, 30) || null, winner: s(body.winner) || null, notes: s(body.notes, 500) || null,
  };
}

function cleanTeam(body: any, season: number): Team {
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 100) : "";
  if (!name) throw new HttpError(400, "Team name is required.");
  const roster = Array.isArray(body.roster) ? body.roster.slice(0, 30).map((n: any) => Math.trunc(Number(n)) || 0) : [];
  const color = (v: any) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : null);
  return {
    season, name, roster, ownerNotPlaying: Boolean(body.ownerNotPlaying),
    logoUrl: typeof body.logoUrl === "string" && body.logoUrl ? body.logoUrl : null,
    customInitials: typeof body.customInitials === "string" ? body.customInitials.trim().slice(0, 4) || null : null,
    customColorPrimary: color(body.customColorPrimary), customColorSecondary: color(body.customColorSecondary),
  };
}

export function createApp(store: Store = createStore()) {
  const app = express();
  const limiter = new LoginLimiter();
  // Each registration creates a payment order and holds a place for 15 minutes, so one device
  // can't start more than a handful in a row (a family registering together is fine).
  const registerLimiter = new LoginLimiter(12, 15 * 60_000);
  const cache = new TtlCache(Number(process.env.CACHE_SECONDS || 10) * 1000);

  // Keep the raw body for Razorpay webhook signatures. 3 MB keeps us under
  // Vercel's 4.5 MB request limit (photos are compressed in the browser).
  app.use(express.json({ limit: "3mb", verify: (req: any, _res, buf) => { req.rawBody = buf; } }));
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-Frame-Options", "DENY");
    next();
  });

  // ---- seasons & settings -------------------------------------------------

  async function seasons(): Promise<SeasonRow[]> {
    return cache.get("seasons", async () => {
      let rows = await store.listSeasons();
      if (rows.length === 0) {
        // Fresh database: create the current year with the template settings.
        const year = new Date().getFullYear();
        await store.saveSeason(year, nextSeasonSettings(SETTINGS_2026, year));
        await store.setCurrentSeason(year);
        rows = await store.listSeasons();
      }
      return rows;
    });
  }

  async function currentSeason(): Promise<SeasonRow> {
    const rows = await seasons();
    return rows.find((r) => r.is_current) || rows[0];
  }

  async function seasonFor(req: express.Request): Promise<SeasonRow> {
    const rows = await seasons();
    const wanted = Number(req.query.season);
    if (wanted) {
      const row = rows.find((r) => r.year === wanted);
      if (!row) throw new HttpError(404, `No ${wanted} season.`);
      return row;
    }
    return rows.find((r) => r.is_current) || rows[0];
  }

  // ---- admin auth -----------------------------------------------------------

  const adminPass = () => process.env.ADMIN_PASS?.trim() || (store.kind === "demo" ? "demo-admin" : undefined);

  function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
    const pass = adminPass();
    if (!pass) return res.status(503).json({ error: "Admin access is off: set ADMIN_PASS on the server." });
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!verifyToken(token, pass)) return res.status(401).json({ error: "Please sign in again." });
    next();
  }

  // ---- payments: shared "mark as paid" with a unique, sequential player code --

  async function assignCodeAndMarkPaid(player: Player, extra: Partial<Player>): Promise<Player> {
    // Several payments can land at once; the database's unique (season, code) index makes the
    // loser retry with the next number. A short random pause spreads the retries out.
    for (let attempt = 0; attempt < 12; attempt++) {
      if (attempt > 0) await new Promise((r) => setTimeout(r, 40 + Math.random() * 160 * attempt));
      const all = await store.listPlayers(player.season);
      const max = all
        .filter((p) => p.payment_status === "paid")
        .reduce((m, p) => Math.max(m, parseInt(p.player_code || "", 10) || 0), 0);
      const code = String(max + 1).padStart(3, "0");
      try {
        const updated = await store.markPaidIfNotPaid(player.id, {
          payment_status: "paid", player_code: code, paid_at: new Date().toISOString(), ...extra,
        });
        cache.clear();
        if (updated) {
          // Only the call that actually confirmed the player sends the email, so the browser
          // confirmation and the webhook can't both send one.
          const settings = (await seasons()).find((r) => r.year === updated.season)?.settings;
          if (settings) sendRegistrationEmail(updated, settings);
          return updated;
        }
        return (await store.getPlayer(player.id))!; // already paid (verify + webhook both arrived)
      } catch (e) {
        if (!(e instanceof ConflictError)) throw e;
      }
    }
    throw new HttpError(409, "Could not assign a player code, please try again.");
  }

  // ---- public API ------------------------------------------------------------

  app.get("/api/health", route(async (_req, res) => {
    const db = await store.ping();
    // Never echo the upstream error (it can be a whole HTML error page); the detail is logged.
    if (!db.ok) console.error("[health] database:", db.message.slice(0, 300));
    res.status(db.ok ? 200 : 503).json({ status: db.ok ? "ok" : "degraded", backend: store.kind, database: db.ok ? db.message : "Unavailable" });
  }));

  app.get("/api/config", route(async (req, res) => {
    const row = await seasonFor(req);
    const current = await currentSeason();
    const env = readRazorpayEnv();
    const mode = resolvePaymentMode(current.settings, env);
    const all = await seasons();
    const body: PublicConfig = {
      season: row.year,
      currentSeason: current.year,
      settings: row.settings,
      seasons: all.map((s) => ({ year: s.year, name: s.settings.name_en, is_current: s.is_current })),
      payment: {
        mode,
        razorpayKeyId: mode === "razorpay" ? env.keyId! : null,
        fee: current.settings.entry_fee,
        closedReason: closedReason(current.settings, env),
      },
      backend: store.kind,
    };
    res.json(body);
  }));

  app.get("/api/players", route(async (req, res) => {
    const { year } = await seasonFor(req);
    const rows = await cache.get(`players:${year}`, () => store.listPlayers(year));
    // Public list: confirmed players only, without private fields.
    res.json(rows.filter((p) => p.payment_status === "paid").map(toPublicPlayer));
  }));

  app.get("/api/owners", route(async (req, res) => {
    const { year } = await seasonFor(req);
    const owners = await cache.get(`owners:${year}`, () => store.listOwners(year));
    // Contact details are for organisers only.
    res.json(owners.map((o) => ({ ...o, contact_info: "" })));
  }));

  app.get("/api/teams", route(async (req, res) => {
    const { year } = await seasonFor(req);
    res.json(await cache.get(`teams:${year}`, () => store.listTeams(year)));
  }));

  app.get("/api/matches", route(async (req, res) => {
    const { year } = await seasonFor(req);
    res.json(await cache.get(`matches:${year}`, () => store.listMatches(year)));
  }));

  app.get("/api/registration/:reference", route(async (req, res) => {
    const ref = String(req.params.reference || "").slice(0, 60);
    const p = await store.findPlayerByReference(ref);
    if (!p) return res.json({ status: "not_found", player_code: null });
    res.json({ status: p.payment_status, player_code: p.payment_status === "paid" ? p.player_code : null, name: p.name });
  }));

  app.post("/api/register", route(async (req, res) => {
    const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "?").split(",")[0].trim();
    if (!registerLimiter.allowed(ip)) throw new HttpError(429, "Too many registrations from this device. Please try again in 15 minutes.");
    registerLimiter.fail(ip);
    const season = await currentSeason();
    const s = season.settings;
    const env = readRazorpayEnv();
    const mode = resolvePaymentMode(s, env);
    if (mode === "closed") {
      throw new HttpError(403, closedReason(s, env) === "payments_not_ready"
        ? "Online payment is not available yet. Please try again later."
        : "Registration is closed.");
    }

    const v = validateRegistration(req.body);
    if (!v.ok) throw new HttpError(400, v.error);
    const input = v.value;

    const all = await store.listPlayers(season.year);
    if (all.filter((p) => p.payment_status === "paid").length >= s.max_players) {
      throw new HttpError(409, "All player slots are filled for this season.");
    }

    const existing = await store.findActiveByIdentity(season.year, input.phone, input.aadhaar);
    const blocking = existing.find((p) => p.payment_status !== "pending_payment");
    if (blocking) {
      throw new HttpError(409, blocking.payment_status === "paid"
        ? "This phone number or Aadhaar is already registered for this season."
        : "A registration with this phone number or Aadhaar already exists. Please contact the organisers.");
    }
    // An unfinished online payment can be retried: reuse that registration.
    const retry = existing.find((p) => p.payment_status === "pending_payment") || null;

    // Payments started in the last HOLD_MS hold a place, so a rush for the last few places
    // can't take more money than there are places. Checkout closes after the same time.
    const now = Date.now();
    const paidCount = all.filter((p) => p.payment_status === "paid").length;
    const held = all.filter((p) => p.payment_status === "pending_payment" && p.id !== retry?.id
      && now - Date.parse(p.created_at) < PAYMENT_HOLD_MS).length;
    if (paidCount + held >= s.max_players) {
      throw new HttpError(409, "The last places are being paid for by other players right now. If any payment isn't completed, its place is released within 15 minutes, so please try again then.");
    }

    const photoUrl = await store.uploadImage(input.photo, `p${season.year}`);
    const base = {
      season: season.year, name: input.name, age: input.age, village: input.village, phone: input.phone,
      aadhaar: input.aadhaar, email: input.email, jersey_size: input.jersey_size, role: input.role, photo_url: photoUrl,
      player_code: null, paid_at: null,
    };

    const receipt = `bt${season.year}_${crypto.randomBytes(5).toString("hex")}`;
    const order = await createRazorpayOrder(env, s.entry_fee, receipt, {
      season: String(season.year), name: input.name, phone: input.phone,
    }).catch((err) => {
      // Razorpay down, slow or misconfigured keys: nothing was charged and no row was saved.
      console.error("[razorpay] order not created", err?.message);
      throw new HttpError(502, "Online payment couldn't start just now. Nothing was charged. Please try again in a minute.");
    });
    const fields = {
      ...base, payment_status: "pending_payment" as const, razorpay_order_id: order.id,
      razorpay_payment_id: null, payment_method: "razorpay" as const, amount_paid: null,
    };
    if (retry) await store.updatePlayer(retry.id, fields);
    else {
      try {
        await store.insertPlayer(fields);
      } catch (e) {
        // The same phone/Aadhaar submitted twice at the same moment.
        if (e instanceof ConflictError) throw new HttpError(409, "This phone number or Aadhaar is already being registered. Wait a minute, then check your status or try again.");
        throw e;
      }
    }
    const result: RegistrationResult = {
      mode: "razorpay", reference: order.id, orderId: order.id, keyId: env.keyId!, amount: order.amount,
      currency: "INR", name: `${s.name_en} ${season.year}`, description: "Player registration fee",
      prefill: { name: input.name, contact: input.phone },
    };
    cache.clear();
    res.json(result);
  }));

  // Browser confirmation after Razorpay Checkout succeeds.
  app.post("/api/payments/verify", route(async (req, res) => {
    const env = readRazorpayEnv();
    if (!razorpayReady(env)) throw new HttpError(503, "Online payments are not configured.");
    const { orderId, paymentId, signature } = req.body || {};
    if (!verifyCheckoutSignature(String(orderId || ""), String(paymentId || ""), String(signature || ""), env.keySecret!)) {
      throw new HttpError(400, "Payment could not be verified. If money was deducted, contact the organisers with your payment ID.");
    }
    const player = await store.findPlayerByReference(String(orderId));
    if (!player) throw new HttpError(404, "Registration not found for this payment.");
    const season = (await seasons()).find((r) => r.year === player.season);
    const paid = await assignCodeAndMarkPaid(player, {
      razorpay_payment_id: String(paymentId), payment_method: "razorpay", amount_paid: season?.settings.entry_fee ?? null,
    });
    res.json({ status: paid.payment_status, player_code: paid.player_code, name: paid.name });
  }));

  // Razorpay server-to-server webhook (backup if the browser closes early).
  const webhook = route(async (req: any, res) => {
    const env = readRazorpayEnv();
    if (!env.webhookSecret) return res.status(503).json({ status: "webhook_not_configured" });
    if (!verifyWebhookSignature(req.rawBody, req.headers["x-razorpay-signature"], env.webhookSecret)) {
      return res.status(400).json({ status: "bad_signature" });
    }
    const event = req.body?.event;
    if (event === "payment.captured" || event === "order.paid") {
      const payment = req.body?.payload?.payment?.entity;
      const orderId = payment?.order_id;
      const player = orderId ? await store.findPlayerByReference(orderId) : null;
      if (player && player.payment_status !== "paid") {
        await assignCodeAndMarkPaid(player, {
          razorpay_payment_id: payment.id, payment_method: "razorpay",
          amount_paid: Number(payment.amount) ? Number(payment.amount) / 100 : null,
        });
      }
    }
    res.json({ status: "processed" });
  });
  app.post("/api/payments/webhook", webhook);
  app.post("/api/razorpay-webhook", webhook); // old URL, in case it is set in the Razorpay dashboard

  // ---- admin API ------------------------------------------------------------

  app.post("/api/admin/login", (req, res) => {
    const pass = adminPass();
    if (!pass) return res.status(503).json({ error: "Admin access is off: set ADMIN_PASS on the server." });
    const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "?").split(",")[0].trim();
    if (!limiter.allowed(ip)) return res.status(429).json({ error: "Too many attempts. Try again in 15 minutes." });
    if (!checkPassword(req.body?.password, pass)) {
      limiter.fail(ip);
      return res.status(401).json({ error: "Incorrect password." });
    }
    limiter.reset(ip);
    res.json(issueToken(pass));
  });

  const admin = express.Router();
  admin.use(requireAdmin);

  admin.get("/status", route(async (_req, res) => {
    const season = await currentSeason();
    const env = readRazorpayEnv();
    const [database, schemaVersion, players] = await Promise.all([
      store.ping(), store.schemaCheck(), store.listPlayers(season.year),
    ]);
    const paid = players.filter((p) => p.payment_status === "paid");
    const body: AdminStatus = {
      backend: store.kind,
      database,
      schemaVersion,
      razorpay: { keys: razorpayReady(env), webhook: Boolean(env.webhookSecret) },
      email: { configured: isEmailConfigured(), column: await store.hasEmailColumn().catch(() => false) },
      paymentMode: resolvePaymentMode(season.settings, env),
      counts: {
        paid: paid.length,
        awaiting: players.filter((p) => p.payment_status === "awaiting_approval").length,
        pendingPayment: players.filter((p) => p.payment_status === "pending_payment").length,
        rejected: players.filter((p) => p.payment_status === "rejected").length,
      },
      collected: paid.reduce((sum, p) => sum + (p.amount_paid ?? 0), 0),
    };
    res.json(body);
  }));

  admin.get("/owners", route(async (req, res) => {
    const { year } = await seasonFor(req);
    res.json(await store.listOwners(year));
  }));

  admin.get("/players", route(async (req, res) => {
    const { year } = await seasonFor(req);
    res.json(await store.listPlayers(year));
  }));

  // Add a player directly (e.g. paid in cash at the ground).
  admin.post("/players", route(async (req, res) => {
    const season = await currentSeason();
    const b = req.body || {};
    const name = String(b.name || "").trim().slice(0, 80);
    if (name.length < 2) throw new HttpError(400, "Name is required.");
    const phone = String(b.phone || "").replace(/\D/g, "").slice(-10);
    const aadhaar = String(b.aadhaar || "").replace(/\D/g, "");
    if (phone && phone.length !== 10) throw new HttpError(400, "Phone must be 10 digits.");
    if (aadhaar && aadhaar.length !== 12) throw new HttpError(400, "Aadhaar must be 12 digits.");
    const email = String(b.email || "").trim().toLowerCase().slice(0, 120);
    if (email && !EMAIL_RE.test(email)) throw new HttpError(400, "Email address is not valid.");
    if (phone || aadhaar) {
      const dup = await store.findActiveByIdentity(season.year, phone || "-", aadhaar || "-");
      if (dup.length) throw new HttpError(409, `Already registered: ${dup[0].name}.`);
    }
    const photo = typeof b.photo === "string" && b.photo ? await store.uploadImage(b.photo, `p${season.year}`) : "";
    const inserted = await store.insertPlayer({
      season: season.year, player_code: null, name, age: Number(b.age) || 18,
      village: String(b.village || "").trim().slice(0, 80), phone, aadhaar, email: email || null,
      jersey_size: (JERSEY_SIZES as readonly string[]).includes(b.jersey_size) ? b.jersey_size : "M",
      role: (PLAYER_ROLES as readonly string[]).includes(b.role) ? b.role : "Allrounder",
      photo_url: photo, payment_status: "awaiting_approval",
      razorpay_order_id: `BT${season.year}-ADM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
      razorpay_payment_id: null, payment_method: "cash",
      amount_paid: Number.isFinite(Number(b.amount_paid)) ? Number(b.amount_paid) : season.settings.entry_fee, paid_at: null,
    });
    const paid = await assignCodeAndMarkPaid(inserted, {});
    res.json(paid);
  }));

  admin.post("/players/:id/approve", route(async (req, res) => {
    const p = await store.getPlayer(Number(req.params.id));
    if (!p) throw new HttpError(404, "Player not found.");
    if (p.payment_status === "paid") return res.json(p);
    res.json(await assignCodeAndMarkPaid(p, {}));
  }));

  admin.post("/players/:id/reject", route(async (req, res) => {
    const p = await store.updatePlayer(Number(req.params.id), { payment_status: "rejected", player_code: null });
    if (!p) throw new HttpError(404, "Player not found.");
    cache.clear();
    res.json(p);
  }));

  // Send the confirmation email again (for example after correcting the address).
  admin.post("/players/:id/email", route(async (req, res) => {
    const p = await store.getPlayer(Number(req.params.id));
    if (!p) throw new HttpError(404, "Player not found.");
    if (p.payment_status !== "paid" || !p.player_code) throw new HttpError(400, "Only confirmed players get the email.");
    if (!p.email) throw new HttpError(400, "This player has no email address. Add one first.");
    if (!isEmailConfigured()) throw new HttpError(503, "Email is not set up: add GMAIL_USER and GMAIL_APP_PASSWORD.");
    const settings = (await seasons()).find((r) => r.year === p.season)?.settings;
    if (!settings) throw new HttpError(404, "Season not found.");
    sendRegistrationEmail(p, settings);
    res.json({ ok: true });
  }));

  admin.put("/players/:id", route(async (req, res) => {
    const id = Number(req.params.id);
    const current = await store.getPlayer(id);
    if (!current) throw new HttpError(404, "Player not found.");
    const b = req.body || {};
    const patch: Partial<Player> = {};
    if (typeof b.name === "string" && b.name.trim()) patch.name = b.name.trim().slice(0, 80);
    if (typeof b.village === "string") patch.village = b.village.trim().slice(0, 80);
    if (Number.isFinite(Number(b.age)) && b.age !== "") patch.age = Number(b.age);
    if ((JERSEY_SIZES as readonly string[]).includes(b.jersey_size)) patch.jersey_size = b.jersey_size;
    if ((PLAYER_ROLES as readonly string[]).includes(b.role)) patch.role = b.role;
    if (typeof b.phone === "string") {
      const phone = b.phone.replace(/\D/g, "");
      if (phone && phone.length !== 10) throw new HttpError(400, "Phone must be 10 digits.");
      patch.phone = phone;
    }
    if (typeof b.aadhaar === "string") {
      const aadhaar = b.aadhaar.replace(/\D/g, "");
      if (aadhaar && aadhaar.length !== 12) throw new HttpError(400, "Aadhaar must be 12 digits.");
      patch.aadhaar = aadhaar;
    }
    if (typeof b.email === "string") {
      const email = b.email.trim().toLowerCase().slice(0, 120);
      if (email && !EMAIL_RE.test(email)) throw new HttpError(400, "Email address is not valid.");
      patch.email = email || null;
    }
    if (typeof b.player_code === "string" && current.payment_status === "paid") {
      const code = b.player_code.replace(/\D/g, "");
      if (!code) throw new HttpError(400, "Player code must be a number.");
      patch.player_code = code.padStart(3, "0");
    }
    if (typeof b.photo === "string" && b.photo) patch.photo_url = await store.uploadImage(b.photo, `p${current.season}`);
    try {
      const updated = await store.updatePlayer(id, patch);
      cache.clear();
      res.json(updated);
    } catch (e) {
      if (e instanceof ConflictError) throw new HttpError(409, "That player code or phone/Aadhaar is already used.");
      throw e;
    }
  }));

  admin.delete("/players/:id", route(async (req, res) => {
    await store.deletePlayer(Number(req.params.id));
    cache.clear();
    res.json({ ok: true });
  }));

  // Owners
  async function ownerFields(b: any, season: number): Promise<Omit<Owner, "id" | "created_at">> {
    const name = String(b?.name || "").trim().slice(0, 100);
    const team = String(b?.team_name || "").trim().slice(0, 100);
    if (!name || !team) throw new HttpError(400, "Owner name and team name are required.");
    const upload = async (v: any, prefix: string) => (typeof v === "string" && v ? store.uploadImage(v, prefix) : "");
    return {
      season, name, team_name: team,
      photo_url: await upload(b.photo_url, `o${season}`),
      logo_url: (await upload(b.logo_url, `logo${season}`)) || null,
      contact_info: String(b.contact_info || "").trim().slice(0, 100),
      bio: String(b.bio || "").trim().slice(0, 300),
    };
  }

  admin.post("/owners", route(async (req, res) => {
    const season = await seasonFor(req);
    const o = await store.insertOwner(await ownerFields(req.body, season.year));
    cache.clear();
    res.json(o);
  }));

  admin.put("/owners/:id", route(async (req, res) => {
    const season = await seasonFor(req);
    const { season: _s, ...fields } = await ownerFields(req.body, season.year);
    const o = await store.updateOwner(Number(req.params.id), fields);
    if (!o) throw new HttpError(404, "Owner not found.");
    cache.clear();
    res.json(o);
  }));

  admin.delete("/owners/:id", route(async (req, res) => {
    await store.deleteOwner(Number(req.params.id));
    cache.clear();
    res.json({ ok: true });
  }));

  // Teams
  admin.put("/teams", route(async (req, res) => {
    const season = await seasonFor(req);
    const team = cleanTeam(req.body, season.year);
    if (typeof req.body?.logoUrl === "string" && req.body.logoUrl.startsWith("data:")) {
      team.logoUrl = await store.uploadImage(req.body.logoUrl, `team${season.year}`);
    }
    const original = typeof req.body?.originalName === "string" ? req.body.originalName : "";
    if (original && original !== team.name) await store.deleteTeam(season.year, original);
    await store.saveTeam(team);
    cache.clear();
    res.json(team);
  }));

  admin.delete("/teams/:name", route(async (req, res) => {
    const season = await seasonFor(req);
    await store.deleteTeam(season.year, String(req.params.name));
    cache.clear();
    res.json({ ok: true });
  }));

  // Matches
  admin.put("/matches", route(async (req, res) => {
    const season = await seasonFor(req);
    const match = cleanMatch(req.body, season.year);
    const original = Number(req.body?.originalNumber);
    if (original && original !== match.matchNumber) await store.deleteMatch(season.year, original);
    await store.saveMatch(match);
    cache.clear();
    res.json(match);
  }));

  admin.delete("/matches/:number", route(async (req, res) => {
    const season = await seasonFor(req);
    await store.deleteMatch(season.year, Number(req.params.number));
    cache.clear();
    res.json({ ok: true });
  }));

  // Settings for a season
  admin.put("/settings", route(async (req, res) => {
    const season = await seasonFor(req);
    let settings = cleanSettings(req.body, season.settings);
    if (typeof req.body?.logo_upload === "string" && req.body.logo_upload.startsWith("data:")) {
      settings = { ...settings, logo_url: await store.uploadImage(req.body.logo_upload, "logo") };
    }
    await store.saveSeason(season.year, settings);
    cache.clear();
    res.json(settings);
  }));

  // Start a new season (e.g. 2027) and make it the current one.
  admin.post("/seasons", route(async (req, res) => {
    const year = Number(req.body?.year);
    if (!Number.isInteger(year) || year < 2026 || year > 2100) throw new HttpError(400, "Enter a valid year.");
    const rows = await seasons();
    if (rows.some((r) => r.year === year)) throw new HttpError(409, `Season ${year} already exists.`);
    const from = await currentSeason();
    await store.saveSeason(year, nextSeasonSettings(from.settings, year));
    if (req.body?.copyTeams) {
      for (const t of await store.listTeams(from.year)) {
        await store.saveTeam({ ...t, season: year, roster: Array(from.settings.squad_size).fill(0) });
      }
    }
    if (req.body?.copyOwners) {
      for (const o of await store.listOwners(from.year)) {
        const { id: _i, created_at: _c, ...rest } = o;
        await store.insertOwner({ ...rest, season: year });
      }
    }
    await store.setCurrentSeason(year);
    cache.clear();
    res.json({ ok: true, year });
  }));

  admin.post("/seasons/:year/current", route(async (req, res) => {
    const year = Number(req.params.year);
    if (!(await seasons()).some((r) => r.year === year)) throw new HttpError(404, "Season not found.");
    await store.setCurrentSeason(year);
    cache.clear();
    res.json({ ok: true });
  }));

  admin.post("/upload", route(async (req, res) => {
    const image = req.body?.image;
    if (typeof image !== "string" || !/^data:image\/(jpeg|png|webp);base64,/.test(image)) {
      throw new HttpError(400, "Upload a JPG, PNG or WEBP image.");
    }
    res.json({ url: await store.uploadImage(image, String(req.body?.prefix || "img").replace(/\W/g, "").slice(0, 20) || "img") });
  }));

  app.use("/api/admin", admin);

  app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

  // Errors: readable message for the page, details only in server logs.
  app.use((err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    if (err?.type === "entity.too.large") return res.status(413).json({ error: "Upload is too large. Please use a smaller photo." });
    if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "The request could not be read. Please try again." });
    console.error("Unhandled API error:", err);
    // Organisers get the technical detail to act on; the public gets a plain message.
    const isAdmin = req.originalUrl.startsWith("/api/admin");
    res.status(500).json({
      error: isAdmin && err?.message ? `Server error: ${err.message}` : "Something went wrong on our side. Please try again in a few minutes.",
    });
  });

  return app;
}
