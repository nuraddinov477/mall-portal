# Rivojlanish bosqichlari (Stages)

> Faza 3. Har bosqich oxirida: VERSION + CHANGELOG + `docs_check.py` + git tag.
> **Vaqt (2026-12-20 da yangilandi, `decisions.md`):** 19-dekabrda ish bo'lmadi, eski 52 soatlik reja bajarilmadi. Yangi reja: 18-dekabrda 4.5 soat qilindi + 20-dekabr 3 soat + 21–26-dekabr 6 kun × 7 soat = jami **49.5 soat**. Soatlar AI bilan birga ishlashga mo'ljallangan taxmin.
> **27-dekabr rejaga kirmaydi:** u faqat kutilmagan xatolar uchun toza zaxira. Ishlatilsa, tayyor sana 26 dan 27 ga suriladi (savol 18).
> **Qoida:** Should va Could vazifalar faqat bosqich vaqtidan oldin tugasa qilinadi. Stage 1 shu rejadan 3 soatdan ko'proq kechiksa, 0.3 tushib qoladi va maqsad 0.2 bo'ladi.

| Bosqich | Kunlar | Soat |
|---|---|---|
| Stage 1 — Sayt, qidiruv, xarita · 0.1.0 | 18–22 | 20 |
| Stage 2 — Admin, bot, aksiyalar · 0.2.0 | 22–25 | 18 |
| Stage 3 — Analitika · 0.3.0 | 25–26 | 5 |
| Yakun: sinov, deploy hujjati, tuzatishlar | 26 | 6 |
| **Jami** | | **49 / 49.5** |
| **Zaxira** | | **0.5** + 27-dekabr |

**Kunlar bo'yicha:**
| Kun | Soat | Ish | Release |
|---|---|---|---|
| 20-dekabr | 3 | 1.2a, 1.3 boshi | |
| 21-dekabr | 7 | 1.3 oxiri, 1.4, 1.5 | |
| 22-dekabr | 7 | 1.6, 1.7, 1.8, 2.1 boshi | **v0.1.0** |
| 23-dekabr | 7 | 2.1 oxiri, 2.2, 2.3, 2.4 boshi | |
| 24-dekabr | 7 | 2.4 oxiri, 2.5, 2.6, 2.7 boshi | |
| 25-dekabr | 7 | 2.7 oxiri, 2.8, 3.1, 3.2 | **v0.2.0** |
| 26-dekabr | 7 | 3.3, yakun | **v0.3.0** |
| 27-dekabr | zaxira | faqat kutilmagan xatolar | |

Zaxira deyarli yo'q, shuning uchun kechikishni har kuni oxirida shu jadval bilan solishtiramiz.

## Stage 1 — Sayt, qidiruv, xarita · 0.1.0
**Maqsad:** QR orqali kirgan xaridor do'konni nomi yoki bo'limi bo'yicha topadi va uni xaritada ko'radi (S1–S4, M1–M4).

**Vazifalar:**
| # | Vazifa | Talablar | Soat |
|---|---|---|---|
| 1.1 | Loyihani yaratish: Next.js, TypeScript, Tailwind, next-intl. Vercel'ga birinchi deploy (fra1), telefonda tezlikni o'lchash | N1, N12 | 2 |
| 1.2 | Supabase loyihasi (Frankfurt). Jadvallar: `floors`, `categories`, `shops`, `shop_categories`, `mall_info`, `qr_codes`. RLS: mehmon faqat o'qiydi | N13 | 2.5 |
| 1.2a | RLS testlari (`npm test`, PGlite) va GitHub Actions CI: lint, test, build. 2026-12-20 da qo'shildi | N13 | 2 |
| 1.3 | Demo ma'lumot: 2 ta SVG qavat va 12 ta do'kon | F12 | 2.5 |
| 1.4 | Bosh sahifa: qidiruv, 6 ta bo'lim, bugungi ish vaqti, banner, til tugmasi | F1–F5 | 2.5 |
| 1.5 | Do'konlar ro'yxati va qidiruv: lotin, kirill va rus tili, qavat filtri, "topilmadi" xabari | F6–F10 | 3 |
| 1.6 | Xarita: qavat almashadi, do'kon ajraladi, bosilsa do'kon sahifasi ochiladi, kattalashtirish | F12–F15 | 3 |
| 1.7 | Do'kon sahifasi: ma'lumot, joyi so'z bilan, telefon va Telegram tugmalari | F16, F17 | 1 |
| 1.8 | Testlar (qidiruv, filtr, qavat), Lighthouse 3 marta, 360 px tekshiruv, release. Test sozlamasi 1.2a ga o'tdi | N1, N2, N7 | 1.5 |
| | Vaqt qolsa: xato yozilgan nom (F11) 1 soat, bo'limni xaritada ko'rsatish (F37) 1 soat | | |

