# O'sish hisoboti (Progress)

> `osish` buyrug'i bilan AI yangilaydi (`python3 scripts/prompt_stats.py` natijasi asosida).
> Oxirgi yangilanish: 2026-12-22, 22:52.

## Prompt baholari

| Sana | Promptlar | O'rtacha | Clarity | Context | Goal | Constraints |
|---|---|---|---|---|---|---|
| 2026-12-16 | 5 | 4.0 | 3.2 | 4.0 | 4.2 | 4.4 |
| 2026-12-17 | 15 | 4.5 | 4.0 | 4.3 | 4.5 | 4.9 |
| 2026-12-18 | 29 | 3.6 | 3.8 | 3.7 | 3.4 | 3.2 |
| 2026-12-20 | 11 | 3.9 | 3.8 | 3.8 | 3.9 | 3.8 |
| 2026-12-21 | 20 | 4.6 | 4.7 | 4.7 | 4.4 | 4.4 |
| 2026-12-22 | 22 | 4.5 | 4.5 | 4.8 | 4.4 | 3.9 |

- Jami: 102 ta prompt · umumiy o'rtacha **4.2/5** (21-dekabrdagi hisobotda 61 ta va 3.9 edi). Mentor buyruqlari va tekshiruv savollariga javoblar baholanmaydi.
- O'lchovlar bo'yicha (hamma kunlar): Clarity 4.1 · Context 4.2 · Goal 4.1 · Constraints 4.0.
- Trend: 18-dekabrdagi 3.6 dan keyin 21–22-dekabrda 4.6 va 4.5. Clarity birinchi kundagi 3.2 dan 4.5 ga chiqdi.
- Kuchli tomon: Context (22-dekabrda 4.8). Xato matni aynan ko'chiriladi, qarorning sababi yoziladi, "tayyor" mezoni beriladi (masalan, "/api/health 0.4.2 ko'rsatsa").
- Kamchilik: Constraints (22-dekabrda 3.9, eng past). Tartib va chegara ba'zan aytilmaydi: avval nima qilinadi, qayerda to'xtash kerak, "ertangi ishlar" aynan qaysilar.

## O'rganilgan mavzular
- Jami: 42 · understood: 22 · needs review: 20 (21-dekabrdagi hisobotda 27 · 13 · 14).
- Faza bo'yicha: Brainstorm 11 · Research 5 · Build 25 · Ship 1.
- 2026-12-22 `savol`: 5 ta mavzu (limit kaliti, kesh, limitni chetlab o'tish, fail open, rozilik), 5 tasi ham understood.

## Bosqichlar
- Fazalar: 1–4 tugagan; 5 Ship davom etmoqda (sayt jonli, `docs/DEPLOY.md` yozilgan; zaxira nusxa, tiklash va rollback hali sinalmagan).
- Bajarilgan stage'lar: 3 / 3. Oxirgi versiya 0.4.2, jami 6 ta `v` tegi.
- Keyingisi: zaxira va rollback sinovi, 3 kishi bilan sinov (M1), keyin Phase 6 (`PORTFOLIO.md`).
