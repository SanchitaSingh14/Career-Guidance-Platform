import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCourseBySlug, getCurrentUser, isUserEnrolled } from "@/lib/queries";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to post a review" }, { status: 401 });
  }

  const { id } = await context.params;
  const course = getCourseBySlug(id);
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  if (!isUserEnrolled(user.id, course.id) && user.role === "student") {
    return NextResponse.json(
      { error: "Only enrolled students can review this course." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));
  const comment = String(body.comment || "").trim();
  if (!comment) {
    return NextResponse.json({ error: "Review comment is required" }, { status: 400 });
  }

  const db = getDb();
  const revId = `rev_${crypto.randomBytes(5).toString("hex")}`;
  db.prepare(
    "INSERT INTO reviews (id, course_id, user_id, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(revId, course.id, user.id, rating, comment, new Date().toISOString());

  const stats = db
    .prepare("SELECT AVG(rating) as avg_r, COUNT(*) as cnt FROM reviews WHERE course_id = ?")
    .get(course.id) as { avg_r: number; cnt: number };

  db.prepare("UPDATE courses SET rating = ?, reviews_count = ? WHERE id = ?").run(
    Number(stats.avg_r.toFixed(2)),
    stats.cnt,
    course.id
  );

  return NextResponse.json({ id: revId }, { status: 201 });
}
