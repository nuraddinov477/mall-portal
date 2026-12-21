import { getLocale, getTranslations } from "next-intl/server";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { requireStaff } from "@/lib/auth";

export const instant = false;

// Change password. A person signed in with a temporary password is sent here
// and cannot open any other admin page until they set their own.
export default async function PasswordPage() {
  const locale = await getLocale();
  const staff = await requireStaff(locale, { allowTemporaryPassword: true });
  const t = await getTranslations("Admin");
  return (
    <>
      <h1 className="text-xl font-semibold">{t("password.title")}</h1>
      {staff.mustChangePassword && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          {t("password.mustChange")}
        </p>
      )}
      <PasswordForm />
    </>
  );
}
