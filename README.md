<h1 align="center">Mall Portal</h1>

<p align="center">
  Xaridorga savdo markazi ichida kerakli do'konni tez topishga, markazga esa aksiyalarni bitta joyda e'lon qilishga yordam beradigan sayt va Telegram bot.<br>
  <sub>Versiya 0.4.0 · sayt, admin panel va Telegram bot · Next.js · Supabase · Vercel</sub>
</p>

<p align="center"><a href="#2-qism-dasturchilar-uchun">Dasturchilar uchun</a></p>

> **Holat (2026-12-22):** 0.4.0 tayyor: xaridor do'konni o'zbek yoki rus tilida topadi, xaritada ko'radi, aksiyalarni va "hozir ochiq/yopiq" belgisini ko'radi. Do'konchi aksiyani Telegram botdan yuboradi, xodim uni admin panelda tasdiqlaydi. Panelda tashriflar, qidiruvlar va har bir QR kod bo'yicha hisobot bor, xaridor haqida shaxsiy ma'lumot yig'ilmaydi. Ma'lumot demo: o'ylab topilgan markaz, 2 qavat, 12 do'kon, 5 ta aksiya.
> Demo: https://mall-portal-sigma.vercel.app (0.4.0, `v0.4.0` tag). Rasmlar 0.1 dagi sahifalardan.
> Reja: [docs/STAGES.md](docs/STAGES.md).

---

# 1-qism: mahsulot

## Xaridor kerakli do'konni topa olmaydi

Savdo markaziga kelgan odam do'kon qaysi qavatda va qayerda ekanini bilmaydi, aksiyalarni ham bitta joydan ko'ra olmaydi. U aylanib yuradi yoki qorovuldan so'raydi.
Sinovimizda Tashkent City Mall saytining qidiruvi do'konni faqat aniq yozilgan nomi bilan topdi: boshqa alifboda ("зара") ham, xato yozilganda ham topmadi ([docs/RESEARCH.md](docs/RESEARCH.md), 1-bo'lim).

Kirishdagi yoki liftdagi QR kod yengil saytni ochadi. Xaridor do'konni nomi yoki bo'limi bo'yicha o'zbek yoki rus tilida qidiradi va uni qavat xaritasida ko'radi. Do'konchilar aksiyani Telegram bot orqali yuboradi, markazning kontent-menejeri uni tasdiqlaydi.

## Do'konni nomi yoki bo'limi bo'yicha toping

<table><tr>
<td><img src="docs/readme/home.png" alt="Bosh sahifa: qidiruv, banner, 6 ta bo'lim, xarita tugmasi" width="260"></td>
<td><img src="docs/readme/search.png" alt="Ruscha &quot;обувь&quot; qidiruvi 3 ta oyoq kiyim do'konini topgan" width="260"></td>
</tr></table>

Bosh sahifada qidiruv, 6 ta bo'lim va bugungi ish vaqti telefonni surmasdan ko'rinadi. Qidiruv lotin, kirill va rus yozuvini bir xil tushunadi: "oyoq kiyim", "оёқ кийим" va "обувь" bir xil 3 ta do'konni topadi. Ro'yxatni qavat bo'yicha qisqartirsa bo'ladi.

## Do'konni xaritada ko'ring

<table><tr>
<td><img src="docs/readme/shop.png" alt="Do'kon sahifasi: joyi so'z bilan va xaritada qizil belgi bilan" width="260"></td>
<td><img src="docs/readme/map.png" alt="Qavatlar xaritasi: qavat tugmalari, bosiladigan do'konlar, kattalashtirish" width="260"></td>
</tr></table>

Do'kon sahifasida joyi so'z bilan ("2-qavat, eskalatordan chiqishda") va xaritada qizil rang hamda nuqta bilan ko'rsatiladi. Xaritada qavat almashadi, do'kon bosilsa uning sahifasi ochiladi, xarita ikki barmoq yoki tugmalar bilan kattalashadi.

