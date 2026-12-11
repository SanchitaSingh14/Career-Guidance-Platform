"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Radio,
  ShieldCheck,
  User as UserIcon,
  Video,
  X,
} from "lucide-react";
import { useAuth } from "./AuthProvider";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Explore Courses" },
  { href: "/career-guidance", label: "Career Guidance" },
  { href: "/live-classes", label: "Live Classes", liveDot: true },
  { href: "/about", label: "About Us" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1437] via-[#4C1D95] to-[#7C3AED] text-white shadow-md shadow-purple-500/20 transition-transform group-hover:scale-105">
            <GraduationCap className="h-5 w-5 text-amber-400" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-[#0B1437]">
              Ascend<span className="text-[#7C3AED]">Path</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Learn • Guide • Rise
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-purple-50 text-[#5B21B6]"
                    : "text-slate-700 hover:bg-slate-100 hover:text-[#0B1437]"
                }`}
              >
                {item.liveDot && (
                  <span className="h-2 w-2 rounded-full bg-rose-500 live-dot" />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth / User Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-[#0B1437] hover:border-purple-300 hover:bg-purple-50 transition-colors"
              >
                <LayoutDashboard className="h-4 w-4 text-[#7C3AED]" />
                Dashboard
              </Link>
              {(user.role === "instructor" || user.role === "admin") && (
                <Link
                  href="/instructor"
                  className="flex items-center gap-1.5 rounded-lg border border-purple-200 bg-purple-50 px-3 py-2 text-sm font-semibold text-[#5B21B6] hover:bg-purple-100 transition-colors"
                >
                  <Video className="h-4 w-4" />
                  Instructor
                </Link>
              )}
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 rounded-lg bg-[#0B1437] px-3 py-2 text-sm font-semibold text-amber-300 hover:bg-[#162255] transition-colors"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </Link>
              )}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <Link
                  href="/dashboard?tab=profile"
                  className="flex items-center gap-2 rounded-full pr-2 hover:bg-slate-100 transition-colors"
                  title={`${user.name} (${user.role})`}
                >
                  <img
                    src={user.avatar_url || `/api/media/avatar?name=${encodeURIComponent(user.name)}`}
                    alt={user.name}
                    className="h-8 w-8 rounded-full border border-purple-200 object-cover"
                  />
                  <span className="max-w-[110px] truncate text-sm font-semibold text-slate-800">
                    {user.name.split(" ")[0]}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-[#0B1437] hover:bg-slate-100 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-gradient-to-r from-[#0B1437] via-[#4C1D95] to-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-purple-500/20 hover:opacity-95 transition-all"
              >
                Sign Up Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden rounded-lg p-2 text-slate-700 hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-xl">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-purple-50 hover:text-[#5B21B6]"
            >
              {item.liveDot && <Radio className="h-4 w-4 text-rose-500" />}
              {item.href === "/career-guidance" && <Compass className="h-4 w-4 text-[#7C3AED]" />}
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-200 space-y-2">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2.5 text-sm font-semibold text-[#0B1437]"
                >
                  <UserIcon className="h-4 w-4 text-[#7C3AED]" />
                  My Dashboard ({user.name})
                </Link>
                {(user.role === "instructor" || user.role === "admin") && (
                  <Link
                    href="/instructor"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg bg-purple-50 px-3 py-2.5 text-sm font-semibold text-[#5B21B6]"
                  >
                    Instructor Studio
                  </Link>
                )}
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg bg-[#0B1437] px-3 py-2.5 text-sm font-semibold text-amber-300"
                  >
                    Admin Console
                  </Link>
                )}
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="w-full rounded-lg border border-rose-200 px-3 py-2 text-left text-sm font-semibold text-rose-600"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-slate-300 py-2.5 text-center text-sm font-semibold text-[#0B1437]"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#5B21B6] py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
