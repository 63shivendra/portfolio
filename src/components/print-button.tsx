"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" className="btn btn-solid btn-small" onClick={() => window.print()}>
      <Printer size={15} />
      Print or save as PDF
    </button>
  );
}
