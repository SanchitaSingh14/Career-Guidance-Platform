import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCourseBySlug, getCurrentUser, isUserEnrolled } from "@/lib/queries";
import { createRazorpayOrder, getRazorpayPublicKey } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to purchase or enroll in a course." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const courseId = String(body.courseId || "").trim();
    const course = getCourseBySlug(courseId);
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    if (isUserEnrolled(user.id, course.id)) {
      return NextResponse.json({ alreadyEnrolled: true, courseSlug: course.slug });
    }

    const db = getDb();
    const now = new Date().toISOString();

    // Free course instant enrollment
    if (course.is_free === 1 || course.price === 0) {
      const enrId = `enr_${crypto.randomBytes(5).toString("hex")}`;
      db.prepare(`
        INSERT INTO enrollments (id, user_id, course_id, payment_id, progress_percent, created_at)
        VALUES (?, ?, ?, NULL, 0, ?)
      `).run(enrId, user.id, course.id, now);
      db.prepare("UPDATE courses SET students_count = students_count + 1 WHERE id = ?").run(course.id);
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, message, link, is_read, created_at)
        VALUES (?, ?, ?, ?, ?, 0, ?)
      `).run(
        `notif_${crypto.randomBytes(5).toString("hex")}`,
        user.id,
        "Course Unlocked!",
        `You are enrolled in ${course.title}. Start watching lectures now!`,
        `/learn/${course.slug}`,
        now
      );
      return NextResponse.json({ freeEnrolled: true, courseSlug: course.slug });
    }

    const receipt = `rcpt_${crypto.randomBytes(5).toString("hex")}`;
    const order = await createRazorpayOrder({
      amountInRupees: course.price,
      receipt,
      notes: {
        courseId: course.id,
        userId: user.id,
      },
    });

    const payRowId = `pay_${crypto.randomBytes(6).toString("hex")}`;
    db.prepare(`
      INSERT INTO payments (id, user_id, course_id, razorpay_order_id, amount, currency, method, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', 'created', ?)
    `).run(payRowId, user.id, course.id, order.id, course.price, order.currency, now);

    return NextResponse.json({
      orderId: order.id,
      amountPaise: order.amount,
      amountRupees: course.price,
      currency: order.currency,
      keyId: getRazorpayPublicKey(),
      mode: order.mode,
      course: {
        id: course.id,
        title: course.title,
        slug: course.slug,
      },
      prefill: {
        name: user.name,
        email: user.email,
        contact: user.phone,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to initialize payment order" },
      { status: 500 }
    );
  }
}
