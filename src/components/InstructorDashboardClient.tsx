"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  HelpCircle,
  Plus,
  Radio,
  Upload,
  Users,
  Video,
} from "lucide-react";
import { COURSE_CATEGORIES, type Course, type LiveClass } from "@/types";

interface EnrolledStudentRow {
  id: string;
  student_name: string;
  student_email: string;
  course_title: string;
  progress_percent: number;
  created_at: string;
}

interface AttendanceRow {
  id: string;
  student_name: string;
  student_email: string;
  live_title: string;
  duration_seconds: number;
  last_seen_at: string;
}

interface QuestionRow {
  id: string;
  live_class_id: string;
  live_title: string;
  user_name: string;
  message: string;
  is_answered: number;
  answer_text: string;
}

export function InstructorDashboardClient() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [students, setStudents] = useState<EnrolledStudentRow[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"courses" | "live" | "students" | "qa">("courses");
  const [statusMsg, setStatusMsg] = useState("");

  // Create Course form
  const [cTitle, setCTitle] = useState("");
  const [cSubtitle, setCSubtitle] = useState("");
  const [cDesc, setCDesc] = useState("");
  const [cCategory, setCCategory] = useState<string>(COURSE_CATEGORIES[0]);
  const [cLevel, setCLevel] = useState("Beginner");
  const [cPrice, setCPrice] = useState("1999");
  const [cHours, setCHours] = useState("30");

  // Add Lecture form
  const [lecCourseId, setLecCourseId] = useState("");
  const [lecChapterId, setLecChapterId] = useState("");
  const [chaptersList, setChaptersList] = useState<{ id: string; title: string }[]>([]);
  const [lecTitle, setLecTitle] = useState("");
  const [lecVideoUrl, setLecVideoUrl] = useState("/api/media/video?id=1");
  const [lecNotesUrl, setLecNotesUrl] = useState("");
  const [lecNotesText, setLecNotesText] = useState("");

  // Schedule Live Class form
  const [liveCourseId, setLiveCourseId] = useState("");
  const [liveTitle, setLiveTitle] = useState("");
  const [liveDesc, setLiveDesc] = useState("");
  const [liveDate, setLiveDate] = useState(() => new Date(Date.now() + 3600_000).toISOString().slice(0, 16));
  const [liveDuration, setLiveDuration] = useState("60");
  const [liveFreeDemo, setLiveFreeDemo] = useState(false);

  // Q&A replies
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/instructor", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setCourses(d.courses || []);
        setLiveClasses(d.liveClasses || []);
        setStudents(d.enrolledStudents || []);
        setAttendance(d.attendance || []);
        setQuestions(d.pendingQuestions || []);
        if (d.courses?.[0]) {
          setLecCourseId((prev) => prev || d.courses[0].id);
          setLiveCourseId((prev) => prev || d.courses[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!lecCourseId) return;
    fetch(`/api/courses/${lecCourseId}`)
      .then((r) => r.json())
      .then((d) => {
        const chs = d.chapters || [];
        setChaptersList(chs);
        if (chs[0]) setLecChapterId(chs[0].id);
      });
  }, [lecCourseId]);

  async function handleFileUpload(file: File, target: "video" | "notes") {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const d = await res.json();
      if (target === "video") setLecVideoUrl(d.url);
      else setLecNotesUrl(d.url);
      setStatusMsg(`Uploaded ${file.name} successfully!`);
    }
  }

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: cTitle,
        subtitle: cSubtitle,
        description: cDesc,
        category: cCategory,
        level: cLevel,
        price: Number(cPrice),
        duration_hours: Number(cHours),
      }),
    });
    if (res.ok) {
      setCTitle("");
      setCSubtitle("");
      setCDesc("");
      setStatusMsg("New course published!");
      loadData();
    }
  }

  async function addLecture(e: React.FormEvent) {
    e.preventDefault();
    if (!lecCourseId || !lecChapterId) return;
    const res = await fetch(`/api/courses/${lecCourseId}/chapters`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "lecture",
        chapter_id: lecChapterId,
        title: lecTitle,
        video_url: lecVideoUrl,
        notes_file_url: lecNotesUrl,
        notes_content: lecNotesText,
      }),
    });
    if (res.ok) {
      setLecTitle("");
      setLecNotesText("");
      setStatusMsg("Lecture & study materials added to curriculum!");
    }
  }

  async function scheduleLive(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/live", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        course_id: liveCourseId,
        title: liveTitle,
        description: liveDesc,
        scheduled_at: new Date(liveDate).toISOString(),
        duration_minutes: Number(liveDuration),
        is_free_demo: liveFreeDemo,
      }),
    });
    if (res.ok) {
      setLiveTitle("");
      setLiveDesc("");
      setStatusMsg("Live class scheduled & enrolled students notified!");
      loadData();
    }
  }

  async function answerQuestion(q: QuestionRow) {
    const answerText = (replyDrafts[q.id] || "").trim();
    if (!answerText) return;
    const res = await fetch(`/api/live/${q.live_class_id}/messages`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId: q.id, answerText }),
    });
    if (res.ok) {
      setReplyDrafts((p) => ({ ...p, [q.id]: "" }));
      loadData();
    }
  }

  if (loading) {
    return (
      <div className="p-16 text-center text-sm font-semibold text-slate-500">
        Loading Instructor Studio...
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      <div className="bg-gradient-to-r from-[#0B1437] via-[#4C1D95] to-[#7C3AED] py-10 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
              Faculty Portal
            </p>
            <h1 className="text-3xl font-extrabold">Instructor Studio</h1>
            <p className="text-sm text-slate-200 mt-1">
              Create courses, upload lectures & PDFs, schedule WebRTC live classes, track attendance, and answer Q&A.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-white/10 px-4 py-2.5">
              <p className="text-xl font-extrabold">{courses.length}</p>
              <p className="text-[11px] text-slate-200">Courses</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5">
              <p className="text-xl font-extrabold">{students.length}</p>
              <p className="text-[11px] text-slate-200">Enrollments</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5">
              <p className="text-xl font-extrabold">{liveClasses.length}</p>
              <p className="text-[11px] text-slate-200">Live Sessions</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex overflow-x-auto gap-2 py-2.5">
          {[
            { id: "courses" as const, label: "Courses & Uploads", icon: BookOpen },
            { id: "live" as const, label: "Live Class Scheduler", icon: Radio },
            { id: "students" as const, label: "Students & Attendance", icon: Users },
            { id: "qa" as const, label: `Student Q&A (${questions.filter((q) => !q.is_answered).length})`, icon: HelpCircle },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                tab === t.id ? "bg-[#5B21B6] text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {statusMsg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
            {statusMsg}
          </div>
        )}

        {tab === "courses" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Create Course */}
            <form
              onSubmit={createCourse}
              className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
            >
              <h2 className="text-lg font-extrabold text-[#0B1437] flex items-center gap-2">
                <Plus className="h-5 w-5 text-[#7C3AED]" />
                Create New Course
              </h2>
              <input
                type="text"
                required
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                placeholder="Course Title"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                value={cSubtitle}
                onChange={(e) => setCSubtitle(e.target.value)}
                placeholder="Short Subtitle"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={3}
                required
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                placeholder="Course Description"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={cCategory}
                  onChange={(e) => setCCategory(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold"
                >
                  {COURSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <select
                  value={cLevel}
                  onChange={(e) => setCLevel(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
                <input
                  type="number"
                  value={cPrice}
                  onChange={(e) => setCPrice(e.target.value)}
                  placeholder="Price (INR)"
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
                <input
                  type="number"
                  value={cHours}
                  onChange={(e) => setCHours(e.target.value)}
                  placeholder="Duration (hrs)"
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#5B21B6] py-3 text-sm font-bold text-white hover:bg-[#4C1D95]"
              >
                Publish Course
              </button>
            </form>

            {/* Upload Lecture & PDFs */}
            <form
              onSubmit={addLecture}
              className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
            >
              <h2 className="text-lg font-extrabold text-[#0B1437] flex items-center gap-2">
                <Upload className="h-5 w-5 text-[#7C3AED]" />
                Upload Lecture Video & PDF Study Notes
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={lecCourseId}
                  onChange={(e) => setLecCourseId(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <select
                  value={lecChapterId}
                  onChange={(e) => setLecChapterId(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold"
                >
                  {chaptersList.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                value={lecTitle}
                onChange={(e) => setLecTitle(e.target.value)}
                placeholder="Lecture Title"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="block rounded-xl border border-dashed border-slate-300 p-3 cursor-pointer hover:bg-slate-50">
                  <span className="font-bold text-[#0B1437] block">Upload Video (.mp4 / .webm)</span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], "video")}
                    className="mt-1 w-full text-[11px]"
                  />
                </label>
                <label className="block rounded-xl border border-dashed border-slate-300 p-3 cursor-pointer hover:bg-slate-50">
                  <span className="font-bold text-[#0B1437] block">Upload Notes (.pdf / .txt)</span>
                  <input
                    type="file"
                    accept=".pdf,.txt"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], "notes")}
                    className="mt-1 w-full text-[11px]"
                  />
                </label>
              </div>
              <textarea
                rows={2}
                value={lecNotesText}
                onChange={(e) => setLecNotesText(e.target.value)}
                placeholder="Written study notes summary..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0B1437] py-3 text-sm font-bold text-white hover:bg-[#5B21B6]"
              >
                Add Lecture to Course
              </button>
            </form>

            {/* Managed Courses Table */}
            <div className="lg:col-span-12 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h3 className="text-base font-extrabold text-[#0B1437]">Your Published Courses</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {courses.map((c) => (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                    <div>
                      <p className="text-sm font-bold text-[#0B1437]">{c.title}</p>
                      <p className="text-xs text-slate-500">
                        {c.category} • ₹{c.price.toLocaleString("en-IN")} • {c.students_count} learners
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={`/courses/${c.slug}`}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
                      >
                        View
                      </Link>
                      <Link
                        href={`/learn/${c.slug}`}
                        className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-bold text-[#5B21B6]"
                      >
                        Player
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "live" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={scheduleLive}
              className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
            >
              <h2 className="text-lg font-extrabold text-[#0B1437]">Schedule Live WebRTC Class</h2>
              <select
                value={liveCourseId}
                onChange={(e) => setLiveCourseId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={liveTitle}
                onChange={(e) => setLiveTitle(e.target.value)}
                placeholder="Live Session Title"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={2}
                value={liveDesc}
                onChange={(e) => setLiveDesc(e.target.value)}
                placeholder="Agenda & topics covered"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="datetime-local"
                  value={liveDate}
                  onChange={(e) => setLiveDate(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  value={liveDuration}
                  onChange={(e) => setLiveDuration(e.target.value)}
                  placeholder="Minutes"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={liveFreeDemo}
                  onChange={(e) => setLiveFreeDemo(e.target.checked)}
                />
                Open as Free Public Demo Class
              </label>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#5B21B6] py-3 text-sm font-bold text-white"
              >
                Schedule Live Session
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {liveClasses.map((lc) => (
                <div
                  key={lc.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#5B21B6]">
                      {lc.status}
                    </span>
                    <h3 className="mt-1 text-sm font-bold text-[#0B1437]">{lc.title}</h3>
                    <p className="text-xs text-slate-500">
                      {new Date(lc.scheduled_at).toLocaleString("en-IN")} • {lc.duration_minutes} min
                    </p>
                  </div>
                  <Link
                    href={`/live-classes/${lc.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    <Video className="h-4 w-4" />
                    Launch Studio
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "students" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
              <h2 className="text-base font-extrabold text-[#0B1437]">Enrolled Students</h2>
              {students.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs">
                  <div>
                    <p className="font-bold text-[#0B1437]">{s.student_name}</p>
                    <p className="text-slate-500">{s.course_title}</p>
                  </div>
                  <span className="font-bold text-[#5B21B6]">{s.progress_percent}% done</span>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
              <h2 className="text-base font-extrabold text-[#0B1437]">Live Attendance Logs</h2>
              {attendance.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs">
                  <div>
                    <p className="font-bold text-[#0B1437]">{a.student_name}</p>
                    <p className="text-slate-500">{a.live_title}</p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-700">
                    {Math.max(1, Math.round(a.duration_seconds / 60))} min
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "qa" && (
          <div className="space-y-4">
            {questions.map((q) => (
              <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0B1437]">
                    {q.user_name} • <span className="text-slate-500">{q.live_title}</span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-bold ${
                      q.is_answered ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {q.is_answered ? "Answered" : "Pending"}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-800">{q.message}</p>
                {q.answer_text ? (
                  <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                    <span className="font-bold">Answer:</span> {q.answer_text}
                  </p>
                ) : (
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={replyDrafts[q.id] || ""}
                      onChange={(e) => setReplyDrafts((p) => ({ ...p, [q.id]: e.target.value }))}
                      placeholder="Write official answer..."
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => answerQuestion(q)}
                      className="rounded-xl bg-[#5B21B6] px-4 py-2 text-xs font-bold text-white"
                    >
                      Submit Answer
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
