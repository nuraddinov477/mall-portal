import { getLocale, getTranslations } from "next-intl/server";
import { Logo, Wordmark } from "@/components/Logo";
import { EveningSign } from "@/components/EveningSign";
import { Reveal } from "@/components/home/Reveal";
import { ContactLink } from "@/components/Track";
import { Link } from "@/i18n/navigation";
import { getCatalog } from "@/lib/catalog";
import { formatHours, formatPhone, type Locale, pick } from "@/lib/format";

// The bot's public name, the same in every environment (not a secret).
const BOT = "mall_savdo_markazi_bot";

// The mall in the evening: how high each window is and how brightly it is lit, in percent.
const WINDOWS = [[92, 100], [72, 60], [84, 85], [66, 35], [100, 95], [78, 70], [88, 50], [70, 90], [96, 40], [74, 80], [86, 100], [64, 55], [94, 75], [76, 30], [90, 90], [68, 65]];

// Bottom of every visitor page: until when the doors are open, the mall in the evening, address, hours, contacts, the bot, and that this is a demo.
export async function SiteFooter() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Site");
  const { mall } = await getCatalog();
  const hours = mall ? formatHours(mall.opens_at, mall.closes_at) : null;
  const address = mall ? pick(locale, mall.address_uz, mall.address_ru) : null;
  const link = "inline-block py-0.5 underline-offset-4 hover:underline";
  const heading = "mb-1 text-sm text-brand-300";

  return (
    <footer className="mt-auto overflow-hidden bg-brand-900 text-white">
      {mall?.opens_at && mall.closes_at && (
        <p className="mx-auto w-full max-w-6xl px-4 pt-10 text-[2rem] leading-tight font-light tracking-tight text-balance lg:pt-16 lg:text-6xl">
          <EveningSign opensAt={mall.opens_at} closesAt={mall.closes_at} />
        </p>
      )}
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
      <Reveal threshold={0.4} aria-hidden data-windows className="flex h-24 items-end gap-1.5 px-2 lg:h-36 lg:gap-2.5">
        {WINDOWS.map(([height, light], i) => (
          <i key={i} className={`window ${i > 7 ? "max-lg:hidden" : ""}`} style={{ height: `${height}%` }}>
            <i style={{ opacity: light / 100, transitionDelay: `${i * 80}ms` }} />
          </i>
        ))}
      </Reveal>
    </footer>
  );
}
