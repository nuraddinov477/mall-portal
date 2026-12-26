<h1 align="center">Storeway</h1>

<p align="center">
  Xaridorga savdo markazi ichida kerakli do'konni tez topishga, markazga esa aksiyalarni bitta joyda e'lon qilishga yordam beradigan sayt va Telegram bot.<br>
  <sub>Versiya 0.7.0 · sayt, admin panel va Telegram bot · Next.js · Supabase · Vercel</sub>
</p>

<p align="center"><a href="https://mall-portal-sigma.vercel.app"><b>Saytni ochish</b></a> · <a href="https://t.me/mall_savdo_markazi_bot"><b>Telegram bot</b></a> · <a href="#2-qism-dasturchilar-uchun">Dasturchilar uchun</a></p>

<p align="center"><img src="docs/readme/desktop.webp" alt="Storeway bosh sahifasi kompyuterda: to'q yashil fonda qidiruv, yonida chiroqli ravoq ichida savdo markazi binosi" width="100%"></p>

> **Holat (2026-12-26):** 0.7.0 tayyor: xaridor do'konni o'zbek yoki rus tilida topadi, xaritada ko'radi, aksiyalarni va "hozir ochiq/yopiq" belgisini ko'radi. Do'konchi aksiyani Telegram botdan yuboradi, xodim uni admin panelda tasdiqlaydi, xato bo'lsa to'xtatadi yoki tuzatadi, natija do'konchiga botda boradi. Xodim panelga kirishda ikki bosqichli himoyani (2FA) yoqa oladi. Panelda tashriflar, qidiruvlar va har bir QR kod bo'yicha hisobot bor, xaridor haqida shaxsiy ma'lumot yig'ilmaydi. Ma'lumot demo: o'ylab topilgan markaz, 2 qavat, 12 do'kon, 6 ta aksiya.
> Storeway o'ylab topilgan nom, fotolar Unsplash'dan ([manbalar](docs/design/fotolar/MANBALAR.md)).
> Reja: [docs/STAGES.md](docs/STAGES.md).

---

# 1-qism: mahsulot

## Xaridor kerakli do'konni topa olmaydi

Savdo markaziga kelgan odam do'kon qaysi qavatda va qayerda ekanini bilmaydi, aksiyalarni ham bitta joydan ko'ra olmaydi. U aylanib yuradi yoki qorovuldan so'raydi.
Sinovimizda Tashkent City Mall saytining qidiruvi do'konni faqat aniq yozilgan nomi bilan topdi: boshqa alifboda ("зара") ham, xato yozilganda ham topmadi ([docs/RESEARCH.md](docs/RESEARCH.md), 1-bo'lim).

Kirishdagi yoki liftdagi QR kod yengil saytni ochadi. Xaridor do'konni nomi yoki bo'limi bo'yicha o'zbek yoki rus tilida qidiradi va uni qavat xaritasida ko'radi. Do'konchilar aksiyani Telegram bot orqali yuboradi, markazning kontent-menejeri uni tasdiqlaydi.

## Do'konni nomi yoki bo'limi bo'yicha toping

<table><tr>
<td><img src="docs/readme/home.webp" alt="Bosh sahifa telefonda: tepada qidiruv, ravoq ichida markaz binosi, pastda bo'lim eshiklari" width="260"></td>
<td><img src="docs/readme/search.webp" alt="Ruscha &quot;обувь&quot; qidiruvi 3 ta oyoq kiyim do'konini topgan" width="260"></td>
</tr></table>

Bosh sahifada qidiruv va bugungi ish vaqti telefonni surmasdan ko'rinadi, pastda 6 ta bo'lim eshigi, aksiyalar va xarita bor. Qidiruv lotin, kirill va rus yozuvini bir xil tushunadi: "oyoq kiyim", "оёқ кийим" va "обувь" bir xil 3 ta do'konni topadi. Nom xato yozilsa ("Qaddam"), o'xshash do'konni taklif qiladi. Ro'yxatni qavat bo'yicha qisqartirsa bo'ladi.

## Do'konni xaritada ko'ring

<table><tr>
<td><img src="docs/readme/shop.webp" alt="Do'kon sahifasi: ravoqda do'kon fotosi, ulashish tugmasi, joyi so'z bilan va xaritada qizil belgi bilan, aksiyasi" width="260"></td>
<td><img src="docs/readme/map.webp" alt="Qavatlar xaritasi: qavat tugmalari, bosiladigan do'konlar, kattalashtirish" width="260"></td>
</tr></table>

Do'kon sahifasida joyi so'z bilan ("2-qavat, eskalatordan chiqishda") va xaritada qizil rang hamda nuqta bilan ko'rsatiladi. Qavatni shu sahifaning o'zida almashtirsa, sahifa havolasini esa "Ulashish" tugmasi bilan yuborsa bo'ladi. Bo'limning hamma do'konini ham xaritada ko'rsa bo'ladi. Xaritada do'kon bosilsa uning sahifasi ochiladi, xarita ikki barmoq yoki tugmalar bilan kattalashadi.

## Aksiyalarni bitta joyda ko'ring

