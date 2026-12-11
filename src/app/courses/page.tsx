import { getDb } from "@/lib/db";
import { getCourses, getCurrentUser } from "@/lib/queries";
import { CoursesMarketplaceClient } from "@/components/CoursesMarketplaceClient";

export const dynamic = "force-dynamic";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const courses = getCourses();

  let enrolledIds: string[] = [];
  let wishlistIds: string[] = [];
  if (user) {
    const db = getDb();
    enrolledIds = (
      db.prepare("SELECT course_id FROM enrollments WHERE user_id = ?").all(user.id) as {
        course_id: string;
      }[]
    ).map((r) => r.course_id);
    wishlistIds = (
      db.prepare("SELECT course_id FROM wishlists WHERE user_id = ?").all(user.id) as {
        course_id: string;
      }[]
    ).map((r) => r.course_id);
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-gradient-to-r from-[#0B1437] via-[#1E1B4B] to-[#5B21B6] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
            Course Marketplace
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold">
            Explore Courses & Competitive Batches
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">
            Browse 9 specialized categories covering IT, Web Dev, Data Analytics, UPSC, SSC, Banking, Railway, School Boards, and Interview Prep.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CoursesMarketplaceClient
          initialCourses={courses}
          enrolledIds={enrolledIds}
          wishlistIds={wishlistIds}
          initialCategory={params.category || "all"}
        />
      </div>
    </div>
  );
}
