// Which language of a promotion's terms is still empty, or null when both are written.
// The site then shows the other language (F29), so staff are asked before approving.
export function missingTranslation(termsUz: unknown, termsRu: unknown): "uz" | "ru" | null {
  const empty = (value: unknown) => typeof value !== "string" || value.trim() === "";
  if (empty(termsRu)) return "ru";
  return empty(termsUz) ? "uz" : null;
}
