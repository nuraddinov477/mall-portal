# O'sish hisoboti (Progress)

> `osish` buyrug'i bilan AI yangilaydi (`python3 scripts/prompt_stats.py` natijasi asosida).
> Oxirgi yangilanish: 2026-12-23, 22:07.

## Prompt baholari

| Sana | Promptlar | O'rtacha | Clarity | Context | Goal | Constraints |
|---|---|---|---|---|---|---|
| 2026-12-16 | 5 | 4.0 | 3.2 | 4.0 | 4.2 | 4.4 |
| 2026-12-17 | 15 | 4.5 | 4.0 | 4.3 | 4.5 | 4.9 |
| 2026-12-18 | 29 | 3.6 | 3.8 | 3.7 | 3.4 | 3.2 |
| 2026-12-20 | 11 | 3.9 | 3.8 | 3.8 | 3.9 | 3.8 |
| 2026-12-21 | 20 | 4.6 | 4.7 | 4.7 | 4.4 | 4.4 |
| 2026-12-22 | 22 | 4.5 | 4.5 | 4.8 | 4.4 | 3.9 |
| 2026-12-23 | 24 | 4.9 | 4.8 | 4.6 | 4.8 | 4.7 |

- Jami: 126 ta prompt · umumiy o'rtacha **4.3/5** (22-dekabrdagi hisobotda 102 ta va 4.2 edi).
- Aniqlik: jadvalga 8 ta mentor buyrug'i ham kirgan (21-dekabrda 2, 22-dekabrda 2, 23-dekabrda 4), ular yanglish 5/5 deb yozilgan. Ularsiz: 118 ta prompt, umumiy o'rtacha 4.3, 23-dekabr 4.85 (20 ta). Bundan keyin buyruqlarga ball qo'yilmaydi.
- O'lchovlar bo'yicha (hamma kunlar): Clarity 4.2 · Context 4.3 · Goal 4.2 · Constraints 4.1.
- Trend: 18-dekabrdagi 3.6 dan keyin 21, 22 va 23-dekabrda 4.6, 4.5 va 4.9. Constraints 22-dekabrdagi 3.9 dan 4.7 ga chiqdi: kechagi kamchilik tuzaldi.
- Kuchli tomon: katta vazifalarda "Chegara" va "Tayyor" qatorlari yoziladi (masalan, "jonli bazaga yozma, men ko'rmaguncha merge qilma").
- Kamchilik: qisqa savol va maslahat so'rovlarida chegara yo'qoladi. 23-dekabrdagi uchta 4/5 ning hammasida Constraints 3 (12:58, 18:22, 21:51).

## O'rganilgan mavzular
- Jami: 52 · understood: 27 · needs review: 25 (22-dekabrdagi hisobotda 42 · 22 · 20).
- Faza bo'yicha: Brainstorm 11 · Research 5 · Build 25 · Ship 11.
- 2026-12-23 `savol`: 5 ta savolga 5 ta to'g'ri javob, 4 ta mavzu understood bo'ldi.
- Diqqat: needs review soni o'syapti. 23-dekabrda qo'shilgan 10 ta mavzuning 8 tasi hali tekshirilmagan (dizayn, rasm, Next.js).

## Bosqichlar
- Fazalar: 1–4 tugagan; 5 Ship davom etmoqda (sayt jonli, `docs/DEPLOY.md` yozilgan; zaxira nusxa, tiklash va rollback hali sinalmagan).
- Bajarilgan stage'lar: 3 / 5 (Stage 4 va 5 keyin qo'shildi). Stage 4: 4.1–4.7 jonli, 4.8 (testlar va release 0.5.0) qoldi. Stage 5 (2FA) faqat vaqt qolsa.
- Oxirgi versiya 0.4.2, jami 6 ta `v` tegi.
- Keyingisi (24-dekabr): 4.8, 3 kishi bilan sinov (M1), zaxira va rollback sinovi, keyin Phase 6 (`PORTFOLIO.md`). Topshirish: 25-dekabr kechqurun.
