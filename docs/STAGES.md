# Rivojlanish bosqichlari (Stages)

> Faza 3. Har bosqich oxirida: VERSION + CHANGELOG + `docs_check.py` + git tag.
> **Vaqt (2026-12-20 kechqurun yana yangilandi, `decisions.md`; Stage 1 20-dekabrda tugadi, Stage 2 21-dekabrda boshlanadi):** 1.2a va 1.3 (rejada 4.5 soat) AI bilan ~25 daqiqada tugadi, shuning uchun dasturchi rejani tezlashtirdi. Soat ustuni endi faqat ish hajmini solishtirish uchun. Haqiqiy chegara: dasturchi har bosqichni tekshirib, tushunib chiqishi.
> **Topshirish: 25-dekabr kechqurun** (dasturchi qarori, 2026-12-23; oldin 26-dekabr edi). 26–27-dekabr rejaga kirmaydi: faqat kutilmagan xatolar uchun zaxira.
> **Qoida:** Should va Could vazifalar faqat 25-dekabrgacha qilinadi. Release kechiksa, avval shu "vaqt qolsa" ishlar qisqaradi. v0.3.0 26-dekabrgacha chiqmasa, maqsad 0.2 bo'ladi (**ASSUMPTION**, AI taklifi).

| Bosqich | Kunlar | Soat |
|---|---|---|
| Stage 1 — Sayt, qidiruv, xarita · 0.1.0 | 18–20 | 20 |
| Stage 2 — Admin, bot, aksiyalar · 0.2.0 | 21–22 | 18 |
| Stage 3 — Analitika · 0.3.0 | 23 | 5 |
| Vaqt qolsa (Should, Could) va yakun: sinov, deploy hujjati, tuzatishlar | 24–25 | 11 |
| **Jami** | | **54** |

