# Research

> Faza 2. Har bir fakt manba havolasi va tekshirilgan sana bilan. Faktlar va fikrlar alohida.

- **Sana:** 2026-12-18
- **Holat:** 1–5 bo'limlar tayyor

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

## 2. Qiyin qismlar

### 2.1. Shaxsiy ma'lumotlar qonuni (fakt, tekshirildi 2026-12-18)
- **Server O'zbekistonda bo'lishi shart emas.** 2026-03-27 dan kuchga kirgan [ZRU-1125](https://lex.uz/ru/docs/8104580) 27-1-moddani o'zgartirdi. Endi faqat 3 xil ma'lumot O'zbekistonda saqlanishi shart: biometrik, genetik va O'zbekistondagi telekom operatorlari abonentlarining ma'lumoti.
- **Qolgan ma'lumot chet elda saqlanishi mumkin**, agar 3 shartdan biri bajarilsa: davlat "adekvat" ro'yxatida; standart shartnoma shartlari ishlatiladi; ro'yxatdagi xalqaro standartga amal qilinadi.
- **Ro'yxat:** Vazirlar Mahkamasi 2026-07-29 da 49 davlatni tasdiqladi. Hamma EI davlatlari (Germaniya ham) bor. AQSh faqat EU–US Data Privacy Framework'dagi kompaniyalar uchun. BAA, Qozog'iston va Hindiston yo'q ([UzNews](https://www.uznews.uz/ru/news/111737), [Kun.uz](https://kun.uz/en/news/2026/08/04/uzbekistan-approves-49-countries-for-simplified-personal-data-transfers)). Qaror raqami (415) faqat [Bond Stone](https://bondstonelaw.com/data-protection-compliance-in-uzbekistan/) da yozilgan.
- **Shaxsiy ma'lumot nima** (4-modda): aniq odamga tegishli yoki uni aniqlashga imkon beradigan ma'lumot ([qonun matni](https://lex.uz/ru/docs/4396419)).
- **Davlat reestri:** 20-modda endi faqat O'zbekistonda saqlanishi shart bo'lgan bazalarni ro'yxatdan o'tkazishni talab qiladi. Bizga kerak emas.
- **Chet elga uzatish** (15-modda): adekvat davlatga uzatish uchun rozilik shart emas. Lekin odam ma'lumoti qayerda ekanini bilishga haqli (22-modda), shuning uchun maxfiylik sahifasida yoziladi.
- **Rozilik** (21-modda): isbotlab bo'ladigan har qanday shaklda. Masalan, botdagi "Roziman" tugmasi va bosilgan vaqt.
- **Saqlash muddati** (10, 17-moddalar): maqsadga erishilguncha. Rozilik qaytarib olinsa, ma'lumot o'chiriladi.
- **Sizib chiqsa:** chet elga uzatilgan ma'lumot bo'yicha 24 soatda xabar, 72 soatda tafsilot beriladi (UzNews, Bond Stone).
- **Loyiha:** IIV buyrug'i loyihasi telefon, email, onlayn akkaunt va IP manzilni shaxsiy ma'lumot deb aniq sanaydi. Muhokama 2026-12-25 gacha, hali qabul qilinmagan ([Kun.uz](https://kun.uz/en/news/2026/12/16/uzbekistan-plans-to-classify-private-messages-income-and-gps-data-as-personal-information-65148)).

| Bizdagi ma'lumot | Shaxsiymi | Nima qilamiz |
|---|---|---|
| Admin: ism, email, parol xeshi | Ha | Bazada, Frankfurt'da |
| Admin amallari jurnali (F30), IP manzil | Ha | Faqat kerakli muddat saqlanadi |
| Do'konchi: ism, Telegram ID (telefon yig'ilmaydi, `decisions.md` 2026-12-21) | Ha | Bot avval rozilik so'raydi, huquq olinganda o'chiriladi |
| Do'kon nomi, qavati, ish vaqti, aksiyalar | Yo'q | |
| Do'konning saytdagi telefoni | Odamning shaxsiy raqami bo'lsa, ha | Do'konning ish raqami afzal |
| Xaridor | Yig'ilmaydi (N16) | Analitikada IP saqlanmaydi |

**Tekshirilmagan:**
- Telefon raqami "telekom abonenti ma'lumoti"ga kirmaydi degan xulosa AI ning o'qishi: qonunda aniq ro'yxat yo'q.
- Qarorning lex.uz dagi asl matni o'qilmadi, faqat yangiliklar.
- AI yurist emas. Rozilik matnini kim tasdiqlashi ochiq qoladi (savol 32).

### 2.2. Tezlik: 2.5 soniya qayerdan olingan (fakt)
- **2.5 soniya Google'ning LCP chegarasi:** 2.5 s gacha "yaxshi", 4 s dan ko'p "yomon" ([web.dev](https://web.dev/articles/lcp)).
- **Har bir ochilish uchun emas.** Sahifa ochilishlarining 75 foizi (p75) shu vaqtga sig'ishi kerak, telefon va kompyuter alohida o'lchanadi. Bu qonun emas, sanoat mezoni.
- **O'zbekistonda mobil internet:** Ookla bo'yicha o'rtacha 65.27 Mbit/s, 2026-yil avgust ([gov.uz](https://gov.uz/en/digital/news/view/220126)). Opensignal'da Ucell o'rtacha 22.9 Mbit/s, 2026-yil mart ([Opensignal](https://insights.opensignal.com/reports/2026/03/uzbekistan/mobile-network-experience)). speedof.me'da hamma ulanishlar medianasi 14 Mbit/s ([speedof.me](https://speedof.me/internet-speed/uzbekistan)).
- **Bizning sinovimiz qattiqroq:** 1.6 Mbit/s va 4 baravar sekin protsessor (1.4-bo'lim). Unda o'tsak, oddiy telefonda ham o'tamiz. Markaz ichidagi signal noma'lum (savol 9).
- **Server uzoqligi:** Vercel'ning hisoblash regionlari ro'yxatida Markaziy Osiyo yo'q ([Vercel regions](https://vercel.com/docs/regions)). Eng yaqini Frankfurt (fra1) yoki Mumbai (bom1) bo'lishi mumkin: bu AI xulosasi, kechikish o'lchanmadi.

**Xulosa:** N1 qoladi, aniqroq yoziladi: telefonda LCP ≤ 2.5 s, ochilishlarning 75 foizida. Hozir Lighthouse mobil rejimida 3 marta o'lchab, medianasini olamiz. Deploy'dan keyin telefonda haqiqiy internetda o'lchaymiz.

### 2.3. Yuklama: nechta odam va nechta so'rov (hisob)
**Taxminlar (ASSUMPTION):** bir vaqtda 50 kishi (savol 33). Bitta tashrif 3 daqiqa va 5 sahifa. Birinchi sahifa 20 ta so'rov va 600 KB, keyingi har biri 4 ta so'rov va 100 KB. Demak bitta tashrif 36 ta so'rov va ~1 MB.

**Eng band soat:** 50 kishi ÷ 3 daqiqa = soatiga 1 000 tashrif. Bu soniyasiga ~1.4 sahifa va ~10 ta so'rov. 10 daqiqada 500 kishi kelsa ham ~30 so'rov/s bo'ladi. Bu tezlik hech bir xizmat uchun muammo emas.

**Muammo oylik limitlarda** (oy 30 kun):

| Kuniga tashrif | CDN so'rovi (Vercel: 1M) | Trafik (Vercel: 100 GB) | Funksiya: kesh bilan / keshsiz (Vercel: 1M) |
|---|---|---|---|
| 500 | 0.54M ✅ | 15 GB ✅ | 0.03M / 0.23M ✅ |
| 2 000 | 2.16M ❌ | 59 GB ✅ | 0.12M / 0.90M ⚠️ |
| 6 000 | 6.48M ❌ | 176 GB ❌ | 0.36M / 2.7M ❌ |

- **CDN** sahifa va rasmlarni odamga yaqin serverdan beradi, **funksiya** so'rov kelganda ishlaydigan kod. "Kesh bilan" degani sahifa oldindan tayyor turadi va har tashrifda faqat 1–2 ta funksiya ishlaydi. "Keshsiz" degani har sahifa qaytadan yasaladi.
- **Vercel bepul tarifi kuniga ~900 tashrifgacha yetadi** (1M ÷ 36 ÷ 30). Birinchi bo'lib CDN so'rovlari tugaydi.
- **Neon tuzog'i:** baza 5 daqiqa so'rovsiz qolsagina uxlaydi. So'rov tez-tez kelsa, u kun bo'yi uyg'oq. Kuniga 24 soat 0.25 CU da ishlasa, oyiga 180 CU-soat ketadi, limit 100. Bu holda baza **17-kuni oy oxirigacha to'xtaydi**. Faqat 12 soat ishlasa ham 90 CU-soat, ya'ni chegaraga yaqin.
- **Dasturchining tajribasi:** universitet dars jadvali platformasida talabalar va o'qituvchilar o'z jadvalini ko'rardi. Neon limiti tugagan, joy yetarli edi, qaysi limit tugagani esda yo'q. AI taxmini: odamlar kun bo'yi kirgani uchun baza uxlamagan va compute soatlari tugagan. Buni endi tekshirib bo'lmaydi.
- **Supabase'da bu tuzoq yo'q** (CU-soat limiti yo'q), lekin uning tuzoqlari boshqa: oyiga 5 GB egress va 500 MB baza. Rasmlar Supabase'dan to'g'ridan-to'g'ri berilsa, egress tez tugaydi. Analitikani har bir bosish uchun alohida yozuv qilib saqlasak, kuniga 2 000 tashrifda 500 MB ~6 oyda to'ladi.

**Arxitektura uchun xulosa (Phase 3 da hal qilinadi):**
1. Sahifalar keshdan beriladi va admin biror narsani o'zgartirganda yangilanadi. Shunda baza har tashrifda ishlamaydi.
2. Qidiruv telefonda, do'konlarning kichik ro'yxati ustida ishlaydi.
3. Analitika bitta tashrifdan bitta so'rov yuboradi, bazada esa kunlik sonlar saqlanadi.

### 2.4. Xarita: SVG yoki kutubxona (fakt, tekshirildi 2026-12-18)
Kerak bo'lgani: 2 qavat (F12), do'konni ajratib ko'rsatish (F13), bosilsa do'kon sahifasi ochiladi (F14), barmoq bilan kattalashtirish (F15), bo'limni xaritada ko'rsatish (F37). Xarita sahifasi ham 2.5 soniyaga sig'ishi kerak (N1).

| Usul | Qanday ishlaydi | Hajmi (gzip) | Afzalligi | Kamchiligi | Manba |
|---|---|---|---|---|---|
| **SVG + react-zoom-pan-pinch** | Qavat rejasi SVG fayl, har do'kon unda alohida shakl (`id` bilan). Kattalashtirishni kichik kutubxona qiladi | ~12.4 KB | Eng yengil. Xarita sahifa bilan birga serverdan keladi. Rang berish va bosish oddiy React kodi | Qavat rejasini SVG qilib o'zimiz chizamiz | [react-zoom-pan-pinch](https://github.com/ajuhos/react-zoom-pan-pinch), [depscope](https://depscope.dev/pkg/npm/react-zoom-pan-pinch) |
| Leaflet + `CRS.Simple` | Geografik xarita kutubxonasi, rasm yoki SVG ustida ishlaydi | ~42 KB (Leaflet'ning o'z da'vosi) | Barmoq bilan kattalashtirish tayyor, plaginlar ko'p | Koordinatalar `[y, x]` tartibida, `minZoom` manfiy. Next.js serverida ishlamaydi (`window is not defined`), shuning uchun xarita JS yuklangandan keyin chiqadi | [Leaflet](https://leafletjs.com/), [CRS.Simple](https://leafletjs.com/examples/crs-simple/), [OpenReplay](https://blog.openreplay.com/window-is-not-defined-ssr/) |
| MapLibre GL | Vektor xaritalar, WebGL | ~205–268 KB | 3D, aylantirish, murakkab uslub | Bizga ortiqcha va og'ir | [MapTiler benchmark](https://labs.maptiler.com/sdk-benchmarks/), [depscope](https://mcp.depscope.dev/pkg/npm/maplibre-gl) |
| Mappedin (tayyor servis) | Xaritani ularning muharririda chizasiz | | Muharrir va navigatsiya tayyor | Bepul tarifda SDK yo'q. Pro tarif ~$165 / xarita / oy (uchinchi tomon manbasi) | [Mappedin SDK](https://mappedin.com/sdk), [Fitgap](https://us.fitgap.com/products/003301/mappedin) |
| 2GIS qavatlar vidjeti | 2GIS'dagi bino rejasini ko'rsatadi | | Dostyk Plaza shuni ishlatadi (1.2) | Markaz 2GIS'da qavat rejasi bilan bo'lishi kerak. Toshkent markazlari bo'yicha tasdiq topilmadi, demo markaz esa o'ylab topilgan | [2GIS Floors](https://api.2gis.ru/doc/floors/en), [MapGL floors](https://docs.2gis.com/en/mapgl/examples/layers/floors) |

- **Tashkent City Mall sayti ham Next.js'da qurilgan:** sahifa kodida `/_next/static` fayllari bor. Uning xaritasi qanday chizilgani aniqlanmadi.
- **Bir nechta kutubxona o'rtasidagi tezlik farqi** 5 000 tagacha element bo'lganda ~60 ms (2025-yilgi tadqiqot, [ICA](https://ica-abs.copernicus.org/articles/10/14/2025/ica-abs-10-14-2025.pdf)). Bizda 10–15 ta do'kon bor, shuning uchun hal qiluvchi omil chizish tezligi emas, yuklanadigan hajm.

**Xulosa (AI fikri):** SVG + react-zoom-pan-pinch. U eng yengil va xarita JS'ni kutmasdan chiqadi. F13, F14 va F37 SVG shaklini bo'yash va bosishdan iborat. Admin do'konni joyga biriktirishi (F28) ro'yxatdan shakl `id` sini tanlash bo'ladi. Sinovda kattalashtirish noqulay chiqsa, Leaflet'ga o'tamiz.

**Tekshirilmagan:** react-zoom-pan-pinch'ning oxirgi versiyasi hajmi (12.4 KB 4.0.3 versiyaga tegishli); haqiqiy telefonda kattalashtirish qanchalik qulayligi.

## 3. Stack va vositalar

### 3.1. Bepul hosting va baza (fakt, tekshirildi 2026-12-18)
| Xizmat | Uxlaydimi | Bepul limit | Muammo | Manba |
|---|---|---|---|---|
| Vercel Hobby | Statik sahifalar uxlamaydi | Oyiga 1M CDN so'rov, 100 GB trafik, 1M funksiya, 4 soat CPU, 5 000 rasm o'zgartirish | 3.2 ga qarang | [Hobby](https://vercel.com/docs/plans/hobby) |
| Cloudflare Pages / Workers | Uxlamaydi | Statik so'rov va trafik cheksiz. Kod bilan ishlaydigan so'rov kuniga 100 000, CPU 10 ms | Dasturchi ishlatmagan. Next.js uchun qo'shimcha adapter kerak. Tijorat sharti tekshirilmadi | [Limits](https://developers.cloudflare.com/workers/platform/limits/), [Static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) |
| Render Free | 15 daqiqa so'rov bo'lmasa uxlaydi, uyg'onishi ~1 daqiqa | Bepul Postgres 30 kundan keyin o'chadi | Sayt va bot uchun yaramaydi | [Render](https://render.com/docs/free) |
| Railway, Fly.io, Koyeb | Railway va Fly.io'da bepul tarif yo'q, Koyeb uxlaydi | | Faqat blog manbalari | [Sharh](https://flaviocopes.com/hosting-free-tiers/) |
| Supabase Free (baza) | Uxlamaydi. 7 kun hech kim kirmasa to'xtaydi | 500 MB baza, 5 GB egress (+5 GB keshlangan), 1 GB fayl, 60 ta to'g'ridan-to'g'ri ulanish va pooler orqali 200 ta | Zaxira nusxa yo'q | [Pricing](https://supabase.com/pricing), [Compute](https://supabase.com/docs/guides/platform/compute-and-disk) |
| Neon Free (baza) | 5 daqiqa so'rov bo'lmasa uxlaydi, uyg'onishi bir necha yuz ms | Oyiga 100 CU-soat, 1 GB, 5 GB egress | CU-soat tugasa, baza oy oxirigacha to'xtaydi | [Plans](https://neon.com/docs/introduction/plans), [Latency](https://neon.com/docs/connect/connection-latency) |
| O'zbekistondagi VPS | Uxlamaydi | Pullik: Servercore 2 vCPU / 4 GB oyiga ~293 000 so'm (narx sanasi noma'lum) | Qonun endi talab qilmaydi. Serverni o'zimiz boshqaramiz | [hostbor](https://hostbor.com/best-vps-in-uzbekistan/) |

**Egress** bazadan tashqariga chiqqan ma'lumot hajmi. **CU-soat** baza kompyuteri ishlagan soatlar.

### 3.2. Vercel cheklovlari (fakt)
- **Faqat shaxsiy va notijorat foydalanish uchun** ([Terms](https://vercel.com/legal/terms)). Haqiqiy markaz sayti tijorat hisoblanadi. Pro tarifda har bir dasturchi o'rni oyiga $20.
- **Limit oshsa, o'sha imkoniyat to'xtaydi** va 30 kun o'tmaguncha ishlamaydi. U o'zi qayta yoqilmaydi ([Fair use](https://vercel.com/docs/limits/fair-use-guidelines)). Hobby tarifida ortiqcha foydalanish uchun pul to'lab davom ettirish imkoni yo'q.
- **Funksiyalar standart holatda AQShda (iad1) ishlaydi.** Bazaga yaqin bo'lishi uchun fra1 ni qo'lda tanlash kerak ([Regions](https://vercel.com/docs/regions)).
- **Cron kuniga 1 marta** ishlaydi ([Cron](https://vercel.com/docs/cron-jobs/usage-and-pricing)). **Loglar 1 soat** saqlanadi.
- **Doimiy ishlaydigan dastur yo'q:** bot faqat webhook bilan ishlaydi.

### 3.3. Stack variantlari
| Variant | Afzalligi | Kamchiligi | Narx / bepul limit | Manba |
|---|---|---|---|---|
| **A. Next.js + Supabase, Vercel'da**; bot ham Next.js ichida, webhook bilan | Dasturchi ikkalasini ishlatgan. Bitta kod va bitta deploy. Admin login va rasm saqlash tayyor. CU-soat tuzog'i yo'q | Vercel Hobby tijorat uchun emas. Supabase'da zaxira nusxa yo'q. Bot Python'da emas, TypeScript'da bo'ladi | Kuniga ~900 tashrifgacha bepul. Keyin Vercel Pro (har o'rin $20) + Supabase Pro ($25) | 3.1, 3.2 |
| B. Next.js (Vercel) + FastAPI + Neon; bot Python'da | Dasturchining eng katta loyihasi shu stackda | 2 ta ilova, ular orasida API va CORS. Ish ikki baravar ko'p. Neon'ning CU-soat tuzog'i. FastAPI uchun bepul va uxlamaydigan joy faqat Vercel funksiyalari | Neon: oyiga 100 CU-soat | 2.3, 3.1 |
| C. Next.js (Cloudflare) + Supabase | Statik trafik cheksiz bepul | Dasturchi Cloudflare'ni ishlatmagan, Next.js uchun adapter kerak. 10 ms CPU limiti | Kuniga 100 000 dinamik so'rov | 3.1 |

## 4. AI modellar / API lar
0.1–0.4 da AI modeli ishlatilmaydi. Yagona tashqi API bu Telegram Bot API.

| API | Nima uchun | Narx | Cheklov | Manba |
|---|---|---|---|---|
| Telegram Bot API | Do'konchi aksiya yuboradi, xaridor do'kon qidiradi | Bepul | Webhook faqat 443, 80, 88, 8443 portlarida. Bitta chatga sekundiga ~1 xabar, ommaviy xabar sekundiga ~30 ta, guruhga daqiqasiga 20 ta | [Bots FAQ](https://core.telegram.org/bots/faq), [Webhooks](https://core.telegram.org/bots/webhooks) |

Bizga yetadi: ommaviy xabar yubormaymiz. Webhook uchun doimiy server kerak emas, har xabar bitta funksiya chaqiruvi bo'ladi.

## 5. Tavsiya (fikr)
**A variant: Next.js + Supabase, Vercel'da.** Baza Supabase'ning Frankfurt regionida (eu-central-1), funksiyalar fra1 da. Yakuniy qarorni dasturchi Phase 3 da qiladi.

**Nega:**
- Dasturchi bu ikki vositani ishlatgan va tushuntira oladi. 8 kunda eng kam ish shu variantda.
- Supabase'da Neon'dagi CU-soat tuzog'i yo'q.
- Frankfurt EI da, EI esa adekvat davlatlar ro'yxatida (2.1).

**Shartlar:**
- **Vercel Hobby'da faqat demo bo'ladi.** Haqiqiy ishga tushirish uchun oyiga taxminan $45 kerak: Vercel Pro'da har o'rin uchun $20 va Supabase Pro $25. Boshqa yo'l Cloudflare'ga o'tish. Buni buyurtmachi hal qiladi (savol 14).
- 2.3 dagi 3 ta arxitektura qoidasi bajarilmasa, bepul limitlar tez tugaydi.
- Supabase bepul tarifida zaxira nusxa yo'q, uni o'zimiz qilamiz (N5, Phase 3).
- Demo 7 kun ochilmasa, Supabase uni to'xtatadi. Uni dashboard'dan qayta yoqish kerak.
- Bot TypeScript'da (grammY) yoki Python'da (aiogram) bo'lishini Phase 3 da hal qilamiz.
- Xarita: SVG + react-zoom-pan-pinch (2.4).

## Manbalar
- [Tashkent City Mall](https://tcmall.uz/uz) — tekshirildi 2026-12-17
- [Compass Mall](https://compassmall.uz/) — tekshirildi 2026-12-17
- [Dostyk Plaza](https://dostykplaza.kz/) — tekshirildi 2026-12-17
- [MEGA Belaya Dacha](https://mega.ru/belaya_dacha/) — tekshirildi 2026-12-17
- [Aviapark](https://aviapark.com/) — tekshirildi 2026-12-17
- [Dubai Mall](https://thedubaimall.com/en) — tekshirildi 2026-12-17
- [ZRU-1125, lex.uz](https://lex.uz/ru/docs/8104580) — tekshirildi 2026-12-18
- [Shaxsga doir ma'lumotlar to'g'risida qonun, lex.uz](https://lex.uz/ru/docs/4396419) — tekshirildi 2026-12-18
- [UzNews: 49 davlat ro'yxati](https://www.uznews.uz/ru/news/111737) — tekshirildi 2026-12-18
- [Kun.uz: 49 davlat ro'yxati](https://kun.uz/en/news/2026/08/04/uzbekistan-approves-49-countries-for-simplified-personal-data-transfers) — tekshirildi 2026-12-18
- [Kun.uz: buyruq loyihasi](https://kun.uz/en/news/2026/12/16/uzbekistan-plans-to-classify-private-messages-income-and-gps-data-as-personal-information-65148) — tekshirildi 2026-12-18
- [Bond Stone: data protection](https://bondstonelaw.com/data-protection-compliance-in-uzbekistan/) — tekshirildi 2026-12-18
- [web.dev: LCP](https://web.dev/articles/lcp) — tekshirildi 2026-12-18
- [gov.uz: internet tezligi](https://gov.uz/en/digital/news/view/220126) — tekshirildi 2026-12-18
- [Opensignal: Uzbekistan](https://insights.opensignal.com/reports/2026/03/uzbekistan/mobile-network-experience) — tekshirildi 2026-12-18
- [speedof.me: Uzbekistan](https://speedof.me/internet-speed/uzbekistan) — tekshirildi 2026-12-18
- [Vercel Hobby](https://vercel.com/docs/plans/hobby) — tekshirildi 2026-12-18
- [Vercel fair use](https://vercel.com/docs/limits/fair-use-guidelines) — tekshirildi 2026-12-18
- [Vercel Terms](https://vercel.com/legal/terms) — tekshirildi 2026-12-18
- [Vercel regions](https://vercel.com/docs/regions) — tekshirildi 2026-12-18
- [Vercel cron](https://vercel.com/docs/cron-jobs/usage-and-pricing) — tekshirildi 2026-12-18
- [Neon plans](https://neon.com/docs/introduction/plans) — tekshirildi 2026-12-18
- [Neon connection latency](https://neon.com/docs/connect/connection-latency) — tekshirildi 2026-12-18
- [Supabase pricing](https://supabase.com/pricing) — tekshirildi 2026-12-18
- [Supabase compute](https://supabase.com/docs/guides/platform/compute-and-disk) — tekshirildi 2026-12-18
- [Supabase regions](https://supabase.com/docs/guides/platform/regions) — tekshirildi 2026-12-18
- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/) — tekshirildi 2026-12-18
- [Cloudflare static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) — tekshirildi 2026-12-18
- [Render free](https://render.com/docs/free) — tekshirildi 2026-12-18
- [Bepul tariflar sharhi (flaviocopes)](https://flaviocopes.com/hosting-free-tiers/) — tekshirildi 2026-12-18
- [hostbor: O'zbekistondagi VPS](https://hostbor.com/best-vps-in-uzbekistan/) — tekshirildi 2026-12-18
- [Telegram Bots FAQ](https://core.telegram.org/bots/faq) — tekshirildi 2026-12-18
- [Telegram webhooks](https://core.telegram.org/bots/webhooks) — tekshirildi 2026-12-18
- [react-zoom-pan-pinch](https://github.com/ajuhos/react-zoom-pan-pinch) — tekshirildi 2026-12-18
- [depscope: react-zoom-pan-pinch](https://depscope.dev/pkg/npm/react-zoom-pan-pinch) — tekshirildi 2026-12-18
- [Leaflet](https://leafletjs.com/) — tekshirildi 2026-12-18
- [Leaflet: non-geographical maps](https://leafletjs.com/examples/crs-simple/) — tekshirildi 2026-12-18
- [OpenReplay: window is not defined](https://blog.openreplay.com/window-is-not-defined-ssr/) — tekshirildi 2026-12-18
- [MapTiler SDK benchmarks](https://labs.maptiler.com/sdk-benchmarks/) — tekshirildi 2026-12-18
- [depscope: maplibre-gl](https://mcp.depscope.dev/pkg/npm/maplibre-gl) — tekshirildi 2026-12-18
- [Mappedin SDK](https://mappedin.com/sdk) — tekshirildi 2026-12-18
- [Fitgap: Mappedin](https://us.fitgap.com/products/003301/mappedin) — tekshirildi 2026-12-18
- [2GIS Floors widget](https://api.2gis.ru/doc/floors/en) — tekshirildi 2026-12-18
- [2GIS MapGL floors](https://docs.2gis.com/en/mapgl/examples/layers/floors) — tekshirildi 2026-12-18
- [ICA 2025: mapping libraries performance](https://ica-abs.copernicus.org/articles/10/14/2025/ica-abs-10-14-2025.pdf) — tekshirildi 2026-12-18
- [Tashkent City Mall: xarita sahifasi kodi](https://tcmall.uz/ru/scheme) — tekshirildi 2026-12-18
