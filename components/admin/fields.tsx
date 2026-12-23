import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

const INPUT =
  "rounded-xl border border-stone-300 bg-white px-3 py-3 text-base text-stone-900 focus:border-brand-700 focus:outline-none aria-invalid:border-red-500";

// A label with its control and, if the server refused the value, the reason
// under it, so screen readers and password managers know each field (N9).
function Labelled({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
      {label}
      {children}
      {error && <span className="text-sm font-normal text-red-700">{error}</span>}
    </label>
  );
}

export function Field({ label, error, ...input }: { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Labelled label={label} error={error}>
      <input {...input} aria-invalid={error ? true : undefined} className={INPUT} />
    </Labelled>
  );
}

export function TextArea({ label, error, ...input }: { label: string; error?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Labelled label={label} error={error}>
      <textarea rows={3} {...input} aria-invalid={error ? true : undefined} className={INPUT} />
    </Labelled>
  );
}

export function Saved({ show, message }: { show: boolean; message: string }) {
  if (!show) return null;
  return (
    <p role="status" className="rounded-xl border border-brand-300 bg-brand-50 p-3 text-sm text-brand-900">
      {message}
    </p>
  );
}

export function SubmitButton({ pending, label, pendingLabel }: { pending: boolean; label: string; pendingLabel: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-brand-700 px-4 py-3 font-medium text-white hover:bg-brand-800 disabled:opacity-60"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
      {message}
    </p>
  );
}
