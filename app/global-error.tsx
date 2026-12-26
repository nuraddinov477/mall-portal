"use client";

import "./globals.css";

// The last resort: even the frame of the page (app/[locale]/layout.tsx) broke, and the texts and
// the language with it. So this page needs nothing of them and speaks both languages.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="uz">
      {/* As styles: the colours and the font of globals.css for the body win over classes. */}
      <body className="flex min-h-screen flex-col items-center justify-center gap-6 p-4 text-center" style={{ background: "#062e23", color: "#fff", fontFamily: "system-ui, sans-serif" }}>
        <title>Storeway</title>
        <h1 className="text-2xl font-light">
          Sahifa ochilmadi
          <span lang="ru" className="block">Страница не открылась</span>
        </h1>
        <button type="button" onClick={() => retry()} className="rounded-full bg-white px-5 py-2.5 font-semibold text-brand-800 hover:bg-brand-50">
          Qayta urinish / <span lang="ru">Попробовать снова</span>
        </button>
      </body>
    </html>
  );
}
