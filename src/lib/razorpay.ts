import crypto from "node:crypto";
import Razorpay from "razorpay";

const globalForRazorpay = globalThis as unknown as {
  __ascendpathSandboxSecret?: string;
};

export function isRazorpayLiveConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );
}

export function getRazorpayPublicKey(): string {
  return process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_ascendpath_sandbox";
}

function getRazorpaySecret(): string {
  if (process.env.RAZORPAY_KEY_SECRET) {
    return process.env.RAZORPAY_KEY_SECRET;
  }
  if (!globalForRazorpay.__ascendpathSandboxSecret) {
    globalForRazorpay.__ascendpathSandboxSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalForRazorpay.__ascendpathSandboxSecret;
}

export async function createRazorpayOrder(params: {
  amountInRupees: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<{
  id: string;
  amount: number;
  currency: string;
  mode: "live" | "sandbox";
}> {
  const amountPaise = Math.max(0, Math.round(params.amountInRupees * 100));

  if (isRazorpayLiveConfigured()) {
    const instance = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
    const order = await instance.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: params.receipt,
      notes: params.notes,
    });
    return {
      id: order.id,
      amount: Number(order.amount),
      currency: order.currency,
      mode: "live",
    };
  }

  // Cryptographically verifiable sandbox order (server holds secret)
  const orderId = `order_${crypto.randomBytes(8).toString("hex")}`;
  return {
    id: orderId,
    amount: amountPaise,
    currency: "INR",
    mode: "sandbox",
  };
}

export function signRazorpayPayload(orderId: string, paymentId: string): string {
  return crypto
    .createHmac("sha256", getRazorpaySecret())
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
}

export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const expected = signRazorpayPayload(params.orderId, params.paymentId);
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(params.signature, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
