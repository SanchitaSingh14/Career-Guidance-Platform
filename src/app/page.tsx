import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Users,
  Video,
} from "lucide-react";
import {
  getCareerPaths,
  getCourses,
  getCurrentUser,
  getLiveClasses,
  getTopInstructors,
} from "@/lib/queries";
import { getDb } from "@/lib/db";
import { CourseCard } from "@/components/CourseCard";
import { FaqAccordion } from "@/components/FaqAccordion";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  const courses = getCourses().slice(0, 6);
  const liveClasses = getLiveClasses().slice(0, 3);
  const educators = getTopInstructors();
  const careerPaths = getCareerPaths().slice(0, 4);

  let enrolledIds = new Set<string>();
  let wishlistIds = new Set<string>();
  if (user) {
    const db = getDb();
    const enr = db
      .prepare("SELECT course_id FROM enrollments WHERE user_id = ?")
      .all(user.id) as { course_id: string }[];
    enrolledIds = new Set(enr.map((e) => e.course_id));
    const w = db
      .prepare("SELECT course_id FROM wishlists WHERE user_id = ?")
      .all(user.id) as { course_id: string }[];
    wishlistIds = new Set(w.map((x) => x.course_id));
  }

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#060B21] via-[#0B1437] to-[#3B1778] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff18_1px,transparent_1px)] [background-size:24px_24px] opacity-30" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-[#131D47] px-4 py-1.5 text-xs font-bold text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                India’s Integrated Career Guidance & Live Learning Ecosystem
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.1]">
                Discover Your Potential.{" "}
                <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-purple-300 bg-clip-text text-transparent">
                  Build Your Future.
                </span>
              </h1>

              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate-300">
                From Class 10 & 12 board foundations to UPSC, SSC, Banking, Full-Stack Engineering, and Data Analytics—learn through real-time interactive WebRTC live classes, chapter-wise recorded lectures, and personalized career mentorship.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-[#0B1437] shadow-lg shadow-amber-400/25 hover:bg-amber-300 transition-all"
                >
                  Explore Courses
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/career-guidance"
                  className="inline-flex items-center gap-2 rounded-xl border border-purple-300/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md hover:bg-white/20 transition-all"
                >
                  <Compass className="h-4 w-4 text-amber-300" />
                  Get Career Guidance
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 max-w-lg">
                <div>
                  <p className="text-2xl font-extrabold text-white">1.4L+</p>
                  <p className="text-xs text-slate-300">Active Learners</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-amber-300">94.6%</p>
                  <p className="text-xs text-slate-300">Course Completion</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white">4.9 ★</p>
                  <p className="text-xs text-slate-300">Mentor Rating</p>
                </div>
              </div>
            </div>

            {/* Hero Right Feature Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-purple-300/20 bg-[#0F183D]/95 p-6 shadow-2xl space-y-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-xs font-extrabold text-white">
                    <span className="h-2 w-2 rounded-full bg-white live-dot" />
                    LIVE CLASSROOM ACTIVE
                  </span>
                  <span className="text-xs font-semibold text-amber-300">WebRTC + Q&A</span>
                </div>

                <div className="rounded-2xl bg-[#0B1437]/80 p-5 border border-white/10 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-purple-300">
                    Happening Now
                  </p>
                  <h2 className="text-lg font-bold text-white">
                    {liveClasses[0]?.title || "Live Interactive Mentorship Session"}
                  </h2>
                  <p className="text-xs text-slate-300">
                    Mentor: {liveClasses[0]?.instructor_name || "Rohan Kulkarni"} • Real-time screen share & doubt resolution
                  </p>
                  <Link
                    href={`/live-classes/${liveClasses[0]?.id || "live_1"}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-xs font-bold text-white hover:bg-purple-500 transition-colors"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Enter Live Classroom
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/career-guidance#quiz"
                    className="rounded-2xl bg-white/10 p-4 hover:bg-white/15 transition-colors border border-white/10"
                  >
                    <Target className="h-5 w-5 text-amber-300 mb-2" />
                    <p className="text-sm font-bold text-white">Career Quiz</p>
                    <p className="text-[11px] text-slate-300">Personalized roadmap in 2 mins</p>
                  </Link>
                  <Link
                    href="/career-guidance#counselling"
                    className="rounded-2xl bg-white/10 p-4 hover:bg-white/15 transition-colors border border-white/10"
                  >
                    <Briefcase className="h-5 w-5 text-purple-300 mb-2" />
                    <p className="text-sm font-bold text-white">1-on-1 Counselling</p>
                    <p className="text-[11px] text-slate-300">Book certified career mentors</p>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR COURSES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#7C3AED]">
              Curated Learning Batches
            </span>
            <h2 className="mt-1 text-3xl font-extrabold text-[#0B1437]">
              Popular Courses & Exam Batches
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl">
              Structured curricula across Programming, Data Analytics, Web Dev, UPSC, SSC, Banking, School Boards, and Interview Prep.
            </p>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-4 py-2.5 text-sm font-bold text-[#5B21B6] hover:bg-purple-100"
          >
            View All 9 Categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              isEnrolled={enrolledIds.has(course.id)}
              initialWishlisted={wishlistIds.has(course.id)}
            />
          ))}
        </div>
      </section>

      {/* UPCOMING LIVE CLASSES */}
      <section className="bg-slate-100/80 border-y border-slate-200 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-rose-600">
                <Radio className="h-4 w-4" />
                Real-Time WebRTC Classrooms
              </span>
              <h2 className="mt-1 text-3xl font-extrabold text-[#0B1437]">
                Live & Upcoming Interactive Classes
              </h2>
            </div>
            <Link
              href="/live-classes"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1437] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#5B21B6]"
            >
              All Live Schedules
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {liveClasses.map((lc) => (
              <div
                key={lc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-purple-300 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    {lc.status === "live" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-[11px] font-extrabold text-white">
                        <span className="h-2 w-2 rounded-full bg-white live-dot" />
                        LIVE NOW
                      </span>
                    ) : (
                      <span className="rounded-full bg-purple-100 px-3 py-1 text-[11px] font-bold text-[#5B21B6]">
                        UPCOMING
                      </span>
                    )}
                    <span className="text-xs font-semibold text-slate-500">
                      {lc.duration_minutes} mins
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#0B1437] line-clamp-2">{lc.title}</h3>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2">{lc.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="font-bold text-[#0B1437]">{lc.instructor_name}</span>
                    <span>
                      {new Date(lc.scheduled_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <Link
                    href={`/live-classes/${lc.id}`}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-colors ${
                      lc.status === "live"
                        ? "bg-rose-600 text-white hover:bg-rose-700"
                        : "bg-purple-50 text-[#5B21B6] hover:bg-purple-100"
                    }`}
                  >
                    <Video className="h-4 w-4" />
                    {lc.status === "live" ? "Join Live Class" : "View Classroom"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CAREER PATHS & OPPORTUNITIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#7C3AED]">
            Dedicated Career Portal
          </span>
          <h2 className="mt-1 text-3xl font-extrabold text-[#0B1437]">
            Career Paths & Opportunities at Every Stage
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Explore verified career options after 10th, 12th, and graduation across both Government and Private sectors—complete with salary insights, required skills, and counselling.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {careerPaths.map((cp) => (
            <Link
              key={cp.id}
              href={`/career-guidance/${cp.slug}`}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:-translate-y-1 hover:border-purple-400 hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="rounded-lg bg-purple-50 px-2.5 py-1 text-[11px] font-bold uppercase text-[#5B21B6]">
                  {cp.stage.replace("-", " ")}
                </span>
                <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                  {cp.sector}
                </span>
              </div>
              <h3 className="text-base font-bold text-[#0B1437] group-hover:text-[#5B21B6]">
                {cp.title}
              </h3>
              <p className="mt-2 text-xs text-slate-600 line-clamp-3">{cp.summary}</p>
              <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-[#0B1437]">
                ₹{(cp.salary_min / 100000).toFixed(1)}L – ₹{(cp.salary_max / 100000).toFixed(1)}L / yr
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/career-guidance"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1437] to-[#5B21B6] px-6 py-3.5 text-sm font-bold text-white shadow-md hover:opacity-95"
          >
            Take Career Assessment Quiz & Explore All Pathways
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* TOP EDUCATORS & MENTORS */}
      <section className="bg-[#0B1437] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-400">
              Learn From The Best
            </span>
            <h2 className="mt-1 text-3xl font-extrabold">Top Educators & Career Mentors</h2>
            <p className="mt-2 text-sm text-slate-300">
              Former UPSC panelists, IIT engineers, ISI statisticians, and senior aptitude mentors dedicated to your success.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {educators.map((ed) => (
              <div
                key={ed.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md hover:border-purple-400/50 transition-all"
              >
                <div className="flex items-center gap-3.5 mb-4">
                  <img
                    src={ed.avatar_url}
                    alt={ed.name}
                    className="h-14 w-14 rounded-full border-2 border-amber-400 object-cover"
                  />
                  <div>
                    <h3 className="font-bold text-white">{ed.name}</h3>
                    <p className="text-xs text-amber-300 font-semibold">{ed.education_level}</p>
                  </div>
                </div>
                <p className="text-xs font-semibold text-purple-300 mb-2">{ed.specialization}</p>
                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">{ed.bio}</p>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-300">{ed.experience_years}+ yrs exp</span>
                  <span className="flex items-center gap-1 font-bold text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-amber-400" />
                    {ed.rating}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#7C3AED]">
            The AscendPath Advantage
          </span>
          <h2 className="mt-1 text-3xl font-extrabold text-[#0B1437]">Why Choose Us?</h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: Video,
              title: "Real-Time WebRTC Live Classes",
              desc: "Attend interactive live lectures with HD screen sharing, instant Q&A doubt clearing, live chat, and verified attendance tracking.",
            },
            {
              icon: Compass,
              title: "Science-Backed Career Guidance",
              desc: "Take our aptitude assessment, compare Govt vs Private career salaries, and book 1-on-1 sessions with domain counsellors.",
            },
            {
              icon: BookOpen,
              title: "Resume-Ready Recorded Library",
              desc: "Chapter-wise recorded lectures with 0.5x–2x speed controls, exact timestamp resume, and downloadable study notes.",
            },
            {
              icon: ShieldCheck,
              title: "Secure Razorpay Verification",
              desc: "Pay safely via UPI, Cards, or Net Banking with backend cryptographic verification and instant GST invoice downloads.",
            },
            {
              icon: Award,
              title: "Verified Certificates",
              desc: "Complete your batch milestones to earn uniquely coded certificates recognized by recruiters and academic mentors.",
            },
            {
              icon: Users,
              title: "Affordable Quality Education",
              desc: "Premium mentorship and competitive exam preparation priced fairly so students from every city can aim high.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-purple-300 transition-colors"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-[#5B21B6]">
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-[#0B1437]">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* STUDENT TESTIMONIALS */}
      <section className="bg-purple-50/70 border-y border-purple-100 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#7C3AED]">
              Learner Outcomes
            </span>
            <h2 className="mt-1 text-3xl font-extrabold text-[#0B1437]">
              Student Success Stories
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                name: "Ritika Deshmukh",
                role: "Selected — Software Engineer, Bengaluru",
                quote:
                  "The Full-Stack Next.js batch and Rohan sir's live system design Q&A helped me transition from tier-3 campus prep to a 14 LPA product offer.",
              },
              {
                name: "Harshvardhan Tiwari",
                role: "Cleared SSC CGL Tier-II & IBPS PO",
                quote:
                  "Vikram sir's quantitative shortcuts cut my calculation time in half. Being able to resume recorded lectures at 1.5x speed saved months.",
              },
              {
                name: "Sneha Chatterjee",
                role: "Class 12 PCM (97.2% Boards) + Career Clarity",
                quote:
                  "After Class 10, the AscendPath career quiz and 1-on-1 counselling gave my parents and me total clarity on choosing PCM + Data Science.",
              },
            ].map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-purple-200/70 bg-white p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-1 text-amber-400 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">“{t.quote}”</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-[#0B1437]">{t.name}</p>
                    <p className="text-xs font-semibold text-[#5B21B6]">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#7C3AED]">
            Got Questions?
          </span>
          <h2 className="mt-1 text-3xl font-extrabold text-[#0B1437]">
            Frequently Asked Questions
          </h2>
        </div>
        <FaqAccordion />
      </section>
    </div>
  );
}
