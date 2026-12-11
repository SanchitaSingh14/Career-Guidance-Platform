import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/queries";
import { verifyRazorpaySignature } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const orderId = String(body.razorpay_order_id || "").trim();
    const paymentId = String(body.razorpay_payment_id || "").trim();
    const signature = String(body.razorpay_signature || "").trim();
    const method = String(body.method || "upi").trim();

    if (!orderId || !paymentId || !signature) {
      return NextResponse.json(
        { error: "Incomplete Razorpay verification payload." },
        { status: 400 }
      );
    }

    const db = getDb();
    const paymentRow = db
      .prepare("SELECT * FROM payments WHERE razorpay_order_id = ? AND user_id = ?")
      .get(orderId, user.id) as Record<string, unknown> | undefined;

    if (!paymentRow) {
      return NextResponse.json({ error: "Payment order record not found." }, { status: 404 });
    }

    // Strict backend cryptographic signature verification
    const valid = verifyRazorpaySignature({ orderId, paymentId, signature });
    if (!valid) {
      db.prepare("UPDATE payments SET status = 'failed' WHERE id = ?").run(String(paymentRow.id));
      return NextResponse.json(
        { error: "Payment signature verification failed. Course remains locked." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const courseId = String(paymentRow.course_id);
    const invoiceNumber =
      String(paymentRow.invoice_number || "") ||
      `INV-2026-${crypto.randomInt(1000, 9999)}`;

    if (paymentRow.status !== "paid") {
      db.prepare(`
        UPDATE payments
        SET razorpay_payment_id = ?, razorpay_signature = ?, method = ?,
            status = 'paid', invoice_number = ?, verified_at = ?
        WHERE id = ?
      `).run(paymentId, signature, method, invoiceNumber, now, String(paymentRow.id));
    }

    // Unlock course enrollment atomically
    const existingEnrollment = db
      .prepare("SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?")
      .get(user.id, courseId);

    if (!existingEnrollment) {
      db.prepare(`
        INSERT INTO enrollments (id, user_id, course_id, payment_id, progress_percent, created_at)
        VALUES (?, ?, ?, ?, 0, ?)
      `).run(`enr_${crypto.randomBytes(5).toString("hex")}`, user.id, courseId, String(paymentRow.id), now);

      db.prepare("UPDATE courses SET students_count = students_count + 1 WHERE id = ?").run(courseId);
    }

    const course = db
      .prepare("SELECT title, slug FROM courses WHERE id = ?")
      .get(courseId) as { title: string; slug: string } | undefined;

    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, link, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, 0, ?)
    `).run(
      `notif_${crypto.randomBytes(5).toString("hex")}`,
      user.id,
      "Payment Verified & Course Unlocked!",
      `Invoice ${invoiceNumber}: You now have full access to ${course?.title || "your course"}.`,
      `/learn/${course?.slug || ""}`,
      now
    );

    return NextResponse.json({
      verified: true,
      invoiceNumber,
      paymentId: String(paymentRow.id),
      courseSlug: course?.slug || "",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification error" },
      { status: 500 }
    );
  }
}
