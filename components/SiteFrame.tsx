"use client";

import type { ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";

// The home page has a dark first screen that goes up behind the header, so the header is
// light there (group-data-home/site in components/SiteHeader.tsx and home.css).
export function SiteFrame({ children }: { children: ReactNode }) {
  const home = usePathname() === "/";
  return <div data-home={home ? "" : undefined} className="group/site relative flex flex-1 flex-col">{children}</div>;
}
