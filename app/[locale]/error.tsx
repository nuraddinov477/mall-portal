"use client";

import { ErrorTop } from "@/components/ErrorTop";
import { Logo, Wordmark } from "@/components/Logo";
import "./(site)/home.css";

// The header or the footer of the site broke, or a page of the panel. The header reads the
// database, which may be the very thing that is down, so only the logo stands here.
export default function LocaleError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div data-dark="" className="relative flex flex-1 flex-col bg-brand-900">
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center gap-2 px-4 pt-3 pb-2 text-background lg:gap-3 lg:pt-4 lg:pb-3">
        <Logo className="size-8 shrink-0 lg:size-11" />
        <Wordmark className="h-3 w-auto min-w-0 lg:h-4.5" />
      </header>
      <main className="flex w-full flex-1 flex-col"><ErrorTop retry={retry} /></main>
    </div>
  );
}
