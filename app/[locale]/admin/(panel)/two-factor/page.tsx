import { getLocale, getTranslations } from "next-intl/server";
import { removeSecondFactor } from "@/app/[locale]/admin/second-factor-actions";
import { CodeForm } from "@/components/admin/CodeForm";
import { Saved } from "@/components/admin/fields";
import { SecondFactorSetup } from "@/components/admin/SecondFactorSetup";
import { verifiedFactors } from "@/lib/admin/second-factor";
import { getAccess, requireStaff } from "@/lib/auth";

export const instant = false;

// 2FA of the signed-in person (N18): connect an authenticator app or take it off. Optional.
export default async function TwoFactorPage({ searchParams }: PageProps<"/[locale]/admin/two-factor">) {
  await requireStaff(await getLocale());
  const connected = verifiedFactors((await getAccess())?.factors ?? []).length > 0;
  const { done } = await searchParams;
  const t = await getTranslations("Admin.twoFactor");
  return (
    <>
      <h1 className="text-xl font-semibold">{t("title")}</h1>
      <Saved show={done === (connected ? "on" : "off")} message={connected ? t("turnedOn") : t("turnedOff")} />
      <p className="text-stone-700">{connected ? t("isOn") : t("isOff")}</p>
      {connected ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-semibold">{t("removeTitle")}</h2>
          <p className="text-sm text-stone-600">{t("removeHint")}</p>
          <CodeForm action={removeSecondFactor} submit={t("remove")} />
        </section>
      ) : (
        <SecondFactorSetup />
      )}
    </>
  );
}
