"use client";

import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";

interface CheckoutOrder {
  orderId: string;
  amountPaise: number;
  amountRupees: number;
  currency: string;
  keyId: string;
  mode: "live" | "sandbox";
  course: { id: string; title: string; slug: string };
  prefill: { name: string; email: string; contact: string };
}

interface RazorpayCheckoutModalProps {
  order: CheckoutOrder;
  onClose: () => void;
  onSuccess: (result: { invoiceNumber: string; courseSlug: string }) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function RazorpayCheckoutModal({
  order,
  onClose,
  onSuccess,
}: RazorpayCheckoutModalProps) {
  const [method, setMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [upiId, setUpiId] = useState("student@okicici");
  const [cardNumber, setCardNumber] = useState("4532 •••• •••• 8842");
  const [bank, setBank] = useState("State Bank of India");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [verifiedInfo, setVerifiedInfo] = useState<{
    invoiceNumber: string;
    courseSlug: string;
  } | null>(null);

  async function verifyOnBackend(payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    method: string;
  }) {
    const verifyRes = await fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const verifyData = await verifyRes.json();
    if (!verifyRes.ok) {
      throw new Error(verifyData.error || "Payment verification failed");
    }
    setVerifiedInfo({
      invoiceNumber: verifyData.invoiceNumber,
      courseSlug: verifyData.courseSlug,
    });
    onSuccess({
      invoiceNumber: verifyData.invoiceNumber,
      courseSlug: verifyData.courseSlug,
    });
  }

  async function handlePay() {
    setProcessing(true);
    setError("");
    try {
      if (order.mode === "live") {
        // Load official Razorpay checkout SDK
        await new Promise<void>((resolve, reject) => {
          if (window.Razorpay) return resolve();
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load Razorpay Checkout"));
          document.body.appendChild(script);
        });

        const rzp = new window.Razorpay!({
          key: order.keyId,
          amount: order.amountPaise,
          currency: order.currency,
          name: "AscendPath EdTech",
          description: order.course.title,
          order_id: order.orderId,
          prefill: order.prefill,
          theme: { color: "#5B21B6" },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            try {
              await verifyOnBackend({ ...response, method });
            } catch (err) {
              setError(err instanceof Error ? err.message : "Verification error");
            } finally {
              setProcessing(false);
            }
          },
          modal: {
            ondismiss: () => setProcessing(false),
          },
        });
        rzp.open();
        return;
      }

      // Sandbox gateway step: server signs payment payload -> strictly verified via /api/payments/verify
      const authRes = await fetch("/api/payments/sandbox-authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.orderId, method }),
      });
      const authData = await authRes.json();
      if (!authRes.ok) {
        throw new Error(authData.error || "Gateway authorization failed");
      }

      await verifyOnBackend({
        razorpay_order_id: authData.razorpay_order_id,
        razorpay_payment_id: authData.razorpay_payment_id,
        razorpay_signature: authData.razorpay_signature,
        method,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1437]/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-[#0B1437] via-[#4C1D95] to-[#7C3AED] px-6 py-5 text-white">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Razorpay Secure Checkout
            </p>
            <h3 className="mt-0.5 text-lg font-bold line-clamp-1">{order.course.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Close checkout"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {verifiedInfo ? (
          <div className="p-8 text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h4 className="text-xl font-extrabold text-[#0B1437]">
              Payment Verified & Course Unlocked!
            </h4>
            <p className="text-sm text-slate-600">
              Your transaction was cryptographically verified on our server. Invoice{" "}
              <span className="font-bold text-[#0B1437]">{verifiedInfo.invoiceNumber}</span> has been
              generated in your dashboard.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
              <a
                href={`/learn/${verifiedInfo.courseSlug}`}
                className="rounded-xl bg-[#5B21B6] px-6 py-3 text-sm font-bold text-white hover:bg-[#4C1D95]"
              >
                Start Learning Now
              </a>
              <a
                href="/dashboard?tab=invoices"
                className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                View Invoice
              </a>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {/* Price summary */}
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">Total Payable (incl. GST)</p>
                <p className="text-2xl font-extrabold text-[#0B1437]">
                  ₹{order.amountRupees.toLocaleString("en-IN")}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                256-bit Verified
              </span>
            </div>

            {/* Method tabs */}
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Select Payment Method
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "upi" as const, label: "UPI / QR", icon: Smartphone },
                  { id: "card" as const, label: "Debit / Credit", icon: CreditCard },
                  { id: "netbanking" as const, label: "Net Banking", icon: Building2 },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-bold transition-all ${
                      method === m.id
                        ? "border-[#5B21B6] bg-purple-50 text-[#5B21B6]"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <m.icon className="h-4 w-4" />
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Method details */}
            {method === "upi" && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  UPI ID (GPay, PhonePe, Paytm, BHIM)
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#5B21B6] focus:outline-none"
                  placeholder="yourname@okaxis"
                />
              </div>
            )}

            {method === "card" && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Card Number (Visa / Mastercard / RuPay)
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#5B21B6] focus:outline-none"
                />
              </div>
            )}

            {method === "netbanking" && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Select Bank
                </label>
                <select
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#5B21B6] focus:outline-none"
                >
                  <option>State Bank of India</option>
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>Axis Bank</option>
                  <option>Kotak Mahindra Bank</option>
                </select>
              </div>
            )}

            {error && (
              <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handlePay}
              disabled={processing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1437] via-[#4C1D95] to-[#7C3AED] py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-500/20 hover:opacity-95 disabled:opacity-60"
            >
              <Lock className="h-4 w-4 text-amber-300" />
              {processing
                ? "Verifying Payment Securely..."
                : `Pay ₹${order.amountRupees.toLocaleString("en-IN")} via Razorpay`}
            </button>

            <p className="text-center text-[11px] text-slate-500">
              Mode: <span className="font-semibold uppercase">{order.mode}</span> • Order ID:{" "}
              <span className="font-mono">{order.orderId}</span>. Course access unlocks only after
              server-side HMAC-SHA256 verification.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
