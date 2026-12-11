"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Heart,
  PlayCircle,
  Printer,
  Radio,
  Settings,
  User as UserIcon,
} from "lucide-react";
import type { Course, NotificationItem, PaymentRecord, User } from "@/types";
import { useAuth } from "./AuthProvider";

interface EnrollmentCourse extends Course {
  enrollment_id: string;
  progress_percent: number;
  completed_at: string | null;
  certificate_code: string | null;
  enrolled_at: string;
}

interface RecentLecture {
  id: string;
  lecture_id: string;
  lecture_title: string;
  course_title: string;
  course_slug: string;
  last_position_seconds: number;
  duration_seconds: number;
  completed: number;
  updated_at: string;
}

interface UpcomingLive {
  id: string;
  title: string;
  course_title: string;
  instructor_name: string;
  scheduled_at: string;
  status: string;
}

interface BookingItem {
  id: string;
  counsellor_name: string;
  topic: string;
  preferred_date: string;
  preferred_slot: string;
  status: string;
}

interface DashboardPayload {
  user: User;
  enrollments: EnrollmentCourse[];
  recentLectures: RecentLecture[];
  upcomingLive: UpcomingLive[];
  wishlist: Course[];
  notifications: NotificationItem[];
  payments: PaymentRecord[];
  bookings: BookingItem[];
}

