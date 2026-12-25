import { DoorPassage } from "@/components/home/DoorPassage";
import { SiteBanner } from "@/components/SiteBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteFrame } from "@/components/SiteFrame";
import { SiteHeader } from "@/components/SiteHeader";
import { TrackVisit } from "@/components/Track";
import "./home.css";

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
