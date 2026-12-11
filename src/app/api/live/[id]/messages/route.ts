import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser, getLiveClassById, isUserEnrolled } from "@/lib/queries";
import { emitLiveEvent } from "@/lib/live-bus";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const liveClass = getLiveClassById(id);
  if (!liveClass) {
    return NextResponse.json({ error: "Live class not found" }, { status: 404 });
  }

  const isStaff = user.role === "admin" || user.id === liveClass.instructor_id;
  const enrolled = isUserEnrolled(user.id, liveClass.course_id);
  if (!isStaff && !enrolled && liveClass.is_free_demo !== 1 && Number(liveClass.course_price) !== 0) {
    return NextResponse.json({ error: "Enrollment required" }, { status: 403 });
  }

  const body = await req.json();
  const message = String(body.message || "").trim();
  const type = body.type === "qa" ? "qa" : "chat";
  if (!message) {
    return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });
  }

  const msgId = `lm_${crypto.randomBytes(5).toString("hex")}`;
  const now = new Date().toISOString();
  const db = getDb();
  db.prepare(`
    INSERT INTO live_messages (id, live_class_id, user_id, user_name, user_role, message, type, is_answered, answer_text, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, '', ?)
  `).run(msgId, liveClass.id, user.id, user.name, user.role, message, type, now);

  const row = db.prepare("SELECT * FROM live_messages WHERE id = ?").get(msgId) as Record<string, unknown>;
  emitLiveEvent(liveClass.id, { type: "message", data: row });

  return NextResponse.json({ message: row }, { status: 201 });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "instructor")) {
    return NextResponse.json({ error: "Instructor access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const liveClass = getLiveClassById(id);
  if (!liveClass) {
    return NextResponse.json({ error: "Live class not found" }, { status: 404 });
  }

  const body = await req.json();
  const messageId = String(body.messageId || "").trim();
  const answerText = String(body.answerText || "").trim();
  if (!messageId || !answerText) {
    return NextResponse.json({ error: "messageId and answerText required" }, { status: 400 });
  }

  getDb()
    .prepare("UPDATE live_messages SET is_answered = 1, answer_text = ? WHERE id = ? AND live_class_id = ?")
    .run(answerText, messageId, liveClass.id);

  emitLiveEvent(liveClass.id, {
    type: "qa_answered",
    data: { id: messageId, answer_text: answerText },
  });

  return NextResponse.json({ ok: true });
}
