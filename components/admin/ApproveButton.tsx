"use client";

import type { ComponentProps } from "react";
import { missingTranslation } from "@/lib/admin/missing-translation";

// A submit button that asks first when the promotion has text in one language only (F29).
// It only warns: staff may still go on, because the site shows the other language.
export function ApproveButton({ warnings, ...props }: ComponentProps<"button"> & { warnings: { uz: string; ru: string } }) {
  return (
    <button
      {...props}
      onClick={(event) => {
        const form = event.currentTarget.form;
        if (!form || !form.checkValidity()) return; // the browser shows what is wrong first
        const data = new FormData(form);
        const missing = missingTranslation(data.get("terms_uz"), data.get("terms_ru"));
        if (missing && !window.confirm(warnings[missing])) event.preventDefault();
      }}
    />
  );
}
