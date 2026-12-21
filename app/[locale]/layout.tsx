import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { routing } from "@/i18n/routing";
import "../globals.css";

export const metadata: Metadata = {
  title: "Demo savdo markazi",
  description: "Do'konni tez toping / Быстро найдите магазин",
};

// Build both language versions ahead of time, so they are served from the CDN.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  // The admin texts go only to admin pages (app/[locale]/admin/layout.tsx),
  // so the visitor pages stay as light as in 0.1.0.
  const siteMessages = Object.fromEntries(
    Object.entries(await getMessages()).filter(([namespace]) => namespace !== "Admin"),
  );

  return (
    <html lang={locale} className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider messages={siteMessages}>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
