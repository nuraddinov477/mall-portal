import { getTranslations } from "next-intl/server";
import { PageTop } from "@/components/PageTop";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Link } from "@/i18n/navigation";
import "./(site)/home.css";

// Shown for an unknown address, shop or section, in the page's language. It sits outside the
// (site) group, so it adds the site's header, dark top (data-dark, as in SiteFrame) and footer itself.
export default async function NotFound() {
  const t = await getTranslations("NotFound");
  return (
    // The footer's colour: on a screen taller than this short page no light strip shows above the footer.
    <div data-dark="" className="group/site relative flex flex-1 flex-col bg-brand-900">
      {/* The same colour as in (site)/layout.tsx; this file cannot export a viewport. */}
      <meta name="theme-color" content="#052a20" />
      <SiteHeader />
      <main className="flex w-full flex-1 flex-col">
        <PageTop title={t("title")} photo={null}>
          <p className="mt-1 text-sm leading-snug text-brand-100 lg:mt-4 lg:text-xl">{t("text")}</p>
          <Link href="/" className="mt-3 inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-50 lg:mt-6 lg:px-6 lg:py-3 lg:text-base">
            {t("home")}
          </Link>
        </PageTop>
      </main>
      <SiteFooter />
    </div>
  );
}
