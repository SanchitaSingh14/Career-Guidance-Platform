import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser, isUserEnrolled } from "@/lib/queries";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = getDb();
  const lecture = db
    .prepare(`
      SELECT l.*, c.title as course_title, c.is_free, c.instructor_id
      FROM lectures l
      JOIN courses c ON l.course_id = c.id
      WHERE l.id = ?
    `)
    .get(id) as Record<string, unknown> | undefined;

  if (!lecture) {
    return NextResponse.json({ error: "Resource not found" }, { status: 404 });
  }

  const user = await getCurrentUser();
  const isFree = Number(lecture.is_free) === 1 || Number(lecture.is_free_preview) === 1;
  const hasStaffAccess =
    user && (user.role === "admin" || user.id === String(lecture.instructor_id));
  const enrolled = user ? isUserEnrolled(user.id, String(lecture.course_id)) : false;

  if (!isFree && !hasStaffAccess && !enrolled) {
    return NextResponse.json(
      { error: "Please enroll in this course to download study materials." },
      { status: 403 }
    );
  }

  const title = String(lecture.notes_title || lecture.title);
  const content = [
    `====================================================================`,
    `ASCENDPATH ACADEMY — OFFICIAL STUDY NOTES & REVISION HANDOUT`,
    `====================================================================`,
    `Course  : ${String(lecture.course_title)}`,
    `Lecture : ${String(lecture.title)}`,
    `Topic   : ${title}`,
    `--------------------------------------------------------------------`,
    ``,
    String(lecture.description || ""),
    ``,
    `STUDY NOTES & KEY CONCEPTS:`,
    String(lecture.notes_content || "Review core module concepts and complete practice exercises."),
    ``,
    `--------------------------------------------------------------------`,
    `Generated exclusively for enrolled AscendPath learners.`,
  ].join("\n");

  const safeFileName = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeFileName || "study-notes"}.txt"`,
    },
  });
}
