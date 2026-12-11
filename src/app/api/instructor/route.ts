import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCourses, getCurrentUser, getLiveClasses } from "@/lib/queries";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "instructor" && user.role !== "admin")) {
    return NextResponse.json({ error: "Instructor access required" }, { status: 403 });
  }

  const db = getDb();
  const filterId = user.role === "admin" ? undefined : user.id;
  const courses = getCourses({ instructorId: filterId, includeUnpublished: true });
  const liveClasses = getLiveClasses({ instructorId: filterId });

  const enrolledStudents = db
    .prepare(`
      SELECT e.id, e.progress_percent, e.created_at, u.name as student_name, u.email as student_email,
             c.title as course_title, c.id as course_id
      FROM enrollments e
      JOIN users u ON e.user_id = u.id
      JOIN courses c ON e.course_id = c.id
      ${filterId ? "WHERE c.instructor_id = ?" : ""}
      ORDER BY e.created_at DESC
    `)
    .all(...(filterId ? [filterId] : []));

  const attendance = db
    .prepare(`
      SELECT la.*, u.name as student_name, u.email as student_email, lc.title as live_title
      FROM live_attendance la
      JOIN users u ON la.user_id = u.id
      JOIN live_classes lc ON la.live_class_id = lc.id
      ${filterId ? "WHERE lc.instructor_id = ?" : ""}
      ORDER BY la.last_seen_at DESC
      LIMIT 50
    `)
    .all(...(filterId ? [filterId] : []));

  const pendingQuestions = db
    .prepare(`
      SELECT lm.*, lc.title as live_title
      FROM live_messages lm
      JOIN live_classes lc ON lm.live_class_id = lc.id
      WHERE lm.type = 'qa'
      ${filterId ? "AND lc.instructor_id = ?" : ""}
      ORDER BY lm.is_answered ASC, lm.created_at DESC
      LIMIT 30
    `)
    .all(...(filterId ? [filterId] : []));

  return NextResponse.json({
    courses,
    liveClasses,
    enrolledStudents,
    attendance,
    pendingQuestions,
  });
}