<img src="docs/readme/promotions.webp" alt="Aksiyalar sahifasi: do'kon fotosi, chegirma foizi yoki sovg'a belgisi va muddati bilan" width="260">

Faol aksiyalar bosh sahifada, aksiyalar sahifasida va do'konning o'z sahifasida chiqadi. Muddati tugagan aksiya saytdan o'zi yo'qoladi. Do'konchi aksiyani Telegram botdan yuboradi, xodim uni panelda tasdiqlaydi.

## Sekin internetda ham tez ochiladi

Jonli sayt, Lighthouse 13.9 mobil rejimi (sekin telefon va internetni taqlid qiladi), 2026-12-26, 5 ta o'lchov medianasi:

| Sahifa | Performance (maqsad: kamida 80) | LCP, asosiy qism chiqishi (maqsad: 2.5 s gacha) |
|---|---|---|
| Bosh sahifa, o'zbekcha | 97 | 1.50 s |
| Bosh sahifa, ruscha | 97 | 1.42 s |
| Do'kon sahifasi | 96 | 1.18 s |

## Versiyalar

| Versiya | Foydalanuvchi nima qila oladi |
|---|---|
| 0.1 | Do'konni nomi yoki bo'limi bo'yicha topadi va uni 2 qavatli xaritada ko'radi |
| 0.2 | Xodimlar panelda do'konlarni boshqaradi; saytda aksiyalar sahifasi; Telegram botda do'kon qidiruvi |
| 0.3 | Do'konchi aksiyani botdan yuboradi, xodim panelda tasdiqlaydi; "hozir ochiq/yopiq" belgisi |
| 0.4 | Markaz tashriflar, qidiruvlar va qaysi QR kod ishlayotganini ko'radi |
| 0.5 | Yangi ko'rinish (nom, logotip, fotolar), aksiyalar bosh sahifada, ulashish tugmasi, do'kon sahifasida qavat tanlash, maxfiylik sahifasi |
| 0.6 | Yangi logotip va hamma sahifada bitta ko'rinish; xato yozilgan nomga taklif; bo'lim xaritada. Xodim aksiyani to'xtatadi va tuzatadi, banner va do'kon rasmini almashtiradi |
| 0.7 | Xodim panelga parol va telefondagi kod bilan kiradi (2FA, ixtiyoriy). Bot butun gapni tushunadi, do'konchiga aksiya natijasini yozadi. Ulashilgan havolada rasm chiqadi, xato yozilgan mahsulotga ham taklif bor |

Muddat: 2026-12-26. Talablar: [docs/PRD.md](docs/PRD.md).

---

# 2-qism: dasturchilar uchun

## Qanday tuzilgan

- **Next.js ilova** (Vercel, fra1 regioni): sayt, admin panel va Telegram bot webhook'i bitta kod bazasida.
  - `app/[locale]/`: sahifalar, har bir til o'z manzilida (`/uz`, `/ru`): bosh sahifa, `sections/[slug]`, `shops` (qidiruv), `shops/[slug]`, `map`, `promotions`, `privacy`, `admin/` (xodimlar paneli)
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

Node.js 22 yoki 24 kerak.

```bash
git clone https://github.com/nuraddinov477/mall-portal.git
cd mall-portal
npm install
npm run dev
```

Keyin brauzerda http://localhost:3000 ni oching, sayt o'zi `/uz` ga o'tadi.

Testlar: `npm test` (295 ta). Ular baza himoyasini (RLS, rollar, 2FA, rate limit), demo ma'lumotni, qidiruvni, botni va qavat rejalarini tekshiradi: migration va seed kompyuter xotirasidagi Postgres'da (PGlite) ishga tushadi, internet va kalit kerak emas.
Har pull request va `main` ga har push'da GitHub Actions (`.github/workflows/ci.yml`) lint, test va build'ni ishga tushiradi.
`.env.example` ni `.env.local` ga ko'chirib, Supabase URL va publishable key'ni yozing: sahifalar build paytida ma'lumotni bazadan oladi. Admin panel va bot uchun `SUPABASE_SECRET_KEY` va `TELEGRAM_*` ham kerak (izohlar `.env.example` da).

Demo ma'lumotni Supabase'ga yuklash (avval `--dry-run` bilan tekshiring):

```bash
npx supabase db push --remote --include-seed --dry-run
npx supabase db push --remote --include-seed
```

## Deploy

Noldan ishga tushirish, yangi versiya chiqarish va oldingi versiyaga qaytarish (rollback): [docs/DEPLOY.md](docs/DEPLOY.md).

## Hujjatlar

[PRD](docs/PRD.md) · [Research](docs/RESEARCH.md) · [Arxitektura](docs/ARCHITECTURE.md) · [Bosqichlar](docs/STAGES.md) · [Qarorlar](docs/decisions.md) · [Ochiq savollar](docs/OPEN_QUESTIONS.md) · [Xodim uchun qo'llanma](docs/QOLLANMA.md) · [Changelog](CHANGELOG.md) · [Nimani o'rgandim](PORTFOLIO.md)

<sub>Mohirdev end-to-end shabloni asosida qurilgan, qarang: guide/README.md.</sub>
