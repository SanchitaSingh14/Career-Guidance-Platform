import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/queries";
import { PrintInvoiceButton } from "@/components/PrintInvoiceButton";

export const dynamic = "force-dynamic";

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) notFound();

  const { id } = await params;
  const payment = getDb()
    .prepare(`
      SELECT p.*, u.name as student_name, u.email as student_email, u.phone as student_phone,
             c.title as course_title, c.category as course_category
      FROM payments p
      JOIN users u ON p.user_id = u.id
      JOIN courses c ON p.course_id = c.id
      WHERE p.id = ? AND (p.user_id = ? OR ? = 'admin')
    `)
    .get(id, user.id, user.role) as Record<string, unknown> | undefined;

  if (!payment) notFound();

  const total = Number(payment.amount);
  const basePrice = Math.round(total / 1.18);
  const gst = total - basePrice;

  return (
    <div className="bg-slate-100 min-h-screen py-10 px-4">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-center justify-between no-print">
          <Link
            href="/dashboard?tab=invoices"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B21B6]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Invoices
          </Link>
          <PrintInvoiceButton />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-lg space-y-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0B1437]">TAX INVOICE</h1>
              <p className="text-xs font-bold text-[#5B21B6] mt-1">
                AscendPath EdTech Pvt. Ltd. • GSTIN: 09AABCA9482K1Z5
              </p>
              <p className="text-xs text-slate-500">
                Sector 62 Academic Hub, Noida, UP 201309
              </p>
            </div>
            <div className="text-right text-xs space-y-1">
              <p className="font-mono font-extrabold text-sm text-[#0B1437]">
                {String(payment.invoice_number)}
              </p>
              <p className="text-slate-500">
                Date: {new Date(String(payment.verified_at || payment.created_at)).toLocaleDateString("en-IN")}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-700">
                <ShieldCheck className="h-3 w-3" />
                PAID & VERIFIED
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <p className="font-bold uppercase text-slate-400 mb-1">Billed To</p>
              <p className="text-sm font-bold text-[#0B1437]">{String(payment.student_name)}</p>
              <p className="text-slate-600">{String(payment.student_email)}</p>
              <p className="text-slate-600">{String(payment.student_phone || "")}</p>
            </div>
            <div className="sm:text-right">
              <p className="font-bold uppercase text-slate-400 mb-1">Payment Details</p>
              <p className="text-slate-700">
                Order ID: <span className="font-mono">{String(payment.razorpay_order_id)}</span>
              </p>
              <p className="text-slate-700">
                Payment ID: <span className="font-mono">{String(payment.razorpay_payment_id)}</span>
              </p>
              <p className="text-slate-700 uppercase">Method: {String(payment.method)}</p>
            </div>
          </div>

          <table className="w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Course / Batch</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Amount (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="px-4 py-4 font-bold text-[#0B1437]">
                  {String(payment.course_title)}
                </td>
                <td className="px-4 py-4 text-xs text-slate-600">
                  {String(payment.course_category)}
                </td>
                <td className="px-4 py-4 text-right font-semibold">
                  ₹{basePrice.toLocaleString("en-IN")}
                </td>
              </tr>
              <tr>
                <td colSpan={2} className="px-4 py-2.5 text-right text-xs text-slate-600">
                  CGST + SGST (18%)
                </td>
                <td className="px-4 py-2.5 text-right text-xs font-semibold">
                  ₹{gst.toLocaleString("en-IN")}
                </td>
              </tr>
              <tr className="bg-purple-50">
                <td colSpan={2} className="px-4 py-3 text-right font-extrabold text-[#0B1437]">
                  Total Paid
                </td>
                <td className="px-4 py-3 text-right text-base font-extrabold text-[#5B21B6]">
                  ₹{total.toLocaleString("en-IN")}
                </td>
              </tr>
            </tbody>
          </table>

          <p className="text-[11px] text-slate-500 text-center">
            This is a computer-generated GST invoice verified via Razorpay HMAC-SHA256 signature.
          </p>
        </div>
      </div>
    </div>
  );
}
