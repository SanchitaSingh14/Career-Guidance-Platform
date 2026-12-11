import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser, getLiveClasses } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || undefined;
  const instructorId = searchParams.get("instructorId") || undefined;
  const classes = getLiveClasses({ status, instructorId });
  return NextResponse.json({ classes });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "instructor")) {
    return NextResponse.json({ error: "Instructor or Admin access required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const courseId = String(body.course_id || "").trim();
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    const scheduledAt = String(body.scheduled_at || new Date(Date.now() + 3600_000).toISOString());
    const durationMinutes = Math.max(15, Number(body.duration_minutes || 60));
    const isFreeDemo = body.is_free_demo ? 1 : 0;
    const presentationUrl = String(body.presentation_url || "").trim();
    const instructorId =
      user.role === "admin" && body.instructor_id ? String(body.instructor_id) : user.id;

    if (!courseId || !title) {
      return NextResponse.json({ error: "Course and title are required." }, { status: 400 });
    }

    const db = getDb();
    const id = `live_${crypto.randomBytes(5).toString("hex")}`;
    const roomCode = `ROOM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO live_classes (id, course_id, instructor_id, title, description, scheduled_at, duration_minutes, status, room_code, is_free_demo, presentation_url, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled', ?, ?, ?, ?)
    `).run(
      id,
      courseId,
      instructorId,
      title,
      description,
      scheduledAt,
      durationMinutes,
      roomCode,
      isFreeDemo,
      presentationUrl,
      now
    );

    // Notify enrolled students about upcoming live class
    const enrolledStudents = db
      .prepare("SELECT user_id FROM enrollments WHERE course_id = ?")
      .all(courseId) as { user_id: string }[];

    const insertNotif = db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, link, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, 0, ?)
    `);
    for (const s of enrolledStudents) {
      insertNotif.run(
        `notif_${crypto.randomBytes(5).toString("hex")}`,
        s.user_id,
        "New Live Class Scheduled",
        `${title} is scheduled for ${new Date(scheduledAt).toLocaleString("en-IN")}.`,
        `/live-classes/${id}`,
        now
      );
    }

    return NextResponse.json({ id, roomCode }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to schedule live class" },
      { status: 500 }
    );
  }
}
