// Parsing of the promotion forms in the panel (F20, F29, F39). Pure functions, so tests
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
const isDay = (day: string) => DAY.test(day) && !Number.isNaN(Date.parse(day));

// The days a promotion runs: in order, and not over yet.
function parsePeriod(form: FormData, today: string): { starts_on: string; ends_on: string } | null {
  const starts_on = text(form, "starts_on");
  const ends_on = text(form, "ends_on");
  if (!isDay(starts_on) || !isDay(ends_on) || ends_on < starts_on || ends_on < today) return null;
  return { starts_on, ends_on };
}

// A promotion of the whole mall (F20): staff add it, so it is approved at once.
export function parseMallPromo(form: FormData, today: string): MallPromoInput {
  const terms_uz = text(form, "terms_uz");
  const terms_ru = text(form, "terms_ru") || null;
  if (!terms_uz) return { ok: false, error: "invalid" };
  if (terms_uz.length > 1000 || (terms_ru?.length ?? 0) > 1000) return { ok: false, error: "tooLong" };
  const period = parsePeriod(form, today);
  if (!period) return { ok: false, error: "dates" };
  return { ok: true, value: { terms_uz, terms_ru, ...period } };
}

export type ChangeInput =
  | { ok: true; value: { id: number; change: "stop" | "restore" } }
  | {
      ok: true;
      value: {
        id: number; change: "save";
        fields: { terms_uz: string | null; terms_ru: string | null; starts_on: string; ends_on: string };
      };
    }
  | { ok: false; error: "invalid" | "tooLong" | "dates" };

// What staff may do with a promotion after its approval (F39): stop it, bring it back, correct it.
export function parseChange(form: FormData, today: string): ChangeInput {
  const idText = text(form, "id");
  if (!/^\d{1,12}$/.test(idText)) return { ok: false, error: "invalid" };
  const id = Number(idText);
  const change = text(form, "change");
  if (change === "stop" || change === "restore") return { ok: true, value: { id, change } };
  if (change !== "save") return { ok: false, error: "invalid" };
  // Unlike in a review, an emptied field is cleared: a wrong translation can be taken away.
  // The database still refuses to lose the text in the language it was sent in.
  const terms_uz = text(form, "terms_uz") || null;
  const terms_ru = text(form, "terms_ru") || null;
  if (!terms_uz && !terms_ru) return { ok: false, error: "invalid" };
  if ((terms_uz?.length ?? 0) > 1000 || (terms_ru?.length ?? 0) > 1000) return { ok: false, error: "tooLong" };
  const period = parsePeriod(form, today);
  if (!period) return { ok: false, error: "dates" };
  return { ok: true, value: { id, change, fields: { terms_uz, terms_ru, ...period } } };
}
