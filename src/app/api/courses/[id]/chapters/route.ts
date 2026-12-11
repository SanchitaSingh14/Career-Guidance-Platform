import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCourseBySlug, getCurrentUser } from "@/lib/queries";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "instructor")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;
  const course = getCourseBySlug(id);
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }
  if (user.role !== "admin" && course.instructor_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const db = getDb();

  if (body.kind === "chapter") {
    const title = String(body.title || "").trim();
    const subject = String(body.subject || course.category).trim();
    if (!title) {
      return NextResponse.json({ error: "Chapter title required" }, { status: 400 });
    }
    const countRow = db
      .prepare("SELECT COUNT(*) as c FROM chapters WHERE course_id = ?")
      .get(course.id) as { c: number };
    const chId = `ch_${crypto.randomBytes(5).toString("hex")}`;
    db.prepare("INSERT INTO chapters (id, course_id, title, subject, order_index) VALUES (?, ?, ?, ?, ?)").run(
      chId,
      course.id,
      title,
      subject,
      countRow.c + 1
    );
    return NextResponse.json({ id: chId }, { status: 201 });
  }

  if (body.kind === "lecture") {
    const chapterId = String(body.chapter_id || "").trim();
    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    const videoUrl = String(body.video_url || "/api/media/video?id=1").trim();
    const durationSeconds = Math.max(10, Number(body.duration_seconds || 42));
    const isFreePreview = body.is_free_preview ? 1 : 0;
    const notesTitle = String(body.notes_title || `${title} Notes`).trim();
    const notesContent = String(body.notes_content || "").trim();
    const notesFileUrl = String(body.notes_file_url || "").trim();

    if (!chapterId || !title) {
      return NextResponse.json({ error: "Chapter and lecture title are required" }, { status: 400 });
    }

    const countRow = db
      .prepare("SELECT COUNT(*) as c FROM lectures WHERE chapter_id = ?")
      .get(chapterId) as { c: number };
    const lecId = `lec_${crypto.randomBytes(5).toString("hex")}`;
    const finalNotesUrl = notesFileUrl || `/api/resources/${lecId}/download`;

    db.prepare(`
      INSERT INTO lectures (id, chapter_id, course_id, title, description, video_url, duration_seconds, is_free_preview, notes_title, notes_content, notes_file_url, order_index)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      lecId,
      chapterId,
      course.id,
      title,
      description,
      videoUrl,
      durationSeconds,
      isFreePreview,
      notesTitle,
      notesContent,
      finalNotesUrl,
      countRow.c + 1
    );

    return NextResponse.json({ id: lecId }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
}
