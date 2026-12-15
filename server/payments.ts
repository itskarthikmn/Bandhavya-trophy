import crypto from "crypto";
import type { ClosedReason, PaymentMode, TournamentSettings } from "../shared/types.js";

// Registration fees are paid online through Razorpay only. Payments switch on
// when RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set (e.g. in Vercel's
// environment variables); until then online registration stays closed.

export interface RazorpayEnv {
  keyId?: string;
  keySecret?: string;
  webhookSecret?: string;
}

export function readRazorpayEnv(env = process.env): RazorpayEnv {
  return {
    keyId: env.RAZORPAY_KEY_ID?.trim() || undefined,
    keySecret: env.RAZORPAY_KEY_SECRET?.trim() || undefined,
    webhookSecret: env.RAZORPAY_WEBHOOK_SECRET?.trim() || undefined,
  };
}

export function razorpayReady(env: RazorpayEnv): boolean {
  return Boolean(env.keyId && env.keySecret);
}

/** How long a started payment holds a place; the checkout window closes after the same time. */
export const PAYMENT_HOLD_MS = 15 * 60_000;

export function resolvePaymentMode(settings: TournamentSettings, env: RazorpayEnv): PaymentMode {
  return settings.registration_open && razorpayReady(env) ? "razorpay" : "closed";
}

/** Why registration is closed, for the message players see. */
export function closedReason(settings: TournamentSettings, env: RazorpayEnv): ClosedReason | null {
  if (!settings.registration_open) return "not_open";
  if (!razorpayReady(env)) return "payments_not_ready";
  return null;
}

function hmacHex(secret: string, data: string | Buffer): string {
  return crypto.createHmac("sha256", secret).update(data).digest("hex");
}

function safeHexEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

/** Signature Razorpay Checkout returns to the browser after a successful payment. */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string, keySecret: string): boolean {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  return safeHexEqual(hmacHex(keySecret, `${orderId}|${paymentId}`), signature);
}

/** Signature on Razorpay webhook calls (X-Razorpay-Signature over the raw body). */
export function verifyWebhookSignature(rawBody: Buffer | undefined, signature: unknown, webhookSecret: string | undefined): boolean {
  if (!rawBody || typeof signature !== "string" || !webhookSecret) return false;
  return safeHexEqual(hmacHex(webhookSecret, rawBody), signature);
}

export interface CreatedOrder {
  id: string;
  amount: number;
  currency: "INR";
}

export async function createRazorpayOrder(
  env: RazorpayEnv,
  amountRupees: number,
  receipt: string,
  notes: Record<string, string>,
): Promise<CreatedOrder> {
  // Razorpay Orders API: https://razorpay.com/docs/api/orders/create/
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${env.keyId}:${env.keySecret}`).toString("base64"),
    },
    body: JSON.stringify({ amount: Math.round(amountRupees * 100), currency: "INR", receipt: receipt.slice(0, 40), notes }),
    signal: AbortSignal.timeout(15000),
  });
  const order: any = await res.json().catch(() => null);
  if (!res.ok || !order?.id) {
    throw new Error(`Razorpay order failed (${res.status}): ${order?.error?.description || "no details"}`);
  }
  return { id: order.id, amount: Number(order.amount), currency: "INR" };
}
