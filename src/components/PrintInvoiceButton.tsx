"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintInvoiceButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-xl bg-[#0B1437] px-4 py-2 text-xs font-bold text-white hover:bg-[#5B21B6]"
    >
      <Printer className="h-4 w-4" />
      Print / Save as PDF
    </button>
  );
}
