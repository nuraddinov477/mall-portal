"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "@/i18n/navigation";
import { zoomStart } from "@/lib/zoom";

const DURATION = 250;

// The zoom between home, section and shop. It only watches the address, so links and the
// phone's Back button behave the same, and the router is not touched. The first page of a
// visit has no effect. To remove it: delete this file, lib/zoom.ts, their tests and the
// lines in the (site) layout.
export function PageZoom() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    const scale = zoomStart(previous.current, pathname);
    previous.current = pathname;
    if (!scale || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // After the router has set the scroll position, still before the page is painted.
    queueMicrotask(() => {
      // Next.js keeps the page we left in the document, hidden.
      const page = [...document.querySelectorAll("main")].find((main) => main.offsetParent);
      if (!page?.animate) return;
      const middle = window.innerHeight / 2 - page.getBoundingClientRect().top;
      const transformOrigin = `50% ${middle}px`;
      page.animate(
        [
          { transform: `scale(${scale})`, opacity: 0.4, transformOrigin },
          { transform: "none", opacity: 1, transformOrigin },
        ],
        { duration: DURATION, easing: "ease-out" },
      );
    });
  }, [pathname]);

  return null;
}
