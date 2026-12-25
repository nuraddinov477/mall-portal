import { getLocale, getTranslations } from "next-intl/server";
import { FloorPlanSvg } from "@/components/FloorPlanSvg";
import { FloorTabs } from "@/components/FloorTabs";
import { MapLegend } from "@/components/MapLegend";
import { PageTop } from "@/components/PageTop";
import { ZoomableMap } from "@/components/ZoomableMap";
import { getCatalog } from "@/lib/catalog";
import { type Locale, pick } from "@/lib/format";

export async function generateMetadata() {
  const t = await getTranslations("Map");
  return { title: t("title") };
}

// E4, the map: floor switch, every shop clickable, zoom (F12, F14, F15).
export default async function MapPage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Map");
  const { floors, shops } = await getCatalog();

  const tabs = floors.map((floor) => ({
    key: floor.id,
    label: pick(locale, floor.name_uz, floor.name_ru),
    content: (
      <ZoomableMap>
        <FloorPlanSvg floor={floor} shops={shops} locale={locale} />
      </ZoomableMap>
    ),
  }));

  return (
    <main className="flex w-full flex-1 flex-col">
      <PageTop title={t("title")} />
      <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-4 lg:py-8 lg:grid-cols-[1fr_320px] lg:items-start lg:gap-8">
        <FloorTabs tabs={tabs} />
        <div className="flex flex-col gap-4">
          <p className="text-sm text-stone-600">{t("hint")}</p>
          <MapLegend />
        </div>
      </div>
    </main>
  );
}