**Tayyor deb hisoblanadi (Definition of Done):**
- [ ] F1–F17 ishlaydi va telefonda tekshirildi
- [ ] Lighthouse 3 ta o'lchov medianasi: LCP ≤ 2.5 s, Performance ≥ 80
- [ ] Qidiruv va filtr testlari o'tadi
- [ ] VERSION = 0.1.0, CHANGELOG yozildi, `git tag -a v0.1.0`

## Stage 2 — Admin, bot, aksiyalar · 0.2.0
**Maqsad:** Do'konchi aksiyani botdan yuboradi, kontent-menejer uni panelda tasdiqlaydi, xaridor saytda ko'radi (S5, S7–S11).

**Vazifalar:**
| # | Vazifa | Talablar | Soat |
|---|---|---|---|
| 2.1 | Jadvallar: `promotions`, `tenants`, `staff`, `audit_log`. RLS rollar bo'yicha | N13, N16 | 2.5 |
| 2.2 | Admin login (Supabase Auth), 2 ta rol, kirish huquqini berish va olish | F27 | 2.5 |
| 2.3 | Panel: do'konlar (qo'shish, tahrirlash, yashirish, xaritaga biriktirish), markaz ma'lumoti | F28, F36 | 3 |
| 2.4 | Saytda aksiyalar bo'limi va muddati o'tganini olib tashlaydigan kunlik cron | F18, F19 | 1.5 |
| 2.5 | Bot: webhook va maxfiy belgi, 2 til, xaridor menyusi | F21–F23 | 2.5 |
| 2.6 | Bot: do'konchi aksiya yuboradi (rozilik, rasm, shart, muddat) | F24, N17 | 2.5 |
| 2.7 | Panel: aksiyani tasdiqlash, rad etish, tarjima. O'zgarishlar jurnali | F29, F30 | 2 |
| 2.8 | So'rovlarni cheklash, testlar (huquqlar, RLS), release | N14, N15 | 1.5 |
| | Vaqt qolsa: 2FA (N18) 1 soat, tasdiq yoki rad haqida xabar (F25) 0.5 soat, aksiyani bekor qilish (F35) 1 soat, markaz aksiyasi (F20) 0.5 soat | | |

**Tayyor deb hisoblanadi (Definition of Done):**
- [ ] Do'konchi botdan yuborgan aksiya tasdiqlangach saytda chiqadi, muddati o'tgach yo'qoladi
- [ ] Kontent-menejer huquq bera olmaydi, huquqi olingan odam kira olmaydi (RLS testi)
- [ ] VERSION = 0.2.0, CHANGELOG yozildi, `git tag -a v0.2.0`

## Stage 3 — Analitika · 0.3.0
**Maqsad:** Markaz qaysi QR ishlashini va odamlar nimani qidirishini ko'radi (S12).

**Vazifalar:**
| # | Vazifa | Talablar | Soat |
|---|---|---|---|
| 3.1 | `/api/track` va `daily_stats`: tashrif, qidiruv, do'kon, aloqa, aksiya, har QR alohida | F31, F32 | 2 |
| 3.2 | Panelda hisobot: umumiy sonlar, kun, hafta va oy | F31, F33 | 2 |
| 3.3 | Testlar va release | | 1 |

**Tayyor deb hisoblanadi (Definition of Done):**
- [ ] Har bir amal 1 marta qilinsa, uning soni 1 taga oshadi, ikkala QR alohida sanaladi
- [ ] VERSION = 0.3.0, CHANGELOG yozildi, `git tag -a v0.3.0`

## Yakun · 2026-12-26
| Vazifa | Soat |
|---|---|
| 3 kishi bilan sinov (M1) va natijasi | 1.5 |
| `docs/DEPLOY.md`, qaytarish (rollback) bilan | 1 |
| README skrinshotlari | 1 |
| Topilgan xatolarni tuzatish | 2.5 |
