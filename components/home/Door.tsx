"use client";

import type { MouseEvent, ReactNode } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { openDoor } from "@/components/home/DoorPassage";

// A section as a door: a press lets its arch grow over the screen, then the section opens.
// Without JavaScript, with motion switched off or in a new tab it is a plain link.
export function Door({ href, children }: { href: string; children: ReactNode }) {
  const router = useRouter();
  async function enter(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const arch = event.currentTarget.querySelector<HTMLElement>("[data-arch]");
    const photo = arch?.querySelector("img");
    if (!arch || !photo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    await openDoor(arch, photo.currentSrc || photo.src);
    router.push(href);
  }
  return <Link href={href} onClick={enter} className="door group">{children}</Link>;
}
