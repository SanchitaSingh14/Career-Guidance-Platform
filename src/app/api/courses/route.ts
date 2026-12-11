import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCourses, getCurrentUser } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const courses = getCourses({
    search: searchParams.get("search") || undefined,
    category: searchParams.get("category") || undefined,
    level: searchParams.get("level") || undefined,
    price: searchParams.get("price") || undefined,
    duration: searchParams.get("duration") || undefined,
    instructorId: searchParams.get("instructorId") || undefined,
  });
  return NextResponse.json({ courses });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "instructor")) {
    return NextResponse.json({ error: "Instructor or Admin access required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const subtitle = String(body.subtitle || "").trim();
    const description = String(body.description || "").trim();
    const category = String(body.category || "Programming and IT").trim();
    const level = String(body.level || "Beginner");
    const durationHours = Number(body.duration_hours || 20);
    const price = Math.max(0, Math.round(Number(body.price || 0)));
    const originalPrice = Math.max(price, Math.round(Number(body.original_price || price * 2 || 1999)));
    const isFree = price === 0 ? 1 : 0;
    const instructorId =
      user.role === "admin" && body.instructor_id ? String(body.instructor_id) : user.id;

    if (!title || !description) {
      return NextResponse.json({ error: "Title and description are required." }, { status: 400 });
    }

    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 50);
    const slug = `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`;
    const id = `crs_${crypto.randomBytes(5).toString("hex")}`;
    const thumbnailUrl =
      String(body.thumbnail_url || "").trim() ||
      `/api/media/thumbnail?title=${encodeURIComponent(title.slice(0, 26))}&tag=${encodeURIComponent(category)}&c1=0f172a&c2=6d28d9`;
    const highlights = Array.isArray(body.highlights)
      ? body.highlights
      : ["Structured HD video modules", "Downloadable notes & worksheets", "Verified completion certificate"];

    const db = getDb();
    db.prepare(`
      INSERT INTO courses (id, slug, title, subtitle, description, category, level, duration_hours, price, original_price, is_free, thumbnail_url, instructor_id, rating, reviews_count, students_count, highlights_json, is_published, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 4.8, 0, 0, ?, 1, ?)
    `).run(
      id,
      slug,
      title,
      subtitle,
      description,
      category,
      level,
      durationHours,
      price,
      originalPrice,
      isFree,
      thumbnailUrl,
      instructorId,
      JSON.stringify(highlights),
      new Date().toISOString()
    );

    // Create default initial chapter and orientation lecture
    const chId = `ch_${crypto.randomBytes(5).toString("hex")}`;
    db.prepare("INSERT INTO chapters (id, course_id, title, subject, order_index) VALUES (?, ?, ?, ?, 1)").run(
      chId,
      id,
      "Module 1: Course Orientation & Core Concepts",
      category
    );
    db.prepare(`
      INSERT INTO lectures (id, chapter_id, course_id, title, description, video_url, duration_seconds, is_free_preview, notes_title, notes_content, notes_file_url, order_index)
      VALUES (?, ?, ?, ?, ?, ?, 42, 1, ?, ?, ?, 1)
    `).run(
      `lec_${crypto.randomBytes(5).toString("hex")}`,
      chId,
      id,
      `Welcome to ${title}`,
      subtitle || "Course overview and study roadmap.",
      "/api/media/video?id=1",
      "Course Syllabus & Quickstart Notes",
      "Welcome to the course! Review the curriculum and practice regularly.",
      ""
    );

    const course = db.prepare("SELECT * FROM courses WHERE id = ?").get(id);
    return NextResponse.json({ course }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create course" },
      { status: 500 }
    );
  }
}
