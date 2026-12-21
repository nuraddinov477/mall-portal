import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import type { Role } from "@/lib/admin/validation";
import { createUserClient } from "@/lib/supabase-server";

export type Staff = {
  userId: string;
  email: string;
  role: Role;
  // Set when a superadmin created the login with a temporary password.
  mustChangePassword: boolean;
};

// The one place that answers "who is this, and may they use the panel?"
// (Next.js calls this a Data Access Layer). Every admin page and every
// Server Action calls it, never only a layout: layouts do not re-run on
// navigation. The database checks the role again through RLS on each query.
export const getStaff = cache(async (): Promise<Staff | null> => {
  // Wait for the real request: Supabase reads the clock (Date.now) to check
  // the token's expiry, which Next.js refuses while prerendering.
  await connection();
  const supabase = await createUserClient();
  // getClaims() verifies the access token; getSession() would only read the
  // cookie and must not be trusted on the server (Supabase docs).
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;

  // RLS lets a user read only their own staff row.
  const { data: row } = await supabase
    .from("staff")
    .select("role, is_active")
    .eq("user_id", claims.sub)
    .maybeSingle<{ role: Role; is_active: boolean }>();
  if (!row?.is_active) return null;

  return {
    userId: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
    role: row.role,
    mustChangePassword: claims.app_metadata?.must_change_password === true,
  };
});

// For pages and actions of any staff member. Sends everyone else to the
// login page, and a person with a temporary password to the password page.
export async function requireStaff(
  locale: string,
  options: { allowTemporaryPassword?: boolean } = {},
): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect(`/${locale}/admin/login`);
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
