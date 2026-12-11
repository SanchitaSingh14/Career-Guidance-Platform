import { NextRequest } from "next/server";
import { getCurrentUser, getLiveClassById, isUserEnrolled } from "@/lib/queries";
import { getLiveBus, type LiveEventPayload } from "@/lib/live-bus";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const liveClass = getLiveClassById(id);
  const user = await getCurrentUser();

  if (!liveClass || !user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const isStaff = user.role === "admin" || user.id === liveClass.instructor_id;
  const enrolled = isUserEnrolled(user.id, liveClass.course_id);
  const allowed =
    isStaff || enrolled || liveClass.is_free_demo === 1 || Number(liveClass.course_price) === 0;

  if (!allowed) {
    return new Response("Course purchase required", { status: 403 });
  }

  const encoder = new TextEncoder();
  const bus = getLiveBus();
  const channel = `room:${liveClass.id}`;

  const stream = new ReadableStream({
    start(controller) {
      const send = (payload: LiveEventPayload | { type: "connected"; data: { userId: string } }) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        } catch {
          // Stream closed
        }
      };

      send({ type: "connected", data: { userId: user.id } });

      const onEvent = (event: LiveEventPayload) => {
        if (event.type === "signal" && event.data.toId && event.data.toId !== user.id) {
          return;
        }
        send(event);
      };

      bus.on(channel, onEvent);

      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          clearInterval(keepAlive);
        }
      }, 20000);

      req.signal.addEventListener("abort", () => {
        clearInterval(keepAlive);
        bus.off(channel, onEvent);
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
