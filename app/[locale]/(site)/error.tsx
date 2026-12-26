"use client";

import { ErrorTop } from "@/components/ErrorTop";

// A visitor page broke: the site's header and footer stay, the page says so itself.
export default function SiteError({ retry }: { error: unknown; retry: () => void }) {
  return <main className="flex w-full flex-1 flex-col"><ErrorTop retry={retry} /></main>;
}
