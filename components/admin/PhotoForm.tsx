"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { type PhotoResult, savePhoto } from "@/app/[locale]/admin/photo-actions";
import { cropTo, MAX_PHOTO_BYTES, PHOTO_BOX, type PhotoKind } from "@/lib/photo-file";
import { FormError, Saved, SubmitButton } from "./fields";

type Ready = { small: Blob; large: Blob; preview: string };

// Draws the photo smaller on a canvas. That also turns PNG and WebP into JPEG and leaves
// out the hidden data of a phone photo, such as the place where it was taken.
async function shrink(img: HTMLImageElement, box: { width: number; height: number }): Promise<Blob> {
  const cut = cropTo({ width: img.naturalWidth, height: img.naturalHeight }, box);
  const canvas = document.createElement("canvas");
  canvas.width = cut.outWidth;
  canvas.height = cut.outHeight;
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("no canvas");
  pen.fillStyle = "#fff"; // JPEG has no transparency: see-through parts would turn black
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.imageSmoothingQuality = "high";
  pen.drawImage(img, cut.x, cut.y, cut.width, cut.height, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.82, 0.65, 0.45]) {
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size <= MAX_PHOTO_BYTES) return blob;
  }
  throw new Error("too big");
}

async function prepare(file: File, kind: PhotoKind): Promise<Ready> {
  if (!file.type.startsWith("image/")) throw new Error("not a photo");
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode(); // fails when the file is not really a picture
    const small = await shrink(img, PHOTO_BOX[kind].small);
    const large = await shrink(img, PHOTO_BOX[kind].large);
    return { small, large, preview: URL.createObjectURL(large) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Changes the home page banner or a shop's photo (F36, F28): choose, look, save.
export function PhotoForm({ kind, target, current }: { kind: PhotoKind; target: string; current: string | null }) {
  const t = useTranslations("Admin.photo");
  const locale = useLocale();
  const [ready, setReady] = useState<Ready | null>(null);
  const [result, setResult] = useState<PhotoResult | null>(null);
  const [busy, setBusy] = useState<"prepare" | "save" | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (ready) URL.revokeObjectURL(ready.preview); }, [ready]);

  async function choose(file: File | undefined) {
    setReady(null);
    setResult(null);
    if (!file) return;
    setBusy("prepare");
    try {
      setReady(await prepare(file, kind));
    } catch {
      setResult("notPhoto");
      if (input.current) input.current.value = "";
    }
    setBusy(null);
  }

  async function save() {
    if (!ready || busy) return;
    setBusy("save");
    setResult(null);
    const form = new FormData();
    form.set("locale", locale);
    form.set("target", target);
    form.set("small", ready.small, "small.jpg");
    form.set("large", ready.large, "large.jpg");
    let answer: PhotoResult = "failed";
    try {
      answer = await savePhoto(form);
    } catch {
      // No connection: the chosen photo stays here, so one more press is enough.
    }
    setResult(answer);
    if (answer === "saved") {
      setReady(null);
      if (input.current) input.current.value = "";
    }
    setBusy(null);
  }

  const shown = ready?.preview ?? current;
  return (
    <section aria-labelledby={`photo-${kind}`} className="flex max-w-xl flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4">
      <h2 id={`photo-${kind}`} className="font-semibold">{t(`${kind}Title`)}</h2>
      {shown ? (
        // eslint-disable-next-line @next/next/no-img-element -- a blob: preview, nothing to optimize
        <img src={shown} alt={t(ready ? "newAlt" : "currentAlt")} className={`w-full rounded-lg object-cover ${kind === "banner" ? "aspect-[2/1]" : "aspect-[3/2]"}`} />
      ) : (
        <p className="text-sm text-stone-600">{t("none")}</p>
      )}
      <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
        {t("choose")}
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy !== null}
          onChange={(e) => choose(e.target.files?.[0])}
          className="w-full min-w-0 text-base file:mr-3 file:rounded-lg file:border-0 file:bg-stone-100 file:px-3 file:py-2 file:font-medium"
        />
      </label>
      <p className="text-sm text-stone-600">{t(`${kind}Hint`)}</p>
      {busy === "prepare" && <p role="status" className="text-sm text-stone-600">{t("preparing")}</p>}
      <FormError message={result === "notPhoto" || result === "failed" ? t(`errors.${result}`) : undefined} />
      <Saved show={result === "saved"} message={t("saved")} />
      {ready && (
        // onSubmit, not action: inside an action React shows "busy" only when it is over, so
        // a second tap would send the photo twice.
        <form onSubmit={(e) => { e.preventDefault(); save(); }} className="flex flex-col">
          <SubmitButton pending={busy === "save"} label={t("save")} pendingLabel={t("saving")} />
        </form>
      )}
    </section>
  );
}
