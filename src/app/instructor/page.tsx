import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/queries";
import { InstructorDashboardClient } from "@/components/InstructorDashboardClient";

export const dynamic = "force-dynamic";

export default async function InstructorPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "instructor" && user.role !== "admin")) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl space-y-4">
          <ShieldAlert className="mx-auto h-12 w-12 text-rose-500" />
          <h1 className="text-2xl font-extrabold text-[#0B1437]">Instructor Access Only</h1>
          <p className="text-sm text-slate-600">
            This portal is restricted to verified instructors and administrators.
          </p>
          <Link
            href="/login"
            className="inline-block rounded-xl bg-[#5B21B6] px-6 py-3 text-sm font-bold text-white"
          >
            Sign In with Instructor Account
          </Link>
        </div>
      </div>
    );
  }

  return <InstructorDashboardClient />;
}
