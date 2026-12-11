import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDb } from "@/lib/db";
import {
  getCourseBySlug,
  getCourseCurriculum,
  getCurrentUser,
  isUserEnrolled,
} from "@/lib/queries";
import { VideoLecturePlayer } from "@/components/VideoLecturePlayer";

export const dynamic = "force-dynamic";

export default async function LearnCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) notFound();

  const user = await getCurrentUser();
  const chapters = getCourseCurriculum(course.id, user?.id);

  const hasFullAccess = Boolean(
    course.is_free === 1 ||
      course.price === 0 ||
      (user &&
        (user.role === "admin" ||
          user.id === course.instructor_id ||
          isUserEnrolled(user.id, course.id)))
  );

  let progressPercent = 0;
  if (user) {
    const enr = getDb()
      .prepare("SELECT progress_percent FROM enrollments WHERE user_id = ? AND course_id = ?")
      .get(user.id, course.id) as { progress_percent: number } | undefined;
    progressPercent = enr?.progress_percent || 0;
  }

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href={`/courses/${course.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B21B6] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Course Details
            </Link>
            <h1 className="mt-1 text-2xl font-extrabold text-[#0B1437]">{course.title}</h1>
          </div>
          {!hasFullAccess && (
            <Link
              href={`/courses/${course.slug}`}
              className="rounded-xl bg-[#5B21B6] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#4C1D95]"
            >
              Unlock Full Course — ₹{course.price.toLocaleString("en-IN")}
            </Link>
          )}
        </div>

        <VideoLecturePlayer
          course={course}
          chapters={chapters}
          hasFullAccess={hasFullAccess}
          initialProgressPercent={progressPercent}
        />
      </div>
    </div>
  );
}
