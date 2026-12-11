"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  CheckCircle2,
  Clock,
  FileText,
  Heart,
  Lock,
  PlayCircle,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import type { Chapter, Course } from "@/types";
import { useAuth } from "./AuthProvider";
import { RazorpayCheckoutModal } from "./RazorpayCheckoutModal";

interface ReviewRow {
  id: string;
  user_name: string;
  user_avatar: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface Props {
  course: Course;
  chapters: Chapter[];
  reviews: ReviewRow[];
  initialEnrolled: boolean;
  initialWishlisted: boolean;
}

export function CourseDetailClient({
  course,
  chapters,
  reviews: initialReviews,
  initialEnrolled,
  initialWishlisted,
}: Props) {
  const router = useRouter();
  const { user } = useAuth();
  const [enrolled, setEnrolled] = useState(initialEnrolled);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [loadingBuy, setLoadingBuy] = useState(false);
  const [checkoutOrder, setCheckoutOrder] = useState<{
    orderId: string;
    amountPaise: number;
    amountRupees: number;
    currency: string;
    keyId: string;
    mode: "live" | "sandbox";
    course: { id: string; title: string; slug: string };
    prefill: { name: string; email: string; contact: string };
  } | null>(null);
  const [error, setError] = useState("");

  // Review state
  const [reviews, setReviews] = useState<ReviewRow[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const highlights: string[] = (() => {
    try {
      return JSON.parse(course.highlights_json || "[]");
    } catch {
      return [];
    }
  })();

  const totalLectures = chapters.reduce((acc, ch) => acc + (ch.lectures?.length || 0), 0);

  async function handleEnrollOrBuy() {
    if (!user) {
      router.push("/login");
      return;
    }
    setLoadingBuy(true);
    setError("");
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to start checkout");
        return;
      }
      if (data.alreadyEnrolled || data.freeEnrolled) {
        setEnrolled(true);
        router.push(`/learn/${course.slug}`);
        return;
      }
      setCheckoutOrder(data);
    } finally {
      setLoadingBuy(false);
    }
  }

