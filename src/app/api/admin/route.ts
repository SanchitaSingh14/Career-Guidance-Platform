import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCareerPaths, getCourses, getCurrentUser, getLiveClasses } from "@/lib/queries";
import { sanitizeUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const db = getDb();
  const usersRaw = db
    .prepare("SELECT * FROM users ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  const users = usersRaw.map(sanitizeUser);

  const courses = getCourses({ includeUnpublished: true });
  const liveClasses = getLiveClasses();
  const careerPaths = getCareerPaths();

  const payments = db
    .prepare(`
      SELECT p.*, u.name as user_name, u.email as user_email, c.title as course_title
      FROM payments p
      JOIN users u ON p.user_id = u.id
      JOIN courses c ON p.course_id = c.id
      ORDER BY p.created_at DESC
    `)
    .all();

  const enrollments = db
    .prepare(`
      SELECT e.*, u.name as student_name, u.email as student_email, c.title as course_title
      FROM enrollments e
      JOIN users u ON e.user_id = u.id
      JOIN courses c ON e.course_id = c.id
      ORDER BY e.created_at DESC
    `)
    .all();

  const revenueRow = db
    .prepare("SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = 'paid'")
    .get() as { total: number };

  const bookings = db
    .prepare(`
      SELECT cb.*, u.name as student_name, u.email as student_email
      FROM counselling_bookings cb
      JOIN users u ON cb.user_id = u.id
      ORDER BY cb.created_at DESC
    `)
    .all();

  return NextResponse.json({
    analytics: {
      totalRevenue: revenueRow.total,
      totalStudents: users.filter((u) => u.role === "student").length,
      totalInstructors: users.filter((u) => u.role === "instructor").length,
      totalCourses: courses.length,
      totalEnrollments: enrollments.length,
      activeLiveClasses: liveClasses.filter((l) => l.status === "live").length,
    },
    users,
    courses,
    liveClasses,
    careerPaths,
    payments,
    enrollments,
    bookings,
  });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const targetId = String(body.userId || "").trim();
  if (!targetId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  const db = getDb();
  if (body.role && ["student", "instructor", "admin"].includes(String(body.role))) {
    db.prepare("UPDATE users SET role = ? WHERE id = ?").run(String(body.role), targetId);
  }
  if (body.is_active !== undefined) {
    db.prepare("UPDATE users SET is_active = ? WHERE id = ?").run(body.is_active ? 1 : 0, targetId);
  }
  return NextResponse.json({ ok: true });
}
