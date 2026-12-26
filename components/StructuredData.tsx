import { safeJson, structuredData } from "@/lib/share";

// Facts about the page for search engines. Not shown to visitors.
export function StructuredData(props: Parameters<typeof structuredData>[0]) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(structuredData(props)) }} />;
}
