import { NextRequest, NextResponse } from "next/server";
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
  emitLiveEvent(liveClass.id, {
    type: "signal",
    data: {
      fromId: user.id,
      fromName: user.name,
      fromRole: user.role,
      toId: body.toId ? String(body.toId) : undefined,
      signalType: body.signalType,
      payload: body.payload,
    },
  });

  return NextResponse.json({ ok: true });
}
