import type { Metadata, Viewport } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { DoorPassage } from "@/components/home/DoorPassage";
import { SiteBanner } from "@/components/SiteBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteFrame } from "@/components/SiteFrame";
import { SiteHeader } from "@/components/SiteHeader";
import { TrackVisit } from "@/components/Track";
import { openGraphBase, shareBase, SITE_NAME } from "@/lib/share";
import "./home.css";

// The bar of the phone's browser in the colour of the top of every page (.stage in home.css).
export const viewport: Viewport = { themeColor: "#052a20" };

// For a shared link of any visitor page: its own title, with the picture and the text of the home
// page unless it has its own (opengraph-image.tsx, shareMetadata).
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Share");
  return {
    metadataBase: new URL(shareBase()),
    title: { absolute: SITE_NAME, template: `%s · ${SITE_NAME}` },
    description: t("homeDescription"),
    openGraph: openGraphBase(locale),
    twitter: { card: "summary_large_image" },
  };
}

// The visitor site: every page has the site header, banner and footer. The admin panel has its own.
export default function SiteLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <SiteFrame>
      <SiteHeader />
      <TrackVisit />
      <DoorPassage />
      <div className="relative flex flex-1 flex-col">
        <SiteBanner />
        {children}
      </div>
      <SiteFooter />
    </SiteFrame>
  );
}
