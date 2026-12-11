import { getCareerPaths } from "@/lib/queries";
import { CareerGuidanceClient } from "@/components/CareerGuidanceClient";

export const dynamic = "force-dynamic";

export default async function CareerGuidancePage({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string }>;
}) {
  const params = await searchParams;
  const paths = getCareerPaths();

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-gradient-to-r from-[#0B1437] via-[#1E1B4B] to-[#5B21B6] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
            Dedicated Career Guidance Portal
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold">
            Explore Careers After 10th, 12th & Graduation
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-200">
            Compare Government and Private opportunities, salary trajectories, required skills, take the Career Assessment Quiz, and book 1-on-1 expert counselling.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CareerGuidanceClient initialPaths={paths} initialStage={params.stage || "all"} />
      </div>
    </div>
  );
}
