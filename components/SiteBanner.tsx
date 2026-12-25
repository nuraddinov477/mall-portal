"use client";

import { useEffect, useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { bannerStep, PAGE_BANNER } from "@/lib/banner";
import { BANNER } from "@/lib/photos";

const VEIL = ["opacity-5", "opacity-0"];
// The point each photo comes closer to: the end of the gallery, the counter.
const TARGET = ["origin-[52%_45%]", "origin-[45%_55%]"];
const SMOOTH = "duration-500 ease-in-out motion-reduce:transition-none motion-reduce:scale-100";

// The low photo at the top of every visitor page but the home page (which has a gate of its
// own, components/home/Gate.tsx): inside the mall, then inside a shop. Going into a shop, the
// photo comes closer and melts into the next one; going back is the reverse. It is part of the
// layout, so no photo loads twice. The page puts its own text over it and never waits for it.
export function SiteBanner() {
  const step = bannerStep(usePathname());
  const inside = step - 1;
  const [first] = useState(inside);
  // The other photo loads after the page itself, so it does not slow down the first view.
  const [others, setOthers] = useState(false);
  useEffect(() => {
    const load = () => setOthers(true);
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => window.removeEventListener("load", load);
  }, []);
  if (step === 0) return null;

  return (
    <div aria-hidden data-banner={step} className={`absolute top-0 overflow-hidden bg-brand-900 max-lg:inset-x-4 max-lg:rounded-2xl lg:inset-x-0 ${PAGE_BANNER}`}>
      {/* The outer photo lies on top: when it melts away, the inner one is already there. */}
      {[1, 0].map((i) => {
        if (i !== inside && i !== first && !others) return null;
        const place = i < inside ? "scale-170 opacity-0" : i === inside ? "scale-112" : "scale-100";
        return (
          <picture key={i}>
            <source media="(min-width: 640px)" srcSet={BANNER[i].wide} />
            <img
              src={BANNER[i].phone}
              alt=""
              fetchPriority={i === inside ? "high" : "low"}
              className={`absolute inset-x-0 top-0 w-full max-w-none object-cover transition-[scale,opacity] ${PAGE_BANNER} ${TARGET[i]} ${place} ${SMOOTH}`}
            />
          </picture>
        );
      })}
      <div data-veil className={`absolute inset-0 bg-brand-900 transition-opacity ${SMOOTH} ${VEIL[inside]}`} />
      {/* Dark side behind the page's name. */}
      <div className="absolute inset-0 bg-gradient-to-tr from-brand-900/80 via-brand-900/62 via-45% to-transparent to-90% lg:bg-gradient-to-r lg:from-brand-900/75 lg:via-brand-900/50 lg:via-40% lg:to-transparent lg:to-75%" />
    </div>
  );
}
