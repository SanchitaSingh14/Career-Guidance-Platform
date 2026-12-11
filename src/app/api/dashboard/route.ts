import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/queries";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();

  const enrollments = db
    .prepare(`
      SELECT e.id as enrollment_id, e.progress_percent, e.completed_at, e.certificate_code, e.created_at as enrolled_at,
             c.*, u.name as instructor_name
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      LEFT JOIN users u ON c.instructor_id = u.id
      WHERE e.user_id = ?
      ORDER BY e.created_at DESC
    `)
    .all(user.id) as Record<string, unknown>[];

  const recentLectures = db
    .prepare(`
      SELECT lp.*, l.title as lecture_title, l.duration_seconds, c.title as course_title, c.slug as course_slug
      FROM lecture_progress lp
      JOIN lectures l ON lp.lecture_id = l.id
      JOIN courses c ON lp.course_id = c.id
      WHERE lp.user_id = ?
      ORDER BY lp.updated_at DESC
      LIMIT 6
    `)
    .all(user.id);

  const upcomingLive = db
    .prepare(`
      SELECT lc.*, c.title as course_title, c.slug as course_slug, u.name as instructor_name
      FROM live_classes lc
      JOIN courses c ON lc.course_id = c.id
      JOIN users u ON lc.instructor_id = u.id
      WHERE lc.status IN ('live', 'scheduled')
        AND (lc.is_free_demo = 1 OR c.is_free = 1 OR EXISTS (
          SELECT 1 FROM enrollments e WHERE e.course_id = lc.course_id AND e.user_id = ?
        ))
      ORDER BY CASE lc.status WHEN 'live' THEN 0 ELSE 1 END, lc.scheduled_at ASC
      LIMIT 8
    `)
    .all(user.id);

  const wishlist = db
    .prepare(`
      SELECT c.*, u.name as instructor_name
      FROM wishlists w
      JOIN courses c ON w.course_id = c.id
      LEFT JOIN users u ON c.instructor_id = u.id
      WHERE w.user_id = ?
      ORDER BY w.created_at DESC
    `)
    .all(user.id);

  const notifications = db
    .prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20")
    .all(user.id);

  const payments = db
    .prepare(`
      SELECT p.*, c.title as course_title, c.slug as course_slug
      FROM payments p
      JOIN courses c ON p.course_id = c.id
      WHERE p.user_id = ? AND p.status = 'paid'
      ORDER BY p.created_at DESC
    `)
    .all(user.id);

  const bookings = db
    .prepare("SELECT * FROM counselling_bookings WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id);

  const latestAssessment = db
    .prepare("SELECT * FROM career_assessments WHERE user_id = ? ORDER BY created_at DESC LIMIT 1")
    .get(user.id);

  return NextResponse.json({
    user,
    enrollments,
    recentLectures,
    upcomingLive,
    wishlist,
    notifications,
    payments,
    bookings,
    latestAssessment,
  });
}
