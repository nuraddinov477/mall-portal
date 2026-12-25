"use client";

import { useEffect, useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { bannerStep, HOME_BANNER, PAGE_BANNER } from "@/lib/banner";
import { BANNER } from "@/lib/photos";

const VEIL = ["opacity-20", "opacity-5", "opacity-0"];
// The point each photo comes closer to: the doors, the end of the gallery, the counter.
const TARGET = ["origin-[36%_86%]", "origin-[52%_45%]", "origin-[45%_55%]"];
// The banner gets lower as the visitor goes in, so the outside photo also moves up:
// otherwise the doors, near its bottom edge, would be cut off.
const TO_DOORS = "-translate-y-32 lg:-translate-y-62 motion-reduce:translate-y-0";
const SMOOTH = "duration-500 ease-in-out motion-reduce:transition-none motion-reduce:scale-100";

// Dark side behind the text. It comes at once, so new text is readable from the first
// moment, and leaves slowly.
const shade = (on: boolean) => `absolute inset-0 transition-opacity ease-in-out motion-reduce:transition-none ${on ? "opacity-100 duration-0" : "opacity-0 duration-500"}`;

// The photo at the top of every visitor page (F5): outside the mall, inside it, inside a
// shop. Going in, the photo comes closer and melts into the next one; going back is the
// reverse. It is part of the layout, so it stays in place when the page changes and no
// photo loads twice. The page puts its own text over it and never waits for it.
// home: the first photo, which staff can change in the panel.
export function SiteBanner({ home }: { home: { phone: string; wide: string } }) {
  const step = bannerStep(usePathname());
  const [first] = useState(step);
  // The other photos load after the page itself, so they do not slow down the first view.
  const [others, setOthers] = useState(false);
  useEffect(() => {
    const load = () => setOthers(true);
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => window.removeEventListener("load", load);
  }, []);

  return (
    <div
      aria-hidden
      data-banner={step}
      className={`absolute top-0 overflow-hidden bg-brand-900 max-lg:inset-x-4 max-lg:rounded-2xl lg:inset-x-0 ${step === 0 ? HOME_BANNER : PAGE_BANNER}`}
    >
      {/* The outer photo lies on top: when it melts away, the inner one is already there. */}
      {[2, 1, 0].map((i) => {
        if (i !== step && i !== first && !others) return null;
        const photo = i === 0 ? home : BANNER[i];
        const place = i < step ? `scale-170 opacity-0 ${i === 0 ? TO_DOORS : ""}` : i === step && i > 0 ? "scale-112" : "scale-100";
        return (
          <picture key={i}>
            <source media="(min-width: 640px)" srcSet={photo.wide} />
            <img
              src={photo.phone}
              alt=""
              fetchPriority={i === first ? "high" : "low"}
              className={`absolute inset-x-0 top-0 w-full max-w-none object-cover transition-[scale,translate,opacity] ${i === 0 ? HOME_BANNER : PAGE_BANNER} ${TARGET[i]} ${place} ${SMOOTH}`}
            />
          </picture>
        );
      })}
      <div data-veil className={`absolute inset-0 bg-brand-900 transition-opacity ${SMOOTH} ${VEIL[step]}`} />
      <div className={`${shade(step === 0)} bg-gradient-to-t from-brand-900/80 via-brand-900/60 via-45% to-transparent to-85% lg:bg-gradient-to-r lg:from-brand-900/75 lg:via-brand-900/45 lg:via-50% lg:to-transparent lg:to-75%`} />
      <div className={`${shade(step !== 0)} bg-gradient-to-tr from-brand-900/80 via-brand-900/62 via-45% to-transparent to-90% lg:bg-gradient-to-r lg:from-brand-900/75 lg:via-brand-900/50 lg:via-40% lg:to-transparent lg:to-75%`} />
    </div>
  );
}
