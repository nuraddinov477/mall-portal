"use client";

import { usePathname } from "@/i18n/navigation";
import { bannerStep, HOME_BANNER, PAGE_BANNER } from "@/lib/banner";
import { BANNER } from "@/lib/photos";

const ZOOM = ["scale-100", "scale-130", "scale-165"];
const VEIL = ["opacity-30", "opacity-5", "opacity-0"];
const SMOOTH = "duration-500 ease-in-out motion-reduce:transition-none";

// Dark side behind the text. It comes at once, so new text is readable from the first
// moment, and leaves slowly.
const shade = (on: boolean) => `absolute inset-0 transition-opacity ease-in-out motion-reduce:transition-none ${on ? "opacity-100 duration-0" : "opacity-0 duration-500"}`;

// The photo at the top of every visitor page (F5). It is part of the layout, so it stays in
// place when the page changes: nothing loads again, the photo only comes closer or moves
// away. The page puts its own text over it and never waits for the photo.
export function SiteBanner() {
  const step = bannerStep(usePathname());
  return (
    <div
      aria-hidden
      data-banner={step}
      className={`absolute top-0 overflow-hidden bg-brand-900 max-lg:inset-x-4 max-lg:rounded-2xl lg:inset-x-0 ${step === 0 ? HOME_BANNER : PAGE_BANNER}`}
    >
      <picture>
        <source media="(min-width: 640px)" srcSet={BANNER.wide} />
        {/* Always as high as on the home page: a low banner only shows less of it. */}
        <img
          src={BANNER.phone}
          alt=""
          fetchPriority="high"
          className={`w-full max-w-none origin-[70%_12%] object-cover transition-transform motion-reduce:scale-100 ${HOME_BANNER} ${SMOOTH} ${ZOOM[step]}`}
        />
      </picture>
      <div className={`absolute inset-0 bg-brand-900 transition-opacity ${SMOOTH} ${VEIL[step]}`} />
      <div className={`${shade(step === 0)} bg-gradient-to-t from-brand-900/80 via-brand-900/50 via-65% to-transparent lg:bg-gradient-to-r lg:from-brand-900/80 lg:via-brand-900/55 lg:via-50% lg:to-transparent lg:to-85%`} />
      <div className={`${shade(step !== 0)} bg-gradient-to-tr from-brand-900/80 via-brand-900/62 via-45% to-transparent to-90% lg:bg-gradient-to-r lg:from-brand-900/75 lg:via-brand-900/50 lg:via-40% lg:to-transparent lg:to-75%`} />
    </div>
  );
}
