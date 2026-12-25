import { SiteBanner } from "@/components/SiteBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TrackVisit } from "@/components/Track";
import { getCatalog } from "@/lib/catalog";
import { homeBanner } from "@/lib/photos";

// The visitor site: every page has the site header, banner and footer. The admin panel has its own.
export default async function SiteLayout({ children }: LayoutProps<"/[locale]">) {
  const { mall } = await getCatalog();
  return (
    <>
      <SiteHeader />
      <TrackVisit />
      <div className="relative flex flex-1 flex-col">
        <SiteBanner home={homeBanner(mall?.banner_path)} />
        {children}
      </div>
      <SiteFooter />
    </>
  );
}
