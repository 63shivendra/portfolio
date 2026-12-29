"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { site } from "@/content/site";

export function CopyEmail() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2200);
  };
  return (
    <button type="button" className="btn" onClick={copy}>
      {state === "copied" ? <Check size={16} /> : <Copy size={16} />}
      <span aria-live="polite">
        {state === "copied"
          ? "Email copied"
          : state === "failed"
            ? "Select the address to copy"
            : "Copy email"}
      </span>
    </button>
  );
}
