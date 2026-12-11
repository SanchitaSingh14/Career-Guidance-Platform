import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/queries";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl space-y-4">
          <ShieldAlert className="mx-auto h-12 w-12 text-rose-500" />
          <h1 className="text-2xl font-extrabold text-[#0B1437]">Admin Access Restricted</h1>
          <p className="text-sm text-slate-600">
            This console is strictly protected and accessible only to platform administrators.
          </p>
          <Link
            href="/login"
            className="inline-block rounded-xl bg-[#0B1437] px-6 py-3 text-sm font-bold text-amber-300"
          >
            Sign In as Admin
          </Link>
        </div>
      </div>
    );
  }

  return <AdminDashboardClient />;
}