export function StudentDashboardClient({ initialTab = "overview" }: { initialTab?: string }) {
  const { setUser } = useAuth();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(initialTab);

  // Profile edit state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [edu, setEdu] = useState("");
  const [bio, setBio] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [profileMsg, setProfileMsg] = useState("");

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: DashboardPayload | null) => {
        if (d) {
          setData(d);
          setName(d.user.name);
          setPhone(d.user.phone || "");
          setEdu(d.user.education_level || "");
          setBio(d.user.bio || "");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function markNotificationsRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    setData((prev) =>
      prev
        ? {
            ...prev,
            notifications: prev.notifications.map((n) => ({ ...n, is_read: 1 })),
          }
        : prev
    );
  }

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg("");
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone,
        education_level: edu,
        bio,
        newPassword: newPassword || undefined,
      }),
    });
    if (res.ok) {
      const updated = await res.json();
      setUser(updated.user);
      setData((prev) => (prev ? { ...prev, user: updated.user } : prev));
      setNewPassword("");
      setProfileMsg("Profile updated successfully!");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm font-semibold text-slate-500">
        Loading your personalized learning dashboard...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#0B1437]">Sign In Required</h1>
        <p className="text-sm text-slate-600">
          Please sign in to access your purchased courses, certificates, and live classes.
        </p>
        <Link
          href="/login"
          className="inline-block rounded-xl bg-[#5B21B6] px-6 py-3 text-sm font-bold text-white"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  const ongoing = data.enrollments.filter((e) => e.progress_percent < 100);
  const completed = data.enrollments.filter((e) => e.progress_percent >= 100);
  const certificates = data.enrollments.filter((e) => Boolean(e.certificate_code));
  const unreadNotifs = data.notifications.filter((n) => n.is_read === 0).length;

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0B1437] via-[#1E1B4B] to-[#5B21B6] py-10 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={data.user.avatar_url}
              alt={data.user.name}
              className="h-16 w-16 rounded-full border-2 border-amber-400 object-cover"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Welcome Back
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold">{data.user.name}</h1>
              <p className="text-xs text-slate-300">
                {data.user.education_level} • {data.user.email}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {[
              { label: "Enrolled", val: data.enrollments.length },
              { label: "Ongoing", val: ongoing.length },
              { label: "Certificates", val: certificates.length },
              { label: "Wishlist", val: data.wishlist.length },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-md"
              >
                <p className="text-xl font-extrabold text-white">{s.val}</p>
                <p className="text-[11px] text-slate-300">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex overflow-x-auto gap-2 py-2">
          {[
            { id: "overview", label: "My Courses", icon: BookOpen },
            { id: "certificates", label: `Certificates (${certificates.length})`, icon: Award },
            { id: "wishlist", label: `Wishlist (${data.wishlist.length})`, icon: Heart },
            { id: "invoices", label: `Invoices (${data.payments.length})`, icon: FileText },
            { id: "notifications", label: `Notifications (${unreadNotifs})`, icon: Bell },
            { id: "profile", label: "Profile Settings", icon: Settings },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                tab === t.id
                  ? "bg-[#5B21B6] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {tab === "overview" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left 8 cols: Purchased/Ongoing Courses & Recently Watched */}
            <div className="lg:col-span-8 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-extrabold text-[#0B1437]">
                    My Purchased & Ongoing Courses
                  </h2>
                  <Link href="/courses" className="text-xs font-bold text-[#5B21B6] hover:underline">
                    + Explore More
                  </Link>
                </div>

                {data.enrollments.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {data.enrollments.map((c) => (
                      <div
                        key={c.enrollment_id}
                        className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm flex flex-col"
                      >
                        <img
                          src={c.thumbnail_url}
                          alt={c.title}
                          className="aspect-video w-full object-cover"
                        />
                        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-[#7C3AED]">
                              {c.category}
                            </span>
                            <h3 className="text-sm font-bold text-[#0B1437] line-clamp-2 mt-0.5">
                              {c.title}
                            </h3>
                          </div>
                          <div>
                            <div className="flex justify-between text-xs font-bold mb-1">
                              <span className="text-slate-500">Progress</span>
                              <span className="text-[#5B21B6]">{c.progress_percent}%</span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#5B21B6] to-emerald-500"
                                style={{ width: `${c.progress_percent}%` }}
                              />
                            </div>
                            <Link
                              href={`/learn/${c.slug}`}
                              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0B1437] py-2.5 text-xs font-bold text-white hover:bg-[#5B21B6]"
                            >
                              <PlayCircle className="h-4 w-4" />
                              {c.progress_percent >= 100 ? "Review Course" : "Resume Learning"}
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                    <p className="text-sm font-bold text-[#0B1437]">No courses enrolled yet</p>
                    <Link
                      href="/courses"
                      className="mt-3 inline-block rounded-xl bg-[#5B21B6] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      Browse Courses
                    </Link>
                  </div>
                )}
              </div>

              {/* Recently Watched Lectures */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-lg font-extrabold text-[#0B1437]">Recently Watched Lectures</h2>
                <div className="space-y-3">
                  {data.recentLectures.map((rl) => (
                    <Link
                      key={rl.id}
                      href={`/learn/${rl.course_slug}`}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3.5 hover:border-purple-300"
                    >
                      <div className="flex items-center gap-3">
                        {rl.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                        ) : (
                          <Clock className="h-5 w-5 text-[#7C3AED] shrink-0" />
                        )}
                        <div>
                          <p className="text-sm font-bold text-[#0B1437]">{rl.lecture_title}</p>
                          <p className="text-xs text-slate-500">{rl.course_title}</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#5B21B6]">
                        {rl.completed ? "Completed" : `Resume at ${rl.last_position_seconds}s`}
                      </span>
                    </Link>
                  ))}
                  {data.recentLectures.length === 0 && (
                    <p className="text-xs text-slate-500">
                      Start watching any course lecture to track your progress here.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right 4 cols: Upcoming Live Lectures & Counselling Bookings */}
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h2 className="text-base font-extrabold text-[#0B1437] flex items-center gap-2">
                  <Radio className="h-4 w-4 text-rose-500" />
                  Upcoming Live Lectures
                </h2>
                <div className="space-y-3">
                  {data.upcomingLive.map((lc) => (
                    <Link
                      key={lc.id}
                      href={`/live-classes/${lc.id}`}
                      className="block rounded-xl border border-slate-200 p-3.5 hover:border-purple-300"
                    >
                      <div className="flex items-center justify-between mb-1">
                        {lc.status === "live" ? (
                          <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                            LIVE NOW
                          </span>
                        ) : (
                          <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-[#5B21B6]">
                            SCHEDULED
                          </span>
                        )}
                        <span className="text-[11px] text-slate-500">
                          {new Date(lc.scheduled_at).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#0B1437] line-clamp-2">{lc.title}</p>
                      <p className="mt-1 text-[11px] text-slate-500">{lc.instructor_name}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-[#0B1437] flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#7C3AED]" />
                    Counselling Sessions
                  </h2>
                  <Link
                    href="/career-guidance#counselling"
                    className="text-xs font-bold text-[#5B21B6] hover:underline"
                  >
                    + Book
                  </Link>
                </div>
                <div className="space-y-2.5">
                  {data.bookings.map((b) => (
                    <div key={b.id} className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs">
                      <p className="font-bold text-[#0B1437]">{b.counsellor_name}</p>
                      <p className="text-slate-600 mt-0.5">{b.topic}</p>
                      <p className="mt-1 text-[11px] font-semibold text-[#5B21B6]">
                        {b.preferred_date} • {b.preferred_slot}
                      </p>
                    </div>
                  ))}
                  {data.bookings.length === 0 && (
                    <p className="text-xs text-slate-500">No counselling bookings yet.</p>
                  )}
                </div>
              </div>

              {completed.length > 0 && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-xs space-y-2">
                  <p className="font-extrabold text-emerald-800">
                    {completed.length} Course{completed.length > 1 ? "s" : ""} Completed!
                  </p>
                  <p className="text-emerald-700">
                    Switch to the Certificates tab to view and print your verified AscendPath certificates.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "certificates" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certificates.map((cert) => (
              <div
                key={cert.enrollment_id}
                className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-[#0B1437] to-[#4C1D95] p-7 text-white shadow-xl space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
                    Certificate of Completion
                  </span>
                  <Award className="h-7 w-7 text-amber-400" />
                </div>
                <h3 className="text-xl font-extrabold">{cert.title}</h3>
                <p className="text-sm text-slate-200">
                  Awarded to <span className="font-bold text-white">{data.user.name}</span>
                </p>
                <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs">
                  <span className="font-mono text-amber-300">{cert.certificate_code}</span>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 font-bold hover:bg-white/25"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print
                  </button>
                </div>
              </div>
            ))}
            {certificates.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
                Complete 100% of any enrolled course’s lectures to unlock your verified certificate.
              </div>
            )}
          </div>
        )}

        {tab === "wishlist" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.wishlist.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm p-4 flex flex-col justify-between space-y-3"
              >
                <img src={c.thumbnail_url} alt={c.title} className="aspect-video w-full rounded-xl object-cover" />
                <h3 className="text-sm font-bold text-[#0B1437]">{c.title}</h3>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-base font-extrabold text-[#0B1437]">
                    {c.is_free === 1 ? "FREE" : `₹${c.price.toLocaleString("en-IN")}`}
                  </span>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="rounded-xl bg-[#5B21B6] px-4 py-2 text-xs font-bold text-white"
                  >
                    View Course
                  </Link>
                </div>
              </div>
            ))}
            {data.wishlist.length === 0 && (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
                Your wishlist is empty. Click the heart icon on any course card to save it here.
              </div>
            )}
          </div>
        )}

        {tab === "invoices" && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-extrabold text-[#0B1437]">
                Payment Transaction History & GST Invoices
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Invoice</th>
                    <th className="px-6 py-3">Course</th>
                    <th className="px-6 py-3">Method</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-6 py-4 font-mono text-xs font-bold text-[#0B1437]">
                        {p.invoice_number}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-800">{p.course_title}</td>
                      <td className="px-6 py-4 uppercase text-xs font-bold text-slate-600">
                        {p.method}
                      </td>
                      <td className="px-6 py-4 font-extrabold text-emerald-700">
                        ₹{p.amount.toLocaleString("en-IN")}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(p.created_at).toLocaleDateString("en-IN")}
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          href={`/dashboard/invoices/${p.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-purple-100"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Download Invoice
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {data.payments.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                        No paid transactions recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "notifications" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0B1437]">Notifications</h2>
              <button
                type="button"
                onClick={markNotificationsRead}
                className="text-xs font-bold text-[#5B21B6] hover:underline"
              >
                Mark all as read
              </button>
            </div>
            <div className="space-y-3">
              {data.notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border p-4 flex items-center justify-between gap-4 ${
                    n.is_read ? "border-slate-100 bg-slate-50" : "border-purple-200 bg-purple-50/70"
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold text-[#0B1437]">{n.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                  </div>
                  {n.link && (
                    <Link
                      href={n.link}
                      className="rounded-lg bg-[#5B21B6] px-3 py-1.5 text-xs font-bold text-white shrink-0"
                    >
                      Open
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "profile" && (
          <form
            onSubmit={handleProfileSave}
            className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
          >
            <h2 className="text-lg font-extrabold text-[#0B1437] flex items-center gap-2">
              <UserIcon className="h-5 w-5 text-[#7C3AED]" />
              Edit Student Profile
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Education Level
                </label>
                <input
                  type="text"
                  value={edu}
                  onChange={(e) => setEdu(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  New Password (optional)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bio & Career Goals</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            {profileMsg && (
              <p className="rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-700">
                {profileMsg}
              </p>
            )}

            <button
              type="submit"
              className="rounded-xl bg-[#5B21B6] px-6 py-3 text-sm font-bold text-white hover:bg-[#4C1D95]"
            >
              Save Profile Changes
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
