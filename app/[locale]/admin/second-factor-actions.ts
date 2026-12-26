"use server";

import { hasLocale } from "next-intl";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { codeLimitKeys } from "@/lib/admin/login-limit";
import { type Factor, parseCode, verifiedFactors } from "@/lib/admin/second-factor";
import { getAccess, requireStaff, requireSuperadmin } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";
import { createAdminClient, createUserClient } from "@/lib/supabase-server";

// 2FA (N18, Stage 5.8): connect, use at sign-in, take off. Supabase keeps the secret and checks
// the code; these actions check who is asking and count the tries. Server Actions are public
// endpoints, so each one checks the caller itself.

export type CodeState = { error?: "invalid" | "tooMany" | "failed" | "expired" } | undefined;
export type SetupState = { error?: "failed"; setup?: { qr: string; secret: string } } | undefined;

function localeOf(form: FormData): string {
  const value = form.get("locale");
  return typeof value === "string" && hasLocale(routing.locales, value) ? value : routing.defaultLocale;
}

// Counts the try first, then lets Supabase check the code. A right code makes the session "aal2".
async function tryCode(userId: string, factors: Factor[], form: FormData): Promise<CodeState> {
  const code = parseCode(form);
  if (!code) return { error: "invalid" };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const keys = codeLimitKeys(userId, ip);
  if (!(await allow(keys.byUserAndIp, 900, 10, false)) || !(await allow(keys.byUser, 900, 20, false))) {
    return { error: "tooMany" };
  }

  const { mfa } = (await createUserClient()).auth;
  let result: CodeState = { error: "failed" };
  for (const factor of factors) {
    const { error } = await mfa.challengeAndVerify({ factorId: factor.id, code });
    if (!error) return undefined;
    if (error.status === 429) return { error: "tooMany" }; // Supabase's own limit
    if (error.code === "mfa_verification_failed") result = { error: "invalid" };
  }
  return result;
}

// The change log also gets people's own changes: if a thief with the password connects their own
// phone, there is a trace. Written after the change, so a failure is only reported to the server log.
async function logOwnChange(userId: string, action: "insert" | "delete") {
  const { error } = await createAdminClient()
    .from("audit_log").insert({ actor_id: userId, table_name: "staff_2fa", row_key: userId, action });
  if (error) console.error("2FA change not logged", error.code);
}

// Sign-in, second step.
export async function confirmSignIn(_prev: CodeState, form: FormData): Promise<CodeState> {
  const locale = localeOf(form);
  const access = await getAccess();
  if (!access) redirect(`/${locale}/admin/login`);
  if (access.needsCode) {
    const failed = await tryCode(access.staff.userId, verifiedFactors(access.factors), form);
    if (failed) return failed;
  }
  revalidatePath(`/${locale}/admin`, "layout");
  redirect(`/${locale}/admin`);
}

// Connect, step 1: a new secret. It protects nothing until step 2 proves that the phone has it.
export async function startSecondFactor(_prev: SetupState, form: FormData): Promise<SetupState> {
  const locale = localeOf(form);
  await requireStaff(locale);
  const factors = (await getAccess())?.factors ?? [];
  if (verifiedFactors(factors).length > 0) redirect(`/${locale}/admin/two-factor`);

  const { mfa } = (await createUserClient()).auth;
  // Left over from an earlier try that was not finished.
  for (const factor of factors) await mfa.unenroll({ factorId: factor.id });
  const { data, error } = await mfa.enroll({ factorType: "totp", friendlyName: "app", issuer: "Storeway" });
  if (error) return { error: "failed" };
  // Supabase gives the picture as plain SVG text; encoded, it is a safe address for <img>.
  const svg = data.totp.qr_code.slice(data.totp.qr_code.indexOf(",") + 1);
  return { setup: { qr: `data:image/svg+xml,${encodeURIComponent(svg)}`, secret: data.totp.secret } };
}

// Connect, step 2: the first right code switches it on.
export async function finishSecondFactor(_prev: CodeState, form: FormData): Promise<CodeState> {
  const locale = localeOf(form);
  const staff = await requireStaff(locale);
  const factors = (await getAccess())?.factors ?? [];
  if (verifiedFactors(factors).length === 0) {
    if (factors.length === 0) return { error: "expired" };
    const failed = await tryCode(staff.userId, factors, form);
    if (failed) return failed;
    await logOwnChange(staff.userId, "insert");
  }
  revalidatePath(`/${locale}/admin`, "layout");
  redirect(`/${locale}/admin/two-factor?done=on`);
}

// Take off your own. It asks for a code once more, so a computer left open is not enough.
export async function removeSecondFactor(_prev: CodeState, form: FormData): Promise<CodeState> {
  const locale = localeOf(form);
  const staff = await requireStaff(locale);
  const factors = verifiedFactors((await getAccess())?.factors ?? []);
  if (factors.length > 0) {
    const failed = await tryCode(staff.userId, factors, form);
    if (failed) return failed;
    const { mfa } = (await createUserClient()).auth;
    for (const factor of factors) {
      const { error } = await mfa.unenroll({ factorId: factor.id });
      if (error) return { error: "failed" };
    }
    await logOwnChange(staff.userId, "delete");
  }
  revalidatePath(`/${locale}/admin`, "layout");
  redirect(`/${locale}/admin/two-factor?done=off`);
}

// A colleague lost the phone: a superadmin takes their second factor off, and the change log says who did it.
export async function resetSecondFactor(form: FormData): Promise<void> {
  const locale = localeOf(form);
  const me = await requireSuperadmin(locale);
  const back = (result: "done" | "failed") => redirect(`/${locale}/admin/access?reset=${result}`);
  const userId = form.get("userId");
  // Your own goes through removeSecondFactor(), which asks for the code.
  if (typeof userId !== "string" || !/^[0-9a-f-]{36}$/.test(userId) || userId === me.userId) return back("failed");
  // Read as the superadmin: RLS checks the role again, and only staff can be chosen.
  const { data: row } = await (await createUserClient())
    .from("staff").select("user_id").eq("user_id", userId).maybeSingle<{ user_id: string }>();
  if (!row) return back("failed");

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.mfa.listFactors({ userId });
  if (error) return back("failed");
  if (data.factors.length === 0) return back("done");
  // The log comes first: without a record nothing is taken off.
  const { error: logError } = await admin
    .from("audit_log").insert({ actor_id: me.userId, table_name: "staff_2fa", row_key: userId, action: "delete" });
  if (logError) return back("failed");
  for (const factor of data.factors) {
    const { error: deleteError } = await admin.auth.admin.mfa.deleteFactor({ id: factor.id, userId });
    if (deleteError) return back("failed");
  }
  revalidatePath(`/${locale}/admin`, "layout");
  return back("done");
}
