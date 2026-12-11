"use client";

import React, { useMemo, useState } from "react";
import { Filter, Search, X } from "lucide-react";
import { COURSE_CATEGORIES, type Course } from "@/types";
import { CourseCard } from "./CourseCard";

interface Props {
  initialCourses: Course[];
  enrolledIds: string[];
  wishlistIds: string[];
  initialCategory?: string;
}

export function CoursesMarketplaceClient({
  initialCourses,
  enrolledIds,
  wishlistIds,
  initialCategory = "all",
}: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [price, setPrice] = useState("all");
  const [level, setLevel] = useState("all");
  const [duration, setDuration] = useState("all");

  const enrolledSet = useMemo(() => new Set(enrolledIds), [enrolledIds]);
  const wishlistSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  const filtered = useMemo(() => {
    return initialCourses.filter((c) => {
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const match =
          c.title.toLowerCase().includes(q) ||
          c.subtitle.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          (c.instructor_name || "").toLowerCase().includes(q);
        if (!match) return false;
      }
      if (category !== "all" && c.category !== category) return false;
      if (level !== "all" && c.level !== level) return false;
      if (price === "free" && c.is_free !== 1 && c.price !== 0) return false;
      if (price === "paid" && (c.is_free === 1 || c.price === 0)) return false;
      if (price === "under-2000" && (c.price <= 0 || c.price > 2000)) return false;
      if (price === "2000-5000" && (c.price <= 2000 || c.price > 5000)) return false;
      if (price === "above-5000" && c.price <= 5000) return false;

      if (duration === "short" && c.duration_hours > 25) return false;
      if (duration === "medium" && (c.duration_hours <= 25 || c.duration_hours > 60))
        return false;
      if (duration === "comprehensive" && c.duration_hours <= 60) return false;
      return true;
    });
  }, [initialCourses, search, category, level, price, duration]);

  const clearAll = () => {
    setSearch("");
    setCategory("all");
    setPrice("all");
    setLevel("all");
    setDuration("all");
  };

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses by name, skill, exam, or mentor..."
              className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-[#5B21B6] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:col-span-7">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-[#5B21B6] focus:outline-none"
            >
              <option value="all">All Categories</option>
              {COURSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-[#5B21B6] focus:outline-none"
            >
              <option value="all">Any Price</option>
              <option value="free">Free Courses</option>
              <option value="under-2000">Under ₹2,000</option>
              <option value="2000-5000">₹2,000 – ₹5,000</option>
              <option value="above-5000">Above ₹5,000</option>
            </select>

            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-[#5B21B6] focus:outline-none"
            >
              <option value="all">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-[#5B21B6] focus:outline-none"
            >
              <option value="all">Any Duration</option>
              <option value="short">Short (≤ 25 hrs)</option>
              <option value="medium">Medium (26–60 hrs)</option>
              <option value="comprehensive">Comprehensive (60+ hrs)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="flex items-center gap-1.5 font-semibold">
            <Filter className="h-3.5 w-3.5 text-[#7C3AED]" />
            Showing {filtered.length} of {initialCourses.length} courses
          </span>
          {(search || category !== "all" || price !== "all" || level !== "all" || duration !== "all") && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1 font-bold text-rose-600 hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Category Quick Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
            category === "all"
              ? "bg-[#0B1437] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-purple-300"
          }`}
        >
          All
        </button>
        {COURSE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
              category === cat
                ? "bg-[#5B21B6] text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:border-purple-300"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              isEnrolled={enrolledSet.has(course.id)}
              initialWishlisted={wishlistSet.has(course.id)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-bold text-[#0B1437]">No matching courses found</p>
          <p className="mt-1 text-sm text-slate-500">Try clearing filters or searching another keyword.</p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-4 rounded-xl bg-[#5B21B6] px-5 py-2.5 text-xs font-bold text-white"
          >
            Show All Courses
          </button>
        </div>
      )}
    </div>
  );
}
