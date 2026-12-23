import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";

// Admin pages depend on who is signed in, so they render on every request
// and are allowed to block while the session is checked.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin");
  // Keep the panel out of search engines.
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function AdminLayout({ children }: LayoutProps<"/[locale]/admin">) {
  const { Site, Admin } = await getMessages();
  return (
    <NextIntlClientProvider messages={{ Site, Admin }}>
      <div className="flex min-h-full flex-1 flex-col bg-stone-50">{children}</div>
    </NextIntlClientProvider>
  );
}
