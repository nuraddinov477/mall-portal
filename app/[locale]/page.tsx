import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function HomePage() {
  const t = await getTranslations("HomePage");
  const otherLocale = (await getLocale()) === "uz" ? "ru" : "uz";

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <p className="max-w-md text-lg text-zinc-600">{t("subtitle")}</p>
      <Link href="/" locale={otherLocale} className="underline">
        {t("switchLanguage")}
      </Link>
    </main>
  );
}
