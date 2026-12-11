export type UserRole = "student" | "instructor" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  education_level: string;
  bio: string;
  avatar_url: string;
  specialization: string;
  experience_years: number;
  rating: number;
  is_active: number;
  created_at: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  duration_hours: number;
  price: number;
  original_price: number;
  is_free: number;
  thumbnail_url: string;
  instructor_id: string;
  instructor_name?: string;
  instructor_specialization?: string;
  instructor_avatar?: string;
  instructor_bio?: string;
  instructor_experience?: number;
  rating: number;
  reviews_count: number;
  students_count: number;
  highlights_json: string;
  is_published: number;
  created_at: string;
}

export interface Chapter {
  id: string;
  course_id: string;
  title: string;
  subject: string;
  order_index: number;
  lectures?: Lecture[];
}

export interface Lecture {
  id: string;
  chapter_id: string;
  course_id: string;
  title: string;
  description: string;
  video_url: string;
  duration_seconds: number;
  is_free_preview: number;
  notes_title: string;
  notes_content: string;
  notes_file_url: string;
  order_index: number;
  last_position_seconds?: number;
  completed?: number;
}

export interface LiveClass {
  id: string;
  course_id: string;
  course_title?: string;
  course_slug?: string;
  course_price?: number;
  instructor_id: string;
  instructor_name?: string;
  instructor_specialization?: string;
  instructor_avatar?: string;
  title: string;
  description: string;
  scheduled_at: string;
  duration_minutes: number;
  status: "scheduled" | "live" | "ended";
  room_code: string;
  is_free_demo: number;
  presentation_url: string;
  created_at: string;
}

export interface CareerPath {
  id: string;
  slug: string;
  title: string;
  stage: "after-10th" | "after-12th" | "after-graduation" | "competitive-exams";
  sector: "Government" | "Private" | "Both";
  summary: string;
  description: string;
  skills_json: string;
  salary_min: number;
  salary_max: number;
  growth_outlook: string;
  eligibility: string;
  exams_json: string;
  recommended_course_slug: string;
  created_at: string;
}

export interface PaymentRecord {
  id: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  course_id: string;
  course_title?: string;
  course_slug?: string;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  amount: number;
  currency: string;
  method: string;
  status: "created" | "paid" | "failed";
  invoice_number: string | null;
  verified_at: string | null;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  link: string;
  is_read: number;
  created_at: string;
}

export const COURSE_CATEGORIES = [
  "Programming and IT",
  "Data Analytics",
  "Web Development",
  "Government Exam Preparation",
  "SSC, UPSC, Banking and Railway",
  "School Education",
  "Career Development",
  "Interview Preparation",
  "Digital Marketing",
] as const;
