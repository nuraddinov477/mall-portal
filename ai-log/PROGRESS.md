# O'sish hisoboti (Progress)

> `osish` buyrug'i bilan AI yangilaydi (`python3 scripts/prompt_stats.py` natijasi asosida).
> Oxirgi yangilanish: 2026-12-26, 19:30.

## Prompt baholari

| Sana | Promptlar | O'rtacha | Clarity | Context | Goal | Constraints |
|---|---|---|---|---|---|---|
| 2026-12-16 | 5 | 4.0 | 3.2 | 4.0 | 4.2 | 4.4 |
| 2026-12-17 | 15 | 4.5 | 4.0 | 4.3 | 4.5 | 4.9 |
| 2026-12-18 | 29 | 3.6 | 3.8 | 3.7 | 3.4 | 3.2 |
| 2026-12-20 | 11 | 3.9 | 3.8 | 3.8 | 3.9 | 3.8 |
| 2026-12-21 | 20 | 4.6 | 4.7 | 4.7 | 4.4 | 4.4 |
| 2026-12-22 | 22 | 4.5 | 4.5 | 4.8 | 4.4 | 3.9 |
| 2026-12-23 | 25 | 4.9 | 4.8 | 4.6 | 4.8 | 4.7 |
| 2026-12-24 | 7 | 4.9 | 4.9 | 4.7 | 4.9 | 4.6 |
| 2026-12-25 | 17 | 4.5 | 4.4 | 4.4 | 4.4 | 4.4 |
| 2026-12-26 | 24 | 4.8 | 4.5 | 4.8 | 4.8 | 4.5 |

- Jami: 175 ta prompt · umumiy o'rtacha **4.4/5**.
- Aniqlik: ayrim mentor buyruqlari va `/cost` natijalari ham jadvalga tushgan (21–23-dekabrda 8 ta, 24–25-dekabrda yana bir nechtasi). 26-dekabrdan ularga ball qo'yilmaydi.
- O'lchovlar bo'yicha (hamma kunlar): Clarity 4.3 · Context 4.4 · Goal 4.3 · Constraints 4.2.
- Trend: 16–20-dekabr o'rtachasi 3.9 (60 ta), 21–26-dekabr 4.7 (115 ta).
- Kuchli tomon: vazifada sabab, "Chegara" va tekshirsa bo'ladigan "Tayyor" yoziladi (masalan, 0.7.0 relizi: "/api/health 0.7.0 ni ko'rsatadi, PRD'da draft yo'q"). Xavfli ishda qadamlar orasida to'xtash joyi qo'yildi: avval zaxira nusxa, keyin migratsiya, dasturchi tekshirgach merge.
- Kamchilik: qisqa so'rovlarda chegara va "shular" nimani anglatishi yozilmaydi; ovozdan yozilganda so'z va sonlar buziladi. 26-dekabrdagi to'rtta 4/5 ballning ko'pi shundan.

## O'rganilgan mavzular
- Jami: 69 · understood: 51 · needs review: 18.
- Faza bo'yicha: Brainstorm 11 · Research 5 · Build 25 · Ship 28.
- 2026-12-26 `savol`, ikkinchi marta: 9 ta mavzu understood bo'ldi, 5 tasi birinchi, 3 tasi ikkinchi, 1 tasi uchinchi urinishda.
- Diqqat: 18 tadan 6 tasi 16–20-dekabrdan beri kutyapti, 8 tasi 23-dekabrdagi dizayn va rasm mavzulari.

## Hisobotlar tarixi
| Hisobot | Promptlar | O'rtacha | Mavzular | understood | needs review | Versiya |
|---|---|---|---|---|---|---|
| 2026-12-21, 12:36 | 61 | 3.9 | 27 | 13 | 14 | 0.1.0 |
| 2026-12-22, 22:52 | 102 | 4.2 | 42 | 22 | 20 | 0.4.2 |
| 2026-12-23, 22:07 | 126 | 4.3 | 52 | 27 | 25 | 0.4.2 |
| 2026-12-26, 12:45 | 159 | 4.4 | 66 | 42 | 24 | 0.6.0 |
| 2026-12-26, 19:30 | 175 | 4.4 | 69 | 51 | 18 | 0.7.0 |

## Bosqichlar
- Fazalar: 1–4 tugagan; 5 Ship: sayt jonli, 5.6 qoldi. 6 Reflect: `PORTFOLIO.md` dasturchi so'zlari bilan tayyor, demo video bor, loyiha 26-dekabrda topshirildi.
- Stage'lar: 1–4 tugagan. Stage 5: 5.1, 5.2, 5.3a, 5.4, 5.5 va 5.8 (2FA) jonli, 5.3 ning asosiy qismi va qo'llanma (5.7) ham. Qolgani: 5.6 (himoya) va `TODOS.md` dagi mayda ishlar.
- Oxirgi versiya 0.7.0, jami 9 ta `v` tegi. PR'lar: 41 ta, hammasi merge qilingan.
- Keyingisi: muddatdan keyin 5.6; qolgan 18 ta mavzu uchun `savol`.
