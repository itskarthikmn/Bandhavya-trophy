import crypto from "crypto";
import Razorpay from "razorpay";
import type { PaymentMode, TournamentSettings } from "../shared/types.js";

// Razorpay switches on by itself when RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET
// are set (e.g. in Vercel's environment variables). Without them the site
// falls back to manual UPI with admin approval.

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

export function resolvePaymentMode(settings: TournamentSettings, env: RazorpayEnv): PaymentMode {
  if (!settings.registration_open) return "closed";
  if (settings.payment_mode === "auto" && razorpayReady(env)) return "razorpay";
  return "upi";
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
  const client = new Razorpay({ key_id: env.keyId!, key_secret: env.keySecret! });
  const order: any = await client.orders.create({
    amount: Math.round(amountRupees * 100),
    currency: "INR",
    receipt: receipt.slice(0, 40),
    notes,
  });
  return { id: order.id, amount: Number(order.amount), currency: "INR" };
}
