// Parsing of the promotion forms in the panel (F20, F29). Pure functions, so tests
// need no database. Errors are short codes the page turns into text.
export type ReviewInput =
  | { ok: true; value: { id: number; decision: "approve"; terms_uz: string | null; terms_ru: string | null } }
  | { ok: true; value: { id: number; decision: "reject"; reason: string } }
  | { ok: false; error: "invalid" | "reasonNeeded" | "tooLong" };

const text = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
};

export function parseReview(form: FormData): ReviewInput {
  const idText = text(form, "id");
  if (!/^\d{1,12}$/.test(idText)) return { ok: false, error: "invalid" };
  const id = Number(idText);
  const decision = text(form, "decision");
  if (decision === "reject") {
    const reason = text(form, "reject_reason");
    if (!reason) return { ok: false, error: "reasonNeeded" };
    if (reason.length > 300) return { ok: false, error: "tooLong" };
    return { ok: true, value: { id, decision: "reject", reason } };
  }
  if (decision !== "approve") return { ok: false, error: "invalid" };
  const terms_uz = text(form, "terms_uz") || null;
  const terms_ru = text(form, "terms_ru") || null;
  if ((terms_uz?.length ?? 0) > 1000 || (terms_ru?.length ?? 0) > 1000) return { ok: false, error: "tooLong" };
  return { ok: true, value: { id, decision: "approve", terms_uz, terms_ru } };
}

export type MallPromoInput =
  | { ok: true; value: { terms_uz: string; terms_ru: string | null; starts_on: string; ends_on: string } }
  | { ok: false; error: "invalid" | "tooLong" | "dates" };

const DAY = /^\d{4}-\d{2}-\d{2}$/;

// A promotion of the whole mall (F20): staff add it, so it is approved at once.
export function parseMallPromo(form: FormData, today: string): MallPromoInput {
  const terms_uz = text(form, "terms_uz");
  const terms_ru = text(form, "terms_ru") || null;
  const starts_on = text(form, "starts_on");
  const ends_on = text(form, "ends_on");
  if (!terms_uz) return { ok: false, error: "invalid" };
  if (terms_uz.length > 1000 || (terms_ru?.length ?? 0) > 1000) return { ok: false, error: "tooLong" };
  if (!DAY.test(starts_on) || !DAY.test(ends_on) || Number.isNaN(Date.parse(starts_on)) || Number.isNaN(Date.parse(ends_on))) {
    return { ok: false, error: "dates" };
  }
  if (ends_on < starts_on || ends_on < today) return { ok: false, error: "dates" };
  return { ok: true, value: { terms_uz, terms_ru, starts_on, ends_on } };
}
