"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

// Opens the phone's own share window. Where there is none (most computers), it copies the link.
export function ShareButton({ title, className = "" }: { title: string; className?: string }) {
  const t = useTranslations("Shop");
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);

  async function share() {
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch (error) {
      // Closing the share window is not a mistake.
      if ((error as Error).name === "AbortError") return;
      setStatus("failed");
    }
    setTimeout(() => setStatus(null), 2500);
  }

  return (
    <button type="button" onClick={share} className={className}>
      <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
      </svg>
      <span role="status">{t(status === "copied" ? "shareCopied" : status === "failed" ? "shareFailed" : "share")}</span>
    </button>
  );
}