  async function handleToggleWishlist() {
    if (!user) {
      router.push("/login");
      return;
    }
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: course.id }),
    });
    if (res.ok) {
      const d = await res.json();
      setWishlisted(Boolean(d.wishlisted));
    }
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/courses/${course.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      if (res.ok) {
        setReviews((prev) => [
          {
            id: `temp_${Date.now()}`,
            user_name: user?.name || "Student",
            user_avatar: user?.avatar_url || "",
            rating,
            comment,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        setComment("");
      }
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      {/* Top Hero Banner */}
      <div className="bg-gradient-to-br from-[#060B21] via-[#0B1437] to-[#4C1D95] text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full bg-amber-400 px-3 py-1 text-[#0B1437]">
                  {course.category}
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-white">
                  {course.level}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">{course.title}</h1>
              <p className="text-base text-slate-200">{course.subtitle}</p>

              <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-slate-200">
                <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                  <Star className="h-4 w-4 fill-amber-400" />
                  {course.rating.toFixed(1)} ({course.reviews_count} reviews)
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-purple-300" />
                  {course.students_count.toLocaleString("en-IN")} enrolled
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-purple-300" />
                  {course.duration_hours} hours • {totalLectures} lectures
                </span>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <img
                  src={
                    course.instructor_avatar ||
                    `/api/media/avatar?name=${encodeURIComponent(course.instructor_name || "AP")}`
                  }
                  alt={course.instructor_name || "Instructor"}
                  className="h-10 w-10 rounded-full border border-amber-400 object-cover"
                />
                <div className="text-xs">
                  <p className="text-slate-300">Created by</p>
                  <p className="font-bold text-white">{course.instructor_name}</p>
                </div>
              </div>
            </div>

            {/* Right Purchase Card */}
            <div className="lg:col-span-4 rounded-2xl border border-white/15 bg-white text-slate-900 overflow-hidden shadow-2xl">
              <img
                src={course.thumbnail_url}
                alt={course.title}
                className="aspect-video w-full object-cover"
              />
              <div className="p-6 space-y-4">
                <div className="flex items-baseline justify-between">
                  {course.is_free === 1 || course.price === 0 ? (
                    <span className="text-3xl font-extrabold text-emerald-600">FREE</span>
                  ) : (
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl font-extrabold text-[#0B1437]">
                        ₹{course.price.toLocaleString("en-IN")}
                      </span>
                      {course.original_price > course.price && (
                        <span className="text-sm text-slate-400 line-through">
                          ₹{course.original_price.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    className={`rounded-xl border p-2.5 transition-colors ${
                      wishlisted
                        ? "border-rose-300 bg-rose-50 text-rose-600"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                    title="Save to Wishlist"
                  >
                    <Heart className={`h-5 w-5 ${wishlisted ? "fill-current" : ""}`} />
                  </button>
                </div>

                {error && (
                  <p className="rounded-lg bg-rose-50 p-2.5 text-xs font-semibold text-rose-600">
                    {error}
                  </p>
                )}

                {enrolled ? (
                  <Link
                    href={`/learn/${course.slug}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    <PlayCircle className="h-5 w-5" />
                    Go to Course Player
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleEnrollOrBuy}
                    disabled={loadingBuy}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1437] via-[#4C1D95] to-[#7C3AED] py-3.5 text-sm font-bold text-white shadow-lg hover:opacity-95 disabled:opacity-60"
                  >
                    {loadingBuy
                      ? "Preparing Checkout..."
                      : course.is_free === 1 || course.price === 0
                      ? "Enroll Free Now"
                      : `Buy Now — ₹${course.price.toLocaleString("en-IN")}`}
                  </button>
                )}

                <div className="space-y-2 pt-2 text-xs text-slate-600 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Razorpay Verified (UPI / Card / Net Banking)
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#7C3AED]" />
                    Downloadable study notes & GST Invoice
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-amber-500" />
                    Completion Certificate included
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          {/* What you'll learn */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-[#0B1437] mb-4">Course Highlights</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {highlights.map((h) => (
                <div key={h} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm leading-relaxed text-slate-600">{course.description}</p>
          </div>

          {/* Curriculum */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-[#0B1437]">Course Curriculum</h2>
              <span className="text-xs font-semibold text-slate-500">
                {chapters.length} modules • {totalLectures} lectures
              </span>
            </div>

            <div className="space-y-4">
              {chapters.map((ch) => (
                <div key={ch.id} className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
                    <p className="text-[11px] font-bold uppercase text-[#7C3AED]">{ch.subject}</p>
                    <h3 className="text-sm font-bold text-[#0B1437]">{ch.title}</h3>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {ch.lectures?.map((lec) => {
                      const canPreview = enrolled || lec.is_free_preview === 1;
                      return (
                        <div
                          key={lec.id}
                          className="flex items-center justify-between px-4 py-3 text-sm"
                        >
                          <div className="flex items-center gap-3">
                            {canPreview ? (
                              <PlayCircle className="h-4 w-4 text-[#7C3AED] shrink-0" />
                            ) : (
                              <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                            )}
                            <span className="font-medium text-slate-800">{lec.title}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            {lec.is_free_preview === 1 && (
                              <Link
                                href={`/learn/${course.slug}`}
                                className="rounded-md bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-200"
                              >
                                Free Preview
                              </Link>
                            )}
                            <span className="text-xs text-slate-500">
                              {Math.ceil(lec.duration_seconds / 60)} min
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Instructor Profile */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-[#0B1437] mb-4">Your Instructor</h2>
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <img
                src={
                  course.instructor_avatar ||
                  `/api/media/avatar?name=${encodeURIComponent(course.instructor_name || "AP")}`
                }
                alt={course.instructor_name || "Instructor"}
                className="h-16 w-16 rounded-full border-2 border-purple-200 object-cover"
              />
              <div>
                <h3 className="text-lg font-bold text-[#0B1437]">{course.instructor_name}</h3>
                <p className="text-xs font-bold text-[#5B21B6]">
                  {course.instructor_specialization} • {course.instructor_experience || 8}+ years experience
                </p>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {course.instructor_bio}
                </p>
              </div>
            </div>
          </div>

          {/* Ratings & Reviews */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <h2 className="text-xl font-extrabold text-[#0B1437]">Student Ratings & Reviews</h2>

            {enrolled && (
              <form
                onSubmit={handleReviewSubmit}
                className="rounded-xl border border-purple-100 bg-purple-50/50 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0B1437]">Write Your Review</span>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={2}
                  placeholder="Share how this course helped your preparation..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm focus:border-[#5B21B6] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-xl bg-[#5B21B6] px-4 py-2 text-xs font-bold text-white"
                >
                  {submittingReview ? "Posting..." : "Submit Review"}
                </button>
              </form>
            )}

            <div className="space-y-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-bold text-[#0B1437]">{rev.user_name}</span>
                    <span className="flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{rev.comment}</p>
                </div>
              ))}
              {reviews.length === 0 && (
                <p className="text-sm text-slate-500">Be the first enrolled student to review this batch!</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {checkoutOrder && (
        <RazorpayCheckoutModal
          order={checkoutOrder}
          onClose={() => setCheckoutOrder(null)}
          onSuccess={() => {
            setEnrolled(true);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
