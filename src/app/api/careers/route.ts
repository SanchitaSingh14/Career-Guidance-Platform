import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCareerPaths, getCurrentUser } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const paths = getCareerPaths({
    stage: searchParams.get("stage") || undefined,
    sector: searchParams.get("sector") || undefined,
    search: searchParams.get("search") || undefined,
  });
  return NextResponse.json({ paths });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const title = String(body.title || "").trim();
  const stage = String(body.stage || "after-12th");
  const sector = String(body.sector || "Both");
  const summary = String(body.summary || "").trim();
  const description = String(body.description || summary).trim();
  const skills = Array.isArray(body.skills)
    ? body.skills
    : String(body.skills || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
  const exams = Array.isArray(body.exams)
    ? body.exams
    : String(body.exams || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

  if (!title || !summary) {
    return NextResponse.json({ error: "Title and summary are required" }, { status: 400 });
  }

  const id = `cp_${crypto.randomBytes(5).toString("hex")}`;
  const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}-${crypto.randomBytes(2).toString("hex")}`;

  getDb()
    .prepare(`
      INSERT INTO career_paths (id, slug, title, stage, sector, summary, description, skills_json, salary_min, salary_max, growth_outlook, eligibility, exams_json, recommended_course_slug, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      id,
      slug,
      title,
      stage,
      sector,
      summary,
      description,
      JSON.stringify(skills),
      Number(body.salary_min || 500000),
      Number(body.salary_max || 2000000),
      String(body.growth_outlook || "High Demand"),
      String(body.eligibility || "10+2 / Graduation"),
      JSON.stringify(exams),
      String(body.recommended_course_slug || ""),
      new Date().toISOString()
    );

  return NextResponse.json({ id, slug }, { status: 201 });
}
