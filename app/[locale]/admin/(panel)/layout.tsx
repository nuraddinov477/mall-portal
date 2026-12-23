import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";

export const instant = false;

// Pages of a signed-in staff member. The header only shows who is signed in:
// each page checks access itself (lib/auth.ts), because layouts do not re-run
// on every navigation.
export default function PanelLayout({ children }: LayoutProps<"/[locale]/admin">) {
  return (
    <>
      <Suspense fallback={<div className="h-14 border-b border-stone-200 bg-white" />}>
        <AdminHeader />
      </Suspense>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6">{children}</main>
    </>
  );
}
