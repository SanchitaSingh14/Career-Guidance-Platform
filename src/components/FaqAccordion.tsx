"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How do I join live classes after purchasing a course?",
    a: "Once your payment is verified via Razorpay, the course and all its live sessions unlock automatically in your Student Dashboard and on the Live Classes page. Click 'Join Live Room' to enter the WebRTC classroom with real-time chat, Q&A, and screen sharing.",
  },
  {
    q: "Can I watch recorded lectures later if I miss a live session?",
    a: "Yes! Every course includes chapter-wise and subject-wise recorded HD lectures with playback speed controls (0.5x to 2x), automatic resume from your last watched timestamp, and downloadable study notes.",
  },
  {
    q: "How does the Career Guidance portal help students after 10th, 12th, and graduation?",
    a: "Our Career Guidance portal provides detailed roadmaps covering eligibility, salary bands, growth outlook, and required exams across Government and Private sectors—plus an interactive Career Assessment Quiz and 1-on-1 expert counselling bookings.",
  },
  {
    q: "Are payments secure and do I receive an official invoice?",
    a: "All payments are processed via Razorpay (UPI, Debit/Credit Cards, Net Banking) and cryptographically verified on our backend before unlocking content. A downloadable GST invoice is instantly available in your dashboard.",
  },
  {
    q: "Do I receive a certificate after completing a course?",
    a: "Yes! When you complete 100% of the recorded lectures in an enrolled course, AscendPath automatically generates a uniquely numbered completion certificate in your Student Dashboard.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between px-6 py-4 text-left font-bold text-[#0B1437] hover:bg-slate-50"
            >
              <span className="text-sm sm:text-base">{item.q}</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#7C3AED] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
