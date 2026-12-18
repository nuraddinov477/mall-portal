import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Sends "/" to "/uz" and keeps every page under /uz or /ru.
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next.js and Vercel internals, and files such as favicon.ico.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
