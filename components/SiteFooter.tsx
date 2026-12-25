import { getLocale, getTranslations } from "next-intl/server";
import { Logo, Wordmark } from "@/components/Logo";
import { ContactLink } from "@/components/Track";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { formatHours, formatPhone, type Locale, pick } from "@/lib/format";

// The bot's public name, the same in every environment (not a secret).
const BOT = "mall_savdo_markazi_bot";

// Bottom of every visitor page: address, hours, contacts, the bot, and that this is a demo.
export async function SiteFooter() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Site");
  const { mall } = await getCatalog();
  const hours = mall ? formatHours(mall.opens_at, mall.closes_at) : null;
  const address = mall ? pick(locale, mall.address_uz, mall.address_ru) : null;
  const link = "inline-block py-0.5 underline-offset-4 hover:underline";
  const heading = "mb-1 text-sm text-brand-300";

  return (
    <footer className="mt-auto bg-brand-900 text-white">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-4 gap-y-5 px-4 py-7 text-sm lg:grid-cols-[1.4fr_1.4fr_1fr_1fr_1fr] lg:py-10">
        <div className="max-lg:col-span-2">
          <p className="flex items-center gap-3 text-background">
            <Logo className="size-11" />
            <Wordmark className="h-4 w-auto" />
          </p>
          <p className="mt-3 text-brand-100">{t("demoProject")}</p>
          <Link href="/privacy" className={`${link} mt-1 underline`}>{t("privacy")}</Link>
        </div>
        {address && (
          <div>
            <p className={heading}>{t("address")}</p>
            <p>{address}</p>
          </div>
        )}
        {hours && (
          <div>
            <p className={heading}>{t("hours")}</p>
            <p>{hours}</p>
          </div>
        )}
        {mall && (mall.phone || mall.telegram) && (
          <div>
            <p className={heading}>{t("contacts")}</p>
            {mall.phone && (
              <ContactLink shop="mall" href={`tel:${mall.phone}`} className={`${link} whitespace-nowrap`}>{formatPhone(mall.phone)}</ContactLink>
            )}
            {mall.telegram && (
              <p><ContactLink shop="mall" href={`https://t.me/${mall.telegram}`} className={link}>Telegram</ContactLink></p>
            )}
          </div>
        )}
        <div>
          <p className={heading}>{t("bot")}</p>
          <a href={`https://t.me/${BOT}`} className={`${link} break-all`}>@{BOT}</a>
        </div>
      </div>
    </footer>
  );
}
