// Checks for the shop and mall-info forms of the admin panel (F28, F36, N15).
// Pure functions: the same rules run in tests and in Server Actions. The
// database checks the same limits again (supabase/migrations, CHECK constraints).

export type FieldErrors = Record<string, string>;
type Result<T> = { ok: true; value: T } | { ok: false; errors: FieldErrors };

export type ShopInput = {
  name: string;
  name_alt: string | null;
  slug: string;
  keywords: string[];
  description_uz: string | null;
  description_ru: string | null;
  location_uz: string | null;
  location_ru: string | null;
  floor_id: number;
  map_shape_id: string | null;
  opens_at: string | null;
  closes_at: string | null;
  phone: string | null;
  telegram: string | null;
  is_hidden: boolean;
  category_ids: number[];
};

export type MallInput = {
  name_uz: string;
  name_ru: string | null;
  address_uz: string | null;
  address_ru: string | null;
  phone: string | null;
  telegram: string | null;
  opens_at: string | null;
  closes_at: string | null;
};

// What the form may choose from: each floor with the shapes in its SVG plan.
export type PlaceOptions = { floorId: number; shapeIds: string[] }[];

function text(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function optional(form: FormData, key: string, max: number, errors: FieldErrors): string | null {
  const value = text(form, key);
  if (value.length > max) errors[key] = "tooLong";
  return value || null;
}

// "Qadam Shoes" → "qadam-shoes". Only Latin letters and digits survive, so a
// name in Cyrillic needs a slug typed by hand.
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f'‘’ʻʼ`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

// "+998 (90) 123-45-67" → "+998901234567"; null if it is not a phone number.
export function normalizePhone(value: string): string | null {
  const digits = value.replace(/[\s()\-.]/g, "");
  return /^\+?[0-9]{7,15}$/.test(digits) ? digits : null;
}

// "@qadam_uz", "t.me/qadam_uz" or "https://t.me/qadam_uz" → "qadam_uz".
export function normalizeTelegram(value: string): string | null {
  const name = value.replace(/^(https?:\/\/)?(t\.me\/|telegram\.me\/)?@?/i, "").replace(/\/+$/, "");
  return /^[A-Za-z0-9_]{5,32}$/.test(name) ? name : null;
}

function contact(form: FormData, errors: FieldErrors) {
  const phoneText = text(form, "phone");
  const phone = phoneText ? normalizePhone(phoneText) : null;
  if (phoneText && !phone) errors.phone = "invalid";
  const telegramText = text(form, "telegram");
  const telegram = telegramText ? normalizeTelegram(telegramText) : null;
  if (telegramText && !telegram) errors.telegram = "invalid";
  return { phone, telegram };
}

function hours(form: FormData, errors: FieldErrors) {
  const opens = text(form, "opens_at");
  const closes = text(form, "closes_at");
  const time = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
  if ((opens && !time.test(opens)) || (closes && !time.test(closes)) || Boolean(opens) !== Boolean(closes)) {
    errors.hours = "invalid";
  }
  return { opens_at: opens || null, closes_at: closes || null };
}

export function parseShopForm(form: FormData, places: PlaceOptions, categoryIds: number[]): Result<ShopInput> {
  const errors: FieldErrors = {};

  const name = text(form, "name");
  if (!name) errors.name = "required";
  else if (name.length > 80) errors.name = "tooLong";

  const slug = text(form, "slug") || slugify(name);
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) errors.slug = "invalid";

  const keywords = text(form, "keywords")
    .split(",")
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);
  if (keywords.length > 20 || keywords.some((k) => k.length > 40)) errors.keywords = "tooLong";

  // The place is "floorId:shapeId" (or "floorId:" for no place on the map yet),
  // so the floor and the shape always come from the same floor plan.
  const [floorText = "", shapeText = ""] = text(form, "place").split(":");
  const floor = places.find((p) => String(p.floorId) === floorText);
  if (!floor || (shapeText && !floor.shapeIds.includes(shapeText))) errors.place = "invalid";

  const chosen = form.getAll("category").map(Number);
  if (chosen.some((id) => !categoryIds.includes(id))) errors.categories = "invalid";

  const value: ShopInput = {
    name,
    name_alt: optional(form, "name_alt", 80, errors),
    slug,
    keywords,
    description_uz: optional(form, "description_uz", 500, errors),
    description_ru: optional(form, "description_ru", 500, errors),
    location_uz: optional(form, "location_uz", 120, errors),
    location_ru: optional(form, "location_ru", 120, errors),
    floor_id: floor?.floorId ?? 0,
    map_shape_id: shapeText || null,
    ...hours(form, errors),
    ...contact(form, errors),
    is_hidden: form.get("is_hidden") === "on",
    category_ids: [...new Set(chosen)],
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

export function parseMallForm(form: FormData): Result<MallInput> {
  const errors: FieldErrors = {};
  const name_uz = text(form, "name_uz");
  if (!name_uz) errors.name_uz = "required";
  else if (name_uz.length > 80) errors.name_uz = "tooLong";
  const value: MallInput = {
    name_uz,
    name_ru: optional(form, "name_ru", 80, errors),
    address_uz: optional(form, "address_uz", 200, errors),
    address_ru: optional(form, "address_ru", 200, errors),
    ...contact(form, errors),
    ...hours(form, errors),
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}
