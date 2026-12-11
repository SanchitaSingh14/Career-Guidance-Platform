import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/queries";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ bookings: [] });
  }
  const bookings = getDb()
    .prepare("SELECT * FROM counselling_bookings WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id);
  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to book a 1-on-1 counselling session." },
      { status: 401 }
    );
  }

  const body = await req.json();
  const counsellorName = String(body.counsellor_name || "Dr. Ananya Verma").trim();
  const educationLevel = String(body.education_level || user.education_level || "Undergraduate").trim();
  const topic = String(body.topic || "").trim();
  const preferredDate = String(body.preferred_date || "").trim();
  const preferredSlot = String(body.preferred_slot || "").trim();
  const notes = String(body.notes || "").trim();

  if (!topic || !preferredDate || !preferredSlot) {
    return NextResponse.json(
      { error: "Topic, preferred date, and time slot are required." },
      { status: 400 }
    );
  }

  const db = getDb();
  const id = `bk_${crypto.randomBytes(5).toString("hex")}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO counselling_bookings (id, user_id, counsellor_name, education_level, topic, preferred_date, preferred_slot, notes, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)
  `).run(id, user.id, counsellorName, educationLevel, topic, preferredDate, preferredSlot, notes, now);

  db.prepare(`
    INSERT INTO notifications (id, user_id, title, message, link, is_read, created_at)
    VALUES (?, ?, ?, ?, '/dashboard', 0, ?)
  `).run(
    `notif_${crypto.randomBytes(5).toString("hex")}`,
    user.id,
    "Counselling Appointment Confirmed",
    `1-on-1 session with ${counsellorName} scheduled on ${preferredDate} (${preferredSlot}).`,
    now
  );

  const booking = db.prepare("SELECT * FROM counselling_bookings WHERE id = ?").get(id);
  return NextResponse.json({ booking }, { status: 201 });
}
