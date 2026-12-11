import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/queries";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  if (user.role === "admin") {
    const payments = db
      .prepare(`
        SELECT p.*, u.name as user_name, u.email as user_email, c.title as course_title, c.slug as course_slug
        FROM payments p
        JOIN users u ON p.user_id = u.id
        JOIN courses c ON p.course_id = c.id
        ORDER BY p.created_at DESC
      `)
      .all();
    return NextResponse.json({ payments });
  }

  const payments = db
    .prepare(`
      SELECT p.*, c.title as course_title, c.slug as course_slug
      FROM payments p
      JOIN courses c ON p.course_id = c.id
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC
    `)
    .all(user.id);
  return NextResponse.json({ payments });
}
