import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser, getLiveClassById, isUserEnrolled } from "@/lib/queries";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const liveClass = getLiveClassById(id);
  if (!liveClass) {
    return NextResponse.json({ error: "Live class not found" }, { status: 404 });
  }

  const isStaff = user.role === "admin" || user.id === liveClass.instructor_id;
  const enrolled = isUserEnrolled(user.id, liveClass.course_id);
  if (!isStaff && !enrolled && liveClass.is_free_demo !== 1 && Number(liveClass.course_price) !== 0) {
    return NextResponse.json({ error: "Enrollment required" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const addSeconds = Math.min(60, Math.max(0, Number(body.incrementSeconds || 0)));
  const now = new Date().toISOString();
  const db = getDb();

  const existing = db
    .prepare("SELECT id, duration_seconds FROM live_attendance WHERE live_class_id = ? AND user_id = ?")
    .get(liveClass.id, user.id) as { id: string; duration_seconds: number } | undefined;

  if (existing) {
    db.prepare(`
      UPDATE live_attendance
      SET last_seen_at = ?, duration_seconds = duration_seconds + ?
      WHERE id = ?
    `).run(now, addSeconds, existing.id);
  } else {
    db.prepare(`
      INSERT INTO live_attendance (id, live_class_id, user_id, joined_at, last_seen_at, duration_seconds)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(`att_${crypto.randomBytes(5).toString("hex")}`, liveClass.id, user.id, now, now, addSeconds);
  }

  const attendance = db
    .prepare(`
      SELECT la.*, u.name as user_name, u.email as user_email, u.role as user_role
      FROM live_attendance la
      JOIN users u ON la.user_id = u.id
      WHERE la.live_class_id = ?
      ORDER BY la.joined_at DESC
    `)
    .all(liveClass.id);

  return NextResponse.json({ attendance });
}
