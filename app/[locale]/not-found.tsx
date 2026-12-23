import { getTranslations } from "next-intl/server";
import { SiteHeader } from "@/components/SiteHeader";
import { Link } from "@/i18n/navigation";

// Shown for an unknown shop or section, in the page's language.
// It sits outside the (site) group, so it adds the site header itself.
export default async function NotFound() {
  const t = await getTranslations("NotFound");
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-start gap-3 px-4 py-8">
        <h1 className="text-xl font-semibold">{t("title")}</h1>
        <p className="text-stone-600">{t("text")}</p>
        <Link href="/" className="rounded-xl bg-brand-700 px-4 py-3 font-medium text-white hover:bg-brand-800">
          {t("home")}
        </Link>
      </main>
    </>
  );
}
