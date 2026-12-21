// Checks for what people type into the admin panel (N15: outside text is data).
// Pure functions, so they run the same in tests and in Server Actions.

export const ROLES = ["superadmin", "content_manager"] as const;
export type Role = (typeof ROLES)[number];

// Supabase Auth hashes passwords with bcrypt, which reads at most 72 bytes.
const PASSWORD_MAX_BYTES = 72;
export const PASSWORD_MIN_LENGTH = 12;

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function text(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

function normalizeEmail(value: FormDataEntryValue | null): string | null {
  const email = text(value).trim().toLowerCase();
  // A light check: one @, something on both sides, a dot in the domain, no spaces.
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export function parseCredentials(form: FormData): Result<{ email: string; password: string }> {
  const email = normalizeEmail(form.get("email"));
  const password = text(form.get("password"));
  if (!email || password.length === 0 || new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) {
    return { ok: false, error: "invalid" };
  }
  return { ok: true, value: { email, password } };
}

export function parseNewPassword(form: FormData): Result<string> {
  const password = text(form.get("password"));
  const repeat = text(form.get("repeat"));
  if (password.length < PASSWORD_MIN_LENGTH) return { ok: false, error: "tooShort" };
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) return { ok: false, error: "tooLong" };
  if (password !== repeat) return { ok: false, error: "mismatch" };
  return { ok: true, value: password };
}

export function parseNewStaff(form: FormData): Result<{ email: string; role: Role }> {
  const email = normalizeEmail(form.get("email"));
  if (!email) return { ok: false, error: "invalidEmail" };
  const role = text(form.get("role"));
  if (!(ROLES as readonly string[]).includes(role)) return { ok: false, error: "invalidRole" };
  return { ok: true, value: { email, role: role as Role } };
}

// Letters and digits that cannot be mistaken for each other when read aloud
// or copied by hand: no 0/O, 1/l/I.
const TEMP_PASSWORD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
export const TEMP_PASSWORD_LENGTH = 16;

// A temporary password for a new staff member, from the operating system's
// secure random source. 16 characters from 57 symbols ≈ 93 bits.
export function generateTempPassword(): string {
  const alphabet = TEMP_PASSWORD_ALPHABET;
  // Reject bytes above the largest multiple of the alphabet size, so every
  // symbol is equally likely (no modulo bias).
  const limit = 256 - (256 % alphabet.length);
  let out = "";
  while (out.length < TEMP_PASSWORD_LENGTH) {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    for (const byte of bytes) {
      if (byte < limit && out.length < TEMP_PASSWORD_LENGTH) out += alphabet[byte % alphabet.length];
    }
  }
  return out;
}

// Admin pages are /uz/admin... and /ru/admin...; proxy.ts refreshes the
// Supabase session only there, so the visitor site stays cookie-free.
export function isAdminPath(pathname: string): boolean {
  return /^\/(uz|ru)\/admin(\/|$)/.test(pathname);
}