**Kunlar bo'yicha:**
| Kun | Ish | Release |
|---|---|---|
| 20-dekabr | 1.2a–1.8 (tayyor, telefonda tekshirildi) | **v0.1.0** |
| 21-dekabr | 2.1–2.5: jadvallar va RLS, admin login, panel, saytda aksiyalar, bot (xaridor menyusi) | **v0.2.0** |
| 22-dekabr | 2.6–2.8: aksiya yuborish va tasdiqlash, cheklash, testlar; mustaqil xavfsizlik ko'rigi | **v0.3.0** (qaror: docs/decisions.md, 2026-12-21) |
| 23-dekabr | Stage 3: 3.1–3.3 | **v0.4.0** (oldingi reja: v0.3.0; ta'sir: Stage 3 versiyasi bitta ko'tariladi) |
| 23-dekabr (davomi) | Stage 4: brend, fotolar va ommaviy sahifalar (2026-12-23 da qo'shildi) | **v0.5.0** |
| 24-dekabr | 3 kishi bilan sinov (M1), backup va rollback mashqi | |
| 25-dekabr | Kamchiliklarni topish; Stage 5: 5.1, keyin ulgurganicha (**ASSUMPTION**); yakuniy tekshiruv. **Kechqurun topshirish** | **v0.6.0** |
| 26–27-dekabr | zaxira: faqat kutilmagan xatolar | |

Har kun oxirida shu jadval bilan solishtiramiz.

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
- [x] F1–F17 ishlaydi va telefonda tekshirildi (2026-12-20: dasturchi telefonda PR #8 preview'ida 8 bandli ro'yxatni tekshirdi, hammasi ishladi; emulyatsiyada M4 24/24. F11 va F37 Should, 24-dekabrga)
- [x] Lighthouse 3 ta o'lchov medianasi: LCP ≤ 2.5 s, Performance ≥ 80 (jonli sayt: bosh sahifa 97 / 1.04 s, do'kon 90 / 1.99 s, xarita 97 / 1.29 s; lokal build: 96 / 0.78 s, 97 / 1.42 s, 100 / 0.77 s)
- [x] Qidiruv va filtr testlari o'tadi (46 test)
- [x] VERSION = 0.1.0, CHANGELOG yozildi, `git tag -a v0.1.0` (tag 2026-12-20, PR #8 merge commiti f3cb1ad)

## Stage 2 — Admin, bot, aksiyalar · 0.2.0 (2.1–2.5) va 0.3.0 (2.6–2.8)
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
| 2.7 | Panel: aksiyani tasdiqlash, rad etish, tarjima, butun markaz aksiyasini qo'shish. O'zgarishlar jurnali | F20, F29, F30 | 2 |
| 2.8 | So'rovlarni cheklash, testlar (huquqlar, RLS), release | N14, N15 | 1.5 |
| | Vaqt qolsa: 2FA (N18) 1 soat, tasdiq yoki rad haqida xabar (F25) 0.5 soat, aksiyani bekor qilish (F35) 1 soat, markaz aksiyasi (F20) 0.5 soat | | |

**Tayyor deb hisoblanadi (Definition of Done):**
- [x] Do'konchi botdan yuborgan aksiya tasdiqlangach saytda chiqadi, muddati o'tgach yo'qoladi (jonli sayt: "Rasmli test" 2026-12-22 da botdan yuborilib tasdiqlandi va saytda ko'rindi; oxirgi kuni 22-dekabr edi, 23-dekabrda saytda yo'q)
- [x] Kontent-menejer huquq bera olmaydi, huquqi olingan odam kira olmaydi (`tests/db/roles.test.ts`, 2026-12-23 da qayta o'tdi; brauzer testi `tests/e2e/admin.mjs` 2026-12-21 da 16/16)
- [x] 2.1–2.5: VERSION = 0.2.0, CHANGELOG yozildi, `git tag -a v0.2.0` (2026-12-21)
- [x] 2.6–2.8: VERSION = 0.3.0, CHANGELOG yozildi, `git tag -a v0.3.0` (2026-12-22)

## Stage 3 — Analitika · 0.4.0
**Maqsad:** Markaz qaysi QR ishlashini va odamlar nimani qidirishini ko'radi (S12).

**Vazifalar:**
| # | Vazifa | Talablar | Soat |
|---|---|---|---|
| 3.1 | `/api/track` va `daily_stats`: tashrif, qidiruv, do'kon, aloqa, aksiya, har QR alohida | F31, F32 | 2 |
| 3.2 | Panelda hisobot: umumiy sonlar, kun, hafta va oy | F31, F33 | 2 |
| 3.3 | Testlar va release | | 1 |

**Tayyor deb hisoblanadi (Definition of Done):**
- [x] Har bir amal 1 marta qilinsa, uning soni 1 taga oshadi, ikkala QR alohida sanaladi (`tests/db/daily-stats.test.ts`; jonli saytda `kirish` QR sanaldi, `lift-1` hali jonli sinalmagan)
- [x] VERSION = 0.4.0, CHANGELOG yozildi, `git tag -a v0.4.0` (2026-12-22)

## Stage 4 — Brend va ommaviy sahifalar · 0.5.0 (2026-12-23)
**Maqsad:** Sayt haqiqiy savdo markazi saytiga o'xshaydi: nomi, logotipi va fotolari bor, aksiyalar bosh sahifada ko'rinadi.
**Sababi:** Dasturchi 22-dekabrda saytni ko'rib chiqdi va shu narsalar yetishmayotganini aytdi.

**Dizayndan oldin dasturchi hal qiladi** (`OPEN_QUESTIONS.md` 39–42). 39–41 ga javob bo'lmaguncha 4.1–4.4 boshlanmaydi:
- [x] Nom: savdo markazi qanday ataladi (39)
- [x] Rang: asosiy rang qaysi (40)
- [x] Birinchi ekran: telefonda surmasdan nima ko'rinadi (41)
- [x] Fotolar qayerdan olinadi (42), 4.3 dan oldin

**Vazifalar** ("AI ishi" bu AI ning taxminiy vaqti, qaror va tekshirish vaqti kirmaydi):
| # | Vazifa | Talablar | AI ishi |
|---|---|---|---|
| 4.1 | `docs/design/`: nom, ranglar, shrift, logotip qoidalari, birinchi ekran chizmasi. Kod emas, avval shu tasdiqlanadi | savol 39–41 | ~5 daqiqa |
| 4.2 | Brend va logotip: sayt tepasi, brauzer belgisi (favicon), rang va shrift | savol 10, 11 | ~10 daqiqa |
| 4.3 | Fotolar: banner va do'konlar, siqilgan holda | F5, F16, N1 | ~10 daqiqa |
| 4.4 | Bosh sahifada aksiyalarning o'zi ko'rinadi (hozir faqat havola bor) | F3, F18 | ~5 daqiqa |
| 4.5 | Ulashish tugmasi: do'kon sahifasida (**ASSUMPTION**: qaysi sahifada ekani aytilmagan) | yangi | ~5 daqiqa |
| 4.5a | Do'kon sahifasidagi xaritada qavat tanlash: avval do'konning o'z qavati, tugma bosilsa faqat xarita almashadi (dasturchi, 2026-12-23, telefonda sinab topdi) | F12, F13, TZ 3 | ~10 daqiqa |
| 4.6 | Sitemap: qidiruv tizimlari uchun sahifalar ro'yxati, 2 tilda | N10 | ~5 daqiqa |
| 4.7 | Maxfiylik sahifasi, 2 tilda. Matnni yurist tekshirmagan bo'ladi (savol 32) | N17 | ~5 daqiqa |
| 4.8 | Testlar, Lighthouse, 360 px tekshiruv, README rasmlari, release | N1, N2, N7 | ~15 daqiqa |

**Tayyor deb hisoblanadi (Definition of Done):**
- [x] `docs/design/` dagi nom, rang va birinchi ekranni dasturchi tasdiqlagan (2026-12-23)
- [x] Logotip va fotolar ikkala tilda, 360 px ekranda to'g'ri ko'rinadi; qidiruv surmasdan ko'rinadi (F1, F5) (`npm run e2e:release`: 7 sahifa, uz va ru, 360 va 1280 px; qidiruv 640 px ekranning 280-pikselida tugaydi)
- [x] Bosh sahifada faol aksiyalar ko'rinadi, muddati o'tgani ko'rinmaydi (bazadagi 5 ta faol aksiya chiqadi, tugagan yoki tasdiqlanmagani chiqmaydi)
- [x] Ulashish tugmasi telefonda ishlaydi, u yo'q brauzerda havola nusxalanadi (brauzer testi; dasturchi haqiqiy telefonda ham sinadi, 2026-12-24)
- [x] Do'kon sahifasida qavat almashadi (360 va 1280 px, uz va ru); boshqa qavatda do'konning qizil belgisi chiqmaydi (test), xarita telefonda birinchi ekranda qoladi
- [x] `/sitemap.xml` ochiladi, unda admin sahifalari yo'q
- [x] Maxfiylik sahifasida nima saqlanishi, qancha va qayerda (Germaniya) saqlanishi yozilgan
- [x] Mobil Lighthouse, 3 ta o'lchov medianasi, bosh sahifa va do'kon sahifasi: Performance ≥ 80, LCP ≤ 2.5 s (TZ talabi). Fotolar siqilgan. O'tmasa, release chiqmaydi (jonli sayt, 2026-12-24: bosh sahifa 96 / 1.21 s, do'kon 95 / 1.11 s; lokal 0.5.0 build: 100 / 1.14 s, 99 / 0.92 s)
- [x] VERSION = 0.5.0, CHANGELOG yozildi
- [x] `git tag -a v0.5.0` (2026-12-24, dasturchi telefonda ko'rib tasdiqladi)

## Stage 5 — Topilgan kamchiliklar, oxirida 2FA · 0.6.0
**Maqsad:** 25-dekabrda topilgan kamchiliklarni yopish.
**Tartib (dasturchi, 2026-12-25):** jadvaldagidek. 2FA oxirida, vaqt qolsa. Mahsulot va narx keyingi versiyada, chunki TZ da ular 2-bosqich. 23-dekabrdagi tartib o'rniga (`decisions.md`).

**Vazifalar** (kamchiliklarning to'liq ro'yxati `TODOS.md` da):
| # | Vazifa | Talablar | AI ishi |
|---|---|---|---|
| 5.1 | Ikki tuzatish: xato aksiyani to'xtatish, qaytarish va tuzatish; noto'g'ri manzilda o'zimizning sahifa | F39, F40 | ~1 soat (haqiqiy) |
| 5.2 | Xarita va qidiruv: xato yozilgan nomga o'xshash do'kon taklifi; bo'limning hamma do'koni xaritada | F11, F37 | tayyor, PR da |
| 5.3 | Sayt ko'rinishi: ulashilgan havolada rasm va tavsif, structured data (jonli, PR #31, 2026-12-26); katta shriftda yon tomonga surilmaslik; sahifa buzilganda o'zimizning xabar (jonli, PR #33, 2026-12-26) | N7, N9, N10 | ~40 daqiqa |
| 5.4 | Bot: butun gapdan do'kon topish; do'konchiga natija xabari; do'konchi o'z aksiyasini bekor qilishi (jonli, PR #34, 2026-12-26) | F25, F35 | ~40 daqiqa |
| 5.5 | Panelda rasm yuklash: banner va do'kon rasmi. 5.2 dan oldin qilindi, chunki F36 Must (dasturchi, 2026-12-25) | F36 | jonli, PR #26 |
| 5.6 | Himoya: panel sessiyasi va parol almashtirish, cheklovlar, xatolarni kuzatish, kunlik nusxa, oxirida mustaqil ko'rik | N4, N5, N13, N14 | ~1 soat |
| 5.7 | Hujjatlar va release 0.6.0: admin uchun qo'llanma ([QOLLANMA.md](QOLLANMA.md), tayyor, PR #31, 2026-12-26), iPhone sinovi (dasturchi) | N8, N11 | ~30 daqiqa |
| 5.8 | Vaqt qolsa: 2FA, telefondagi ilova kodi (Supabase TOTP), telefon yo'qolganda tiklash yo'li | N18 | ~40 daqiqa |

5.2–5.8 vaqti 5.1 ga qarab taxmin qilindi, dasturchining telefonda tekshirishi kirmaydi.

### 5.3a — Ichki sahifalar yangi ko'rinishda (reja tasdiqlandi 2026-12-25, jonli 2026-12-26, PR #29)
**Maqsad:** bosh sahifadan o'tgan odam boshqa saytga tushib qolgandek bo'lmasin.

| Qadam | Sahifa | Nima o'zgaradi |
|---|---|---|
| 0 | Ruscha bosh sahifa | Kirill shrifti kech kelganda ravoq siljimasin (CLS 0.112, me'yor 0.1 gacha) |
| 1 | Do'kon | Tepasi to'q zumrad, ravoqda do'konning o'z fotosi, yonida nomi, joyi va ish vaqti. Alohida kichik foto olib tashlanadi, joyi shu bilan tejaladi |
| 2 | Xarita va bo'lim xaritasi | Tepasi to'q va past, fotosiz: xarita birinchi ekranda qoladi. Chizma och fonda qoladi, qavat tugmalari yangi uslubda, telefonda nomlar kamida 12 px |
| 3 | Qidiruv, aksiyalar, bo'lim ro'yxati | Qidiruv maydoni to'q tepada; kartalarda kichik ravoqli foto; foizi yo'q aksiyada sovg'a belgisi. Maxfiylik sahifasida faqat tepasi |

**Tegilmaydi:** qidiruv mantig'i, xaritani kattalashtirish va bosish, qizil belgi, qo'ng'iroq, Telegram va ulashish tugmalari, manzillar (URL), matnlar, statistika, panel, bot, baza.
**Tayyor:** 360x640 da 12 ta do'konning hammasida xarita birinchi ekranga sig'adi (hozirgi talab); 360 va 1280 px, ikkala til; kontrast kamida 4.5; JavaScript'siz ishlaydi; eski brauzer tekshiruvlari o'tadi; tezlik 3 ta o'lchov medianasi: kamida 90 va 2.5 soniyagacha.
**Qaror (dasturchi):** xarita chizmasi och fonda qoladi: nomlar yaxshi o'qiladi, qizil belgi aniq ko'rinadi.

### 5.8 — 2FA (tayyor va jonli 2026-12-26, PR #35)
**Maqsad:** parol o'g'irlansa ham begona odam panelga kira olmasin, lekin admin o'zi qulflanib qolmasin.
**Qanday ishlaydi:** paroldan keyin telefondagi ilova (Google Authenticator kabi) ko'rsatgan 6 xonali kod so'raladi. Supabase TOTP, bepul ([manba](https://supabase.com/docs/guides/auth/auth-mfa), 2026-12-26).

**Admin qulflanib qolmasligi uchun:**
1. **Avval chiqish yo'li, keyin qulf.** Birinchi bo'lib favqulodda skript yoziladi: `scripts/reset-2fa.mjs`. U dasturchi kompyuteridan, `.env.local` dagi maxfiy kalit bilan bitta xodimning 2FA'sini o'chiradi (`auth.admin.mfa.deleteFactor`). Sinov xodimida sinalmaguncha 2FA yoqilmaydi.
2. **Majburiy emas, asta-sekin.** Kod faqat 2FA'ni o'zi ulagan xodimdan so'raladi, qolganlar avvalgidek kiradi. Ulash birinchi to'g'ri kod kiritilgandan keyingina kuchga kiradi.
3. **Ikkita qurilma.** Superadmin kodni ikki joyga ulaydi (telefon va zaxira qurilma), panel ikkinchisi yo'qligini eslatib turadi. Sababi: hujjatda Supabase'ning tayyor zaxira kodlari topilmadi.
4. **Ikkinchi superadmin.** Biri telefonini yo'qotsa, ikkinchisi uning 2FA'sini "Kirish huquqlari" sahifasidan o'chiradi. O'zinikini o'chira olmaydi, bu jurnalga yoziladi.
5. **Oxirgi yo'l:** Supabase hisobi. U yo'qolsa, skript ham yordam bermaydi, shuning uchun uning o'z paroli va 2FA'si alohida saqlanadi.

**Qadamlar (har biri alohida commit):** skript va sinovi → ulash sahifasi → kirishda kod so'rash va urinishlar cheklovi → tekshiruv `lib/auth.ts` da va bazada (`is_staff`, `is_superadmin`: 2FA ulangan bo'lsa, faqat kod kiritilgan sessiya, `aal2`) → mustaqil xavfsizlik ko'rigi → `DEPLOY.md` ga tiklash yo'li.
**Xavfli joyi:** bazadagi qoida. Xato bo'lsa hamma xodim qulflanadi, shuning uchun u avval lokal bazada sinaladi va orqaga qaytaruvchi SQL oldindan tayyorlanadi.
**Dasturchi hal qildi (2026-12-26):** 2FA majburiy emas; ikkinchi superadmin hozircha yo'q, favqulodda skript yetadi.
**Rejadan farqi (3-band):** ikkinchi qurilma alohida ulanmaydi, o'sha QR kod ikkala qurilmada skanerlanadi. Shuning uchun panel "zaxira yo'q" deb eslata olmaydi, faqat ulash paytida aytadi.

**Tayyor deb hisoblanadi (Definition of Done):**
- [x] 5.1: testlar o'tdi (229 ta va brauzerda 360 va 1280 px), dasturchi preview'ni kompyuterda tekshirdi (2026-12-25, PR #25). Haqiqiy telefonda hali ko'rilmagan, `TODOS.md` da
- [ ] 5.2–5.7: har vazifa test bilan, 360 va 1280 px da tekshirilgan
- [x] 2FA: ulangan admin kodsiz panelga kira olmaydi va ma'lumotni o'zgartira olmaydi; telefon yo'qolganda tiklash yo'li yozilgan va lokal bazada sinalgan. Jonli saytda dasturchi parol va kod bilan kirdi (2026-12-26, PR #35)
- [x] VERSION = 0.6.0, CHANGELOG yozildi, `git tag -a v0.6.0` (2026-12-26). 5.3 ning qolgani, 5.4, 5.6, 5.7 (qo'llanma) va 5.8 bu relizga kirmadi, `TODOS.md` da
- [x] VERSION = 0.7.0, CHANGELOG yozildi, `git tag -a v0.7.0` (2026-12-26): 5.3 (asosiy qismi), 5.4, 5.7 (qo'llanma) va 5.8. Qolgani, jumladan 5.6, `TODOS.md` da

## Yakun · 2026-12-25 kechqurun
| Vazifa | Soat |
|---|---|
| 3 kishi bilan sinov (M1) va natijasi | 1.5 |
| `docs/DEPLOY.md`, qaytarish (rollback) bilan | 1 |
| README skrinshotlari | 1 |
| Topilgan xatolarni tuzatish | 2.5 |
