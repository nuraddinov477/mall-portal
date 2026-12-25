import { notFound } from "next/navigation";

// Any address under /uz or /ru that no other page answers. Next.js shows our own
// not-found.tsx only when a page asks for it; without this one a wrong address got
// the built-in English page with no way back.
export default function UnknownPage() {
  notFound();
}
