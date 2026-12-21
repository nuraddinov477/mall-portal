import { SiteHeader } from "@/components/SiteHeader";

// The visitor site: every page has the site header. The admin panel has its own.
export default function SiteLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  );
}
