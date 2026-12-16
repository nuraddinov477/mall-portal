# Bilim bo'shliqlari jurnali (Learning log)

> AI siz so'ramagan texnik qaror qilganda yoki siz bilmagan narsa chiqqanda shu yerga yozadi.
> Bu fayl portfoliongizning eng qimmatli qismi: u nimani **o'rganganingizni** ko'rsatadi.
> `savol` buyrug'i bilan `needs review` mavzulari bo'yicha o'zingizni tekshiring.

<!-- Format:
## YYYY-MM-DD — <Mavzu> (masalan: SQLite va PostgreSQL)
- **Faza / stage:**
- **Qaror / vaziyat:** nima bo'ldi
- **Nega:** oddiy tilda tushuntirish
- **Muqobil:** nima tanlanmadi va qachon u yaxshiroq bo'lardi
- **Tekshiruv savoli:** ...
- **Holat:** needs review | understood
-->

## 2026-12-16 — Asosiy foydalanuvchi, boshqa foydalanuvchilar va buyurtmachi farqi
- **Faza / stage:** 1 (Brainstorm)
- **Qaror / vaziyat:** "Sayt xaridor uchun, chunki do'konchi va xodimlar qayerda nima borligini biladi" degan fikr muhokama qilindi.
- **Nega:** Bu dalil do'konchiga xarita kerak emasligini ko'rsatadi, lekin u saytdan umuman foydalanmasligini emas. Asosiy foydalanuvchi (xaridor) uchun qulaylik yaratamiz, boshqa foydalanuvchilar (do'konchi, admin) ma'lumotni yangilab turadi, buyurtmachi (savdo markazi) esa pul to'laydi va o'z foydasini kutadi.
- **Muqobil:** Faqat xaridorni hisobga olish. Ma'lumot deyarli o'zgarmaydigan oddiy tanishtiruv sayti uchun bu yetarli bo'lardi.
- **Tekshiruv savoli:** Do'konchiga xarita kerak bo'lmasa ham, nega uni loyihada hisobga olishimiz kerak?
- **Holat:** understood (2026-12-16: dasturchi do'konchi ma'lumotni bot orqali yuborishini, chunki xodim hammasini yangilab ulgurmasligini o'zi aytdi)

## 2026-12-16 — MVP hajmi: hamma modul kichikmi yoki kam modul to'liqmi
- **Faza / stage:** 1 (Brainstorm)
- **Qaror / vaziyat:** Dasturchi 8 ta modulning hammasini 10 kunda kichik ko'rinishda qilishni tanladi. TZ to'liq MVP ga 8–13 hafta beradi.
- **Nega:** Shunda butun yo'l ko'rinadi: do'konchi yuboradi, admin tasdiqlaydi, xaridor topadi. Lekin "kichik" so'zi har bir modulda aniq yozilmasa, hajm sezilmasdan kattalashadi (scope creep).
- **Muqobil:** 4–5 ta modulni to'liq qilish. Muddat qattiq bo'lsa yoki bitta modul juda murakkab bo'lsa, shu yaxshiroq.
- **Tekshiruv savoli:** 7-kuni ulgurmayotganingizni ko'rsangiz, nimani birinchi qisqartirasiz va nega xaritani emas?
- **Holat:** understood (2026-12-16: avval analitika, chunki usiz ham xaridor do'konni topadi; qidiruv va xarita esa saytning asosiy vazifasi)

## 2026-12-16 — Responsive design va mobile-first
- **Faza / stage:** 1 (Brainstorm)
- **Qaror / vaziyat:** Sayt telefon, planshet, noutbuk va katta monitorga moslashadi. AI har bir sahifani avval telefon uchun o'ylashni taklif qildi.
- **Nega:** Asosiy foydalanuvchi QR kodni markaz ichida telefonda ochadi. Kichik ekranga sig'gan sahifani kattalashtirish oson, katta sahifani telefonga siqish qiyin.
- **Muqobil:** Avval katta ekran uchun qilish (desktop-first). Asosan kompyuterda ishlatiladigan sahifalar, masalan admin panel uchun qulayroq bo'lishi mumkin.
- **Tekshiruv savoli:** Nega xaridor sahifalarini telefondan, admin panelni esa kompyuterdan boshlab o'ylash mumkin?
- **Holat:** needs review
