import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { type Factor, needsCode } from "@/lib/admin/second-factor";
import type { Role } from "@/lib/admin/validation";
import { createUserClient } from "@/lib/supabase-server";

export type Staff = {
  userId: string;
  email: string;
  role: Role;
  // Set when a superadmin created the login with a temporary password.
  mustChangePassword: boolean;
};

export type Access = {
  staff: Staff;
  factors: Factor[];
  // The password was right, but this person has a second factor and has not used it yet.
  needsCode: boolean;
};

// The one place that answers "who is this, and may they use the panel?"
// (Next.js calls this a Data Access Layer). Every admin page and every
// Server Action calls it, never only a layout: layouts do not re-run on
// navigation. The database checks the role again through RLS on each query.
// Only the page that asks for the code uses getAccess() itself; everything else goes through
// getStaff() or requireStaff(), which let nobody past without the code.
export const getAccess = cache(async (): Promise<Access | null> => {
  // Wait for the real request: Supabase reads the clock (Date.now) to check
  // the token's expiry, which Next.js refuses while prerendering.
  await connection();
  const supabase = await createUserClient();
  // getClaims() verifies the access token; getSession() would only read the
  // cookie and must not be trusted on the server (Supabase docs).
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;

  const [{ data: row }, { data: auth, error: authError }] = await Promise.all([
    // RLS lets a user read only their own staff row.
    supabase
      .from("staff")
      .select("role, is_active")
      .eq("user_id", claims.sub)
      .maybeSingle<{ role: Role; is_active: boolean }>(),
    // The second factors, asked from the Auth server on every request. The cookie also has a list
    // of them, but whoever signs in can edit their own cookie and empty it
    // (mfa.getAuthenticatorAssuranceLevel() can read that list, so it is not used here).
    supabase.auth.getUser(),
  ]);
  // No answer from the Auth server means "not signed in", never "has no second factor".
  if (!row?.is_active || authError || auth.user?.id !== claims.sub) return null;

  const factors: Factor[] = auth.user.factors ?? [];
  return {
    staff: {
      userId: claims.sub,
      email: typeof claims.email === "string" ? claims.email : "",
      role: row.role,
      mustChangePassword: claims.app_metadata?.must_change_password === true,
    },
    factors,
    needsCode: needsCode(claims.aal, factors),
  };
});

export async function getStaff(): Promise<Staff | null> {
  const access = await getAccess();
  return access && !access.needsCode ? access.staff : null;
}

// For pages and actions of any staff member. Sends everyone else to the
// login page, a person who still owes the code to the code page, and a person with a temporary password to the password page.
export async function requireStaff(
  locale: string,
  options: { allowTemporaryPassword?: boolean } = {},
): Promise<Staff> {
  const access = await getAccess();
  if (!access) redirect(`/${locale}/admin/login`);
  if (access.needsCode) redirect(`/${locale}/admin/login/code`);
  const { staff } = access;
  if (staff.mustChangePassword && !options.allowTemporaryPassword) redirect(`/${locale}/admin/password`);
  return staff;
}

// For the access page and its actions (N13): a content manager who types the
// address by hand lands on the panel's home page instead.
export async function requireSuperadmin(locale: string): Promise<Staff> {
  const staff = await requireStaff(locale);
  if (staff.role !== "superadmin") redirect(`/${locale}/admin`);
  return staff;
}
