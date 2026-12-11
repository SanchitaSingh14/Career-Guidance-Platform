import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/queries";
import { getSupabaseAdminClient } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "instructor")) {
    return NextResponse.json({ error: "Unauthorized upload access" }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File exceeds maximum allowed size of 25 MB" },
        { status: 413 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = path.extname(file.name).toLowerCase() || ".bin";
    const allowed = [".png", ".jpg", ".jpeg", ".webp", ".svg", ".mp4", ".webm", ".pdf", ".txt"];
    if (!allowed.includes(ext)) {
      return NextResponse.json({ error: `Unsupported file type: ${ext}` }, { status: 400 });
    }

    const filename = `${Date.now()}_${crypto.randomBytes(6).toString("hex")}${ext}`;

    // Use Supabase Storage if configured, otherwise save to local public/uploads
    const supabaseAdmin = getSupabaseAdminClient();
    if (supabaseAdmin) {
      const { data, error } = await supabaseAdmin.storage
        .from("course-assets")
        .upload(filename, bytes, { contentType: file.type || "application/octet-stream" });
      if (!error && data) {
        const { data: pub } = supabaseAdmin.storage.from("course-assets").getPublicUrl(data.path);
        return NextResponse.json({ url: pub.publicUrl, filename });
      }
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    try {
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      fs.writeFileSync(path.join(uploadDir, filename), bytes);
      return NextResponse.json({ url: `/uploads/${filename}`, filename });
    } catch {
      return NextResponse.json(
        {
          error:
            "Local upload directory is read-only in serverless mode. Configure Supabase Storage environment variables for uploads.",
        },
        { status: 503 }
      );
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
