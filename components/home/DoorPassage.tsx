"use client";

import { useEffect } from "react";
import { usePathname } from "@/i18n/navigation";

let curtain: HTMLElement | null = null;

function clear() {
  const old = curtain;
  curtain = null;
  if (!old) return;
  old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" }).finished.then(() => old.remove(), () => old.remove());
}

// A copy of the arch grows from its place to the whole screen.
export async function openDoor(arch: HTMLElement, src: string): Promise<void> {
  curtain?.remove();
  const from = arch.getBoundingClientRect();
  const box = document.createElement("div");
  box.className = "door-curtain";
  box.setAttribute("aria-hidden", "true");
  const photo = document.createElement("img");
  photo.src = src;
  photo.alt = "";
  box.append(photo);
  document.body.append(box);
  curtain = box;
  // If the page cannot open (no connection), the visitor must not stay behind the photo.
  setTimeout(() => { if (curtain === box) clear(); }, 3000);
  const round = "50% 50% 0 0 / 62% 62% 0 0"; // .door-arch in home.css
  await box.animate(
    [
      { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, borderRadius: round },
      { left: "0px", top: "0px", width: "100vw", height: "100vh", borderRadius: "0% 0% 0 0 / 0% 0% 0 0" },
    ],
    { duration: 520, easing: "cubic-bezier(.6, 0, .2, 1)", fill: "forwards" },
  ).finished;
}

// Sits in the layout: when the new page is there, the photo melts away.
export function DoorPassage() {
  const path = usePathname();
  useEffect(() => clear, [path]);
  return null;
}
