import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hashPassword, sanitizeUser, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const phone = String(body.phone || "").trim();
    const educationLevel = String(body.education_level || "Undergraduate").trim();

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Name, valid email, and password (min 6 characters) are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const id = `usr_${crypto.randomBytes(6).toString("hex")}`;
    const now = new Date().toISOString();
    const avatarUrl = `/api/media/avatar?name=${encodeURIComponent(name)}&bg=4c1d95`;

    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, phone, education_level, bio, avatar_url, specialization, experience_years, rating, is_active, created_at)
      VALUES (?, ?, ?, ?, 'student', ?, ?, '', ?, '', 0, 4.8, 1, ?)
    `).run(id, name, email, hashPassword(password), phone, educationLevel, avatarUrl, now);

    // Welcome notification
    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, link, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, 0, ?)
    `).run(
      `notif_${crypto.randomBytes(5).toString("hex")}`,
      id,
      "Welcome to AscendPath!",
      "Start with our free Career Discovery Blueprint or explore upcoming live classes.",
      "/career-guidance",
      now
    );

    await setSessionCookie(id, "student");
    const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as Record<string, unknown>;
    return NextResponse.json({ user: sanitizeUser(row) }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Registration failed" },
      { status: 500 }
    );
  }
}
