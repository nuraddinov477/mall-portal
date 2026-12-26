import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { addMallPromotion, reviewPromotion } from "@/app/[locale]/admin/promo-actions";
import { ApproveButton } from "@/components/admin/ApproveButton";
import { Field, TextArea } from "@/components/admin/fields";
import { PromoChanges } from "@/components/admin/PromoChanges";
import { requireStaff } from "@/lib/auth";
import { formatDateRange } from "@/lib/format";
import { tashkentToday } from "@/lib/promotions";
import { createUserClient } from "@/lib/supabase-server";

export const instant = false;

type Row = {
  id: number; shop_id: number | null; image_path: string | null; terms_uz: string | null; terms_ru: string | null;
  source_lang: "uz" | "ru"; starts_on: string; ends_on: string; status: string; reject_reason: string | null; reviewed_at: string | null; updated_at: string;
};
const KNOWN_ERRORS = ["invalid", "reasonNeeded", "tooLong", "dates"];

// E10: review promotions (F29), change the approved ones (F39) and add whole-mall promotions (F20).
export default async function PromotionsAdminPage({ searchParams }: { searchParams: Promise<{ error?: string; done?: string }> }) {
  const locale = await getLocale();
  await requireStaff(locale);
  const t = await getTranslations("Admin.promos");
  const { error, done } = await searchParams;
  const today = tashkentToday(new Date());
  const db = await createUserClient();
  const promotions = () =>
    db.from("promotions").select("id, shop_id, image_path, terms_uz, terms_ru, source_lang, starts_on, ends_on, status, reject_reason, reviewed_at, updated_at");
  // Waiting and approved ones come without a limit: a promotion that is on the site must be here to be stopped.
  const [waiting, current, past, { data: shops }] = await Promise.all([
    promotions().eq("status", "pending").order("created_at", { ascending: false }).returns<Row[]>(),
    promotions().or("status.eq.approved,and(status.eq.cancelled,reviewed_at.not.is.null)").gte("ends_on", today).order("ends_on").order("id").returns<Row[]>(),
    promotions().neq("status", "pending").or(`status.eq.rejected,ends_on.lt.${today},and(status.eq.cancelled,reviewed_at.is.null)`)
      .order("created_at", { ascending: false }).limit(60).returns<Row[]>(),
    db.from("shops").select("id, name").returns<{ id: number; name: string }[]>(),
  ]);
  const shopName = new Map((shops ?? []).map((s) => [s.id, s.name]));
  const pending = waiting.data ?? [];
  const approved = current.data ?? [];
  const others = past.data ?? [];
  const warnings = { uz: t("missing.uz"), ru: t("missing.ru") };
  const button = "rounded-lg px-3 py-2 text-sm font-medium";

  return (
    <>
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      {error && (
        <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {t(`errors.${KNOWN_ERRORS.includes(error) ? error : "failed"}`)}
        </p>
      )}
      {done && <p role="status" className="rounded-xl border border-brand-300 bg-brand-50 p-3 text-sm text-brand-900">{t("done")}</p>}

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">{t("pending")} ({pending.length})</h2>
        {pending.length === 0 && <p className="text-stone-600">{t("none")}</p>}
        {pending.map((p) => (
          <form key={p.id} action={reviewPromotion} className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-3">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="id" value={p.id} />
            <div className="flex gap-3">
              {p.image_path && <Image src={p.image_path} alt="" width={80} height={80} unoptimized className="size-20 shrink-0 rounded-lg object-cover" />}
              <div className="text-sm text-stone-600">
                <p className="font-medium text-stone-900">{p.shop_id ? shopName.get(p.shop_id) : t("mall")}</p>
                <p>{formatDateRange(p.starts_on, p.ends_on)} · {t("sentIn", { lang: p.source_lang.toUpperCase() })}</p>
              </div>
            </div>
            <TextArea label={t("termsUz")} name="terms_uz" defaultValue={p.terms_uz ?? ""} maxLength={1000} />
            <TextArea label={t("termsRu")} name="terms_ru" defaultValue={p.terms_ru ?? ""} maxLength={1000} />
            <Field label={t("reason")} name="reject_reason" maxLength={300} />
            <div className="flex gap-2">
              <ApproveButton name="decision" value="approve" warnings={warnings} className={`${button} bg-brand-700 text-white hover:bg-brand-800`}>{t("approve")}</ApproveButton>
              <button name="decision" value="reject" className={`${button} border border-red-300 text-red-700 hover:bg-red-50`}>{t("reject")}</button>
            </div>
          </form>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">{t("approvedTitle")} ({approved.length})</h2>
        {approved.length === 0 && <p className="text-stone-600">{t("approvedNone")}</p>}
        {approved.map((p) => (
          <article key={p.id} className={`flex flex-col gap-3 rounded-xl border border-stone-200 p-3 ${p.status === "cancelled" ? "bg-stone-100" : "bg-white"}`}>
            <div className="flex gap-3">
              {p.image_path && <Image src={p.image_path} alt="" width={80} height={80} unoptimized className="size-20 shrink-0 rounded-lg object-cover" />}
              <div className="min-w-0 text-sm text-stone-600">
                <p className="font-medium text-stone-900">{p.shop_id ? shopName.get(p.shop_id) : t("mall")}</p>
                <p>{t(`status.${p.status}`)} · {formatDateRange(p.starts_on, p.ends_on)}</p>
                <p className="break-words text-stone-900">{p.terms_uz ?? p.terms_ru}</p>
              </div>
            </div>
            <PromoChanges promo={p} />
          </article>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">{t("addTitle")}</h2>
        <form action={addMallPromotion} className="flex max-w-sm flex-col gap-3">
          <input type="hidden" name="locale" value={locale} />
          <TextArea label={t("termsUz")} name="terms_uz" maxLength={1000} required />
          <TextArea label={t("termsRu")} name="terms_ru" maxLength={1000} />
          <Field label={t("startsOn")} name="starts_on" type="date" defaultValue={today} required />
          <Field label={t("endsOn")} name="ends_on" type="date" defaultValue={today} required />
          <ApproveButton warnings={warnings} className={`${button} bg-brand-700 py-3 text-white hover:bg-brand-800`}>{t("add")}</ApproveButton>
        </form>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">{t("others")}</h2>
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white text-sm">
          {others.map((p) => (
            <li key={p.id} className="p-3">
              <p className="font-medium">{p.shop_id ? shopName.get(p.shop_id) : t("mall")} · {t(`status.${p.status === "cancelled" && !p.reviewed_at ? "withdrawn" : p.status}`)} · {formatDateRange(p.starts_on, p.ends_on)}</p>
              <p className="text-stone-600">{p.terms_uz ?? p.terms_ru}</p>
              {p.reject_reason && <p className="text-red-700">{p.reject_reason}</p>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
