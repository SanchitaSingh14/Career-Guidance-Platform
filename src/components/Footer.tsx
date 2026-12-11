import Link from "next/link";
import { GraduationCap, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0B1437] text-slate-300 no-print">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white">
                <GraduationCap className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <span className="block text-lg font-extrabold text-white">
                  Ascend<span className="text-amber-400">Path</span>
                </span>
                <span className="block text-[10px] uppercase tracking-widest text-slate-400">
                  Career & Learning Hub
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Empowering school students, college graduates, and competitive exam aspirants across India with expert career mentorship, live interactive classes, and structured learning paths.
            </p>
            <div className="flex gap-3 pt-1">
              {[
                { label: "YouTube", href: "https://youtube.com" },
                { label: "LinkedIn", href: "https://linkedin.com" },
                { label: "Instagram", href: "https://instagram.com" },
                { label: "X", href: "https://x.com" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-purple-400 hover:text-amber-300 transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/courses" className="hover:text-amber-300 transition-colors">
                  Course Marketplace
                </Link>
              </li>
              <li>
                <Link href="/live-classes" className="hover:text-amber-300 transition-colors">
                  Live Interactive Classes
                </Link>
              </li>
              <li>
                <Link href="/career-guidance" className="hover:text-amber-300 transition-colors">
                  Career Guidance & Quiz
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-amber-300 transition-colors">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-amber-300 transition-colors">
                  About AscendPath
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Popular Tracks
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/courses?category=Web+Development"
                  className="hover:text-amber-300 transition-colors"
                >
                  Full-Stack Web Development
                </Link>
              </li>
              <li>
                <Link
                  href="/courses?category=Government+Exam+Preparation"
                  className="hover:text-amber-300 transition-colors"
                >
                  UPSC & Civil Services
                </Link>
              </li>
              <li>
                <Link
                  href="/courses?category=SSC%2C+UPSC%2C+Banking+and+Railway"
                  className="hover:text-amber-300 transition-colors"
                >
                  SSC, Banking & Railway
                </Link>
              </li>
              <li>
                <Link
                  href="/courses?category=Data+Analytics"
                  className="hover:text-amber-300 transition-colors"
                >
                  Data Analytics & Python
                </Link>
              </li>
              <li>
                <Link
                  href="/career-guidance?stage=after-10th"
                  className="hover:text-amber-300 transition-colors"
                >
                  Career Options After 10th & 12th
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Contact & Support
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Sector 62 Academic Innovation Hub, Noida, Uttar Pradesh 201309</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-amber-400 shrink-0" />
                <span>+91 1800-202-9480 (Mon–Sat, 9 AM–8 PM)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-amber-400 shrink-0" />
                <span>support@ascendpath.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} AscendPath EdTech Pvt. Ltd. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/about" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/about" className="hover:text-white">
              Terms & Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
