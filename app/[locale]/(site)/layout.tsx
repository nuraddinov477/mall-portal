import { SiteBanner } from "@/components/SiteBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TrackVisit } from "@/components/Track";

// The visitor site: every page has the site header, banner and footer. The admin panel has its own.
export default function SiteLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <>
      <SiteHeader />
      <TrackVisit />
      <div className="relative flex flex-1 flex-col max-lg:mt-1">
        <SiteBanner />
        {children}
      </div>
      <SiteFooter />
    </>
  );
}
