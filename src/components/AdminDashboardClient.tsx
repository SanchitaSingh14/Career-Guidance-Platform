"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  Compass,
  CreditCard,
  Plus,
  Radio,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import {
  COURSE_CATEGORIES,
  type CareerPath,
  type Course,
  type LiveClass,
  type PaymentRecord,
  type User,
} from "@/types";

interface AdminPayload {
  analytics: {
    totalRevenue: number;
    totalStudents: number;
    totalInstructors: number;
    totalCourses: number;
    totalEnrollments: number;
    activeLiveClasses: number;
  };
  users: User[];
  courses: Course[];
  liveClasses: LiveClass[];
  careerPaths: CareerPath[];
  payments: PaymentRecord[];
  enrollments: {
    id: string;
    student_name: string;
    student_email: string;
    course_title: string;
    progress_percent: number;
    created_at: string;
  }[];
}

export function AdminDashboardClient() {
  const [data, setData] = useState<AdminPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"analytics" | "courses" | "users" | "payments" | "live" | "careers">(
    "analytics"
  );
  const [msg, setMsg] = useState("");

  // Add Course State
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(COURSE_CATEGORIES[0]);
  const [price, setPrice] = useState("2499");
  const [instructorId, setInstructorId] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");

  // Schedule Live Class State
  const [liveCourseId, setLiveCourseId] = useState("");
  const [liveTitle, setLiveTitle] = useState("");
  const [liveDate, setLiveDate] = useState(() => new Date(Date.now() + 7200_000).toISOString().slice(0, 16));

  // Add Career Path State
  const [cpTitle, setCpTitle] = useState("");
  const [cpStage, setCpStage] = useState("after-12th");
  const [cpSector, setCpSector] = useState("Both");
  const [cpSummary, setCpSummary] = useState("");
  const [cpSkills, setCpSkills] = useState("Communication, Problem Solving, Domain Knowledge");

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin", { cache: "no-store" });
      if (res.ok) {
        const d: AdminPayload = await res.json();
        setData(d);
        const firstInst = d.users.find((u) => u.role === "instructor");
        if (firstInst) setInstructorId((prev) => prev || firstInst.id);
        if (d.courses[0]) setLiveCourseId((prev) => prev || d.courses[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  async function uploadThumbnail(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.ok) {
      const d = await res.json();
      setThumbnailUrl(d.url);
      setMsg(`Uploaded thumbnail: ${file.name}`);
    }
  }

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        subtitle,
        description,
        category,
        price: Number(price),
        instructor_id: instructorId || undefined,
        thumbnail_url: thumbnailUrl || undefined,
      }),
    });
    if (res.ok) {
      setTitle("");
      setSubtitle("");
      setDescription("");
      setThumbnailUrl("");
      setMsg("Course created & published!");
      load();
    }
  }

  async function updateCoursePrice(courseId: string, newPrice: number) {
    const res = await fetch(`/api/courses/${courseId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: newPrice }),
    });
    if (res.ok) {
      setMsg("Course pricing updated!");
      load();
    }
  }

  async function deleteCourse(courseId: string) {
    const res = await fetch(`/api/courses/${courseId}`, { method: "DELETE" });
    if (res.ok) {
      setMsg("Course deleted.");
      load();
    }
  }

  async function updateUserRole(userId: string, role: string) {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    setMsg("User role updated.");
    load();
  }

  async function toggleUserActive(userId: string, active: boolean) {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, is_active: active }),
    });
    load();
  }

  async function scheduleLive(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/live", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        course_id: liveCourseId,
        title: liveTitle,
        scheduled_at: new Date(liveDate).toISOString(),
        instructor_id: instructorId || undefined,
      }),
    });
    if (res.ok) {
      setLiveTitle("");
      setMsg("Live class scheduled!");
      load();
    }
  }

  async function createCareerPath(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/careers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: cpTitle,
        stage: cpStage,
        sector: cpSector,
        summary: cpSummary,
        skills: cpSkills,
      }),
    });
    if (res.ok) {
      setCpTitle("");
      setCpSummary("");
      setMsg("Career pathway published!");
      load();
    }
  }

  async function deleteCareer(id: string) {
    await fetch(`/api/careers/${id}`, { method: "DELETE" });
    load();
  }

  if (loading || !data) {
    return (
      <div className="p-16 text-center text-sm font-semibold text-slate-500">
        Loading Admin Control Console...
      </div>
    );
  }

  const instructors = data.users.filter((u) => u.role === "instructor");

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      <div className="bg-[#0B1437] py-10 text-white border-b border-purple-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-amber-300">
              <ShieldCheck className="h-4 w-4" />
              Platform Administration
            </div>
            <h1 className="text-3xl font-extrabold mt-1">Admin Control Console</h1>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[
              { label: "Total Revenue", val: `₹${data.analytics.totalRevenue.toLocaleString("en-IN")}` },
              { label: "Students", val: data.analytics.totalStudents },
              { label: "Enrollments", val: data.analytics.totalEnrollments },
              { label: "Live Now", val: data.analytics.activeLiveClasses },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-white/10 px-4 py-2.5">
                <p className="text-lg font-extrabold text-amber-300">{s.val}</p>
                <p className="text-[11px] text-slate-300">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex overflow-x-auto gap-2 py-2.5">
          {[
            { id: "analytics" as const, label: "Analytics", icon: BarChart3 },
            { id: "courses" as const, label: `Courses (${data.courses.length})`, icon: BookOpen },
            { id: "users" as const, label: `Students & Faculty (${data.users.length})`, icon: Users },
            { id: "payments" as const, label: `Transactions (${data.payments.length})`, icon: CreditCard },
            { id: "live" as const, label: `Live Classes (${data.liveClasses.length})`, icon: Radio },
            { id: "careers" as const, label: `Career Content (${data.careerPaths.length})`, icon: Compass },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold ${
                tab === t.id ? "bg-[#0B1437] text-amber-300" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {msg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
            {msg}
          </div>
        )}

        {tab === "analytics" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-[#0B1437]">
                Course Enrollment Distribution
              </h2>
              <div className="space-y-3">
                {data.courses.slice(0, 6).map((c) => {
                  const maxStudents = Math.max(...data.courses.map((x) => x.students_count), 1);
                  const pct = Math.round((c.students_count / maxStudents) * 100);
                  return (
                    <div key={c.id} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-[#0B1437] truncate max-w-[70%]">{c.title}</span>
                        <span className="text-[#5B21B6]">
                          {c.students_count.toLocaleString("en-IN")} learners
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#0B1437] to-[#7C3AED]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-[#0B1437]">Recent Student Enrollments</h2>
              <div className="space-y-2.5">
                {data.enrollments.slice(0, 6).map((e) => (
                  <div key={e.id} className="rounded-xl bg-slate-50 p-3 text-xs flex justify-between">
                    <div>
                      <p className="font-bold text-[#0B1437]">{e.student_name}</p>
                      <p className="text-slate-500 line-clamp-1">{e.course_title}</p>
                    </div>
                    <span className="font-bold text-[#5B21B6]">{e.progress_percent}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "courses" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={createCourse}
              className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3"
            >
              <h2 className="text-lg font-extrabold text-[#0B1437] flex items-center gap-2">
                <Plus className="h-5 w-5 text-[#7C3AED]" />
                Add Course & Upload Thumbnail
              </h2>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Course Title"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Subtitle"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              >
                {COURSE_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Price (INR)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={instructorId}
                  onChange={(e) => setInstructorId(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                >
                  {instructors.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}
                    </option>
                  ))}
                </select>
              </div>
              <label className="block rounded-xl border border-dashed border-slate-300 p-3 text-xs cursor-pointer">
                <span className="font-bold">Upload Custom Thumbnail (optional)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && uploadThumbnail(e.target.files[0])}
                  className="mt-1 block w-full text-[11px]"
                />
              </label>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#5B21B6] py-3 text-sm font-bold text-white"
              >
                Create Course
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {data.courses.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="max-w-md">
                    <p className="text-xs font-bold text-[#7C3AED]">{c.category}</p>
                    <h3 className="text-sm font-bold text-[#0B1437]">{c.title}</h3>
                    <p className="text-xs text-slate-500">Instructor: {c.instructor_name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      defaultValue={c.price}
                      onBlur={(e) => updateCoursePrice(c.id, Number(e.target.value))}
                      className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold"
                      title="Edit price (blur to save)"
                    />
                    <button
                      type="button"
                      onClick={() => deleteCourse(c.id)}
                      className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                      title="Delete Course"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "users" && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">User</th>
                    <th className="px-6 py-3">Email</th>
                    <th className="px-6 py-3">Role</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-6 py-3.5 font-bold text-[#0B1437]">{u.name}</td>
                      <td className="px-6 py-3.5 text-xs text-slate-600">{u.email}</td>
                      <td className="px-6 py-3.5">
                        <select
                          value={u.role}
                          onChange={(e) => updateUserRole(u.id, e.target.value)}
                          className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold"
                        >
                          <option value="student">student</option>
                          <option value="instructor">instructor</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-6 py-3.5">
                        <button
                          type="button"
                          onClick={() => toggleUserActive(u.id, u.is_active !== 1)}
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            u.is_active === 1
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {u.is_active === 1 ? "Active" : "Suspended"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "payments" && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Invoice</th>
                    <th className="px-6 py-3">Student</th>
                    <th className="px-6 py-3">Course</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-6 py-3.5 font-mono text-xs font-bold">
                        {p.invoice_number || "PENDING"}
                      </td>
                      <td className="px-6 py-3.5 text-xs">{p.user_name}</td>
                      <td className="px-6 py-3.5 text-xs font-semibold">{p.course_title}</td>
                      <td className="px-6 py-3.5 font-bold">₹{p.amount.toLocaleString("en-IN")}</td>
                      <td className="px-6 py-3.5">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 uppercase">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "live" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={scheduleLive}
              className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3"
            >
              <h2 className="text-lg font-extrabold text-[#0B1437]">Schedule Live Class</h2>
              <select
                value={liveCourseId}
                onChange={(e) => setLiveCourseId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              >
                {data.courses.map((c) => (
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
                placeholder="Session Title"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="datetime-local"
                value={liveDate}
                onChange={(e) => setLiveDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#5B21B6] py-2.5 text-sm font-bold text-white"
              >
                Schedule Session
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {data.liveClasses.map((lc) => (
                <div
                  key={lc.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#5B21B6]">
                      {lc.status}
                    </span>
                    <h3 className="text-sm font-bold text-[#0B1437] mt-1">{lc.title}</h3>
                    <p className="text-xs text-slate-500">{lc.instructor_name}</p>
                  </div>
                  <Link
                    href={`/live-classes/${lc.id}`}
                    className="rounded-xl bg-[#0B1437] px-4 py-2 text-xs font-bold text-amber-300"
                  >
                    Open Room
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "careers" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={createCareerPath}
              className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3"
            >
              <h2 className="text-lg font-extrabold text-[#0B1437]">Add Career Guidance Path</h2>
              <input
                type="text"
                required
                value={cpTitle}
                onChange={(e) => setCpTitle(e.target.value)}
                placeholder="Career Title"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={cpStage}
                  onChange={(e) => setCpStage(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                >
                  <option value="after-10th">After 10th</option>
                  <option value="after-12th">After 12th</option>
                  <option value="after-graduation">After Graduation</option>
                  <option value="competitive-exams">Competitive Exams</option>
                </select>
                <select
                  value={cpSector}
                  onChange={(e) => setCpSector(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                >
                  <option value="Both">Both</option>
                  <option value="Government">Government</option>
                  <option value="Private">Private</option>
                </select>
              </div>
              <textarea
                rows={2}
                required
                value={cpSummary}
                onChange={(e) => setCpSummary(e.target.value)}
                placeholder="Career summary"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={cpSkills}
                onChange={(e) => setCpSkills(e.target.value)}
                placeholder="Comma-separated skills"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#5B21B6] py-2.5 text-sm font-bold text-white"
              >
                Publish Career Path
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {data.careerPaths.map((cp) => (
                <div
                  key={cp.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase text-[#7C3AED]">
                      {cp.stage} • {cp.sector}
                    </span>
                    <h3 className="text-sm font-bold text-[#0B1437]">{cp.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCareer(cp.id)}
                    className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
