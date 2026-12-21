import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { isAdminPath } from "./lib/admin/validation";
import { refreshAdminSession } from "./lib/supabase-proxy";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

// Sends "/" to "/uz" and keeps every page under /uz or /ru. On admin pages it
// also refreshes the Supabase session and sends visitors who are not signed in
// to the login page; the visitor site never touches the session.
export default async function proxy(request: NextRequest) {
  const response = intl(request);
  const { pathname } = request.nextUrl;
  if (!isAdminPath(pathname)) return response;

  const signedIn = await refreshAdminSession(request, response);
  const loginPath = `/${pathname.split("/")[1]}/admin/login`;
  if (signedIn || pathname === loginPath) return response;

  const redirect = NextResponse.redirect(new URL(loginPath, request.url));
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  // Skip API routes, Next.js and Vercel internals, and files such as favicon.ico.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
