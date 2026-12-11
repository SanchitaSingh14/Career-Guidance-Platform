import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, BookOpen, CheckCircle2, TrendingUp } from "lucide-react";
import { getCareerPathBySlug, getCourseBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function CareerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const career = getCareerPathBySlug(slug);
  if (!career) notFound();

  const skills: string[] = JSON.parse(career.skills_json || "[]");
  const exams: string[] = JSON.parse(career.exams_json || "[]");
  const recommendedCourse = career.recommended_course_slug
    ? getCourseBySlug(career.recommended_course_slug)
    : null;

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        <Link
          href="/career-guidance"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B21B6] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Career Guidance Portal
        </Link>

        <div className="rounded-3xl bg-gradient-to-br from-[#0B1437] to-[#5B21B6] p-8 text-white shadow-xl space-y-4">
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-amber-400 px-3 py-1 text-[#0B1437] uppercase">
              {career.stage.replace("-", " ")}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1">{career.sector} Sector</span>
          </div>
          <h1 className="text-3xl font-extrabold">{career.title}</h1>
          <p className="text-sm text-slate-200 leading-relaxed">{career.description}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-500">Salary Trajectory</p>
            <p className="mt-1 text-lg font-extrabold text-[#0B1437]">
              ₹{(career.salary_min / 100000).toFixed(1)}L – ₹{(career.salary_max / 100000).toFixed(1)}L / yr
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-500">Growth Outlook</p>
            <p className="mt-1 text-base font-extrabold text-emerald-700 flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4" />
              {career.growth_outlook}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold text-slate-500">Eligibility</p>
            <p className="mt-1 text-xs font-semibold text-slate-800">{career.eligibility}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-[#0B1437]">Required Skills</h2>
            {skills.map((sk) => (
              <div key={sk} className="flex items-center gap-2 text-sm text-slate-700">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                {sk}
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-lg font-extrabold text-[#0B1437]">Key Entrance Exams & Assessments</h2>
            {exams.map((ex) => (
              <div key={ex} className="flex items-center gap-2 text-sm text-slate-700">
                <Award className="h-4 w-4 text-[#7C3AED] shrink-0" />
                {ex}
              </div>
            ))}
          </div>
        </div>

        {recommendedCourse && (
          <div className="rounded-2xl border border-purple-200 bg-purple-50 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#5B21B6]">
                Recommended AscendPath Batch
              </p>
              <h3 className="text-lg font-extrabold text-[#0B1437]">{recommendedCourse.title}</h3>
              <p className="text-xs text-slate-600">{recommendedCourse.subtitle}</p>
            </div>
            <Link
              href={`/courses/${recommendedCourse.slug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5B21B6] px-5 py-3 text-xs font-bold text-white shrink-0 hover:bg-[#4C1D95]"
            >
              <BookOpen className="h-4 w-4" />
              Explore Course
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
