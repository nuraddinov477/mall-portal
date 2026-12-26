import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageTop } from "@/components/PageTop";
import { ShopList } from "@/components/ShopList";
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
    <main className="flex w-full flex-1 flex-col">
      {/* What is there before the browser has read the query: the top and the room for the list,
          so nothing jumps; without JavaScript every shop. */}
      <Suspense fallback={(
        <>
          <PageTop title={t("searchTitle")}><div className="mt-3 h-12 rounded-full bg-white lg:mt-5 lg:max-w-xl" /></PageTop>
          <div className="mx-auto min-h-svh w-full max-w-6xl px-4 py-4 lg:py-8">
            <p className="text-sm text-muted">{t("loading")}</p>
            <noscript><ShopList shops={shops} floors={floors} /></noscript>
          </div>
        </>
      )}>
        <ShopSearch shops={shops} categories={categories} floors={floors} />
      </Suspense>
    </main>
  );
}
