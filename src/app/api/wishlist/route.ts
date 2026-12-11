import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/queries";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ items: [] });
  }
  const db = getDb();
  const items = db
    .prepare(`
      SELECT c.*, u.name as instructor_name
      FROM wishlists w
      JOIN courses c ON w.course_id = c.id
      LEFT JOIN users u ON c.instructor_id = u.id
      WHERE w.user_id = ?
      ORDER BY w.created_at DESC
    `)
    .all(user.id);
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to save courses to wishlist." }, { status: 401 });
  }

  const body = await req.json();
  const courseId = String(body.courseId || "").trim();
  if (!courseId) {
    return NextResponse.json({ error: "courseId is required" }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM wishlists WHERE user_id = ? AND course_id = ?")
    .get(user.id, courseId) as { id: string } | undefined;

  if (existing) {
    db.prepare("DELETE FROM wishlists WHERE id = ?").run(existing.id);
    return NextResponse.json({ wishlisted: false });
  }

  db.prepare("INSERT INTO wishlists (id, user_id, course_id, created_at) VALUES (?, ?, ?, ?)").run(
    `wish_${crypto.randomBytes(5).toString("hex")}`,
    user.id,
    courseId,
    new Date().toISOString()
  );
  return NextResponse.json({ wishlisted: true });
}
