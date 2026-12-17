# Research

> Faza 2. Har bir fakt manba havolasi va tekshirilgan sana bilan. Faktlar va fikrlar alohida.

- **Sana:** 2026-12-17
- **Holat:** 1-bo'lim tayyor, 2–5 bo'limlar hali boshlanmagan

## 1. O'xshash loyihalar

**Qanday tekshirildi:** AI 6 ta savdo markazi saytini 2026-12-17 da telefon o'lchamidagi (412 px) brauzerda ochdi va qidiruviga bir xil turdagi so'rovlar yozdi.
Bu kompyuterdagi taqlid, haqiqiy telefon emas. Haqiqiy qurilmadagi kuzatuv 1.3 da alohida.

### 1.1. Qidiruv sinovi (fakt)
| Sayt | To'g'ri nom | Boshqa alifboda | Xato yozilgan nom | Bo'lim so'zi |
|---|---|---|---|---|
| [Tashkent City Mall](https://tcmall.uz/ru/search) | ✅ `zara` | ❌ `зара` | ❌ `zarra` | ❌ `обувь`, `poyabzal` |
| [Compass](https://compassmall.uz/?s=zara) (Toshkent) | ❌ `zara`: 500 xato | sinalmadi | sinalmadi | ❌ `обувь`: 500 xato |
| [Dostyk Plaza](https://dostykplaza.kz/stores/) (Almati), xaritadagi qidiruv | ✅ `zara` | ✅ `зара` | ✅ `zarra` | ✅ `обувь` |
| [MEGA Belaya Dacha](https://mega.ru/scheme/belaya_dacha/) (Moskva), xaritadagi qidiruv | ✅ `золотое яблоко` | ❌ `zolotoe` | ❌ `золотое яблако` | ✅ `обувь` |
| [Aviapark](https://aviapark.com/map) (Moskva) | ✅ `lime` | ✅ `лайм` | ✅ `золотое яблако` | ✅ `обувь` |
| [Dubai Mall](https://thedubaimall.com/en/store-directory) | ✅ `zara` | ❌ `زارا` | ❌ `zarra` | ✅ `shoes` |

Qidiruvi ishlagan 5 saytdan 3 tasi boshqa alifbodagi va xato yozilgan nomni topmadi.

### 1.2. Har bir sayt (fakt)
| Sayt | Bo'limlar | Nimasi yaxshi | Nimasi yomon |
|---|---|---|---|
| [Tashkent City Mall](https://tcmall.uz/uz) | Bosh sahifada katta kartochkalar, ichida qavat va bo'lim filtri | Har do'konda "Xaritada" havolasi bor, [xarita](https://tcmall.uz/ru/scheme?location=s241) kerakli qavatni ochib, do'konni ajratadi. Tillar: o'zbek, rus, ingliz | Bosh sahifada qidiruv maydoni yo'q, faqat ikonka. Xarita to'liq ko'ringanda do'kon nomlari juda mayda |
| [Compass](https://compassmall.uz/) | Bosh sahifada 4 ta katta tugma | Tugmalar yirik va tushunarli | [Ro'yxatdagi](https://compassmall.uz/all-stores/) 46 do'konning hammasida qavat o'rnida `acf/field_…` degan texnik yozuv. LC Waikiki sahifasidan ochilgan xarita uni ajratib ko'rsatmadi. O'zbekcha til topilmadi |
| [Dostyk Plaza](https://dostykplaza.kz/) | Alohida bo'limlar sahifasi ko'rilmadi | Tayyor 2GIS xaritasi, qidiruvi hamma so'rovni tushundi | Telefonda [do'kon kartasi](https://dostykplaza.kz/scheme.php?firmId=9429940001616410) xaritani yopib qo'yadi. "обувь" natijasining boshida reklama. O'zbekcha yo'q (rus, qozoq, ingliz) |
| [MEGA Belaya Dacha](https://mega.ru/belaya_dacha/) | 10 dan ortiq bo'lim | [Do'kon sahifasida](https://mega.ru/shops/71037/belaya_dacha/) qavat, telefon va ish vaqti bor | Birinchi kirganda reklama, cookie va shahar tanlash oynalari ekranni to'sadi. Telefonda xarita yozuvlari ustma-ust |
| [Aviapark](https://aviapark.com/) | 5 ta katta bo'lim, har birida kichiklari | Xarita va qidiruv bosh sahifada. [Do'kon](https://aviapark.com/ecco?levelCode=1) o'rtada, belgi bilan ajralgan, kartasi pastda. ECCO sahifasida joy so'z bilan ham yozilgan | "обувь" natijasida kimyoviy tozalash ham chiqdi. Cookie oynasi ekranning yarmini yopadi. Joy so'z bilan LIMÉ va Befree sahifasida yo'q |
| [Dubai Mall](https://thedubaimall.com/en/store-directory) | Ro'yxatdan tanlanadi | [Do'kon sahifasida](https://thedubaimall.com/en/shop/zara) qavat va yaqin parkovka yozilgan | Hech narsa topilmasa, "New updates will be posted soon" deydi. Bosh sahifada ilovaga chorlaydi |

### 1.3. Dasturchining kuzatuvi
> Dasturchi saytlarni 2026-12-17 da **bitta telefon va bitta noutbukda** ko'rdi. Bu shaxsiy kuzatuv, o'lchov emas.

- **Tashkent City Mall:** qolganlaridan yaxshiroq, dizayni eng yoqqani shu. Kamchiligi: telefonda yozuvlar ustma-ust chiqqan, biroz qotadi va sekinroq. Sababi telefonning o'zida bo'lishi ham mumkin.
- **Dostyk Plaza (Almati):** umuman yaxshi, lekin o'zbek tili yo'q.
- **Dubai Mall:** tez ochiladi, kuttirmaydi.

**Bizga nima kerak:**
1. **Yozuvlar ustma-ust chiqmasin.** Har ekranni tor telefonda ikkala tilda tekshiramiz (F4, N7).
2. **Oddiy telefonda ham qotmasin va kuttirmasin** (M2, N1).
3. **Dizaynda Tashkent City Mall'dan o'rnak olamiz**, o'zbek tili esa boshidan bo'ladi (F4).

### 1.4. Kuzatuvni AI qayta tekshirdi (fakt)
- **Ustma-ust yozuv tasdiqlandi.** 320 px ekranda [o'zbekcha do'konlar sahifasida](https://tcmall.uz/uz/catalog/shops) "Ro'yxat" va "Alifbo tartibida" ustma-ust tushdi, til tugmasi ekrandan chiqib ketdi. 360 px da til tugmasi yarim kesildi. 412 px da bu muammo ko'rinmadi.
- **Sekinlik faqat dasturchining telefonida emas.** Sekin telefon va sekin internet taqlid qilindi (protsessor 4 baravar sekin, 1.6 Mbit/s), har sahifa 3 marta ochildi:

| Sahifa | Eng katta element chiqqan vaqt (LCP), soniya | O'rtachasi (mediana) |
|---|---|---|
| Tashkent City Mall, bosh sahifa | 9.8 · 13.8 · 21.0 | 13.8 |
| Tashkent City Mall, xarita | 6.4 · 9.9 · 11.7 | 9.9 |
| Dubai Mall, bosh sahifa | 4.0 · 8.7 · 12.3 | 8.7 |

Sonlar bir-biridan ancha farq qiladi, shuning uchun ular taxminiy. Aniq telefondagi sababni bu o'lchov isbotlamaydi.

### 1.5. Tekshirilmagan
- Dubai Mall [xaritasi](https://thedubaimall.com/en/map): AI ga "Request forbidden" xatosi chiqdi.
- Aviapark'dagi "Маршрут" tugmasi va Dostyk Plaza'ning sayt tepasidagi qidiruvi.
- iPhone'dagi ko'rinish.
- Next Mall: `nextmall.uz` manzili topilmadi.

### 1.6. Xulosa (AI fikri)
- **Qidiruvda yutishimiz mumkin.** Tashkent City Mall'da o'zbek tili, xarita va filtr bor, lekin qidiruvi faqat aniq yozilgan nomni topdi. Shu sabab F7 kengaydi, F11 Should bo'ldi.
- **Xarita uchun eng yaxshi namuna Aviapark:** do'kon o'rtada va ajralgan, kartasi xaritani yopmaydi (F13).
- **Qidiruv maydoni bosh sahifada ochiq tursin** (F1), birinchi ekranda reklama oynasi bo'lmasin.
- **Joyni so'z bilan aytish (F16) faqat hamma do'konda to'ldirilsa foydali.** Aviapark'da u ba'zi do'konlarda yo'q edi.

## 2. Qiyin qismlar va ularni hal qilish usullari
<Masalan: interaktiv xarita — SVG, canvas, tayyor kutubxona... har biri manba bilan.>

## 3. Stack va vositalar
| Variant | Afzalligi | Kamchiligi | Narx / bepul limit | Manba |
|---|---|---|---|---|

## 4. AI modellar / API lar (kerak bo'lsa)
| Model / API | Nima uchun | Narx | Cheklov | Manba |
|---|---|---|---|---|

## 5. Tavsiya (fikr)
<Nima tavsiya qilinadi va nega. Bu bo'lim fakt emas, xulosa.>

## Manbalar
- [Tashkent City Mall](https://tcmall.uz/uz) — tekshirildi 2026-12-17
- [Compass Mall](https://compassmall.uz/) — tekshirildi 2026-12-17
- [Dostyk Plaza](https://dostykplaza.kz/) — tekshirildi 2026-12-17
- [MEGA Belaya Dacha](https://mega.ru/belaya_dacha/) — tekshirildi 2026-12-17
- [Aviapark](https://aviapark.com/) — tekshirildi 2026-12-17
- [Dubai Mall](https://thedubaimall.com/en) — tekshirildi 2026-12-17
