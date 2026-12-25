import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { redirect } from "next/navigation";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  // Route handlers pass the locale explicitly; pages read it from the URL.
  if (!locale) {
    const paramValue = await rootParams.locale();
    if (hasLocale(routing.locales, paramValue)) {
      locale = paramValue;
    } else {
      // An address with a dot, such as /index.html, skips proxy.ts and arrives here without
      // a language. Send it on like proxy.ts does, so our own "not found" page answers it.
      redirect(`/${routing.defaultLocale}/${paramValue}`);
    }
  }

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
