import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Onest } from "next/font/google";
import { BRAND } from "@/components/Logo";
import { routing } from "@/i18n/routing";
import "../globals.css";

// Downloaded at build time and served from our own site. Only Latin is preloaded: the
// browser fetches Cyrillic and the Uzbek letters қ, ғ, ҳ when a page has them.
const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${BRAND} · demo`, template: `%s · ${BRAND}` },
  description: "Do'konni tez toping / Быстро найдите магазин",
};

// Build both language versions ahead of time, so they are served from the CDN.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  // The admin texts go only to admin pages (app/[locale]/admin/layout.tsx),
  // so the visitor pages stay as light as in 0.1.0. The privacy and share texts are only read on the server.
  const siteMessages = Object.fromEntries(
    Object.entries(await getMessages()).filter(([namespace]) => !["Admin", "Privacy", "Share"].includes(namespace)),
  );

  return (
    <html lang={locale} className={`${onest.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider messages={siteMessages}>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
