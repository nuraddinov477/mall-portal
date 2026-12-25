"use client";

import { type ComponentProps, useEffect, useRef, useState } from "react";

// Marks its element data-lit="no" while it is still below the screen and "yes" once it comes
// into view; app/[locale]/(site)/home.css turns that into light and movement. The mark is set
// here and not on the server, so without JavaScript everything is simply visible, and what is
// already on the screen never goes dark.
export function useLit<T extends Element>(threshold = 0.3) {
  const ref = useRef<T>(null);
  const [lit, setLit] = useState<"no" | "yes">();
  useEffect(() => {
    const node = ref.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let first = true;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && (first || entry.intersectionRatio >= threshold)) {
        if (!first) setLit("yes");
        watch.disconnect();
      } else if (first) setLit("no");
      first = false;
    }, { threshold: [0, threshold] });
    watch.observe(node);
    return () => watch.disconnect();
  }, [threshold]);
  return { ref, lit };
}

export function Reveal({ threshold, ...props }: ComponentProps<"div"> & { threshold?: number }) {
  const { ref, lit } = useLit<HTMLDivElement>(threshold);
  return <div ref={ref} data-lit={lit} {...props} />;
}
