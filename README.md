<h1 align="center">Mall Portal</h1>

<p align="center">
  Xaridorga savdo markazi ichida kerakli do'konni tez topishga, markazga esa aksiyalarni bitta joyda e'lon qilishga yordam beradigan sayt va Telegram bot.<br>
  <sub>Versiya 0.0.0 · sayt + Telegram bot · Next.js · Supabase · Vercel</sub>
</p>

<p align="center"><a href="#2-qism-dasturchilar-uchun">Dasturchilar uchun</a></p>

> **Holat (2026-12-18):** research va rejalashtirish tugadi, qurish boshlandi (Stage 1).
> Hozircha faqat ikki tilli (`/uz`, `/ru`) bo'sh sahifa bor.
> Demo: https://mall-portal-sigma.vercel.app (Lighthouse mobile, 3 marta: LCP medianasi 1.09 s, maqsad 2.5 s dan kam).
> Reja: [docs/STAGES.md](docs/STAGES.md).

---

# 1-qism: mahsulot

## Xaridor kerakli do'konni topa olmaydi

Savdo markaziga kelgan odam do'kon qaysi qavatda va qayerda ekanini bilmaydi, aksiyalarni ham bitta joydan ko'ra olmaydi. U aylanib yuradi yoki qorovuldan so'raydi.
Sinovimizda Tashkent City Mall saytining qidiruvi do'konni faqat aniq yozilgan nomi bilan topdi: boshqa alifboda ("зара") ham, xato yozilganda ham topmadi ([docs/RESEARCH.md](docs/RESEARCH.md), 1-bo'lim).

Kirishdagi yoki liftdagi QR kod yengil saytni ochadi. Xaridor do'konni nomi yoki bo'limi bo'yicha o'zbek yoki rus tilida qidiradi va uni qavat xaritasida ko'radi. Do'konchilar aksiyani Telegram bot orqali yuboradi, markazning kontent-menejeri uni tasdiqlaydi.

## Nima quriladi va qachon

| Versiya | Foydalanuvchi nima qila oladi |
|---|---|
| 0.1 | Do'konni nomi yoki bo'limi bo'yicha topadi va uni 2 qavatli xaritada ko'radi |
| 0.2 | Do'konchi aksiyani botdan yuboradi; xodimlar panelda do'konlarni boshqaradi va aksiyalarni tasdiqlaydi |
| 0.3 | Markaz tashriflar, qidiruvlar va qaysi QR kod ishlayotganini ko'radi |

Muddat: 2026-12-26. Talablar: [docs/PRD.md](docs/PRD.md).

---

# 2-qism: dasturchilar uchun

## Qanday tuzilgan

- **Next.js ilova** (Vercel, fra1 regioni): sayt, admin panel va Telegram bot webhook'i bitta kod bazasida.
  - `app/[locale]/`: sahifalar, har bir til o'z manzilida (`/uz`, `/ru`)
  - `i18n/`, `messages/`: ikki tilni sozlash va tarjimalar (next-intl)
  - `proxy.ts`: `/` ni `/uz` ga yo'naltiradi
- **Supabase** (Frankfurt): Postgres baza (RLS bilan), keyin xodimlar uchun login va rasmlar uchun Storage.
  - `supabase/migrations/`: jadvallar va RLS qoidalari; `supabase/seed.sql`: demo ma'lumot (2 qavat, 6 bo'lim, 12 do'kon)
  - `app/api/health/`: versiya, region va baza holati
- **Qavat xaritasi**: har do'kon alohida shakl bo'lgan SVG fayllar (`public/maps/`), kattalashtirish react-zoom-pan-pinch bilan. 2 ta demo qavat bor, xarita sahifasi hali qilinmagan.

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

Testlar: `npm test`. Ular baza himoyasini (RLS) tekshiradi: migration fayllari kompyuter xotirasidagi Postgres'da (PGlite) ishga tushadi, internet va kalit kerak emas.
Har pull request va `main` ga har push'da GitHub Actions (`.github/workflows/ci.yml`) lint, test va build'ni ishga tushiradi.
Sahifalar uchun `.env` hali kerak emas. `/api/health` bazani ko'rishi uchun `.env.example` ni `.env.local` ga ko'chirib, Supabase URL va publishable key'ni yozing.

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
