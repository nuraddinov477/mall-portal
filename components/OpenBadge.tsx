"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { isOpenAt } from "@/lib/hours";

// "Open now" / "Closed" (F2). Pages are cached, so the answer is worked out in
// the browser from the visitor's clock; the server renders nothing, which
// avoids a stale or mismatching label.
const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 30_000);
  return () => clearInterval(id);
};
const minute = () => Math.floor(Date.now() / 60_000);

export function OpenBadge({ opensAt, closesAt }: { opensAt: string | null; closesAt: string | null }) {
  const t = useTranslations("Hours");
  const now = useSyncExternalStore(subscribe, minute, () => null);
  if (now === null) return null;
  const open = isOpenAt(opensAt, closesAt, new Date(now * 60_000));
  if (open === null) return null;
  return (
    <span
      className={`ml-2 rounded-full px-2 py-0.5 text-xs font-medium ${open ? "bg-brand-100 text-brand-700" : "bg-stone-200 text-stone-700"}`}
    >
      {open ? t("open") : t("closed")}
    </span>
  );
}
