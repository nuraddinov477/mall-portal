import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { parsePeriod, PERIODS, periodStart, type StatRow, summarize } from "@/lib/admin/stats";
import { requireStaff } from "@/lib/auth";
import { formatDateRange, type Locale, pick } from "@/lib/format";
import { tashkentToday } from "@/lib/promotions";
import { createAdminClient, createUserClient } from "@/lib/supabase-server";

export const instant = false;

const PAGE = 1000; // the Data API returns at most 1000 rows at a time
const TOP = 10;

// Every counter row since `from`. RLS lets only staff read them.
async function readStats(from: string): Promise<StatRow[]> {
  const db = await createUserClient();
  const rows: StatRow[] = [];
  for (;;) {
    const { data, error } = await db.from("daily_stats").select("metric, key, hits").gte("day", from)
      .order("day").order("metric").order("key").range(rows.length, rows.length + PAGE - 1).returns<StatRow[]>();
    if (error) throw new Error(`Could not read stats: ${error.message}`);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

function Ranking({ title, note, empty, items }: { title: string; note?: string; empty: string; items: { key: string; label: string; hits: number }[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-semibold">{title}</h2>
      {note && <p className="text-sm text-stone-600">{note}</p>}
      {items.length === 0 ? (
        <p className="text-sm text-stone-600">{empty}</p>
      ) : (
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white text-sm">
          {items.map((item) => (
            <li key={item.key} className="flex justify-between gap-4 p-3">
              <span className="min-w-0 truncate">{item.label}</span>
              <span className="font-semibold tabular-nums">{item.hits}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// E11: how many visits, searches and presses, and which QR code works (F31-F33, S12).
export default async function StatsPage({ searchParams }: PageProps<"/[locale]/admin/stats">) {
  const locale = (await getLocale()) as Locale;
  await requireStaff(locale);
  const t = await getTranslations("Admin.stats");
  const period = parsePeriod((await searchParams).period);
  const today = tashkentToday(new Date());
  const from = periodStart(period, today);

  const db = await createUserClient();
  const [rows, shops, categories, qrCodes] = await Promise.all([
    readStats(from),
    db.from("shops").select("slug, name").returns<{ slug: string; name: string }[]>(),
    db.from("categories").select("slug, name_uz, name_ru").returns<{ slug: string; name_uz: string; name_ru: string }[]>(),
    // qr_codes is closed to every API role, so the server reads it, after the role check above.
    createAdminClient().from("qr_codes").select("slug, name").order("id").returns<{ slug: string; name: string }[]>(),
  ]);
  const { totals, byKey } = summarize(rows);

  const shopName = new Map(shops.data?.map((s) => [s.slug, s.name]));
  const sectionName = new Map(categories.data?.map((c) => [c.slug, pick(locale, c.name_uz, c.name_ru) ?? c.slug]));
  const shopLabel = (key: string) => (key === "mall" ? t("mall") : (shopName.get(key) ?? key));
  const searchLabel = (key: string) => {
    if (key === "none") return t("searchNone");
    if (key === "found") return t("searchFound");
    const [kind, slug] = key.split(":");
    return kind === "section" ? t("section", { name: sectionName.get(slug) ?? slug }) : (shopName.get(slug) ?? slug);
  };
  const top = (items: { key: string; hits: number }[], label: (key: string) => string) =>
    items.slice(0, TOP).map((item) => ({ ...item, label: label(item.key) }));
  // Every QR code is listed, also one nobody used: that is what the mall wants to know.
  const qrHits = new Map(byKey.qr.map((item) => [item.key, item.hits]));
  const qrItems = (qrCodes.data ?? []).map((q) => ({ key: q.slug, label: q.name, hits: qrHits.get(q.slug) ?? 0 }))
    .sort((a, b) => b.hits - a.hits);

  return (
    <>
      <div className="flex flex-col gap-3">
        <h1 className="text-xl font-semibold">{t("title")}</h1>
        <nav aria-label={t("period")} className="flex flex-wrap gap-2">
          {PERIODS.map((p) => (
            <Link
              key={p}
              href={`/admin/stats?period=${p}`}
              aria-current={p === period ? "page" : undefined}
              className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 aria-[current]:border-brand-700 aria-[current]:bg-brand-700 aria-[current]:text-white"
            >
              {t(`periods.${p}`)}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-stone-600">{formatDateRange(from, today)}</p>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {(["visit", "qr", "search", "shop", "contact", "promotion"] as const).map((metric) => (
          <div key={metric} data-metric={metric} className="flex flex-col-reverse justify-end rounded-xl border border-stone-200 bg-white p-4">
            <dt className="text-sm text-stone-600">{t(`metrics.${metric}`)}</dt>
            <dd className="text-2xl font-semibold tabular-nums">{totals[metric]}</dd>
          </div>
        ))}
      </dl>

      <Ranking title={t("qrTitle")} empty={t("empty")} items={qrItems} />
      <Ranking title={t("searchTitle")} note={t("searchNote")} empty={t("empty")} items={top(byKey.search, searchLabel)} />
      <Ranking title={t("shopTitle")} empty={t("empty")} items={top(byKey.shop, shopLabel)} />
      <Ranking title={t("contactTitle")} empty={t("empty")} items={top(byKey.contact, shopLabel)} />
    </>
  );
}
