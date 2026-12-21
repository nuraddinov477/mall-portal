import { getLocale, getTranslations } from "next-intl/server";
import { setStaffActive } from "@/app/[locale]/admin/actions";
import { AddStaffForm } from "@/components/admin/AddStaffForm";
import type { Role } from "@/lib/admin/validation";
import { requireSuperadmin } from "@/lib/auth";
import { createAdminClient, createUserClient } from "@/lib/supabase-server";

export const instant = false;

type StaffRow = { user_id: string; role: Role; is_active: boolean };

// E12: staff and their access (F27, N13). Superadmin only: a content manager
// who types this address is sent to the panel's home page.
export default async function AccessPage() {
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
  const { data: users } = await createAdminClient().auth.admin.listUsers({ perPage: 1000 });
  const emailById = new Map((users?.users ?? []).map((u) => [u.id, u.email ?? ""]));

  return (
    <>
      <h1 className="text-xl font-semibold">{t("access.title")}</h1>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">{t("access.staffTitle")}</h2>
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
          {(rows ?? []).map((row) => (
            <li key={row.user_id} className="flex flex-wrap items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {emailById.get(row.user_id) || row.user_id}
                  {row.user_id === me.userId && <span className="text-zinc-500"> ({t("access.you")})</span>}
                </p>
                <p className="text-sm text-zinc-600">
                  {t(`roles.${row.role}`)} · {row.is_active ? t("access.active") : t("access.revoked")}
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
                        : "rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
                    }
                  >
                    {row.is_active ? t("access.revoke") : t("access.restore")}
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">{t("access.addTitle")}</h2>
        <AddStaffForm />
      </section>

      <p className="text-sm text-zinc-600">{t("access.tenantsLater")}</p>
    </>
  );
}
