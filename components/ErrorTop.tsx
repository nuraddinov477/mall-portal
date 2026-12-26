"use client";

import { useTranslations } from "next-intl";
import { PageTop } from "@/components/PageTop";
import { Link } from "@/i18n/navigation";

// "The page did not open": our own words instead of the browser's or Next.js's, in the look of the
// "not found" page. "Try again" asks the server for the page once more; nothing technical is shown.
export function ErrorTop({ retry }: { retry: () => void }) {
  const t = useTranslations("Error");
  const button = "rounded-full px-4 py-2 text-sm font-semibold lg:px-6 lg:py-3 lg:text-base";
  return (
    <PageTop title={t("title")} photo={null}>
      <p role="alert" className="mt-1 text-sm leading-snug text-brand-100 lg:mt-4 lg:text-xl">{t("text")}</p>
      <p className="mt-3 flex flex-wrap gap-2 lg:mt-6">
        <button type="button" onClick={() => retry()} className={`${button} bg-white text-brand-800 hover:bg-brand-50`}>{t("retry")}</button>
        <Link href="/" className={`${button} border border-brand-300 text-white hover:bg-brand-700`}>{t("home")}</Link>
      </p>
    </PageTop>
  );
}
