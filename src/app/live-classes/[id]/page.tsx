import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { getDb } from "@/lib/db";
import { getCurrentUser, getLiveClassById, isUserEnrolled } from "@/lib/queries";
import { LiveClassroomClient } from "@/components/LiveClassroomClient";

export const dynamic = "force-dynamic";

export default async function LiveClassroomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const liveClass = getLiveClassById(id);
  if (!liveClass) notFound();

  const user = await getCurrentUser();
  const isStaff = Boolean(
    user && (user.role === "admin" || user.id === liveClass.instructor_id)
  );
  const enrolled = user ? isUserEnrolled(user.id, liveClass.course_id) : false;
  const hasAccess = Boolean(
    user &&
      (isStaff ||
        enrolled ||
        liveClass.is_free_demo === 1 ||
        Number(liveClass.course_price) === 0)
  );

  if (!user || !hasAccess) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="max-w-lg w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100 text-[#5B21B6]">
            <Lock className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0B1437]">
            {!user ? "Sign In Required" : "Course Enrollment Required"}
          </h1>
          <p className="text-sm text-slate-600">
            {!user
              ? "Please sign in to join live interactive WebRTC classes, chat with faculty, and record attendance."
              : `This live session belongs to "${liveClass.course_title}". Purchase the course to unlock live classroom access.`}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {!user ? (
              <Link
                href="/login"
                className="rounded-xl bg-[#5B21B6] px-6 py-3 text-sm font-bold text-white"
              >
                Sign In to Join
              </Link>
            ) : (
              <Link
                href={`/courses/${liveClass.course_slug}`}
                className="rounded-xl bg-[#5B21B6] px-6 py-3 text-sm font-bold text-white"
              >
                Purchase Course
              </Link>
            )}
            <Link
              href="/live-classes"
              className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700"
            >
              Back to Schedule
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const db = getDb();
  const messages = (
    db
      .prepare("SELECT * FROM live_messages WHERE live_class_id = ? ORDER BY created_at ASC")
      .all(liveClass.id) as {
      id: string;
      user_id: string;
      user_name: string;
      user_role: string;
      message: string;
      type: "chat" | "qa";
      is_answered: number;
      answer_text: string;
      created_at: string;
    }[]
  ).map((m) => ({ ...m }));

  const attendance = (
    db
      .prepare(`
        SELECT la.*, u.name as user_name, u.email as user_email, u.role as user_role
        FROM live_attendance la
        JOIN users u ON la.user_id = u.id
        WHERE la.live_class_id = ?
        ORDER BY la.joined_at DESC
      `)
      .all(liveClass.id) as {
      id: string;
      user_id: string;
      user_name: string;
      user_email: string;
      user_role: string;
      joined_at: string;
      last_seen_at: string;
      duration_seconds: number;
    }[]
  ).map((a) => ({ ...a }));

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
        <Link
          href="/live-classes"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B21B6] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Live Classes
        </Link>

        <LiveClassroomClient
          liveClass={liveClass}
          currentUser={user}
          isStaff={isStaff}
          initialMessages={messages}
          initialAttendance={attendance}
        />
      </div>
    </div>
  );
}
