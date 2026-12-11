-- AscendPath EdTech & Career Guidance Platform
-- PostgreSQL / Supabase Production Schema with Row-Level Security

create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text,
  role text not null default 'student' check (role in ('student', 'instructor', 'admin')),
  phone text default '',
  education_level text default 'Undergraduate',
  bio text default '',
  avatar_url text default '',
  specialization text default '',
  experience_years integer default 0,
  rating numeric(3,2) default 4.80,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  description text not null,
  category text not null,
  level text not null check (level in ('Beginner', 'Intermediate', 'Advanced')),
  duration_hours numeric(6,1) not null default 10,
  price integer not null default 0,
  original_price integer not null default 0,
  is_free boolean not null default false,
  thumbnail_url text not null default '',
  instructor_id uuid references public.users(id) on delete set null,
  rating numeric(3,2) not null default 4.80,
  reviews_count integer not null default 0,
  students_count integer not null default 0,
  highlights jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  subject text not null default 'Core Module',
  order_index integer not null default 1
);

create table if not exists public.lectures (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text not null default '',
  video_url text not null,
  duration_seconds integer not null default 600,
  is_free_preview boolean not null default false,
  notes_title text default '',
  notes_content text default '',
  notes_file_url text default '',
  order_index integer not null default 1
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  razorpay_order_id text not null unique,
  razorpay_payment_id text,
  razorpay_signature text,
  amount integer not null,
  currency text not null default 'INR',
  method text not null default 'upi',
  status text not null default 'created' check (status in ('created', 'paid', 'failed')),
  invoice_number text unique,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  payment_id uuid references public.payments(id) on delete set null,
  progress_percent integer not null default 0,
  completed_at timestamptz,
  certificate_code text,
  created_at timestamptz not null default now(),
  unique(user_id, course_id)
);

create table if not exists public.lecture_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  lecture_id uuid not null references public.lectures(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  last_position_seconds integer not null default 0,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique(user_id, lecture_id)
);

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, course_id)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.live_classes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  instructor_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  scheduled_at timestamptz not null,
  duration_minutes integer not null default 60,
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'ended')),
  room_code text not null unique,
  is_free_demo boolean not null default false,
  presentation_url text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.live_messages (
  id uuid primary key default gen_random_uuid(),
  live_class_id uuid not null references public.live_classes(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  user_name text not null,
  user_role text not null,
  message text not null,
  type text not null default 'chat' check (type in ('chat', 'qa')),
  is_answered boolean not null default false,
  answer_text text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.live_attendance (
  id uuid primary key default gen_random_uuid(),
  live_class_id uuid not null references public.live_classes(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  duration_seconds integer not null default 0,
  unique(live_class_id, user_id)
);

create table if not exists public.career_paths (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  stage text not null check (stage in ('after-10th', 'after-12th', 'after-graduation', 'competitive-exams')),
  sector text not null check (sector in ('Government', 'Private', 'Both')),
  summary text not null,
  description text not null,
  skills jsonb not null default '[]'::jsonb,
  salary_min integer not null,
  salary_max integer not null,
  growth_outlook text not null,
  eligibility text not null,
  exams jsonb not null default '[]'::jsonb,
  recommended_course_slug text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.career_assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  answers jsonb not null,
  recommended_careers jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.counselling_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  counsellor_name text not null,
  education_level text not null,
  topic text not null,
  preferred_date text not null,
  preferred_slot text not null,
  notes text default '',
  status text not null default 'confirmed' check (status in ('pending', 'confirmed', 'completed')),
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  message text not null,
  link text default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.enrollments enable row level security;
alter table public.payments enable row level security;
alter table public.lecture_progress enable row level security;
alter table public.wishlists enable row level security;
alter table public.counselling_bookings enable row level security;
alter table public.notifications enable row level security;

create policy "Users view own enrollments" on public.enrollments for select using (auth.uid() = user_id);
create policy "Users view own payments" on public.payments for select using (auth.uid() = user_id);
create policy "Users manage own progress" on public.lecture_progress for all using (auth.uid() = user_id);
create policy "Users manage own wishlist" on public.wishlists for all using (auth.uid() = user_id);
create policy "Users manage own bookings" on public.counselling_bookings for all using (auth.uid() = user_id);
create policy "Users manage own notifications" on public.notifications for all using (auth.uid() = user_id);
