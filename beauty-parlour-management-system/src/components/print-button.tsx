"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn btn-dark no-print fixed bottom-6 right-6 shadow-2xl">
      <Printer size={15} /> Print / Save PDF
    </button>
  );
}
