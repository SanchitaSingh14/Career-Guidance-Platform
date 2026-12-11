"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  GraduationCap,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { CareerPath } from "@/types";
import { useAuth } from "./AuthProvider";

interface Props {
  initialPaths: CareerPath[];
  initialStage?: string;
}

export function CareerGuidanceClient({ initialPaths, initialStage = "all" }: Props) {
  const { user } = useAuth();
  const [stage, setStage] = useState(initialStage);
  const [sector, setSector] = useState("all");
  const [search, setSearch] = useState("");

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState({
    stage: "after-12th",
    sector: "Both",
    interest: "coding",
    workStyle: "innovation",
  });
  const [quizResults, setQuizResults] = useState<
    {
      slug: string;
      title: string;
      sector: string;
      stage: string;
      matchPercent: number;
      summary: string;
      recommended_course_slug: string;
    }[]
  >([]);
  const [quizLoading, setQuizLoading] = useState(false);

  // Counselling booking state
  const [counsellor, setCounsellor] = useState("Dr. Ananya Verma");
  const [eduLevel, setEduLevel] = useState(user?.education_level || "Class 12 / Undergraduate");
  const [topic, setTopic] = useState("");
  const [date, setDate] = useState(() => new Date(Date.now() + 86400_000 * 2).toISOString().slice(0, 10));
  const [slot, setSlot] = useState("05:00 PM - 05:30 PM IST");
  const [notes, setNotes] = useState("");
  const [bookingMsg, setBookingMsg] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  const filtered = useMemo(() => {
    return initialPaths.filter((p) => {
      if (stage !== "all" && p.stage !== stage) return false;
      if (sector !== "all" && p.sector !== sector && p.sector !== "Both") return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !p.title.toLowerCase().includes(q) &&
          !p.summary.toLowerCase().includes(q) &&
          !p.skills_json.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [initialPaths, stage, sector, search]);

  async function runAssessment(e: React.FormEvent) {
    e.preventDefault();
    setQuizLoading(true);
    try {
      const res = await fetch("/api/careers/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: quizAnswers }),
      });
      if (res.ok) {
        const data = await res.json();
        setQuizResults(data.recommendations || []);
      }
    } finally {
      setQuizLoading(false);
    }
  }

  async function bookCounselling(e: React.FormEvent) {
    e.preventDefault();
    setBookingError("");
    setBookingMsg("");
    if (!user) {
      setBookingError("Please sign in first to book a 1-on-1 counselling appointment.");
      return;
    }
    setBookingLoading(true);
    try {
      const res = await fetch("/api/careers/counselling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          counsellor_name: counsellor,
          education_level: eduLevel,
          topic,
          preferred_date: date,
          preferred_slot: slot,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "Booking failed");
        return;
      }
      setBookingMsg(
        `Appointment confirmed with ${counsellor} on ${date} (${slot}). View it in your Student Dashboard.`
      );
      setTopic("");
      setNotes("");
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <div className="space-y-16">
      {/* Career Explorer Filter & Grid */}
      <section className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "All Stages" },
              { id: "after-10th", label: "After 10th" },
              { id: "after-12th", label: "After 12th" },
              { id: "after-graduation", label: "After Graduation" },
              { id: "competitive-exams", label: "Competitive Exams" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStage(s.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  stage === s.id
                    ? "bg-[#5B21B6] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-purple-50 hover:text-[#5B21B6]"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search careers, skills (e.g., Python, Polity, Quant, Finance)..."
                className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-[#5B21B6] focus:outline-none"
              />
            </div>
            <div className="md:col-span-4">
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-700 focus:border-[#5B21B6] focus:outline-none"
              >
                <option value="all">All Sectors (Govt & Private)</option>
                <option value="Government">Government Sector</option>
                <option value="Private">Private Sector</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filtered.map((cp) => {
            const skills: string[] = JSON.parse(cp.skills_json || "[]");
            return (
              <div
                key={cp.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-purple-300 hover:shadow-md transition-all"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-lg bg-purple-50 px-3 py-1 text-xs font-bold uppercase text-[#5B21B6]">
                      {cp.stage.replace("-", " ")}
                    </span>
                    <span className="rounded-lg bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                      {cp.sector} Sector
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-[#0B1437]">{cp.title}</h3>
                  <p className="text-sm text-slate-600">{cp.summary}</p>

                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                    <div>
                      <p className="text-slate-500 font-semibold">Salary Range</p>
                      <p className="font-extrabold text-[#0B1437]">
                        ₹{(cp.salary_min / 100000).toFixed(1)}L – ₹{(cp.salary_max / 100000).toFixed(1)}L / yr
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500 font-semibold">Growth Outlook</p>
                      <p className="font-bold text-emerald-700">{cp.growth_outlook}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {skills.slice(0, 4).map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500 line-clamp-1 max-w-[60%]">
                    Eligibility: {cp.eligibility}
                  </span>
                  <Link
                    href={`/career-guidance/${cp.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5B21B6] hover:underline"
                  >
                    Full Roadmap
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* INTERACTIVE CAREER ASSESSMENT QUIZ */}
      <section id="quiz" className="rounded-3xl bg-gradient-to-br from-[#0B1437] via-[#1E1B4B] to-[#5B21B6] p-8 sm:p-10 text-white shadow-xl">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Personalized Career Assessment
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Discover Your Best-Fit Career Path
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed">
              Answer 4 quick questions about your education stage, interests, and preferred sector to receive matched career trajectories and course recommendations.
            </p>
          </div>

          <form onSubmit={runAssessment} className="lg:col-span-7 rounded-2xl bg-white p-6 text-slate-900 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  1. Current Education Stage
                </label>
                <select
                  value={quizAnswers.stage}
                  onChange={(e) => setQuizAnswers({ ...quizAnswers, stage: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="after-10th">After Class 10</option>
                  <option value="after-12th">After Class 12</option>
                  <option value="after-graduation">After Graduation</option>
                  <option value="competitive-exams">Competitive Exam Focus</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  2. Preferred Sector
                </label>
                <select
                  value={quizAnswers.sector}
                  onChange={(e) => setQuizAnswers({ ...quizAnswers, sector: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="Both">Open to Govt & Private</option>
                  <option value="Private">Private / Corporate / Tech</option>
                  <option value="Government">Government / Public Service</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  3. Core Interest Area
                </label>
                <select
                  value={quizAnswers.interest}
                  onChange={(e) => setQuizAnswers({ ...quizAnswers, interest: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="coding">Software, Apps & AI Engineering</option>
                  <option value="data">Data Analytics, Numbers & BI</option>
                  <option value="public-service">Civil Services, Govt Exams & Defence</option>
                  <option value="business">Finance, Marketing & Product Strategy</option>
                  <option value="stem-foundation">Class 11–12 STEM & Stream Clarity</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  4. Career Priority
                </label>
                <select
                  value={quizAnswers.workStyle}
                  onChange={(e) => setQuizAnswers({ ...quizAnswers, workStyle: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option value="innovation">Rapid Salary Growth & Tech Innovation</option>
                  <option value="stability">Job Stability, Authority & Prestige</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={quizLoading}
              className="w-full rounded-xl bg-gradient-to-r from-[#0B1437] to-[#5B21B6] py-3 text-sm font-bold text-white hover:opacity-95"
            >
              {quizLoading ? "Analyzing Profile..." : "Generate Personalized Recommendations"}
            </button>

            {quizResults.length > 0 && (
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#5B21B6]">
                  Top Matched Pathways For You
                </p>
                {quizResults.map((rec) => (
                  <div
                    key={rec.slug}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-200 bg-purple-50/70 p-3.5"
                  >
                    <div>
                      <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-700">
                        {rec.matchPercent}% Match
                      </span>
                      <h4 className="mt-1 text-sm font-bold text-[#0B1437]">{rec.title}</h4>
                      <p className="text-xs text-slate-600">{rec.summary}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={`/career-guidance/${rec.slug}`}
                        className="rounded-lg bg-white border border-purple-200 px-3 py-1.5 text-xs font-bold text-[#5B21B6]"
                      >
                        Roadmap
                      </Link>
                      {rec.recommended_course_slug && (
                        <Link
                          href={`/courses/${rec.recommended_course_slug}`}
                          className="rounded-lg bg-[#5B21B6] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Course
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>
      </section>

      {/* EXPERT COUNSELLING BOOKING */}
      <section id="counselling" className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-[#5B21B6]">
              <Calendar className="h-3.5 w-3.5" />
              1-on-1 Expert Career Counselling
            </div>
            <h2 className="text-2xl font-extrabold text-[#0B1437]">
              Book a Personalized Counselling Session
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Discuss stream selection after 10th/12th, competitive exam timelines, college choices, or tech career switches with our senior mentors.
            </p>
            <div className="space-y-2.5 pt-2 text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-[#7C3AED]" />
                Dr. Ananya Verma — Civil Services & Higher Education
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-[#7C3AED]" />
                Rohan Kulkarni — Software Engineering & Tech Placements
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#7C3AED]" />
                Meera Iyer — Data Analytics, MBA & Corporate Transitions
              </div>
            </div>
          </div>

          <form onSubmit={bookCounselling} className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Counsellor
                </label>
                <select
                  value={counsellor}
                  onChange={(e) => setCounsellor(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option>Dr. Ananya Verma</option>
                  <option>Rohan Kulkarni</option>
                  <option>Meera Iyer</option>
                  <option>Vikram Aditya</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Education Level
                </label>
                <input
                  type="text"
                  required
                  value={eduLevel}
                  onChange={(e) => setEduLevel(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Time Slot
                </label>
                <select
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                >
                  <option>11:00 AM - 11:30 AM IST</option>
                  <option>03:00 PM - 03:30 PM IST</option>
                  <option>05:00 PM - 05:30 PM IST</option>
                  <option>07:00 PM - 07:30 PM IST</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Counselling Topic / Question
              </label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Should I prepare for UPSC alongside B.Tech or pursue Data Analytics?"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Additional Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share your academic background or goals..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            {bookingError && (
              <p className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-600">
                {bookingError}
              </p>
            )}
            {bookingMsg && (
              <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {bookingMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={bookingLoading}
              className="rounded-xl bg-[#0B1437] px-6 py-3 text-sm font-bold text-white hover:bg-[#5B21B6]"
            >
              {bookingLoading ? "Confirming Slot..." : "Book Counselling Appointment"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
