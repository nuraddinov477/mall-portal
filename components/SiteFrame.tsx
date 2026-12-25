"use client";

import type { ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";
import { hasArch } from "@/lib/banner";

// The home page and the section pages have a dark first screen that goes up behind the header,
// so the header is light there (group-data-dark/site in its parts, .stage in home.css).
export function SiteFrame({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <div data-home={path === "/" ? "" : undefined} data-dark={hasArch(path) ? "" : undefined} className="group/site relative flex flex-1 flex-col">
      {children}
    </div>
  );
}
