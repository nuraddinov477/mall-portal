import { getTranslations } from "next-intl/server";
import { PageTop } from "@/components/PageTop";

// Texts: "Privacy" in messages/*.json. They must match what the code really stores:
// lib/track.ts, app/api/track, lib/rate-limit.ts, app/api/bot, the tenants, staff and
// audit_log tables. Change them together.
type Item = { what: string; why: string; keep: string };
type Group = { title: string; items: Item[] };

export async function generateMetadata() {
  const t = await getTranslations("Privacy");
  return { title: t("title"), description: t("intro") };
}

// What is stored about people, why and for how long (N17).
export default async function PrivacyPage() {
  const t = await getTranslations("Privacy");
  const groups = t.raw("groups") as Group[];
  const notes = t.raw("notes") as { title: string; text: string[] }[];

  return (
    <main className="flex w-full flex-1 flex-col">
      <PageTop title={t("title")} />
      <div className="mx-auto w-full max-w-6xl px-4 pt-4 pb-6 lg:py-8">
      <div className="flex max-w-3xl flex-col gap-6">
        <p>{t("intro")}</p>
        {groups.map((group) => (
          <section key={group.title} className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">{group.title}</h2>
            {group.items.map((item) => (
              <div key={item.what} className="rounded-2xl border border-line bg-white p-4">
                <p className="font-medium">{item.what}</p>
                <dl className="mt-2 grid gap-x-3 gap-y-1 text-sm sm:grid-cols-[8rem_1fr]">
                  <dt className="text-muted">{t("why")}</dt>
                  <dd>{item.why}</dd>
                  <dt className="text-muted max-sm:mt-1">{t("keep")}</dt>
                  <dd>{item.keep}</dd>
                </dl>
              </div>
            ))}
          </section>
        ))}
        {notes.map((note) => (
          <section key={note.title} className="flex flex-col gap-2">
            <h2 className="text-lg font-bold">{note.title}</h2>
            {note.text.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
        <p className="text-sm text-muted">{t("updated")}</p>
      </div>
      </div>
    </main>
  );
}
