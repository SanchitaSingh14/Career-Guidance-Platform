import Link from "next/link";
import { Award, Compass, GraduationCap, ShieldCheck, Users, Video } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-slate-50">
      <section className="bg-gradient-to-br from-[#0B1437] via-[#1E1B4B] to-[#5B21B6] py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8 space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-amber-400">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold">
            About AscendPath EdTech
          </h1>
          <p className="mx-auto max-w-2xl text-base text-slate-200">
            We bridge the gap between career confusion and real career readiness by uniting expert career counselling, live interactive classrooms, and affordable skill & competitive exam mastery.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: Compass,
              title: "Clarity Before Effort",
              desc: "Students after 10th, 12th, and graduation deserve transparent salary, skill, and eligibility insights before choosing a path.",
            },
            {
              icon: Video,
              title: "Live + Recorded Synergy",
              desc: "Real-time WebRTC classrooms with screen sharing & Q&A paired with resume-ready recorded libraries and study handouts.",
            },
            {
              icon: ShieldCheck,
              title: "Built for Trust & Scale",
              desc: "Role-based access, verified Razorpay transactions, GST invoices, and verifiable completion certificates.",
            },
          ].map((card) => (
            <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <card.icon className="h-8 w-8 text-[#7C3AED] mb-3" />
              <h2 className="text-lg font-bold text-[#0B1437]">{card.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-[#0B1437] p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Award className="h-4 w-4" />
              Start Your Journey Today
            </div>
            <h3 className="text-2xl font-extrabold">Ready to explore courses or talk to a mentor?</h3>
            <p className="text-sm text-slate-300">
              Join 1.4L+ learners building careers in Software, Data Analytics, UPSC, SSC, Banking, and Boards.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/courses"
              className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-[#0B1437] hover:bg-amber-300"
            >
              Browse Courses
            </Link>
            <Link
              href="/career-guidance"
              className="rounded-xl border border-white/25 px-5 py-3 text-sm font-bold text-white hover:bg-white/10"
            >
              Career Portal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
