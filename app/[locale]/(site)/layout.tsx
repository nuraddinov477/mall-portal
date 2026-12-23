import { PageZoom } from "@/components/PageZoom";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TrackVisit } from "@/components/Track";

// The visitor site: every page has the site header and footer. The admin panel has its own.
export default function SiteLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <>
      <SiteHeader />
      <TrackVisit />
      <PageZoom />
      {/* clip: a page that starts a little larger must not make the screen scroll sideways. */}
      <div className="flex flex-1 flex-col overflow-x-clip">{children}</div>
      <SiteFooter />
    </>
  );
}
