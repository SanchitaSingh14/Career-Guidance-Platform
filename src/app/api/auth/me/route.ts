import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/queries";
import { hashPassword, sanitizeUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = String(body.name ?? user.name).trim();
    const phone = String(body.phone ?? user.phone).trim();
    const educationLevel = String(body.education_level ?? user.education_level).trim();
    const bio = String(body.bio ?? user.bio).trim();
    const specialization = String(body.specialization ?? user.specialization).trim();
    const newPassword = body.newPassword ? String(body.newPassword) : "";

    const db = getDb();
    db.prepare(`
      UPDATE users
      SET name = ?, phone = ?, education_level = ?, bio = ?, specialization = ?
      WHERE id = ?
    `).run(name || user.name, phone, educationLevel, bio, specialization, user.id);

    if (newPassword.length >= 6) {
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
        hashPassword(newPassword),
        user.id
      );
    }

    const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id) as Record<string, unknown>;
    return NextResponse.json({ user: sanitizeUser(updated) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Profile update failed" },
      { status: 500 }
    );
  }
}
