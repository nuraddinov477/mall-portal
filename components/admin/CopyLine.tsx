"use client";

import { useState } from "react";

// A line of text with a copy button. If the browser refuses the clipboard, the text can
// still be selected with one tap (select-all). `shown` is the same text made easier to read.
export function CopyLine({ text, shown = text, label, copiedLabel }: { text: string; shown?: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="my-2 flex items-center gap-2">
      <p className="min-w-0 flex-1 font-mono wrap-anywhere select-all">{shown}</p>
      <button
        type="button"
        onClick={copy}
        aria-live="polite"
        className="shrink-0 rounded-lg border border-brand-700 bg-white px-3 py-2 font-medium text-brand-800 hover:bg-brand-100"
      >
        {copied ? copiedLabel : label}
      </button>
    </div>
  );
}
