import { getDb } from "./db";
import { getSessionPayload, sanitizeUser } from "./auth";
import type { CareerPath, Chapter, Course, Lecture, LiveClass, User } from "@/types";

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSessionPayload();
  if (!session) return null;
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM users WHERE id = ? AND is_active = 1")
    .get(session.userId) as Record<string, unknown> | undefined;
  if (!row) return null;
  return sanitizeUser(row);
}

export function getCourses(filters?: {
  search?: string;
  category?: string;
  level?: string;
  price?: string;
  duration?: string;
  instructorId?: string;
  includeUnpublished?: boolean;
}): Course[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (!filters?.includeUnpublished) {
    conditions.push("c.is_published = 1");
  }
  if (filters?.search) {
    const term = `%${filters.search.trim()}%`;
    conditions.push("(c.title LIKE ? OR c.subtitle LIKE ? OR c.category LIKE ? OR u.name LIKE ?)");
    params.push(term, term, term, term);
  }
  if (filters?.category && filters.category !== "all") {
    conditions.push("c.category = ?");
    params.push(filters.category);
  }
  if (filters?.level && filters.level !== "all") {
    conditions.push("c.level = ?");
    params.push(filters.level);
  }
  if (filters?.instructorId) {
    conditions.push("c.instructor_id = ?");
    params.push(filters.instructorId);
  }
  if (filters?.price) {
    if (filters.price === "free") conditions.push("c.is_free = 1");
    else if (filters.price === "paid") conditions.push("c.is_free = 0");
    else if (filters.price === "under-2000") conditions.push("c.price > 0 AND c.price <= 2000");
    else if (filters.price === "2000-5000") conditions.push("c.price > 2000 AND c.price <= 5000");
    else if (filters.price === "above-5000") conditions.push("c.price > 5000");
  }
  if (filters?.duration) {
    if (filters.duration === "short") conditions.push("c.duration_hours <= 25");
    else if (filters.duration === "medium") conditions.push("c.duration_hours > 25 AND c.duration_hours <= 60");
    else if (filters.duration === "comprehensive") conditions.push("c.duration_hours > 60");
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const sql = `
    SELECT c.*,
           u.name as instructor_name,
           u.specialization as instructor_specialization,
           u.avatar_url as instructor_avatar,
           u.bio as instructor_bio,
           u.experience_years as instructor_experience
    FROM courses c
    LEFT JOIN users u ON c.instructor_id = u.id
    ${where}
    ORDER BY c.students_count DESC, c.created_at DESC
  `;
  const rows = db.prepare(sql).all(...params) as unknown as Course[];
  return rows.map((row) => ({ ...row }));
}

export function getCourseBySlug(slug: string): Course | null {
  const db = getDb();
  const row = db
    .prepare(`
      SELECT c.*,
             u.name as instructor_name,
             u.specialization as instructor_specialization,
             u.avatar_url as instructor_avatar,
             u.bio as instructor_bio,
             u.experience_years as instructor_experience
      FROM courses c
      LEFT JOIN users u ON c.instructor_id = u.id
      WHERE c.slug = ? OR c.id = ?
    `)
    .get(slug, slug) as unknown as Course | undefined;
  return row ? { ...row } : null;
}

export function getCourseCurriculum(courseId: string, userId?: string): Chapter[] {
  const db = getDb();
  const chapters = db
    .prepare("SELECT * FROM chapters WHERE course_id = ? ORDER BY order_index ASC")
    .all(courseId) as unknown as Chapter[];

  const lectures = db
    .prepare(`
      SELECT l.*,
             COALESCE(lp.last_position_seconds, 0) as last_position_seconds,
             COALESCE(lp.completed, 0) as completed
      FROM lectures l
      LEFT JOIN lecture_progress lp ON lp.lecture_id = l.id AND lp.user_id = ?
      WHERE l.course_id = ?
      ORDER BY l.order_index ASC
    `)
    .all(userId ?? "", courseId) as unknown as Lecture[];

  return chapters.map((ch) => ({
    ...ch,
    lectures: lectures
      .filter((l) => l.chapter_id === ch.id)
      .map((l) => ({ ...l })),
  }));
}

export function isUserEnrolled(userId: string, courseId: string): boolean {
  const db = getDb();
  const row = db
    .prepare("SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?")
    .get(userId, courseId);
  return Boolean(row);
}

export function getTopInstructors(): User[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM users WHERE role = 'instructor' AND is_active = 1 ORDER BY rating DESC, experience_years DESC")
    .all() as Record<string, unknown>[];
  return rows.map(sanitizeUser);
}

export function getLiveClasses(filters?: { status?: string; instructorId?: string }): LiveClass[] {
  const db = getDb();
  const conds: string[] = [];
  const params: string[] = [];
  if (filters?.status && filters.status !== "all") {
    conds.push("lc.status = ?");
    params.push(filters.status);
  }
  if (filters?.instructorId) {
    conds.push("lc.instructor_id = ?");
    params.push(filters.instructorId);
  }
  const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
  const rows = db
    .prepare(`
      SELECT lc.*,
             c.title as course_title,
             c.slug as course_slug,
             c.price as course_price,
             u.name as instructor_name,
             u.specialization as instructor_specialization,
             u.avatar_url as instructor_avatar
      FROM live_classes lc
      JOIN courses c ON lc.course_id = c.id
      JOIN users u ON lc.instructor_id = u.id
      ${where}
      ORDER BY
        CASE lc.status WHEN 'live' THEN 0 WHEN 'scheduled' THEN 1 ELSE 2 END,
        lc.scheduled_at ASC
    `)
    .all(...params) as unknown as LiveClass[];
  return rows.map((row) => ({ ...row }));
}

export function getLiveClassById(id: string): LiveClass | null {
  const db = getDb();
  const row = db
    .prepare(`
      SELECT lc.*,
             c.title as course_title,
             c.slug as course_slug,
             c.price as course_price,
             u.name as instructor_name,
             u.specialization as instructor_specialization,
             u.avatar_url as instructor_avatar
      FROM live_classes lc
      JOIN courses c ON lc.course_id = c.id
      JOIN users u ON lc.instructor_id = u.id
      WHERE lc.id = ? OR lc.room_code = ?
    `)
    .get(id, id) as unknown as LiveClass | undefined;
  return row ? { ...row } : null;
}

export function getCareerPaths(filters?: { stage?: string; sector?: string; search?: string }): CareerPath[] {
  const db = getDb();
  const conds: string[] = [];
  const params: string[] = [];
  if (filters?.stage && filters.stage !== "all") {
    conds.push("stage = ?");
    params.push(filters.stage);
  }
  if (filters?.sector && filters.sector !== "all") {
    conds.push("(sector = ? OR sector = 'Both')");
    params.push(filters.sector);
  }
  if (filters?.search) {
    const q = `%${filters.search.trim()}%`;
    conds.push("(title LIKE ? OR summary LIKE ? OR skills_json LIKE ?)");
    params.push(q, q, q);
  }
  const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM career_paths ${where} ORDER BY created_at DESC`)
    .all(...params) as unknown as CareerPath[];
  return rows.map((row) => ({ ...row }));
}

export function getCareerPathBySlug(slug: string): CareerPath | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM career_paths WHERE slug = ? OR id = ?")
    .get(slug, slug) as unknown as CareerPath | undefined;
  return row ? { ...row } : null;
}
