# Arxitektura

> Faza 3. Asos: `RESEARCH.md` (2–5-bo'limlar). Har bir muhim tanlov `decisions.md` da.
> **Holat:** dasturchi tasdiqladi, 2026-12-18.

## 1. Umumiy ko'rinish
Bitta Next.js ilova saytni, admin panelni va botni beradi. Ma'lumotlar Supabase'da saqlanadi.

```mermaid
flowchart LR
  Buyer[Xaridor telefoni] -->|QR yoki havola| CDN[Vercel CDN: tayyor sahifalar]
  CDN --> App[Next.js ilova, fra1]
  Tenant[Do'konchi] --> TG[Telegram] -->|webhook| App
  Staff[Admin, brauzer] --> App
  App --> DB[(Supabase Postgres, Frankfurt)]
  App --> ST[Supabase Storage: rasmlar]
  App --> AUTH[Supabase Auth: login + 2FA]
```

- **CDN** sahifani tayyor holda, odamga yaqin serverdan beradi. Baza har tashrifda ishlamaydi (`RESEARCH.md` 2.3).
- **Webhook:** Telegram har bir yangi xabarni ilovamizdagi bitta manzilga yuboradi. Doimiy ishlaydigan server kerak emas.

## 2. Stack
| Qatlam | Texnologiya | Qaror |
|---|---|---|
| Sayt va panel | Next.js (App Router), TypeScript | `decisions.md` 2026-12-18, stack |
| Bot | grammY (TypeScript), Next.js ichida webhook | `decisions.md` 2026-12-18, bot |
| Baza | Supabase Postgres, Frankfurt (eu-central-1) | `decisions.md` 2026-12-18, stack |
| Rasmlar | Supabase Storage | stack |
| Login | Supabase Auth: email + parol, 0.2 da TOTP 2FA | `decisions.md` 2026-12-18, 2FA |
| Hosting | Vercel Hobby (demo), funksiyalar fra1 da | stack |
| Xarita | SVG + react-zoom-pan-pinch | `RESEARCH.md` 2.4 |
| Dizayn (CSS) | Tailwind CSS | `decisions.md` 2026-12-18, kutubxonalar |
| Ikki til | next-intl | kutubxonalar |
| Kiritilgan ma'lumotni tekshirish | zod | kutubxonalar |
| Xato yozilgan nomni topish (F11) | Fuse.js | kutubxonalar, Phase 4 da tekshiriladi |

## 3. Ma'lumotlar modeli
| Jadval | Nima saqlaydi | Bog'lanish |
|---|---|---|
| `floors` | Qavat raqami, nomi, SVG fayl | |
| `categories` | 6 ta bo'lim, o'zbek va rus nomi | |
| `shops` | Nomi, boshqa alifbodagi nomi, kalit so'zlar, tavsif, joyi so'z bilan, ish vaqti, telefon, Telegram, rasm, yashirilganmi | `floor_id` → `floors`; `map_shape_id` = SVG dagi shakl `id` si |
| `shop_categories` | Do'kon qaysi bo'limlarda chiqadi (F9) | `shop_id`, `category_id` |
| `promotions` | Rasm, shart, boshlanish va tugash kuni, tili, tarjimasi, holati (kutmoqda / tasdiqlandi / rad etildi / to'xtatildi), rad etish sababi | `shop_id` → `shops`; bo'sh bo'lsa, butun markaz aksiyasi (F20) |
| `tenants` | Do'konchi: ismi, Telegram ID, rozilik vaqti, bir martalik taklif kodining xeshi va muddati. Telefon saqlanmaydi. Huquq olinganda qator o'chiriladi (N17), shuning uchun "faolmi" ustuni yo'q | `shop_id` → `shops` |
| `staff` | Xodim roli: superadmin yoki kontent-menejer, faolmi | `user_id` → Supabase Auth foydalanuvchisi |
| `mall_info` | Bitta qator: ish vaqti, manzil, aloqa, banner (F36). Paneldagi banner va do'kon rasmi `promotions` bucket'ining `catalog/` papkasida, ikki o'lchamda; bazada kattasining manzili turadi | |
| `qr_codes` | QR nomi ("Kirish", "Lift") | |
| `daily_stats` | Kun, nima sanaldi (tashrif, qidiruv, do'kon, aloqa, aksiya, QR), kalit, son | `qr_codes`, `shops` |
| `audit_log` | Kim, qachon, qaysi jadvalda nimani o'zgartirdi (F30). Uni faqat trigger yozadi, API orqali o'zgartirib bo'lmaydi. Do'konchining ismi, Telegram ID si va taklif kodi jurnalga tushmaydi | `staff` |

Matnli maydonlar ikki tilda: `_uz` va `_ru` (masalan, `description_uz`). Ruschasi bo'sh bo'lsa, sayt o'zbekchasini ko'rsatadi. Ish vaqti bitta `opens_at` va `closes_at` juftligi (savol 34). Jadvallar `supabase/migrations/` dagi SQL fayllarda.

`daily_stats` da har bir bosish alohida qator emas, kunlik son saqlanadi. Shunda baza 500 MB ga to'lmaydi (`RESEARCH.md` 2.3).

## 4. Asosiy oqimlar
**A. Xaridor do'kon topadi (0.1)**
1. QR bosh sahifani `?qr=kirish` bilan ochadi. Sahifa CDN'dan tayyor holda keladi.
2. Qidiruv telefonning o'zida, do'konlarning kichik ro'yxati ustida ishlaydi. Lotin va kirill bir xil topiladi (F7), serverga so'rov ketmaydi.
3. Do'kon sahifasida SVG xarita bor. `map_shape_id` dagi shakl bo'yaladi (F13).
4. Har amal (tashrif, QR, qidiruv, do'kon, aloqa, aksiyalar sahifasi) `/api/track` ga bitta kichik so'rov yuboradi (`sendBeacon`), baza kunlik sonni 1 taga oshiradi (F31, F32). Qidiruv matni yuborilmaydi, faqat mos kelgan do'kon yoki bo'lim. Faqat production sanaydi.

**B. Do'konchi aksiya yuboradi (0.2)**
0. Bir marta: superadmin panelda do'konchi uchun taklif havolasi (`t.me/<bot>?start=<kod>`) yaratadi va unga o'zi yuboradi. Do'konchi havolani ochadi, "Roziman" ni bosadi va uning Telegram ID si do'konga bog'lanadi. Kod bir marta ishlaydi, 24 soatda eskiradi, bazada faqat xeshi turadi. Telefon so'ralmaydi.
1. Do'konchi botga yozadi. Telegram xabarni `/api/bot` ga yuboradi.
2. Server Telegram ID ni `tenants` jadvalida tekshiradi: topilmasa, rad etadi (F24).
3. Bot rasm, shart va muddatni so'raydi. Aksiya `kutmoqda` holatida saqlanadi, rasm Storage'ga tushadi.
4. Kontent-menejer panelda tasdiqlaydi yoki rad etadi (F29). Tasdiqlansa, sahifalar yangilanadi, do'konchiga xabar boradi (F25). Tasdiqlanganini ikkala rol to'xtatadi, qaytaradi yoki tuzatadi (F39): qator o'chirilmaydi, holati `cancelled` bo'ladi va RLS uni saytga bermaydi. Do'kon sahifasida `ensureStatic = "navigation"` turadi: birinchi kirgan odam ham yangi sahifani oladi.
5. Har kuni yarim tundan keyin cron (`/api/cron`) muddati o'tgan aksiyalarni saytdan olib tashlaydi (F19). Jadval `vercel.json` da: `0 19 * * *`, ya'ni 19:00 UTC. Hobby'da cron shu soat ichida istalgan daqiqada ishlaydi, bu Toshkentda 00:00–00:59 ([Vercel](https://vercel.com/docs/cron-jobs/usage-and-pricing), 2026-12-21 tekshirildi). Cron faqat production'da ishlaydi va xato bo'lsa qayta urinmaydi. Vercel `Authorization: Bearer <CRON_SECRET>` yuboradi, boshqa so'rov 401 oladi. Cron "promotions" tegini darhol eskirtiradi (`revalidateTag(..., { expire: 0 })`), javobdan keyin (`after()`) aksiya ko'rinadigan 4 sahifani bir marta ochadi. Shunda eski sahifani birinchi tashrif buyuruvchi emas, cron o'zi oladi. Cron o'tkazib yuborilsa ham, kesh bir soatda yangilanadi, baza esa tugagan aksiyani o'zi bermaydi (RLS). Vercel Hobby'da cron kuniga bir marta ishlaydi, bizga shuning o'zi yetadi. Bu cron har kuni jadvalni haqiqatan o'qiydi, shuning uchun Supabase bepul loyihani "7 kun faolsiz" deb to'xtatmaydi. Saytga kirishning o'zi yetmaydi, chunki sahifalar keshdan keladi va bazaga tegmaydi ([Supabase](https://supabase.com/docs/guides/platform/free-project-pausing)).

**C. Admin kiradi (0.2)**
1. `/uz/admin` yoki `/ru/admin` (panel ikki tilda). Kirmagan odamni `proxy.ts` login sahifasiga yuboradi.
2. Email va parol Server Action orqali Supabase Auth'ga boradi. Parol to'g'ri bo'lsa ham, faol `staff` qatori bo'lmasa, kirish rad etiladi. 2FA (Supabase TOTP, N18) ixtiyoriy: uni ulagan xodim paroldan keyin `/admin/login/code` da ilovadagi kodni kiritadi, shunda sessiya `aal1` dan `aal2` ga ko'tariladi. Kod urinishlari 15 daqiqada bir manzildan 10 ta, bir hisobga hammasi bo'lib 20 ta.
3. Har sahifa va har Server Action `lib/auth.ts` ni chaqiradi: sessiya `getClaims()` bilan tekshiriladi, keyin `staff` qatori o'qiladi va Auth serveridan xodimda 2FA bor-yo'qligi so'raladi (cookie'dagi nusxaga ishonilmaydi, uni egasi o'zgartira oladi). Har amalda baza rolni va 2FA'ni o'zi yana tekshiradi (RLS: `is_staff()`, `is_superadmin()`, 5-bo'lim). Har o'zgarish `audit_log` ga yoziladi.
4. Yangi xodimni superadmin qo'shadi: server secret key bilan login yaratadi, vaqtinchalik parolni bir marta ko'rsatadi. Xodim birinchi kirishda parolini o'zgartirmaguncha boshqa sahifani ocholmaydi. Email yuborilmaydi: Supabase'ning o'z email xizmati faqat loyiha jamoasiga, soatiga 2 ta xat yuboradi.

## 5. Xavfsizlik
- **RLS (Row Level Security):** bazaning o'zi kim qaysi qatorni o'qishi va o'zgartirishini tekshiradi. Hamma jadvalda yoqiladi.
  - Mehmon faqat ko'rinadigan do'konlarni va tasdiqlangan, muddati o'tmagan aksiyalarni o'qiydi.
  - Kontent-menejer do'kon va aksiyalarni o'zgartiradi. Kirish huquqini faqat superadmin beradi (N13).
  - Do'konchi bazaga to'g'ridan-to'g'ri kirmaydi, faqat bot kodi orqali ishlaydi.
- **Maxfiy kalitlar** `.env.local` da turadi va faqat serverda ishlatiladi: `SUPABASE_SECRET_KEY` (`sb_secret_...`), `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`. `NEXT_PUBLIC_SUPABASE_URL` va `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) brauzerga chiqadi. Bu xavfsiz, chunki ularni RLS himoya qiladi. Eski `anon` va `service_role` kalitlari ishlatilmaydi: Supabase ularni 2027 boshida o'chiradi ([Supabase](https://supabase.com/docs/guides/getting-started/api-keys), 2026-12-18 tekshirildi).
- **Ikkinchi qulf:** API rollari (`anon`, `authenticated`) faqat ro'yxatdagi huquqlarni oladi (`tests/db/rls.test.ts` dagi `PRIVILEGES`). `anon` hamma joyda faqat `SELECT`. `authenticated` xodimlar uchun yozish huquqini oladi (Stage 2.1), lekin qaysi qatorga yetishini RLS hal qiladi: xodim qatori bo'lmagan foydalanuvchi hech narsani o'zgartira olmaydi. O'chirish faqat `tenants` (superadmin) va `shop_categories` da bor; do'kon yashiriladi, aksiya to'xtatiladi.
- **Rolni tekshiruvchi funksiyalar** (`private.is_staff()`, `private.is_superadmin()`) API ko'rsatmaydigan `private` sxemasida turadi, shuning uchun ularni HTTP orqali chaqirib bo'lmaydi.
- **Bot manzilini begona chaqira olmaydi:** Telegram har so'rovga maxfiy belgi qo'shadi, server uni tekshiradi.
- **So'rovlarni cheklash (N14):** Supabase'ning o'z cheklovi IP bo'yicha ishlaydi (token so'rovi: 5 daqiqada 150 ta). Login Server Action orqali serverdan ketgani uchun Supabase barcha xodimlarni bitta IP (Vercel) sifatida ko'radi, shuning uchun bu cheklov login'ni himoya qilmaydi. Login, `/api/bot` va `/api/track` uchun o'z cheklovimiz 2.8 da qo'shiladi.
- **Shaxsiy ma'lumot** faqat `tenants` va `staff` jadvallarida saqlanadi. Huquq olinganda o'chiriladi, IP manzil saqlanmaydi (`RESEARCH.md` 2.1).

## 6. Papkalar tuzilmasi
```
app/
  [locale]/              # uz va ru sahifalar
    (site)/              # sayt sahifalari, sayt sarlavhasi bilan (qavsdagi nom URL ga kirmaydi)
      page.tsx           # bosh sahifa
      sections/[slug]/   # bo'lim ro'yxati, har bo'lim uchun oldindan tayyor sahifa
      shops/             # qidiruv (?q= brauzerda o'qiladi, sahifa statik qoladi)
      shops/[slug]/      # do'kon sahifasi
      map/               # xarita
      promotions/        # aksiyalar
    [...rest]/           # boshqa hamma manzil: o'zimizning "Sahifa topilmadi" (not-found.tsx)
    admin/               # panel (0.2), o'z sarlavhasi bilan: login, (panel)/access, (panel)/password
  api/
    bot/route.ts         # Telegram webhook (0.2)
    track/route.ts       # analitika
    cron/route.ts        # kunlik tozalash (0.2)
    health/route.ts      # versiya, region va baza holati (har deploy'dan keyin)
lib/                     # Supabase client'lari (ochiq, foydalanuvchi, secret), auth.ts (kim va qaysi rol), qidiruv, tarjima
bot/                     # bot buyruqlari
public/maps/             # floor-1.svg, floor-2.svg: har do'kon `id="shop-101"` kabi shakl, nomi bazadan keladi
public/shops/            # demo do'kon rasmlari (bosh harflar)
supabase/migrations/     # jadvallar va RLS qoidalari (SQL)
supabase/seed.sql        # demo ma'lumot: 2 qavat, 6 bo'lim, 12 do'kon (qayta ishlatsa bo'ladi)
tests/db/                # RLS va demo ma'lumot testlari (PGlite, `npm test`)
```
