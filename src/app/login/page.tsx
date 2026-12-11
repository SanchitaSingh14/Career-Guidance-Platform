"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Lock, Mail } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      setUser(data.user);
      if (data.user.role === "admin") router.push("/admin");
      else if (data.user.role === "instructor") router.push("/instructor");
      else router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-purple-500/5">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B1437] to-[#7C3AED] text-white">
            <GraduationCap className="h-6 w-6 text-amber-400" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0B1437]">Welcome Back</h1>
          <p className="mt-1 text-sm text-slate-600">
            Sign in to access your courses, live classes, and career dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-[#5B21B6] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">Password</label>
              <Link href="/forgot-password" className="text-xs font-semibold text-[#5B21B6] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-[#5B21B6] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#0B1437] via-[#4C1D95] to-[#7C3AED] py-3 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="mt-6 rounded-2xl border border-purple-100 bg-purple-50/70 p-4 space-y-2">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5B21B6]">
            Quick Demo Accounts (Click to Fill)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("aarav.sharma@ascendpath.in", "Student@123")}
              className="rounded-lg bg-white border border-purple-200 px-2 py-1.5 text-xs font-bold text-[#0B1437] hover:bg-purple-100"
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => fillDemo("rohan.kulkarni@ascendpath.in", "Instructor@123")}
              className="rounded-lg bg-white border border-purple-200 px-2 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-purple-100"
            >
              Instructor
            </button>
            <button
              type="button"
              onClick={() => fillDemo("admin@ascendpath.in", "Admin@123")}
              className="rounded-lg bg-[#0B1437] px-2 py-1.5 text-xs font-bold text-amber-300 hover:bg-[#1E293B]"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          New to AscendPath?{" "}
          <Link href="/register" className="font-bold text-[#5B21B6] hover:underline">
            Create a Student Account
          </Link>
        </p>
      </div>
    </div>
  );
}
