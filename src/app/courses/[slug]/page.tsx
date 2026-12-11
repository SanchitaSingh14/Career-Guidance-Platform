import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import {
  getCourseBySlug,
  getCourseCurriculum,
  getCurrentUser,
  isUserEnrolled,
} from "@/lib/queries";
import { CourseDetailClient } from "@/components/CourseDetailClient";

export const dynamic = "force-dynamic";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = getCourseBySlug(slug);
  if (!course) notFound();

  const user = await getCurrentUser();
  const chapters = getCourseCurriculum(course.id, user?.id);
  const enrolled = user
    ? user.role === "admin" ||
      user.id === course.instructor_id ||
      isUserEnrolled(user.id, course.id)
    : false;

  const db = getDb();
  const wishlisted = user
    ? Boolean(
        db
          .prepare("SELECT id FROM wishlists WHERE user_id = ? AND course_id = ?")
          .get(user.id, course.id)
      )
    : false;

  const reviews = (
    db
      .prepare(`
        SELECT r.*, u.name as user_name, u.avatar_url as user_avatar
        FROM reviews r
        JOIN users u ON r.user_id = u.id
        WHERE r.course_id = ?
        ORDER BY r.created_at DESC
      `)
      .all(course.id) as {
      id: string;
      user_name: string;
      user_avatar: string;
      rating: number;
      comment: string;
      created_at: string;
    }[]
  ).map((r) => ({ ...r }));

  return (
    <CourseDetailClient
      course={course}
      chapters={chapters}
      reviews={reviews}
      initialEnrolled={enrolled}
      initialWishlisted={wishlisted}
    />
  );
}
