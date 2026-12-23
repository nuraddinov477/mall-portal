import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { BannerTitle } from "@/components/BannerTitle";
import { ShopSearch } from "@/components/ShopSearch";
import { getCatalog } from "@/lib/catalog";

export async function generateMetadata() {
  const t = await getTranslations("Shops");
  return { title: t("searchTitle") };
}

// E2 for a search: /uz/shops?q=... The page itself is static; the query is
// read in the browser, so it can stay on the CDN.
export default async function ShopsPage() {
  const t = await getTranslations("Shops");
  const { shops, categories, floors } = await getCatalog();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 pb-4">
      <BannerTitle title={t("searchTitle")} />
      <Suspense fallback={<p className="text-sm text-stone-500">{t("loading")}</p>}>
        <ShopSearch shops={shops} categories={categories} floors={floors} />
      </Suspense>
    </main>
  );
}
