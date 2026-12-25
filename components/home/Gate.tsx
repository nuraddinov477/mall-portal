"use client";

import { useEffect, useRef } from "react";

// 600 x 500 is the shape of the gate at every width, so the lamps can be placed on the server.
const LAMPS = (() => {
  const left = 67.5, radius = 232.5, spring = 317.5, floor = 500, count = 36;
  const leg = floor - spring;
  const length = 2 * leg + Math.PI * radius;
  return Array.from({ length: count + 1 }, (_, i) => {
    const at = (length * i) / count;
    const angle = Math.PI - (at - leg) / radius;
    const [x, y] = at < leg ? [left, floor - at]
      : at > length - leg ? [left + 2 * radius, floor - (length - at)]
      : [left + radius + radius * Math.cos(angle), spring - radius * Math.sin(angle)];
    // They light up from both feet to the top.
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, order: Math.min(i, count - i) };
  });
})();

// The arches of the logo as a gate into the mall. They open, the lamps light up, light falls
// on the floor (all in home.css). Scrolling walks in: the arches grow, the photo gets clearer.
export function Gate({ photo }: { photo: { phone: string; wide: string } }) {
  const gate = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = gate.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const walked = Math.min(1, Math.max(0, scrollY / (node.offsetHeight * 1.2)));
      node.style.setProperty("--walk", walked.toFixed(3));
    };
    const plan = () => { frame ||= requestAnimationFrame(draw); };
    addEventListener("scroll", plan, { passive: true });
    draw();
    return () => { removeEventListener("scroll", plan); cancelAnimationFrame(frame); };
  }, []);

  return (
    <div ref={gate} className="gate" aria-hidden data-gate>
      <i className="gate-light" />
      {[7, 6, 5, 4, 3].map((n) => <i key={n} className={`gate-arch gate-arch-${n}`} />)}
      <svg viewBox="0 0 600 500" className="gate-lamps">
        {LAMPS.map((lamp, i) => <circle key={i} cx={lamp.x} cy={lamp.y} r="4" style={{ animationDelay: `${1000 + lamp.order * 35}ms` }} />)}
      </svg>
      <i className="gate-arch gate-arch-2" />
      <div className="gate-arch gate-door">
        <picture>
          <source media="(min-width: 640px)" srcSet={photo.wide} />
          <img src={photo.phone} alt="" fetchPriority="high" />
        </picture>
      </div>
    </div>
  );
}
