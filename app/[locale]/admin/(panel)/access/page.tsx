import { getLocale, getTranslations } from "next-intl/server";
import { removeTenant } from "@/app/[locale]/admin/promo-actions";
import { InviteForm } from "@/components/admin/InviteForm";
import { setStaffActive } from "@/app/[locale]/admin/actions";
import { resetSecondFactor } from "@/app/[locale]/admin/second-factor-actions";
import { AddStaffForm } from "@/components/admin/AddStaffForm";
import { FormError, Saved } from "@/components/admin/fields";
import { verifiedFactors } from "@/lib/admin/second-factor";
import type { Role } from "@/lib/admin/validation";
import { requireSuperadmin } from "@/lib/auth";
import { createAdminClient, createUserClient } from "@/lib/supabase-server";

export const instant = false;

type StaffRow = { user_id: string; role: Role; is_active: boolean };

// E12: staff and their access (F27, N13). Superadmin only: a content manager
// who types this address is sent to the panel's home page.
export default async function AccessPage({ searchParams }: PageProps<"/[locale]/admin/access">) {
  const locale = await getLocale();
  const me = await requireSuperadmin(locale);
  const t = await getTranslations("Admin");

  // Rows through RLS as the superadmin; emails live in Supabase Auth, which
  // only the secret key can list.
  const supabase = await createUserClient();
  const { data: rows } = await supabase
    .from("staff")
    .select("user_id, role, is_active")
    .order("created_at")
    .returns<StaffRow[]>();
  const { auth } = createAdminClient();
  const { data: users } = await auth.admin.listUsers({ perPage: 1000 });
  const emailById = new Map((users?.users ?? []).map((u) => [u.id, u.email ?? ""]));
  // Who has a second factor: the list of users does not say it, so ask for each person.
  const withSecondFactor = new Set<string>();
  await Promise.all((rows ?? []).map(async ({ user_id }) => {
    const { data } = await auth.admin.mfa.listFactors({ userId: user_id });
    if (verifiedFactors(data?.factors ?? []).length > 0) withSecondFactor.add(user_id);
  }));
  const { reset } = await searchParams;

  const tt = await getTranslations("Admin.tenants");
  const { data: tenants } = await supabase
    .from("tenants")
    .select("id, shop_id, display_name, telegram_id")
    .order("created_at")
    .returns<{ id: number; shop_id: number; display_name: string; telegram_id: number | null }[]>();
  const { data: shops } = await supabase.from("shops").select("id, name").order("name").returns<{ id: number; name: string }[]>();
  const shopName = new Map((shops ?? []).map((s) => [s.id, s.name]));

  return (
    <>
      <h1 className="text-xl font-semibold">{t("access.title")}</h1>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">{t("access.staffTitle")}</h2>
        <Saved show={reset === "done"} message={t("access.resetDone")} />
        <FormError message={reset === "failed" ? t("access.resetFailed") : undefined} />
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {(rows ?? []).map((row) => (
            <li key={row.user_id} className="flex flex-wrap items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {emailById.get(row.user_id) || row.user_id}
                  {row.user_id === me.userId && <span className="text-stone-500"> ({t("access.you")})</span>}
                </p>
                <p className="text-sm text-stone-600">
                  {t(`roles.${row.role}`)} · {row.is_active ? t("access.active") : t("access.revoked")}
                  {withSecondFactor.has(row.user_id) && ` · ${t("access.hasTwoFactor")}`}
                </p>
              </div>
              {row.user_id !== me.userId && (
                <form action={setStaffActive}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="userId" value={row.user_id} />
                  <input type="hidden" name="active" value={row.is_active ? "false" : "true"} />
                  <button
                    type="submit"
                    className={
                      row.is_active
                        ? "rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                        : "rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                    }
                  >
                    {row.is_active ? t("access.revoke") : t("access.restore")}
                  </button>
                </form>
              )}
              {row.user_id !== me.userId && withSecondFactor.has(row.user_id) && (
                // Two taps on purpose: this takes a protection away.
                <details className="w-full text-sm text-stone-700">
                  <summary className="cursor-pointer font-medium">{t("access.lostPhone")}</summary>
                  <form action={resetSecondFactor} className="mt-2 flex flex-col items-start gap-2">
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="userId" value={row.user_id} />
                    <p>{t("access.lostPhoneHint")}</p>
                    <button type="submit" className="rounded-lg border border-red-300 px-3 py-2 font-medium text-red-700 hover:bg-red-50">
                      {t("access.resetTwoFactor")}
                    </button>
                  </form>
                </details>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">{t("access.addTitle")}</h2>
        <AddStaffForm />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">{tt("title")}</h2>
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {(tenants ?? []).map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{row.display_name} · {shopName.get(row.shop_id)}</p>
                <p className="text-sm text-stone-600">{row.telegram_id ? tt("active") : tt("invited")}</p>
              </div>
              <form action={removeTenant}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={row.id} />
                <button type="submit" className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50">
                  {tt("remove")}
                </button>
              </form>
            </li>
          ))}
        </ul>
        <InviteForm shops={shops ?? []} botUsername={process.env.TELEGRAM_BOT_USERNAME ?? ""} />
      </section>
    </>
  );
}
