import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { createApp } from "../server/app.js";
import { MemoryStore } from "../server/store.js";
import { issueToken, verifyToken } from "../server/auth.js";
import { closedReason, verifyCheckoutSignature, verifyWebhookSignature, resolvePaymentMode } from "../server/payments.js";
import { validateRegistration } from "../server/validation.js";
import { SETTINGS_2026 } from "../shared/season2026.js";
import { isValidAadhaar, withAadhaarCheckDigit } from "../shared/aadhaar.js";
import { captureEmailsForTests, type Mail } from "../server/email.js";

const PHOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

describe("payment signatures", () => {
  test("checkout signature: accepts Razorpay's HMAC and rejects tampering", () => {
    const secret = "test_secret";
    const sig = crypto.createHmac("sha256", secret).update("order_1|pay_1").digest("hex");
    assert.equal(verifyCheckoutSignature("order_1", "pay_1", sig, secret), true);
    assert.equal(verifyCheckoutSignature("order_2", "pay_1", sig, secret), false);
    assert.equal(verifyCheckoutSignature("order_1", "pay_1", "simulated_checksum_bypass", secret), false);
  });

  test("webhook signature: requires a secret and a matching HMAC of the raw body", () => {
    const body = Buffer.from('{"event":"payment.captured"}');
    const sig = crypto.createHmac("sha256", "whsec").update(body).digest("hex");
    assert.equal(verifyWebhookSignature(body, sig, "whsec"), true);
    assert.equal(verifyWebhookSignature(body, sig, undefined), false);
    assert.equal(verifyWebhookSignature(body, "nope", "whsec"), false);
  });

  test("payment mode: Razorpay only, and only when registration is open and keys are set", () => {
    const open = { ...SETTINGS_2026, registration_open: true };
    const keys = { keyId: "k", keySecret: "s" };
    assert.equal(resolvePaymentMode(open, keys), "razorpay");
    assert.equal(resolvePaymentMode(open, {}), "closed");
    assert.equal(closedReason(open, {}), "payments_not_ready");
    assert.equal(resolvePaymentMode(SETTINGS_2026, keys), "closed");
    assert.equal(closedReason(SETTINGS_2026, keys), "not_open");
    assert.equal(closedReason(open, keys), null);
  });
});

describe("admin tokens", () => {
  test("valid until expiry, invalid after a password change", () => {
    const { token } = issueToken("pass-1");
    assert.equal(verifyToken(token, "pass-1"), true);
    assert.equal(verifyToken(token, "pass-2"), false);
    assert.equal(verifyToken(token, "pass-1", Date.now() + 13 * 3600_000), false);
    assert.equal(verifyToken("123.abc", "pass-1"), false);
  });
});

describe("registration validation", () => {
  const good = { name: "Ravi Kumar", village: "Managondanahalli", age: 22, phone: "9876543210", aadhaar: withAadhaarCheckDigit("23412341234"), email: "Ravi@Example.com", jersey_size: "L", role: "Batsman", photo: PHOTO };

  test("accepts a valid form and normalises +91 phone numbers", () => {
    const r = validateRegistration({ ...good, phone: "+91 98765 43210" });
    assert.equal(r.ok, true);
    if (r.ok) assert.equal(r.value.phone, "9876543210");
  });

  test("rejects anything that could inject into a database filter", () => {
    for (const phone of ["1,aadhaar.neq.0", "98765abcde", "12345"]) {
      assert.equal(validateRegistration({ ...good, phone }).ok, false, phone);
    }
    assert.equal(validateRegistration({ ...good, aadhaar: "12345678901" }).ok, false);
  });

  test("Aadhaar check digit catches typos; email is required and lowercased", () => {
    assert.equal(isValidAadhaar(good.aadhaar), true);
    const typo = good.aadhaar.slice(0, 11) + String((Number(good.aadhaar[11]) + 1) % 10);
    assert.equal(validateRegistration({ ...good, aadhaar: typo }).ok, false);
    assert.equal(validateRegistration({ ...good, aadhaar: "012345678901" }).ok, false); // can't start with 0/1
    assert.equal(validateRegistration({ ...good, email: "" }).ok, false);
    assert.equal(validateRegistration({ ...good, email: "ravi@gmail" }).ok, false);
    const r = validateRegistration(good);
    assert.equal(r.ok && r.value.email, "ravi@example.com");
  });

});

