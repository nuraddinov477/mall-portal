import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Link and router helpers that keep the current language in the URL.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
