import type { ReactNode } from "react";
import { PAGE_BANNER } from "@/lib/banner";

// The page's name over the low banner (components/SiteBanner.tsx). children: a button on the right.
export function BannerTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={`relative flex items-end justify-between gap-3 p-3 lg:items-center lg:px-0 ${PAGE_BANNER}`}>
      <h1 className={`min-w-0 leading-tight lg:max-w-md font-bold text-white lg:text-4xl ${children ? "text-xl" : "text-2xl"}`}>{title}</h1>
      {children}
    </div>
  );
}
