import Link from "next/link";
import { Bell, Calendar, Clock, Lock, Radio, Unlock, Video } from "lucide-react";
import { getDb } from "@/lib/db";
import { getCurrentUser, getLiveClasses } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function LiveClassesPage() {
  const user = await getCurrentUser();
  const classes = getLiveClasses();

  let enrolledCourseIds = new Set<string>();
  if (user) {
    const rows = getDb()
      .prepare("SELECT course_id FROM enrollments WHERE user_id = ?")
      .all(user.id) as { course_id: string }[];
    enrolledCourseIds = new Set(rows.map((r) => r.course_id));
  }

  const activeCount = classes.filter((c) => c.status === "live").length;

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-gradient-to-r from-[#060B21] via-[#0B1437] to-[#5B21B6] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-rose-600/20 border border-rose-400/40 px-3 py-1 text-xs font-extrabold text-rose-200 mb-3">
              <span className="h-2 w-2 rounded-full bg-rose-500 live-dot" />
              {activeCount} LIVE SESSION{activeCount === 1 ? "" : "S"} RUNNING NOW
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold">
              Interactive Live WebRTC Classrooms
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-200">
              Join scheduled live classes with real-time video & screen sharing, interactive chat, faculty Q&A, and automatic attendance tracking.
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md text-xs space-y-1">
            <div className="flex items-center gap-2 font-bold text-amber-300">
              <Bell className="h-4 w-4" />
              Upcoming Class Reminders
            </div>
            <p className="text-slate-200">
              Enrolled students automatically receive dashboard alerts for every new live batch.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {classes.map((lc) => {
            const isStaff = Boolean(
              user && (user.role === "admin" || user.id === lc.instructor_id)
            );
            const hasAccess =
              isStaff ||
              lc.is_free_demo === 1 ||
              Number(lc.course_price) === 0 ||
              enrolledCourseIds.has(lc.course_id);

            return (
              <div
                key={lc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-purple-300 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {lc.status === "live" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-xs font-extrabold text-white">
                          <span className="h-2 w-2 rounded-full bg-white live-dot" />
                          LIVE
                        </span>
                      ) : lc.status === "scheduled" ? (
                        <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-[#5B21B6]">
                          UPCOMING
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-600">
                          ENDED
                        </span>
                      )}

                      {lc.is_free_demo === 1 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                          <Unlock className="h-3 w-3" />
                          Open Free Demo
                        </span>
                      ) : hasAccess ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                          <Unlock className="h-3 w-3" />
                          Unlocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                          <Lock className="h-3 w-3" />
                          Course Purchase Required
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono text-slate-400">{lc.room_code}</span>
                  </div>

                  <h2 className="text-lg font-extrabold text-[#0B1437]">{lc.title}</h2>
                  <p className="text-sm text-slate-600">{lc.description}</p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#7C3AED]" />
                      {new Date(lc.scheduled_at).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#7C3AED]" />
                      {lc.duration_minutes} mins
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={
                        lc.instructor_avatar ||
                        `/api/media/avatar?name=${encodeURIComponent(lc.instructor_name || "AP")}`
                      }
                      alt={lc.instructor_name || "Instructor"}
                      className="h-9 w-9 rounded-full object-cover border border-purple-200"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-[#0B1437]">{lc.instructor_name}</p>
                      <p className="text-slate-500">{lc.course_title}</p>
                    </div>
                  </div>

                  {hasAccess ? (
                    <Link
                      href={`/live-classes/${lc.id}`}
                      className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white transition-colors ${
                        lc.status === "live"
                          ? "bg-rose-600 hover:bg-rose-700"
                          : "bg-[#5B21B6] hover:bg-[#4C1D95]"
                      }`}
                    >
                      {lc.status === "live" ? <Radio className="h-4 w-4" /> : <Video className="h-4 w-4" />}
                      {lc.status === "live" ? "Join Live Now" : "Enter Classroom"}
                    </Link>
                  ) : (
                    <Link
                      href={`/courses/${lc.course_slug}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0B1437] px-5 py-2.5 text-xs font-bold text-amber-300 hover:bg-[#1E293B]"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Buy Course to Join
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
