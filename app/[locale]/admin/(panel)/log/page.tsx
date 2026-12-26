import { getLocale, getTranslations } from "next-intl/server";
import { requireStaff } from "@/lib/auth";
import { createAdminClient, createUserClient } from "@/lib/supabase-server";

export const instant = false;

type Entry = {
  id: number; actor_id: string | null; table_name: string; row_key: string | null; action: string; created_at: string;
  was: string | null; now: string | null; // the status of a promotion before and after
};

// E13: who changed what and when (F30). Read only: nobody can edit this table.
export default async function LogPage() {
  const locale = await getLocale();
  await requireStaff(locale);
  const t = await getTranslations("Admin.log");
  const status = await getTranslations("Admin.promos.status");
  const db = await createUserClient();
  const { data } = await db.from("audit_log").select("id, actor_id, table_name, row_key, action, created_at, was:old_data->>status, now:new_data->>status")
    .order("created_at", { ascending: false }).limit(50).returns<Entry[]>();
  const { data: users } = await createAdminClient().auth.admin.listUsers({ perPage: 1000 });
  const email = new Map((users?.users ?? []).map((u) => [u.id, u.email ?? ""]));

  return (
    <>
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      {(data ?? []).length === 0 && <p className="text-stone-600">{t("none")}</p>}
      <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white text-sm">
        {(data ?? []).map((e) => (
          <li key={e.id} className="p-3">
            <p className="font-medium">
              {e.table_name === "staff_2fa"
                ? t(e.action === "insert" ? "twoFactorOn" : "twoFactorReset", { email: email.get(e.row_key ?? "") ?? e.row_key ?? "" })
                : `${e.table_name} #${e.row_key} · ${e.action}`}
              {e.table_name === "promotions" && e.was && e.now && e.was !== e.now && ` · ${status(e.was)} → ${status(e.now)}`}
            </p>
            <p className="text-stone-600">
              {new Date(e.created_at).toLocaleString("sv-SE", { timeZone: "Asia/Tashkent" })} · {e.actor_id ? (email.get(e.actor_id) ?? e.actor_id) : t("system")}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
