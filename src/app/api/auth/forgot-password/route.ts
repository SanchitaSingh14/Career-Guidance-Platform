import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || "request");
    const email = String(body.email || "").trim().toLowerCase();
    const db = getDb();

    if (action === "request") {
      const user = db.prepare("SELECT id, email FROM users WHERE email = ?").get(email) as
        | { id: string; email: string }
        | undefined;
      if (!user) {
        return NextResponse.json(
          { error: "No account found with that email address." },
          { status: 404 }
        );
      }
      const token = crypto.randomBytes(3).toString("hex").toUpperCase();
      const expires = Date.now() + 15 * 60 * 1000;
      db.prepare("UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?").run(
        token,
        expires,
        user.id
      );
      return NextResponse.json({
        message: "Password reset verification code generated.",
        demoResetCode: token,
      });
    }

    if (action === "reset") {
      const token = String(body.token || "").trim().toUpperCase();
      const newPassword = String(body.newPassword || "");
      if (!email || !token || newPassword.length < 6) {
        return NextResponse.json(
          { error: "Email, reset code, and new password (min 6 chars) are required." },
          { status: 400 }
        );
      }
      const user = db
        .prepare("SELECT id, reset_token, reset_token_expires FROM users WHERE email = ?")
        .get(email) as { id: string; reset_token: string | null; reset_token_expires: number | null } | undefined;

      if (
        !user ||
        !user.reset_token ||
        user.reset_token !== token ||
        !user.reset_token_expires ||
        user.reset_token_expires < Date.now()
      ) {
        return NextResponse.json({ error: "Invalid or expired reset code." }, { status: 400 });
      }

      db.prepare(
        "UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?"
      ).run(hashPassword(newPassword), user.id);

      return NextResponse.json({ message: "Password updated successfully. You can now sign in." });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Password reset failed" },
      { status: 500 }
    );
  }
}
