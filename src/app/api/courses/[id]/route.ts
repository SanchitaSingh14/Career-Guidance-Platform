import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCourseBySlug, getCourseCurriculum, getCurrentUser } from "@/lib/queries";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const course = getCourseBySlug(id);
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const user = await getCurrentUser();
  const chapters = getCourseCurriculum(course.id, user?.id);
  const db = getDb();
  const reviews = db
    .prepare(`
      SELECT r.*, u.name as user_name, u.avatar_url as user_avatar
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.course_id = ?
      ORDER BY r.created_at DESC
    `)
    .all(course.id);

  return NextResponse.json({ course, chapters, reviews });
}

export async function PATCH(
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
    return NextResponse.json({ error: "You can only edit your own courses" }, { status: 403 });
  }

  const body = await req.json();
  const price = body.price !== undefined ? Math.max(0, Math.round(Number(body.price))) : course.price;
  const originalPrice =
    body.original_price !== undefined
      ? Math.max(price, Math.round(Number(body.original_price)))
      : course.original_price;
  const isFree = price === 0 ? 1 : 0;

  const db = getDb();
  db.prepare(`
    UPDATE courses
    SET title = ?, subtitle = ?, description = ?, category = ?, level = ?,
        duration_hours = ?, price = ?, original_price = ?, is_free = ?, thumbnail_url = ?
    WHERE id = ?
  `).run(
    String(body.title ?? course.title),
    String(body.subtitle ?? course.subtitle),
    String(body.description ?? course.description),
    String(body.category ?? course.category),
    String(body.level ?? course.level),
    Number(body.duration_hours ?? course.duration_hours),
    price,
    originalPrice,
    isFree,
    String(body.thumbnail_url ?? course.thumbnail_url),
    course.id
  );

  return NextResponse.json({ course: getCourseBySlug(course.id) });
}

export async function DELETE(
  _req: NextRequest,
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

  getDb().prepare("DELETE FROM courses WHERE id = ?").run(course.id);
  return NextResponse.json({ deleted: true });
}
