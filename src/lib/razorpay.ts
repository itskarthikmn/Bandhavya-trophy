// Loads Razorpay Checkout on demand and resolves with the signed payment result.

declare global {
  interface Window { Razorpay?: any }
}

let loading: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => { loading = null; reject(new Error("Couldn't load the payment window. Check your connection and try again.")); };
    document.body.appendChild(s);
  });
  return loading;
}

export interface CheckoutSuccess {
  orderId: string;
  paymentId: string;
  signature: string;
}

export async function openCheckout(opts: {
  keyId: string; orderId: string; amount: number; name: string; description: string;
  prefill: { name: string; contact: string }; logo?: string;
}): Promise<CheckoutSuccess> {
  await loadScript();
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: opts.keyId,
      order_id: opts.orderId,
      amount: opts.amount,
      currency: "INR",
      name: opts.name,
      description: opts.description,
      image: opts.logo || undefined,
      prefill: opts.prefill,
      theme: { color: "#d7141a" },
      // Close the payment window after 15 minutes: the server holds the player's place for the
      // same time (PAYMENT_HOLD_MS in server/payments.ts), so a place is never sold twice.
      timeout: 900,
      handler: (r: any) => resolve({ orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }),
      modal: { ondismiss: () => reject(new Error("dismissed")) },
    });
    rzp.on("payment.failed", (r: any) => reject(new Error(r?.error?.description || "Payment failed.")));
    rzp.open();
  });
}