describe("API (demo store)", () => {
  let server: Server;
  let base = "";
  let store: MemoryStore;
  const env = { ...process.env };

  const call = async (path: string, init: RequestInit & { json?: unknown; token?: string } = {}) => {
    const headers: Record<string, string> = { ...(init.headers as any) };
    if (init.json !== undefined) headers["Content-Type"] = "application/json";
    if (init.token) headers.Authorization = `Bearer ${init.token}`;
    const res = await fetch(base + path, { ...init, headers, body: init.json !== undefined ? JSON.stringify(init.json) : init.body });
    const body = await res.json().catch(() => null);
    return { status: res.status, body };
  };
  const login = async () => (await call("/api/admin/login", { method: "POST", json: { password: "secret-pass" } })).body.token as string;

  before(async () => {
    process.env.ADMIN_PASS = "secret-pass";
    process.env.CACHE_SECONDS = "0";
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    delete process.env.RAZORPAY_WEBHOOK_SECRET;
    store = new MemoryStore();
    server = createApp(store).listen(0);
    await new Promise((r) => server.once("listening", r));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  after(() => { server.close(); process.env = env; });

  test("public players never include phone, Aadhaar or payment references", async () => {
    const { body } = await call("/api/players");
    assert.ok(body.length > 50);
    for (const p of body) {
      assert.equal(p.phone, undefined);
      assert.equal(p.aadhaar, undefined);
      assert.equal(p.razorpay_payment_id, undefined);
    }
  });

  test("public owners never include contact details; admins still see them", async () => {
    await store.updateOwner((await store.listOwners(2026))[0].id, { contact_info: "9999999999" });
    const pub = (await call("/api/owners?season=2026")).body;
    assert.ok(pub.length > 0);
    assert.ok(pub.every((o: any) => !o.contact_info));
    assert.equal((await call("/api/admin/owners?season=2026")).status, 401);
    const token = await login();
    const adm = (await call("/api/admin/owners?season=2026", { token })).body;
    assert.ok(adm.some((o: any) => o.contact_info === "9999999999"));
  });

  test("admin endpoints reject missing, wrong and forged credentials", async () => {
    assert.equal((await call("/api/admin/players")).status, 401);
    assert.equal((await call("/api/admin/players", { token: "9999999999999.deadbeef" })).status, 401);
    assert.equal((await call("/api/admin/login", { method: "POST", json: { password: "mcc@2468" } })).status, 401);
    assert.equal((await call("/api/admin/players", { token: await login() })).status, 200);
  });

  test("forged webhooks are refused", async () => {
    const r = await call("/api/payments/webhook", { method: "POST", json: { event: "payment.captured" }, headers: { "x-razorpay-signature": "simulated_checksum_bypass" } });
    assert.equal(r.status, 503); // no webhook secret configured
  });

  test("full season flow: new season, online registration, duplicate block, payment, code numbering", async () => {
    const token = await login();

    // Registration is closed in 2026.
    assert.equal((await call("/api/register", { method: "POST", json: {} })).status, 403);

    // Start 2027 copying teams and owners, then open registration.
    assert.equal((await call("/api/admin/seasons", { method: "POST", token, json: { year: 2027, copyTeams: true, copyOwners: true } })).status, 200);
    const cfg0 = (await call("/api/config")).body;
    assert.equal(cfg0.currentSeason, 2027);
    assert.equal(cfg0.payment.mode, "closed");
    assert.equal((await call("/api/admin/settings?season=2027", { method: "PUT", token, json: { registration_open: true, entry_fee: 150 } })).status, 200);

    // Open, but no Razorpay keys yet: still closed, with the reason.
    const cfgNoKeys = (await call("/api/config")).body;
    assert.equal(cfgNoKeys.payment.mode, "closed");
    assert.equal(cfgNoKeys.payment.closedReason, "payments_not_ready");
    assert.equal(cfgNoKeys.payment.upiId, undefined);

    process.env.RAZORPAY_KEY_ID = "rzp_test_dummy";
    process.env.RAZORPAY_KEY_SECRET = "key_secret";
    const realFetch = globalThis.fetch;
    let orders = 0;
    globalThis.fetch = (async (url: any, init?: any) => {
      if (String(url).startsWith("https://api.razorpay.com/v1/orders")) {
        const sent = JSON.parse(init.body);
        assert.equal(init.headers.Authorization, "Basic " + Buffer.from("rzp_test_dummy:key_secret").toString("base64"));
        return new Response(JSON.stringify({ id: `order_T${++orders}`, amount: sent.amount, currency: "INR" }), { status: 200 });
      }
      return realFetch(url, init);
    }) as typeof fetch;
    try {
      const cfg = (await call("/api/config")).body;
      assert.equal(cfg.payment.mode, "razorpay");
      assert.equal(cfg.payment.fee, 150);
      assert.equal((await call("/api/teams")).body.length, 12);
      assert.equal((await call("/api/players")).body.length, 0); // 2027 starts empty
      assert.ok((await call("/api/players?season=2026")).body.length > 50); // 2026 kept as history

      // A 2026 player can register again in 2027 with the same phone/Aadhaar.
      const p2026 = (await store.listPlayers(2026))[0];
      const form = { name: "Ravi Kumar", village: "Devanahalli", age: 24, phone: p2026.phone, aadhaar: p2026.aadhaar, email: "ravi@example.com", jersey_size: "L", role: "Bowler", photo: PHOTO };
      const reg = await call("/api/register", { method: "POST", json: form });
      assert.equal(reg.status, 200, JSON.stringify(reg.body));
      assert.equal(reg.body.mode, "razorpay");
      assert.equal(reg.body.amount, 15000);

      // Retrying an unfinished payment reuses the registration (new order, no duplicate row).
      const retry = await call("/api/register", { method: "POST", json: form });
      assert.equal(retry.status, 200);
      assert.equal((await store.listPlayers(2027)).length, 1);

      // Pay the latest order -> first 2027 code is 001.
      const signature = crypto.createHmac("sha256", "key_secret").update(`${retry.body.orderId}|pay_A`).digest("hex");
      const paid = await call("/api/payments/verify", { method: "POST", json: { orderId: retry.body.orderId, paymentId: "pay_A", signature } });
      assert.equal(paid.status, 200, JSON.stringify(paid.body));
      assert.equal(paid.body.player_code, "001");

      // Once paid, the same person can't register again.
      assert.equal((await call("/api/register", { method: "POST", json: form })).status, 409);
      assert.equal((await call("/api/register", { method: "POST", json: { ...form, phone: "9000000001" } })).status, 409);

      // Cash player added at the ground gets 002.
      const cash = await call("/api/admin/players", { method: "POST", token, json: { name: "Walk-in Player", village: "Koira", age: 20 } });
      assert.equal(cash.status, 200, JSON.stringify(cash.body));
      assert.equal(cash.body.player_code, "002");
      assert.equal(cash.body.payment_method, "cash");

      const status = (await call("/api/admin/status", { token })).body;
      assert.equal(status.counts.paid, 2);
      assert.equal(status.collected, 300);

      // Rush for the last place: one payment in progress holds it, a second player is turned
      // away instead of paying for a place that doesn't exist; the first can still retry.
      assert.equal((await call("/api/admin/settings?season=2027", { method: "PUT", token, json: { max_players: 3, contact_phone: "9000012345" } })).status, 200);
      assert.equal((await call("/api/config")).body.settings.contact_phone, "9000012345"); // contact fields save on older seasons too
      const a = { ...form, name: "Last Place A", phone: "9000000011", aadhaar: withAadhaarCheckDigit("90000000001") };
      const b = { ...form, name: "Last Place B", phone: "9000000012", aadhaar: withAadhaarCheckDigit("90000000002") };
      assert.equal((await call("/api/register", { method: "POST", json: a })).status, 200);
      const blocked = await call("/api/register", { method: "POST", json: b });
      assert.equal(blocked.status, 409);
      assert.match(blocked.body.error, /being paid for/);
      assert.equal((await call("/api/register", { method: "POST", json: a })).status, 200);
    } finally {
      globalThis.fetch = realFetch;
      delete process.env.RAZORPAY_KEY_ID;
      delete process.env.RAZORPAY_KEY_SECRET;
    }
  });

  test("Razorpay flow: order, verified payment, webhook replay is idempotent", async () => {
    process.env.RAZORPAY_KEY_ID = "rzp_test_dummy";
    process.env.RAZORPAY_KEY_SECRET = "key_secret";
    process.env.RAZORPAY_WEBHOOK_SECRET = "hook_secret";
    try {
      // Simulate an order the server created (the real one needs Razorpay's API).
      const season = (await call("/api/config")).body.currentSeason;
      const player = await store.insertPlayer({
        season, player_code: null, name: "Online Payer", age: 21, village: "X", phone: "9123412341", aadhaar: "432143214321", email: "payer@example.com",
        jersey_size: "M", role: "Batsman", photo_url: "", payment_status: "pending_payment", razorpay_order_id: "order_TEST1",
        razorpay_payment_id: null, payment_method: "razorpay", amount_paid: null, paid_at: null,
      });

      const sent: Mail[] = [];
      captureEmailsForTests((m) => sent.push(m));

      const bad = await call("/api/payments/verify", { method: "POST", json: { orderId: "order_TEST1", paymentId: "pay_1", signature: "x" } });
      assert.equal(bad.status, 400);

      const signature = crypto.createHmac("sha256", "key_secret").update("order_TEST1|pay_1").digest("hex");
      const ok = await call("/api/payments/verify", { method: "POST", json: { orderId: "order_TEST1", paymentId: "pay_1", signature } });
      assert.equal(ok.status, 200, JSON.stringify(ok.body));
      assert.equal(ok.body.status, "paid");
      const code = ok.body.player_code;

      // Webhook arriving afterwards must not change the code.
      const payload = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: { id: "pay_1", order_id: "order_TEST1", amount: 15000 } } } });
      const sig = crypto.createHmac("sha256", "hook_secret").update(payload).digest("hex");
      const res = await fetch(base + "/api/payments/webhook", { method: "POST", headers: { "Content-Type": "application/json", "x-razorpay-signature": sig }, body: payload });
      assert.equal(res.status, 200);
      assert.equal((await store.getPlayer(player.id))!.player_code, code);

      // Exactly one confirmation email, even though verify and the webhook both confirmed it.
      await new Promise((r) => setTimeout(r, 50));
      assert.equal(sent.length, 1);
      assert.equal(sent[0].to, "payer@example.com");
      assert.match(sent[0].subject, new RegExp(`Player #${code}`));
      assert.match(sent[0].html, /order_TEST1/);
      assert.ok(!sent[0].html.includes("432143214321"), "Aadhaar must not be emailed");

      // Email stays private.
      const pub = (await call(`/api/players?season=${season}`)).body;
      assert.ok(pub.every((p: any) => p.email === undefined));
    } finally {
      captureEmailsForTests(null);
      delete process.env.RAZORPAY_KEY_ID;
      delete process.env.RAZORPAY_KEY_SECRET;
      delete process.env.RAZORPAY_WEBHOOK_SECRET;
    }
  });
});
