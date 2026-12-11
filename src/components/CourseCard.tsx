"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, Heart, Star, Users } from "lucide-react";
import type { Course } from "@/types";
import { useAuth } from "./AuthProvider";

interface CourseCardProps {
  course: Course;
  initialWishlisted?: boolean;
  isEnrolled?: boolean;
}

export function CourseCard({
  course,
  initialWishlisted = false,
  isEnrolled = false,
}: CourseCardProps) {
  const { user } = useAuth();
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [toggling, setToggling] = useState(false);

  const discount =
    course.original_price > course.price && course.price > 0
      ? Math.round(((course.original_price - course.price) / course.original_price) * 100)
      : 0;

  async function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      window.location.href = "/login";
      return;
    }
    setToggling(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setWishlisted(Boolean(data.wishlisted));
      }
    } finally {
      setToggling(false);
    }
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:shadow-xl hover:shadow-purple-500/10">
      <Link href={`/courses/${course.slug}`} className="relative block aspect-video overflow-hidden bg-[#0B1437]">
        <img
          src={course.thumbnail_url}
          alt={course.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-[#0B1437]/85 px-3 py-1 text-[11px] font-bold text-amber-300 backdrop-blur-sm">
          {course.category}
        </span>
        <button
          onClick={toggleWishlist}
          disabled={toggling}
          aria-label="Toggle Wishlist"
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
            wishlisted
              ? "bg-rose-500 text-white"
              : "bg-white/90 text-slate-700 hover:bg-white hover:text-rose-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
          <span className="rounded-md bg-purple-50 px-2.5 py-0.5 text-[#5B21B6]">
            {course.level}
          </span>
          <span className="flex items-center gap-1 text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {course.rating.toFixed(1)} ({course.reviews_count})
          </span>
        </div>

        <Link href={`/courses/${course.slug}`} className="group-hover:text-[#5B21B6] transition-colors">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-[#0B1437]">
            {course.title}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">{course.subtitle}</p>

        <div className="mt-4 flex items-center gap-2 text-xs text-slate-600">
          <img
            src={course.instructor_avatar || `/api/media/avatar?name=${encodeURIComponent(course.instructor_name || "AP")}`}
            alt={course.instructor_name || "Instructor"}
            className="h-6 w-6 rounded-full object-cover"
          />
          <span className="truncate font-semibold text-slate-800">
            {course.instructor_name || "AscendPath Faculty"}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#7C3AED]" />
            {course.duration_hours} hrs
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-[#7C3AED]" />
            {course.students_count.toLocaleString("en-IN")} learners
          </span>
        </div>

        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
          <div>
            {course.is_free === 1 || course.price === 0 ? (
              <span className="text-lg font-extrabold text-emerald-600">FREE</span>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-extrabold text-[#0B1437]">
                  ₹{course.price.toLocaleString("en-IN")}
                </span>
                {course.original_price > course.price && (
                  <span className="text-xs text-slate-400 line-through">
                    ₹{course.original_price.toLocaleString("en-IN")}
                  </span>
                )}
                {discount > 0 && (
                  <span className="text-[11px] font-bold text-emerald-600">{discount}% OFF</span>
                )}
              </div>
            )}
          </div>

          <Link
            href={isEnrolled ? `/learn/${course.slug}` : `/courses/${course.slug}`}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              isEnrolled
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "bg-[#0B1437] text-white hover:bg-[#5B21B6]"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            {isEnrolled ? "Continue" : "Explore"}
          </Link>
        </div>
      </div>
    </div>
  );
}
