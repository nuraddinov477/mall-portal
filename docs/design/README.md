# Dizayn: Storeway

**Holat (2026-12-23):** dasturchi tasdig'ini kutyapti. Tasdiqlanmaguncha sayt kodi o'zgarmaydi.

**Ko'rish:** `index.html` ni brauzerda oching. Undagi har oyna 360 px kenglikda.

## Dasturchi qarorlari (2026-12-23)
- **Nom:** Storeway (Сторвей), store + way, do'konga yo'l. "Demo" yozuvi saytda qoladi.
- **Uslub:** minimalistik, iliq, premium.
- **Logotip:** xarita belgisi va harf yo'q, kichik ikonkada ham taniladi. 3 variantdan biri tanlanadi.
- **Fotolar:** haqiqiy suratlar kelguncha Unsplash yoki Pexels, har birining manbasi faylga yoziladi.

| Rang | Kod | Qayerda | Kontrast |
|---|---|---|---|
| To'q zumrad | `#0B4F3C` | Tugmalar, havolalar, logotip | oq bilan 9.5 |
| Sariq | `#F2B933` | Faqat aksiyalar | to'q yozuv bilan 9.4 |
| Qizil | `#C8321F` | Faqat xaritadagi belgi | oq bilan 5.3 |
| Iliq oqish | `#FAF7F2` | Fon | to'q yozuv bilan 15.7 |
| To'q yozuv / xira yozuv | `#1F1D1A` / `#6B645A` | Matn | fon bilan 15.7 / 5.5 |

Ranglarning aniq kodlarini AI tanladi. Oddiy matn uchun kontrast kamida 4.5 bo'lishi kerak.
**ASSUMPTION:** admin paneldagi xato xabarlari qizil qoladi, "qizil faqat xaritada" qoidasi xaridor sahifalariga tegishli.
**TAKLIF:** shrift Manrope (lotin va kirill, ikki fayl birga ~39 KB, litsenziyasi `fonts/OFL.txt`). Hozir saytda telefonning o'z shrifti turibdi.

## Variantlar
| Fayl | Farqi | Yaxshi tomoni | Kamchiligi |
|---|---|---|---|
| `home-1.html` | Bo'limlar 2 ustunda | Fotolar katta, premium ko'rinadi | 640 px balandlikda oxirgi 2 ta bo'lim to'liq sig'maydi |
| `home-2.html` | Bo'limlar 3 ustunda | 6 ta bo'lim surmasdan ko'rinadi | Fotolar kichik |
| `shop-1.html` | Katta foto, aksiya, keyin xarita | Do'kon chiroyli ko'rinadi | Xarita birinchi ekranga sig'maydi |
| `shop-2.html` | Kichik foto, xarita tepada | Joyi surmasdan ko'rinadi | Foto kichik |

**AI tavsiyasi:** A logotipi, `home-2`, `shop-2`.

## TZ (2–3-bo'lim) va `brainstorm/02dizayn.md` bilan solishtirish
Mos: qidiruv, banner, ish vaqti, manzil, aloqa, aksiyalar (rasm, muddat, do'kon), 6 ta bo'lim, 2–3 bosish, joy so'z bilan, do'konning xaritada ajralishi, til tugmasi, 360 px.

| # | Zid yoki yetishmaydigan joy | Manba | Taklif |
|---|---|---|---|
| 1 | `shop-1` da xarita pastda | Ovozli xabar 1: do'kon bosilsa, **darhol** xarita | `shop-2` ni tanlash |
| 2 | Qidiruv foto ustida. Ilgari qidiruv foto tepasida alohida turardi | `02dizayn.md`, ekranlar jadvali | Zid emas: qidiruv baribir tepada. Yangi qaror eskisini almashtiradi |
| 3 | Do'konda bitta foto, TZ da "suratlari" (bir nechta) | TZ 2 | Hozircha bitta, bazada ham bitta rasm bor |
| 4 | Dron videosi yo'q | TZ 2; `02dizayn.md` da bosh sahifada video yo'q | Markaz bermagan (savol 10) |
| 5 | Mahsulot va narx yo'q | TZ 2 | 0.6.0, vaqt qolsa |
| 6 | Telegram tugmasi maketda bor, jonli demo'da ko'rinmaydi | TZ 3; savol 35 | Test kanali kerak |
| 7 | Haqiqiy markaz suratlari yo'q | TZ 2 | Demo fotolar, markaz berganda almashtiriladi |

Maketda ko'rsatilmagan: qavat filtri (bo'lim sahifasida), planshet va kompyuter ko'rinishi.
