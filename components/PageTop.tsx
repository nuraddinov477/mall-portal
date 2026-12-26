import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";

// The dark top of an inner page, going up behind the header (its path must be in hasArch,
// lib/banner.ts). photo: an arch on the right, lit from inside; null: the logo stands in it,
// so an arch is never empty; not given: a low top without an arch. children: lines under the
// title; the arch is then smaller on a phone. The look is in home.css.
export function PageTop({ title, photo, children }: {
  title: string; photo?: { phone: string; wide: string } | null; children?: ReactNode;
}) {
  return (
    <div className="stage" data-page-top>
      <div className={`room ${photo === undefined ? "room-low" : children ? "room-full" : ""}`}>
        <div className="room-text">
          <h1 className="room-name">{title}</h1>
          {children}
        </div>
        {photo !== undefined && (
          <div className="room-arch" aria-hidden>
            {/* Behind the photo too: until it has loaded the arch shows the logo, not an empty hole. */}
            <span className="room-logo"><Logo className="size-1/2" /></span>
            {photo && (
              <picture>
                <source media="(min-width: 640px)" srcSet={photo.wide} />
                <img src={photo.phone} alt="" fetchPriority="high" />
              </picture>
            )}
          </div>
        )}
      </div>
      <div className="stage-floor room-floor" />
    </div>
  );
}
