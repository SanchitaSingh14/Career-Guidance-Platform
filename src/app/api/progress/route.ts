import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser, isUserEnrolled } from "@/lib/queries";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const lectureId = String(body.lectureId || "").trim();
  const positionSeconds = Math.max(0, Math.round(Number(body.positionSeconds || 0)));
  const completed = body.completed ? 1 : 0;

  if (!lectureId) {
    return NextResponse.json({ error: "lectureId is required" }, { status: 400 });
  }

  const db = getDb();
  const lecture = db
    .prepare("SELECT id, course_id, is_free_preview FROM lectures WHERE id = ?")
    .get(lectureId) as { id: string; course_id: string; is_free_preview: number } | undefined;

  if (!lecture) {
    return NextResponse.json({ error: "Lecture not found" }, { status: 404 });
  }

  const enrolled = isUserEnrolled(user.id, lecture.course_id);
  if (!enrolled && user.role === "student" && lecture.is_free_preview !== 1) {
    return NextResponse.json({ error: "Not enrolled in this course" }, { status: 403 });
  }

  const now = new Date().toISOString();
  const existing = db
    .prepare("SELECT id, completed FROM lecture_progress WHERE user_id = ? AND lecture_id = ?")
    .get(user.id, lectureId) as { id: string; completed: number } | undefined;

  const finalCompleted = completed === 1 || existing?.completed === 1 ? 1 : 0;

  if (existing) {
    db.prepare(`
      UPDATE lecture_progress
      SET last_position_seconds = ?, completed = ?, updated_at = ?
      WHERE id = ?
    `).run(positionSeconds, finalCompleted, now, existing.id);
  } else {
    db.prepare(`
      INSERT INTO lecture_progress (id, user_id, lecture_id, course_id, last_position_seconds, completed, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      `lp_${crypto.randomBytes(5).toString("hex")}`,
      user.id,
      lectureId,
      lecture.course_id,
      positionSeconds,
      finalCompleted,
      now
    );
  }

  // Recompute overall course completion percentage
  if (enrolled) {
    const totalRow = db
      .prepare("SELECT COUNT(*) as total FROM lectures WHERE course_id = ?")
      .get(lecture.course_id) as { total: number };
    const doneRow = db
      .prepare("SELECT COUNT(*) as done FROM lecture_progress WHERE user_id = ? AND course_id = ? AND completed = 1")
      .get(user.id, lecture.course_id) as { done: number };

    const pct = totalRow.total > 0 ? Math.round((doneRow.done / totalRow.total) * 100) : 0;
    const enrollment = db
      .prepare("SELECT id, certificate_code FROM enrollments WHERE user_id = ? AND course_id = ?")
      .get(user.id, lecture.course_id) as { id: string; certificate_code: string | null } | undefined;

    if (enrollment) {
      let certCode = enrollment.certificate_code;
      let completedAt: string | null = null;
      if (pct >= 100 && !certCode) {
        certCode = `ASC-CERT-2026-${crypto.randomInt(1000, 9999)}`;
        completedAt = now;
        db.prepare(`
          INSERT INTO notifications (id, user_id, title, message, link, is_read, created_at)
          VALUES (?, ?, ?, ?, '/dashboard', 0, ?)
        `).run(
          `notif_${crypto.randomBytes(5).toString("hex")}`,
          user.id,
          "Course Completed — Certificate Earned!",
          `Congratulations! Your verified certificate (${certCode}) is now available in your dashboard.`,
          now
        );
      }
      db.prepare(`
        UPDATE enrollments
        SET progress_percent = ?,
            completed_at = COALESCE(completed_at, ?),
            certificate_code = COALESCE(certificate_code, ?)
        WHERE id = ?
      `).run(pct, completedAt, certCode, enrollment.id);
    }

    return NextResponse.json({ progressPercent: pct, completed: finalCompleted === 1 });
  }

  return NextResponse.json({ progressPercent: 0, completed: finalCompleted === 1 });
}