Tezlik (jonli sayt, Lighthouse 13.9 mobil rejimi, 2026-12-20, 3 marta o'lchab mediana): bosh sahifa 97 ball va LCP 1.04 s, do'kon sahifasi 90 va 1.99 s, xarita 97 va 1.29 s. Maqsad: kamida 80 ball, LCP 2.5 s dan kam.

## Nima quriladi va qachon

| Versiya | Foydalanuvchi nima qila oladi |
|---|---|
| 0.1 | Do'konni nomi yoki bo'limi bo'yicha topadi va uni 2 qavatli xaritada ko'radi |
| 0.2 | Xodimlar panelda do'konlarni boshqaradi; saytda aksiyalar sahifasi; Telegram botda do'kon qidiruvi |
| 0.3 | Do'konchi aksiyani botdan yuboradi, xodim panelda tasdiqlaydi; "hozir ochiq/yopiq" belgisi |
| 0.4 | Markaz tashriflar, qidiruvlar va qaysi QR kod ishlayotganini ko'radi |

Muddat: 2026-12-26. Talablar: [docs/PRD.md](docs/PRD.md).

---

# 2-qism: dasturchilar uchun

## Qanday tuzilgan

- **Next.js ilova** (Vercel, fra1 regioni): sayt, admin panel va Telegram bot webhook'i bitta kod bazasida.
  - `app/[locale]/`: sahifalar, har bir til o'z manzilida (`/uz`, `/ru`): bosh sahifa, `sections/[slug]`, `shops` (qidiruv), `shops/[slug]`, `map`, `promotions`, `admin/` (xodimlar paneli)
  - `app/api/bot/`: Telegram webhook (secret bilan), `bot/`: bot javoblari; `app/api/cron/`: kunlik aksiya yangilash; `app/api/track/`: anonim sanash
  - `components/`: sahifa qismlari (do'kon kartochkasi, qavat filtri, xarita, kattalashtirish)
  - `lib/`: `catalog.ts` (bazadan bitta keshlangan o'qish), `search.ts` (qidiruv), `floorplan.ts` (SVG rejani o'qish)
  - `i18n/`, `messages/`: ikki tilni sozlash va tarjimalar (next-intl)
  - `proxy.ts`: `/` ni `/uz` ga yo'naltiradi
- **Supabase** (Frankfurt): Postgres baza (RLS bilan), xodimlar uchun login (Auth) va aksiya rasmlari uchun Storage (`promotions` bucket).
  - `supabase/migrations/`: jadvallar va RLS qoidalari; `supabase/seed.sql`: demo ma'lumot (2 qavat, 6 bo'lim, 12 do'kon)
  - `app/api/health/`: versiya, region va baza holati
- **Qavat xaritasi**: har do'kon alohida shakl bo'lgan SVG fayllar (`public/maps/`), kattalashtirish react-zoom-pan-pinch bilan.

Batafsil: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Kompyuterda ishga tushirish

Node.js 20.9 yoki undan yangi versiya kerak.

```bash
git clone https://github.com/nuraddinov477/mall-portal.git
cd mall-portal
npm install
npm run dev
```

Keyin brauzerda http://localhost:3000 ni oching, sayt o'zi `/uz` ga o'tadi.

Testlar: `npm test` (184 ta). Ular baza himoyasini (RLS, rollar, rate limit), demo ma'lumotni, qidiruvni, botni va qavat rejalarini tekshiradi: migration va seed kompyuter xotirasidagi Postgres'da (PGlite) ishga tushadi, internet va kalit kerak emas.
Har pull request va `main` ga har push'da GitHub Actions (`.github/workflows/ci.yml`) lint, test va build'ni ishga tushiradi.
`.env.example` ni `.env.local` ga ko'chirib, Supabase URL va publishable key'ni yozing: sahifalar build paytida ma'lumotni bazadan oladi. Admin panel va bot uchun `SUPABASE_SECRET_KEY` va `TELEGRAM_*` ham kerak (izohlar `.env.example` da).

Demo ma'lumotni Supabase'ga yuklash (avval `--dry-run` bilan tekshiring):

```bash
npx supabase db push --remote --include-seed --dry-run
npx supabase db push --remote --include-seed
```

## Deploy

[docs/DEPLOY.md](docs/DEPLOY.md) birinchi deploy bilan birga yoziladi va unda qaytarish (rollback) qadamlari bo'ladi.

## Hujjatlar

[PRD](docs/PRD.md) · [Research](docs/RESEARCH.md) · [Arxitektura](docs/ARCHITECTURE.md) · [Bosqichlar](docs/STAGES.md) · [Qarorlar](docs/decisions.md) · [Ochiq savollar](docs/OPEN_QUESTIONS.md) · [Changelog](CHANGELOG.md) · [Nimani o'rgandim](PORTFOLIO.md)

<sub>Mohirdev end-to-end shabloni asosida qurilgan, qarang: guide/README.md.</sub>
