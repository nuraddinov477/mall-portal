"use server";

import { hasLocale } from "next-intl";
import { refresh, revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { loginLimitKeys } from "@/lib/admin/login-limit";
import { allow } from "@/lib/rate-limit";
import {
  generateTempPassword,
  parseCredentials,
  parseNewPassword,
  parseNewStaff,
} from "@/lib/admin/validation";
import { requireStaff, requireSuperadmin } from "@/lib/auth";
import { routing } from "@/i18n/routing";
import { createAdminClient, createUserClient } from "@/lib/supabase-server";

// Server Actions are public endpoints: anyone can call them with any form
// data. So each one checks the caller itself and validates every field.

export type FormState = { error?: string; created?: { email: string; password: string } } | undefined;

// After the session changes (sign in, sign out, new password) the browser must
// not reuse admin pages it cached for the old session, e.g. a cached "go to the
// password page" answer for /admin. This purges the client cache for the panel.
function forgetCachedAdminPages(locale: string) {
  revalidatePath(`/${locale}/admin`, "layout");
}

function localeOf(form: FormData): string {
  const value = form.get("locale");
  return typeof value === "string" && hasLocale(routing.locales, value) ? value : routing.defaultLocale;
}

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = localeOf(form);
  const parsed = parseCredentials(form);
  if (!parsed.ok) return { error: "invalid" };

  // Our own limit (N14): Supabase sees one Vercel IP for everybody.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const keys = loginLimitKeys(parsed.value.email, ip);
  if (!(await allow(keys.byEmailAndIp, 900, 10)) || !(await allow(keys.byIp, 900, 40))) {
    return { error: "tooMany" };
  }

  const supabase = await createUserClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.value);
  if (error || !data.user) return { error: "invalid" };

  // A correct password is not enough: the person must be active staff.
  const { data: row } = await supabase
    .from("staff")
    .select("is_active")
    .eq("user_id", data.user.id)
    .maybeSingle<{ is_active: boolean }>();
  if (!row?.is_active) {
    await supabase.auth.signOut();
    // Same message as a wrong password, so the form does not reveal which
    // emails have an account.
    return { error: "invalid" };
  }

  forgetCachedAdminPages(locale);
  redirect(`/${locale}/admin`);
}

export async function signOut(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const supabase = await createUserClient();
  await supabase.auth.signOut();
  forgetCachedAdminPages(locale);
  redirect(`/${locale}/admin/login`);
}

export async function changePassword(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = localeOf(form);
  const staff = await requireStaff(locale, { allowTemporaryPassword: true });
  const parsed = parseNewPassword(form);
  if (!parsed.ok) return { error: parsed.error };

  const supabase = await createUserClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.value });
  if (error) return { error: error.code === "same_password" ? "samePassword" : "failed" };

  if (staff.mustChangePassword) {
    // app_metadata can only be changed with the secret key, so a user cannot
    // clear the flag without really changing the password.
    const { error: flagError } = await createAdminClient().auth.admin.updateUserById(staff.userId, {
      app_metadata: { must_change_password: false },
    });
    if (flagError) return { error: "failed" };
    // Get a new access token, so the cleared flag is in it right away.
    await supabase.auth.refreshSession();
  }

  forgetCachedAdminPages(locale);
  redirect(`/${locale}/admin`);
}

export async function addStaff(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = localeOf(form);
  await requireSuperadmin(locale);
  const parsed = parseNewStaff(form);
  if (!parsed.ok) return { error: parsed.error };
  const { email, role } = parsed.value;

  // Creating a login needs the secret key. The built-in Supabase email only
  // reaches the project team (2 per hour), so no invitation email: the
  // superadmin passes the temporary password on (decisions.md, 2026-12-21).
  const admin = createAdminClient();
  const password = generateTempPassword();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { must_change_password: true },
  });
  if (error || !data.user) return { error: error?.code === "email_exists" ? "emailTaken" : "failed" };

  // The staff row is written as the superadmin, so RLS checks the role again.
  const supabase = await createUserClient();
  const { error: insertError } = await supabase.from("staff").insert({ user_id: data.user.id, role });
  if (insertError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: "failed" };
  }

  refresh();
  return { created: { email, password } };
}

export async function setStaffActive(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const me = await requireSuperadmin(locale);
  const userId = form.get("userId");
  const active = form.get("active") === "true";
  // A superadmin cannot lock themselves out (and leave nobody to grant access).
  if (typeof userId !== "string" || userId === me.userId) return;

  const supabase = await createUserClient();
  await supabase.from("staff").update({ is_active: active }).eq("user_id", userId);
  refresh();
}
