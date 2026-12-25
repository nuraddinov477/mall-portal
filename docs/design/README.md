# Dizayn: Storeway

**Holat (2026-12-23):** dasturchi logotip, Onest shrifti va hamma maketni tasdiqladi.
**2026-12-25:** logotip yangilandi, bosh sahifa dasturchi tanlagan "ravoq" namunasi bo'yicha qayta qurildi. `home.html` va `home-desktop.html` maketlarida ular hali eski ko'rinishda.

**Ko'rish:** `index.html` ni brauzerda oching.

| Fayl | Nima |
|---|---|
| `logo.svg` | Belgi: ichma-ich ravoqlar, odam ichkariga yuradi (2026-12-25). 24 px va undan katta joyda |
| `logo-16px.svg` | Shu belgining juda kichik joy uchun soddasi: brauzer belgisi |
| `logo-yozuv.svg` | STOREWAY yozuvi, Marcellus shriftidan (bepul, OFL) chizmaga aylantirilgan: saytga shrift fayli qo'shilmaydi |
| `logo-telegram.png` | Bot rasmi uchun, BotFather'da qo'yiladi |
| `bosh-sahifa-2026-12-25.png` | Yangi bosh sahifa: 360 va 1280 px, o'zbekcha va ruscha |
| `bolim-sahifasi-2026-12-25.png` | Bo'lim sahifasi: tepasida o'z eshigi, 360 va 1280 px |
| `ichki-sahifalar-uz-2026-12-26.png`, `ichki-sahifalar-ru-2026-12-26.png` | Do'kon, xarita, bo'lim xaritasi, qidiruv, aksiyalar, maxfiylik: 360 va 1280 px |
| `logo-tanlov.png` | Eski logotip va 3 ta variant yonma-yon |
| `home.html` | Bosh sahifa, telefon. Bo'limlarda do'kon soni bor |
| `shop.html` | Do'kon sahifasi, telefon. Xaritada do'kon nomlari |
| `fotolar.html` | 19 ta foto, tasdiqlangan (2026-12-23). Manbalari: `fotolar/MANBALAR.md` |
| `bino.html` | Manzil bloki uchun bino fotosi, 3 variant, B tanlandi (2026-12-23). Manbalari: `bino/MANBALAR.md` |
| `home-desktop.html` | Bosh sahifa, kompyuter (1280 px) |

## Qarorlar (dasturchi, 2026-12-23)
- **Nom:** Storeway (Сторвей), do'konga yo'l. "Demo" yozuvi saytda qoladi.
- **Uslub:** minimalistik, iliq, premium.
- **Logotip:** xarita belgisi va harf yo'q.
- **Fotolar:** haqiqiy suratlar kelguncha Unsplash yoki Pexels, siqilgan, har birining manbasi faylga yoziladi.
- **Tezlik:** mobil Lighthouse kamida 80, LCP 2.5 soniyagacha.

| Rang | Kod | Qayerda | Kontrast |
|---|---|---|---|
| To'q zumrad | `#0B4F3C` | Tugmalar, havolalar, logotip | oq bilan 9.5 |
| Sariq | `#F2B933` | Aksiyalar; bosh sahifada chiroqlar, xaritadagi yo'l va kechki derazalar (2026-12-25) | to'q yozuv bilan 9.4 |
| Qizil | `#C8321F` | Xaridor sahifalarida faqat xaritadagi belgi; panelda xato xabari | oq bilan 5.3 |
| Iliq oqish | `#FAF7F2` | Fon | to'q yozuv bilan 15.7 |
| To'q yozuv / xira yozuv | `#1F1D1A` / `#6B645A` | Matn | fon bilan 15.7 / 5.5 |

Ranglarning aniq kodlarini AI tanladi. Oddiy matn uchun kontrast kamida 4.5 bo'lishi kerak.

## Rad etilgan variantlar (`variantlar/`)
| Fayl | Nega rad etildi |
|---|---|
| `logo-a-arch-path.svg` | A logotipining birinchi ko'rinishi: yo'l torayib borishi sezilmasdi, `logo.svg` da tuzatildi |
| `logo-eski-2026-12-23.svg` | 2026-12-23 dan 25 gacha saytda turgan logotip: yo'l tushunarsiz, eshik og'ir (dasturchi) |
| `logo-2-open-door.svg`, `logo-3-path.svg` | 2026-12-25 dagi boshqa ikki variant; `logo-1-gallery.svg` tanlandi |
| `logo-b-shopfront.svg` | Oddiy do'kon belgisi: "do'konga yo'l" ma'nosi yo'q |
| `logo-c-bag-door.svg` | Xarid sumkasi ko'p do'konda uchraydi, yo'l ma'nosi yo'q |
| `home-1.html` | Bo'lim rasmlari katta, xarita tugmasi va aksiyalar pastga tushib ketadi, odam ko'p suradi |
| `shop-1.html` | Xarita birinchi ekranga sig'maydi, buyurtmachi esa darhol xaritani so'ragan |

B va C ning rad etilish sababini AI yozdi: dasturchi A ni tanlagan, B va C haqida alohida sabab aytmagan.

## Shrift: Onest tanlandi
Hajm: lotin va kirill fayllari birga. Harflar shrift fayllarining o'zidan tekshirildi.

| Shrift | Hajm | o'zbek kirilli қ ғ ҳ | oʻ belgisi (U+02BB) |
|---|---|---|---|
| **Onest** (tanlandi) | ~50 KB | bor | bor |
| Golos Text | ~60 KB | bor | yo'q |
| Manrope | ~39 KB | yo'q | yo'q |

қ, ғ, ҳ alohida kichik faylda (Onest'da ~11 KB), brauzer uni faqat shu harflar uchrasa yuklaydi. Sayt matni hozir oddiy ' belgisini ishlatadi, u uchalasida ham bor. Lekin do'konchi aksiyani o'zbek kirillida yozishi mumkin.
Uchala shrift ham bepul (OFL, `fonts/`).

## TZ (2–3-bo'lim) va `brainstorm/02dizayn.md` bilan solishtirish
Mos: qidiruv, banner, ish vaqti, manzil, aloqa, aksiyalar, 6 ta bo'lim, 2–3 bosish, do'kon bosilsa darhol xarita, joy so'z bilan, til tugmasi, telefon va kompyuter.

| Yetishmaydigan joy | Manba | Holat |
|---|---|---|
| Do'konda bitta foto, TZ da bir nechta | TZ 2 | Bazada bitta rasm bor |
| Haqiqiy suratlar va dron videosi | TZ 2 | Markaz bermagan (savol 10) |
| Mahsulot va narx | TZ 2 | 0.6.0, faqat vaqt qolsa |
| Telegram tugmasi jonli demo'da ko'rinmaydi | TZ 3, savol 35 | Dasturchi test kanali ochadi |
| Planshet maketi yo'q | TZ 2 | Saytda 768 px da tekshiriladi |
