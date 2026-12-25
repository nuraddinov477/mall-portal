"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { isOpenAt } from "@/lib/hours";

const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 30_000);
  return () => clearInterval(id);
};
const minute = () => Math.floor(Date.now() / 60_000);

// "Our door is open until 22:00". Pages are cached, so whether it is open now is worked out
// in the browser; the server says the hours, which are true at any time.
export function EveningSign({ opensAt, closesAt }: { opensAt: string; closesAt: string }) {
  const t = useTranslations("Site");
  const now = useSyncExternalStore(subscribe, minute, () => null);
  const [open, close] = [opensAt.slice(0, 5), closesAt.slice(0, 5)];
  const isOpen = now === null || open === close ? null : isOpenAt(opensAt, closesAt, new Date(now * 60_000));
  if (open === close) return t("doorAlways");
  return isOpen === null ? t("doorHours", { open, close }) : isOpen ? t("doorOpen", { close }) : t("doorClosed", { open });
}
