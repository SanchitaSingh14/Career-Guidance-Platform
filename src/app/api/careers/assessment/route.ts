import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCareerPaths, getCurrentUser } from "@/lib/queries";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  const body = await req.json();
  const answers = (body.answers || {}) as Record<string, string>;

  const allPaths = getCareerPaths();
  const scored = allPaths.map((p) => {
    let score = 50;
    const interest = answers.interest || "";
    const sectorPref = answers.sector || "";
    const stagePref = answers.stage || "";
    const workStyle = answers.workStyle || "";

    if (stagePref && p.stage === stagePref) score += 25;
    if (sectorPref && (p.sector === sectorPref || p.sector === "Both")) score += 20;

    if (interest === "coding" && (p.slug.includes("software") || p.slug.includes("product"))) score += 30;
    if (interest === "data" && (p.slug.includes("data") || p.slug.includes("commerce"))) score += 30;
    if (interest === "public-service" && (p.slug.includes("upsc") || p.slug.includes("ssc") || p.slug.includes("defence"))) score += 32;
    if (interest === "business" && (p.slug.includes("commerce") || p.slug.includes("product"))) score += 28;
    if (interest === "stem-foundation" && p.slug.includes("stream-selection")) score += 35;

    if (workStyle === "stability" && p.sector === "Government") score += 15;
    if (workStyle === "innovation" && p.sector === "Private") score += 15;

    return {
      slug: p.slug,
      title: p.title,
      sector: p.sector,
      stage: p.stage,
      matchPercent: Math.min(98, score),
      summary: p.summary,
      recommended_course_slug: p.recommended_course_slug,
    };
  });

  scored.sort((a, b) => b.matchPercent - a.matchPercent);
  const top3 = scored.slice(0, 3);

  getDb()
    .prepare(`
      INSERT INTO career_assessments (id, user_id, answers_json, recommended_careers_json, created_at)
      VALUES (?, ?, ?, ?, ?)
    `)
    .run(
      `ca_${crypto.randomBytes(5).toString("hex")}`,
      user?.id ?? null,
      JSON.stringify(answers),
      JSON.stringify(top3),
      new Date().toISOString()
    );

  return NextResponse.json({ recommendations: top3 });
}
