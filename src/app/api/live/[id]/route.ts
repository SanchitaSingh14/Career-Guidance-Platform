import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser, getLiveClassById, isUserEnrolled } from "@/lib/queries";
import { emitLiveEvent } from "@/lib/live-bus";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const liveClass = getLiveClassById(id);
  if (!liveClass) {
    return NextResponse.json({ error: "Live class not found" }, { status: 404 });
  }

  const user = await getCurrentUser();
  const isStaff = Boolean(
    user && (user.role === "admin" || user.id === liveClass.instructor_id)
  );
  const enrolled = user ? isUserEnrolled(user.id, liveClass.course_id) : false;
  const hasAccess =
    isStaff || enrolled || liveClass.is_free_demo === 1 || Number(liveClass.course_price) === 0;

  if (!user || !hasAccess) {
    return NextResponse.json(
      {
        liveClass,
        hasAccess: false,
        messages: [],
        attendance: [],
      },
      { status: 200 }
    );
  }

  const db = getDb();
  const messages = db
    .prepare("SELECT * FROM live_messages WHERE live_class_id = ? ORDER BY created_at ASC")
    .all(liveClass.id);

  const attendance = db
    .prepare(`
      SELECT la.*, u.name as user_name, u.email as user_email, u.role as user_role
      FROM live_attendance la
      JOIN users u ON la.user_id = u.id
      WHERE la.live_class_id = ?
      ORDER BY la.joined_at DESC
    `)
    .all(liveClass.id);

  return NextResponse.json({
    liveClass,
    hasAccess: true,
    isStaff,
    messages,
    attendance,
  });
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
  const liveClass = getLiveClassById(id);
  if (!liveClass) {
    return NextResponse.json({ error: "Live class not found" }, { status: 404 });
  }
  if (user.role !== "admin" && liveClass.instructor_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const status = body.status as "scheduled" | "live" | "ended";
  if (!["scheduled", "live", "ended"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  getDb().prepare("UPDATE live_classes SET status = ? WHERE id = ?").run(status, liveClass.id);
  emitLiveEvent(liveClass.id, { type: "status", data: { status } });

  return NextResponse.json({ status });
}
