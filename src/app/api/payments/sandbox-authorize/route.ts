import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/queries";
import { isRazorpayLiveConfigured, signRazorpayPayload } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  if (isRazorpayLiveConfigured()) {
    return NextResponse.json(
      { error: "Sandbox gateway is disabled when live Razorpay keys are configured." },
      { status: 400 }
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const orderId = String(body.orderId || "").trim();
  const method = String(body.method || "upi").trim();

  const db = getDb();
  const orderRow = db
    .prepare("SELECT * FROM payments WHERE razorpay_order_id = ? AND user_id = ?")
    .get(orderId, user.id) as Record<string, unknown> | undefined;

  if (!orderRow) {
    return NextResponse.json({ error: "Order not found for user" }, { status: 404 });
  }

  const paymentId = `pay_${crypto.randomBytes(7).toString("hex")}`;
  const signature = signRazorpayPayload(orderId, paymentId);

  return NextResponse.json({
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
    method,
  });
}
