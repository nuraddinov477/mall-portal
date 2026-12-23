import { Link } from "@/i18n/navigation";
import type { Category } from "@/lib/catalog";
import { type Locale, pick } from "@/lib/format";

// The 6 sections as small links, for "nothing found" (F10) and other pages.
export function SectionLinks({ categories, locale }: { categories: Category[]; locale: Locale }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {categories.map((c) => (
        <li key={c.id}>
          <Link
            href={`/sections/${c.slug}`}
            className="block rounded-full border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium hover:border-brand-700"
          >
            {pick(locale, c.name_uz, c.name_ru)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
