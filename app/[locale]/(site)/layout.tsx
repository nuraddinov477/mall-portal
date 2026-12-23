import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TrackVisit } from "@/components/Track";

// The visitor site: every page has the site header and footer. The admin panel has its own.
export default function SiteLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <>
      <SiteHeader />
      <TrackVisit />
      {children}
      <SiteFooter />
    </>
  );
}
