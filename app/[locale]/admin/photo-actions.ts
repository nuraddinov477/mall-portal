"use server";

import { randomUUID } from "node:crypto";
import { hasLocale } from "next-intl";
import { updateTag } from "next/cache";
import { routing } from "@/i18n/routing";
import { requireStaff } from "@/lib/auth";
import { isWholeJpeg } from "@/lib/photo-file";
import { createAdminClient, createUserClient } from "@/lib/supabase-server";

export type PhotoResult = "saved" | "notPhoto" | "failed";

// Changes the banner (target "mall") or a shop's photo (target = its id). The new files get
// new names and the address in the database changes last, so whatever fails before that
// leaves the old photo on the site. Old files stay in the storage on purpose: a cached page
// or a rolled back version may still show them (docs/decisions.md, 2026-12-25).
export async function savePhoto(form: FormData): Promise<PhotoResult> {
  const locale = form.get("locale");
  await requireStaff(typeof locale === "string" && hasLocale(routing.locales, locale) ? locale : routing.defaultLocale);

  const target = form.get("target");
  if (typeof target !== "string" || !/^(mall|\d{1,15})$/.test(target)) return "failed";
  const files: { size: "small" | "large"; bytes: Uint8Array }[] = [];
  for (const size of ["small", "large"] as const) {
    const file = form.get(size);
    if (!(file instanceof File)) return "notPhoto";
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isWholeJpeg(bytes)) return "notPhoto";
    files.push({ size, bytes });
  }

  // The storage has no policy for staff, so only the server writes to it (after the check above).
  const bucket = createAdminClient().storage.from("promotions");
  const name = `catalog/${randomUUID()}`;
  const paths = files.map((f) => `${name}-${f.size}.jpg`);
  const uploads = await Promise.all(
    files.map((f, i) => bucket.upload(paths[i], f.bytes, { contentType: "image/jpeg", cacheControl: "31536000" })),
  );
  let ok = uploads.every((u) => !u.error);
  if (ok) {
    // As the staff member: RLS checks the role again, and the change log gets their name.
    const db = await createUserClient();
    const address = bucket.getPublicUrl(`${name}-large.jpg`).data.publicUrl;
    const { error, count } = target === "mall"
      ? await db.from("mall_info").update({ banner_path: address }, { count: "exact" }).eq("id", true)
      : await db.from("shops").update({ image_path: address }, { count: "exact" }).eq("id", Number(target));
    ok = !error && count === 1;
  }
  if (!ok) {
    await bucket.remove(paths);
    return "failed";
  }
  updateTag("catalog");
  return "saved";
}
