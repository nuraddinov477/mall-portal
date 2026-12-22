"use client";

import { type ComponentProps, useEffect } from "react";
import type { Metric } from "@/lib/track";

// Sends one anonymous count (F31). sendBeacon survives leaving the page, which matters for
// the phone and Telegram buttons, and never delays anything on screen.
export function track(metric: Metric, key = "") {
  try {
    navigator.sendBeacon("/api/track", JSON.stringify({ metric, key }));
  } catch {
    // Counting must never break the site.
  }
}

// Counts the page it is placed on, each time the page is shown.
export function TrackView({ metric, trackKey = "" }: { metric: Metric; trackKey?: string }) {
  useEffect(() => track(metric, trackKey), [metric, trackKey]);
  return null;
}

// True the first time in this browser tab. The mark stays in the tab and is gone when it closes.
function firstTime(mark: string): boolean {
  try {
    if (sessionStorage.getItem(mark)) return false;
    sessionStorage.setItem(mark, "1");
  } catch {
    // Storage is blocked: count anyway.
  }
  return true;
}

// One visit per browser tab, plus the QR code it came from (?qr=kirish, F32).
export function TrackVisit() {
  useEffect(() => {
    if (firstTime("visit")) track("visit");
    const qr = new URLSearchParams(window.location.search).get("qr");
    if (qr && firstTime(`qr:${qr}`)) track("qr", qr);
  }, []);
  return null;
}

// A phone or Telegram link that counts the press. shop: its slug, or "mall".
export function ContactLink({ shop, ...props }: ComponentProps<"a"> & { shop: string }) {
  return <a {...props} onClick={() => track("contact", shop)} />;
}
