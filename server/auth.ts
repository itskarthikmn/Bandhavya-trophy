import crypto from "crypto";

// Admin sessions are stateless signed tokens: "<expiresAtMs>.<hmac>".
// The signing key is derived from ADMIN_PASS, so changing the password
// logs every admin out. Works across serverless instances (Vercel).

const SESSION_HOURS = 12;

function signingKey(adminPass: string): Buffer {
  return crypto.createHash("sha256").update(`bandhavya-admin-session:${adminPass}`).digest();
}

function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function checkPassword(provided: unknown, adminPass: string | undefined): boolean {
  // Ignore spaces around the password (phone keyboards and copy-paste often add them).
  if (!adminPass || typeof provided !== "string" || provided.trim().length === 0) return false;
  return safeEqual(provided.trim(), adminPass.trim());
}

export function issueToken(adminPass: string, now = Date.now()): { token: string; expiresAt: number } {
  const expiresAt = now + SESSION_HOURS * 3600_000;
  const mac = crypto.createHmac("sha256", signingKey(adminPass)).update(String(expiresAt)).digest("hex");
  return { token: `${expiresAt}.${mac}`, expiresAt };
}

export function verifyToken(token: unknown, adminPass: string | undefined, now = Date.now()): boolean {
  if (!adminPass || typeof token !== "string") return false;
  const [exp, mac] = token.split(".");
  const expiresAt = Number(exp);
  if (!exp || !mac || !Number.isFinite(expiresAt) || expiresAt < now) return false;
  const expected = crypto.createHmac("sha256", signingKey(adminPass)).update(exp).digest("hex");
  return safeEqual(mac, expected);
}

/** Simple per-IP limiter for login attempts (per server instance). */
export class LoginLimiter {
  private attempts = new Map<string, { count: number; resetAt: number }>();
  constructor(private max = 8, private windowMs = 15 * 60_000) {}

  allowed(key: string, now = Date.now()): boolean {
    const entry = this.attempts.get(key);
    if (!entry || entry.resetAt < now) return true;
    return entry.count < this.max;
  }

  fail(key: string, now = Date.now()): void {
    const entry = this.attempts.get(key);
    if (!entry || entry.resetAt < now) {
      this.attempts.set(key, { count: 1, resetAt: now + this.windowMs });
    } else {
      entry.count++;
    }
  }

  reset(key: string): void {
    this.attempts.delete(key);
  }
}
