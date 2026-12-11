import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/queries";

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const db = getDb();
  if (body.id) {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?").run(
      String(body.id),
      user.id
    );
  } else {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE user_id = ?").run(user.id);
  }
  return NextResponse.json({ ok: true });
}
