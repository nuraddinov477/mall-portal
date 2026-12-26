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

## 2026-12-17 — O'lchanadigan talab (acceptance criteria)
- **Faza / stage:** 1 (Brainstorm)
- **Qaror / vaziyat:** "Sodda, lekin juda sodda emas" degan talab "3 kishi yordamsiz 1 daqiqada do'konni topadi" degan testga aylandi.
- **Nega:** Noaniq talabni har kim o'zicha tushunadi va ish tugaganini isbotlab bo'lmaydi. Odam soni, vaqt va vazifa yozilsa, natija "o'tdi" yoki "o'tmadi" bo'ladi.
- **Muqobil:** Dizaynni o'z didimiz bilan baholash. Tez, lekin saytni qilgan odam hamma narsa qayerdaligini biladi va qiyin joyni sezmaydi.
- **Tekshiruv savoli:** Kursdoshlaringiz 20 soniyada topsa-yu, ustozingiz topa olmasa, test o'tgan bo'ladimi? Nega?
- **Holat:** understood (2026-12-17: dasturchi "test o'tmaydi" deb to'g'ri javob berdi; sababini aytmadi, uni AI qo'shimcha qildi)

## 2026-12-17 — Bir xil ishlaydigan ekranlar (consistency)
- **Faza / stage:** 1 (Brainstorm)
- **Qaror / vaziyat:** Har bo'limda boshqa funksiya chiqishi o'rniga hamma bo'lim bir xil ishlaydi: ro'yxat → do'kon va xarita.
- **Nega:** Xaridor bitta yo'lni bir marta o'rganadi. Dasturchi ham har bo'lim uchun alohida emas, bitta umumiy ekran qiladi.
- **Muqobil:** Har bo'limga o'z funksiyasi (masalan, kiyimda o'lcham bo'yicha filtr). Mahsulotlar katalogi qo'shilganda foydali bo'lishi mumkin.
- **Tekshiruv savoli:** 7-bo'lim "Kafelar" qo'shilsa, nimani yangidan qilish kerak, nimani yo'q?
- **Holat:** needs review

## 2026-12-17 — Sayt tezligini raqam bilan o'lchash (LCP)
- **Faza / stage:** 1 (Brainstorm)
- **Qaror / vaziyat:** "QR dan kirgan odam kutmasligi kerak" degan talabga AI taxminiy raqam taklif qildi: asosiy qism 2.5 soniyagacha chiqadi.
- **Nega:** LCP (Largest Contentful Paint) ekrandagi eng katta element qachon ko'ringanini o'lchaydi, ya'ni odam his qiladigan kutishga yaqin. Uni Lighthouse ko'rsatadi, TZ da ham shu vosita aytilgan.
- **Muqobil:** Faqat Lighthouse ballini olish (TZ da ≥80). Bitta umumiy ball qulay, lekin odam necha soniya kutishini aytmaydi.
- **Tekshiruv savoli:** Sayt sizning noutbukingizda 1 soniyada ochilsa, markazdagi xaridorda ham shunday bo'ladimi? Nega?
- **Holat:** understood (2026-12-24: xaridorning telefoni kuchsizroq bo'lishini va birinchi marta ochganda keshi yo'qligini o'zi aytdi; AI qo'shimchasi: markaz ichidagi internet ham sekin bo'lishi mumkin)

## 2026-12-17 — Test vazifasi nimani tekshirishini belgilaydi
- **Faza / stage:** 1 (PRD, 1-qism)
- **Qaror / vaziyat:** AI M1 testida har kim 2 ta do'kon topishini taklif qildi: birini nomi bilan, birini bo'lim orqali.
- **Nega:** Faqat nom berilsa, odam qidiruvga yozadi va bo'limlar umuman tekshirilmaydi. Bosh sahifaning eng ko'zga tashlanadigan qismi esa aynan bo'limlar.
- **Muqobil:** Bitta vazifa. Test tezroq o'tadi, lekin saytning yarmi sinalmay qoladi.
- **Tekshiruv savoli:** Nega test qatnashchisi saytni oldin ko'rmagan bo'lishi kerak?
- **Holat:** needs review

## 2026-12-17 — Must, Should, Could (MoSCoW): nimani qisqartirish mumkinligini oldindan bilish
- **Faza / stage:** 1 (PRD, 2-qism)
- **Qaror / vaziyat:** AI 34 ta talabning har biriga daraja taklif qildi. Kun, hafta, oy hisoboti TZ da majburiy bo'lsa ham Should bo'ldi, umumiy sonlar esa Must.
- **Nega:** Must degani "busiz versiya chiqmaydi". Hamma narsa Must bo'lsa, muddat siqilganda nimani tashlash noma'lum bo'ladi. "Analitikani soddalashtiramiz" degan qaror shu yerda aniq ma'no oldi: davr bo'yicha hisobot qisqaradi, sonlar qoladi.
- **Muqobil:** Talablarni 1 dan 34 gacha tartiblash. Aniqroq, lekin ko'p vaqt oladi va tez o'zgaradi.
- **Tekshiruv savoli:** Banner TZ da majburiy bo'lsa ham, nega uni Should qildik va qisqartirsak nima yozishimiz kerak?
- **Yangilandi (2026-12-17):** dasturchi bannerni Must qildi, chunki u TZ da majburiy va oson. Savol endi kun/hafta/oy hisoboti (F33) haqida.
- **Holat:** understood (2026-12-26: hammasi Must bo'lsa nimani kesish noma'lum; umumiy sonlarsiz rahbar hech narsa bilmaydi, davr hisoboti esa qo'shimcha qulaylik)

## 2026-12-17 — Huquqni har amalda tekshirish: tugmani yashirish himoya emas
- **Faza / stage:** 1 (PRD, 3-qism)
- **Qaror / vaziyat:** AI N13 talabini qo'shdi: kontent-menejer "Kirish huquqlari" sahifasining manzilini qo'lda yozsa ham kira olmasligi kerak.
- **Nega:** Yashirilgan tugma faqat ko'rinishni o'zgartiradi. Manzilni bilgan odam sahifani baribir ochishi yoki so'rovni o'zi yuborishi mumkin. Shuning uchun tizim har so'rovda "bu odamga mumkinmi?" deb tekshiradi.
- **Muqobil:** Faqat tugmani yashirish. Qulaylik uchun foydali, lekin himoya o'rnini bosmaydi.
- **Tekshiruv savoli:** Do'konchi boshqa do'kon nomidan aksiya yubormasligi uchun tekshiruv qayerda turishi kerak: bot menyusidami yoki so'rovni qabul qiladigan joydami?
- **Holat:** understood (2026-12-21, `savol`: "so'rovni qabul qiladigan joyda, chunki menyuni chetlab o'tib, so'rovga boshqa do'kon id sini yozish mumkin" — to'g'ri; avval menyu deb o'ylaganini o'zi aytdi. AI qo'shimchasi: menyuni Telegram chizadi, lekin tugmadan qaytgan ma'lumotni va webhook so'rovining o'zini soxtalashtirish mumkin, shuning uchun webhook maxfiy sarlavhasi (secret token) ham tekshiriladi)

## 2026-12-17 — Shaxsiy ma'lumotni kam yig'ish
- **Faza / stage:** 1 (PRD, 3-qism)
- **Qaror / vaziyat:** Xaridordan hech narsa so'ralmaydi, hisobotda faqat sonlar saqlanadi (N16). Do'konchidan faqat botga kirish uchun kerakli ma'lumot olinadi.
- **Nega:** Yig'ilmagan ma'lumot o'g'irlanmaydi, uni himoya qilish va o'chirish ham shart emas. TZ ham telefon va Telegram ID ni faqat zarurda yig'ishni aytgan.
- **Muqobil:** Xaridorni ro'yxatdan o'tkazish. Shaxsiy takliflar uchun foydali, lekin rozilik, himoya va qonun talablari qo'shiladi, QR dan kirgan odam esa ketib qoladi.
- **Tekshiruv savoli:** Qaysi QR ko'p ishlashini bilish uchun nega xaridorning ismi kerak emas?
- **Holat:** understood (2026-12-26: har QR alohida belgilanadi va faqat kirishlar soni sanaladi; shaxsiy ma'lumotni saqlash va himoya qilish ortiqcha yuk)

## 2026-12-17 — Har qadam alohida versiya (incremental release)
- **Faza / stage:** 1 (PRD)
- **Qaror / vaziyat:** Qurish tartibini dasturchi tanladi, AI har qadamni alohida versiya qilishni taklif qildi: 0.1, 0.2, 0.3.
- **Nega:** Bitta katta versiyada oxirgi ish tugamaguncha hech narsa chiqmaydi. Kichik versiyalarda muddat kelganda oxirgi tayyor versiya ishlab turadi, xato chiqsa, oldingisiga qaytish ham oson.
- **Muqobil:** Hammasini bitta 0.1 da chiqarish. Qismlari bir-birisiz foydasiz bo'lgan mahsulot uchun to'g'ri.
- **Tekshiruv savoli:** Nega analitika emas, sayt va qidiruv birinchi versiyada?
- **Holat:** understood (2026-12-26: analitika ishlab turgan saytdagi harakatni sanaydi, saytsiz sanaydigan narsa yo'q; xato chiqsa faqat oldingi kichik versiyaga qaytiladi)

## 2026-12-17 — Kuzatuv va o'lchov farqi
- **Faza / stage:** 2 (Research)
- **Qaror / vaziyat:** Dasturchi Tashkent City Mall telefonda qotganini ko'rdi, lekin sababi o'z telefonida bo'lishi mumkin dedi. AI sekin telefon va internetni taqlid qilib, har sahifani 3 marta o'lchadi. Sekinlik u yerda ham chiqdi.
- **Nega:** Bitta qurilmadagi kuzatuv muammo borligini ko'rsatadi, lekin sababini aytmaydi. Bir xil sharoitda bir necha marta o'lchasak, saytlarni solishtirsa bo'ladi.
- **Muqobil:** Faqat kuzatuvga ishonish. Tez va foydali boshlanish, lekin "bu saytnikimi yoki telefonnikimi" degan savol ochiq qoladi.
- **Tekshiruv savoli:** Nega bitta sahifani bir marta emas, 3 marta o'lchadik?
- **Holat:** understood (2026-12-17: dasturchi "birinchisi 8, ikkinchisi 15 soniya bo'lishi mumkin, faqat birinchisini olsak muammoni payqamay qolamiz" deb to'g'ri javob berdi)

## 2026-12-18 — p75: "2.5 soniya" har ochilish uchun emas
- **Faza / stage:** 2 (Research)
- **Qaror / vaziyat:** 2.5 soniya Google'ning LCP chegarasi ekani tekshirildi. Google uni ochilishlarning 75 foizi (p75) bo'yicha o'lchaydi.
- **Nega:** Internet va telefon har xil, kimdir doim sekin bo'ladi. Shuning uchun "100 ta ochilishdan 75 tasi 2.5 soniyaga sig'sin" deyiladi. O'rtacha qiymat yaxshi bo'lsa ham, sekin ochiladigan qismini yashirib qo'yishi mumkin.
- **Muqobil:** "Har bir ochilish 2.5 soniyada" degan talab. Uni kafolatlab bo'lmaydi, chunki bitta yomon tarmoq sinovni buzadi.
- **Tekshiruv savoli:** 100 ta ochilishdan 80 tasi 2 soniya, 20 tasi 6 soniya bo'lsa, N1 bajarilganmi? Nega?
- **Holat:** understood (2026-12-18: "ha, 75-chi ochilish 2 soniya, bu 2.5 dan kam" — to'g'ri)

## 2026-12-18 — Baza limiti so'rovlar sonidan emas, uyg'oq vaqtidan tugashi mumkin
- **Faza / stage:** 2 (Research)
- **Qaror / vaziyat:** Neon bepul tarifida oyiga 100 CU-soat beriladi. Baza 5 daqiqa so'rovsiz qolsagina uxlaydi. Shuning uchun sayt sahifalarini keshdan berishni taklif qildik, shunda baza har tashrifda ishlamaydi.
- **Nega:** Odamlar kun bo'yi kirsa, baza hech qachon uxlamaydi. 24 soat uyg'oq tursa, oyiga 180 CU-soat ketadi va baza 17-kuni oy oxirigacha to'xtaydi. Kesh bilan sahifa bir marta tayyorlanadi va hammaga shu beriladi. Baza faqat admin biror narsani o'zgartirganda ishlaydi.
- **Muqobil:** Har sahifani har safar bazadan yasash. Bu sodda, lekin limitni tez tugatadi. Pullik tarifda, kam foydalanuvchi bo'lsa, bu yo'l ham ishlaydi.
- **Tekshiruv savoli:** Dars jadvali loyihangizda talabalar jadvalni kuniga 1 000 marta ochgan bo'lsa, kesh bo'lganida baza necha marta ishlardi?
- **Holat:** understood (2026-12-26: ikkinchi urinishda; har 3 daqiqada so'rov kelsa baza uxlamaydi va limit tugaydi, kesh bilan faqat admin o'zgartirganda uyg'onadi)

## 2026-12-18 — Ma'lumot qayerda saqlanishi: lokalizatsiya va "adekvat" davlatlar
- **Faza / stage:** 2 (Research)
- **Qaror / vaziyat:** 2026-yil martdan boshlab qonun faqat biometrik, genetik va telekom abonentlari ma'lumotini O'zbekistonda saqlashni talab qiladi. Qolgan ma'lumotni ro'yxatdagi 49 davlatda saqlash mumkin. Bazani Frankfurt'da (Germaniya) saqlash taklif qilindi.
- **Nega:** Bizning ma'lumotlarimiz (ism, telefon, Telegram ID, email) shaxsiy, lekin bu 3 turga kirmaydi. Germaniya ro'yxatda bor. Vercel funksiyalari esa standart holatda AQShda ishlaydi, AQSh esa ro'yxatda faqat shart bilan bor.
- **Muqobil:** O'zbekistondagi server (oyiga ~293 000 so'mdan). Agar biometrik ma'lumot (masalan, yuzni tanish) qo'shilsa, shu kerak bo'ladi.
- **Tekshiruv savoli:** Nega bot do'konchidan telefonini so'rashdan oldin "Roziman" tugmasini ko'rsatishi kerak?
- **Holat:** understood (2026-12-21, `savol`: "telefon shaxsiy ma'lumot, yig'ish va saqlash uchun egasining roziligi kerak; bot oldin nima uchun kerakligini, qancha saqlanishini va /delete bilan o'chirish mumkinligini aytadi" — to'g'ri. AI qo'shimchasi: rozilik isbotlanadigan bo'lishi kerak (21-modda), shuning uchun tugma bosilgan vaqt `tenants` da saqlanadi; ma'lumot qayerda saqlanishidan qat'i nazar rozilik kerak. /delete buyrug'i PRD da yo'q, bu dasturchining yangi g'oyasi)

## 2026-12-18 — Xarita uchun SVG: rasm emas, matn ko'rinishidagi chizma
- **Faza / stage:** 2 (Research)
- **Qaror / vaziyat:** Xaritani SVG va kichik react-zoom-pan-pinch kutubxonasi (~12 KB) bilan qilishni taklif qildik. Leaflet ham, MapLibre ham tanlanmadi.
- **Nega:** SVG oddiy matn ko'rinishidagi chizma. Ichidagi har do'kon `id` si bor alohida shakl, shuning uchun uni React kodi bilan bo'yash va bosish oson. SVG sahifa bilan birga serverdan keladi va JS ni kutmaydi, bu 2.5 soniyaga yordam beradi. Leaflet serverda ishlamaydi, shuning uchun xarita JS yuklangandan keyin chiqadi.
- **Muqobil:** Leaflet (~42 KB): barmoq bilan kattalashtirish tayyor. Telefonda bizning usul noqulay chiqsa, shunga o'tamiz. MapLibre (~200 KB dan ko'p) 3D xaritalar uchun kerak.
- **Tekshiruv savoli:** Admin do'konni xaritadagi boshqa joyga ko'chirsa, SVG faylni o'zgartirish kerakmi yoki faqat bazadagi bitta qiymatni?
- **Holat:** understood (2026-12-26, `savol`: chizma o'zgarmaydi, faqat qaysi do'kon qaysi joyda turgani o'zgaradi, to'g'ri. AI qo'shimchasi: bu bazadagi `map_shape_id`, boshqa qavatga ko'chsa `floor_id` ham)

## 2026-12-18 — /uz va /ru manzillari: proxy va oldindan tayyorlangan sahifalar
- **Faza / stage:** 4 (Stage 1.1)
- **Qaror / vaziyat:** Har til o'z manzilida turadi: `/uz` va `/ru`. `/` ochilsa, `proxy.ts` uni `/uz` ga yuboradi. Ikkala til sahifasi build paytida oldindan tayyorlanadi (`generateStaticParams`). Hozircha tizim shrifti ishlatiladi, chiroyli shrift dizayn bosqichida tanlanadi.
- **Nega:** Manzilda til bo'lsa, havolani ulashganda ham o'sha til ochiladi. Oldindan tayyor sahifa CDN'dan darrov keladi va 2.5 soniyaga yordam beradi. Tizim shrifti yuklab olinmaydi va kirill harflarini ham ko'rsatadi.
- **Muqobil:** Tilni cookie'da saqlash (manzil bir xil qoladi, lekin ulashilgan havola boshqa tilda ochilishi mumkin). Google shrifti (chiroyli, lekin har tashrifda qo'shimcha fayl yuklanadi).
- **Tekshiruv savoli:** Rus tilidagi do'kon sahifasining havolasini do'stingizga yuborsangiz, u qaysi tilda ochiladi va nega?
- **Holat:** understood (2026-12-18: "rus tilida, chunki til manzilning o'zida yozilgan, cookie'da emas" — to'g'ri)

## 2026-12-18 — Tayyor sahifa eng yaqin CDN serveridan, kod esa Frankfurt'da ishlaydi
- **Faza / stage:** 4 (Stage 1.1)
- **Qaror / vaziyat:** Deploy'dan keyin javob sarlavhasi `x-vercel-id: hkg1::...` ko'rsatdi. Demak, `/uz` sahifasi Gonkongdagi CDN serveridan (`x-vercel-cache: HIT`) keldi va hech qanday kod ishlamadi. `vercel.json` dagi `fra1` faqat kod ishlaganda (API, bot, baza so'rovi) ishlatiladi. Hozir bunday kod yo'q, shuning uchun regionni hali tekshirib bo'lmaydi.
- **Nega:** Tayyor sahifa fayl kabi tarqatiladi: tashrifchiga eng yaqin serverdan keladi va tez ochiladi. Kod esa bazaga yaqin joyda (Frankfurt) ishlashi kerak, aks holda har bir baza so'rovi okean orqali boradi.
- **Muqobil:** Har bir sahifani har safar serverda yasash (yangi ma'lumot darrov chiqadi, lekin sekinroq va limitni tezroq yeydi).
- **Tekshiruv savoli:** Do'kon ro'yxati sahifasi tayyor fayl bo'lsa, admin yangi do'kon qo'shganda u saytda qanday paydo bo'ladi?
- **Holat:** understood (2026-12-18: "admin saqlaganda sahifa qayta tayyorlanadi" — to'g'ri; qo'shimcha: faqat o'zgargan ma'lumotli sahifalar, yangi deploy'siz)

## 2026-12-18 — Baza jadvallari SQL faylda (migration) va ikki qulf: RLS hamda faqat SELECT huquqi
- **Faza / stage:** 4 (Stage 1.2)
- **Qaror / vaziyat:** 6 ta jadval `supabase/migrations/20261218151000_public_catalog.sql` faylida yozildi va Supabase CLI bilan bazaga yuboriladi. Har jadvalda RLS yoqilgan. Mehmon (`anon`) faqat ko'rinadigan do'konlarni, qavatlarni, bo'limlarni va markaz ma'lumotini o'qiydi. `qr_codes` ni umuman ko'rmaydi. Bundan tashqari, API rollaridan hamma huquq olinib, faqat `SELECT` qaytarildi. Fayl PGlite (kompyuterdagi kichik Postgres) da 19 ta tekshiruv bilan sinaldi.
- **Nega:** Migration fayli repo'da turadi: bazani istalgan payt noldan bir xil qurish mumkin, o'zgarishlar tarixi git'da ko'rinadi. RLS bazaning o'zida ishlaydi, shuning uchun kodda xato bo'lsa ham begona ma'lumot chiqmaydi. Ikkinchi qulf (faqat `SELECT`) RLS qoidasida xato qilsak ham yozishga yo'l qo'ymaydi.
- **Muqobil:** Jadvallarni Supabase sahifasida qo'lda yaratish (tez, lekin tarix yo'q va qayta qurib bo'lmaydi). Himoyani faqat Next.js kodida qilish (publishable kalit brauzerda bo'lgani uchun, uni bilgan har kim bazaga to'g'ridan-to'g'ri yoza olardi).
- **Tekshiruv savoli:** Publishable kalit hamma ko'radigan joyda turadi. Nega shunga qaramay begona odam do'kon qo'sha olmaydi?
- **Holat:** understood (2026-12-21, `savol`: "har jadvalda RLS bor, begona odam o'qiydi, lekin o'zgartira olmaydi; qoidalar migration faylida; yozish uchun secret key kerak, u faqat serverda" — asosan to'g'ri. Aytilmagan: ikkinchi qulf (API rollariga faqat SELECT). AI qo'shimchasi: secret key RLS'ni butunlay chetlab o'tadi, shuning uchun u bilan ishlaydigan server kodi huquqni o'zi tekshiradi; Stage 2 da admin secret key bilan emas, o'z login'i bilan yozadi va RLS uning rolini tekshiradi)

## 2026-12-20 — Qo'lda tekshiruv o'rniga avtomatik test, va testni ataylab buzib ko'rish
- **Faza / stage:** 4 (Stage 1.2a)
- **Qaror / vaziyat:** RLS qoidalari `tests/db/rls.test.ts` da 22 ta test bo'ldi, `npm test` bilan ishlaydi. Test har safar yangi, xotiradagi Postgres (PGlite) yaratadi, unga haqiqiy migration faylini yuklaydi va mehmon (`anon`) nomidan o'qish va yozishga urinadi. 18-dekabrdagi 19 ta tekshiruv vaqtinchalik papkada qolib, yo'qolgan edi, shuning uchun qayta yozildi. Keyin migration 3 xil usulda ataylab buzildi (yashirin do'kon ko'rinadi, REVOKE yo'q, RLS o'chiq) va har safar testlar qizarib, xatoni ushladi.
- **Nega:** Qo'lda tekshiruv bir marta ishlaydi va yo'qoladi; test repo'da qoladi va har o'zgarishda qayta ishlaydi. Testni buzib ko'rish testning o'zini tekshiradi: hech qachon yiqilmaydigan test hech narsani himoya qilmaydi.
- **Muqobil:** Haqiqiy Supabase bazasida test qilish (eng aniq, lekin qoida buzilgan bo'lsa test haqiqiy bazaga yozib qo'yadi va kalit kerak bo'ladi).
- **Tekshiruv savoli:** Testlar hammasi yashil bo'lsa ham, nega biz migration'ni ataylab buzib, testlar qizarishini tekshirdik?
- **Holat:** understood (2026-12-20: "test haqiqatdan xatoni ushlay olishini isbotlash uchun" — to'g'ri)

## 2026-12-20 — CI: har o'zgarishni GitHub'ning o'zi tekshiradi
- **Faza / stage:** 4 (Stage 1.2a)
- **Qaror / vaziyat:** `.github/workflows/ci.yml` qo'shildi. Har pull request va `main` ga har push'da GitHub bo'sh kompyuterda loyihani noldan o'rnatadi (`npm ci`) va 3 ta tekshiruvni ishga tushiradi: lint (kod qoidalari), test (RLS) va build (sayt yig'iladimi). Node 24 ishlatiladi.
- **Nega:** Vercel `main` ga nima tushsa, shuni saytga chiqaradi. CI xatoni merge'dan oldin ko'rsatadi: PR yonida yashil yoki qizil belgi chiqadi. "Mening kompyuterimda ishlaydi" muammosini ham ushlaydi, chunki GitHub'dagi kompyuterda bizning sozlamalar yo'q.
- **Muqobil:** Testlarni Vercel build ichida ishga tushirish (yomon deploy to'xtaydi, lekin natija faqat Vercel loglarida ko'rinadi).
- **Tekshiruv savoli:** CI qizil bo'lsa ham PR'ni merge qilish tugmasi hozir bosiladi. Nega, va buni nima to'xtatadi?
- **Holat:** understood (2026-12-21, `savol`: "CI faqat tekshiradi va natijani ko'rsatadi, merge'ni bloklamaydi; Settings → Branches'da main uchun qoida qo'yib, CI ni majburiy qilish kerak" — to'g'ri. AI qo'shimchasi: tanlanadigan tekshiruv nomi `check`; egasi (admin) qoidani chetlab o'tmasligi uchun "Do not allow bypassing" ham belgilanadi. 2026-12-21 holatida main himoyalanmagan)

## 2026-12-20 — Demo ma'lumot: migration emas, seed; xaritada faqat shakl, nom bazada
- **Faza / stage:** 4 (Stage 1.3)
- **Qaror / vaziyat:** 2 qavat, 6 bo'lim va 12 do'kon `supabase/seed.sql` da yozildi. Fayl qayta ishlatilsa ham dublikat bo'lmaydi ("upsert": bor bo'lsa yangilanadi, yo'q bo'lsa qo'shiladi). SVG qavat rejalarida faqat do'kon shakli (`id="shop-101"`) va bo'lma raqami bor, do'kon nomi bazadan olinadi. Test har do'konning `map_shape_id` si o'z qavatining SVG faylida borligini tekshiradi.
- **Nega:** Migration bazaning tuzilishi (jadvallar), bir marta ishlaydi. Demo do'konlar esa kontent: ular o'zgaradi va keyin haqiqiy ma'lumot bilan almashadi. Nom SVG ichida bo'lsa, do'kon nomini o'zgartirish uchun chizmani ham tahrirlash kerak bo'lardi va ikkalasi bir-biriga zid bo'lib qolishi mumkin edi.
- **Muqobil:** Demo do'konlarni migration'ga yozish yoki Supabase sahifasida qo'lda kiritish (tarix yo'q, qayta qurib bo'lmaydi).
- **Tekshiruv savoli:** `seed.sql` ni ikki marta ishlatsak, nega bazada 24 ta emas, yana 12 ta do'kon bo'ladi?
- **Holat:** understood (2026-12-26, `savol`: "bor bo'lsa yangilaydi, yo'q bo'lsa qo'shadi", to'g'ri. AI qo'shimchasi: borligini takrorlanmas `slug` orqali biladi)

## 2026-12-20 — Bosh sahifa: ma'lumot build paytida o'qiladi va soatiga bir yangilanadi
- **Faza / stage:** 4 (Stage 1.4)
- **Qaror / vaziyat:** Butun katalog (qavatlar, bo'limlar, 12 do'kon, markaz) bitta funksiyada (`lib/catalog.ts`) o'qiladi va `"use cache"` bilan saqlanadi. Sahifa build paytida tayyor HTML bo'ladi va CDN'dan keladi; ma'lumot ko'pi bilan soatiga bir marta fonda yangilanadi. Qidiruv maydoni oddiy HTML forma: JS yuklanmasdan ham ishlaydi.
- **Nega:** Har ochilishda bazaga borish sekinroq va bepul limitni yeydi. Tayyor sahifa sekin internetda ham tez ochiladi (2.5 s talab).
- **Muqobil:** Har so'rovda bazadan o'qish (ma'lumot darrov yangi, lekin sekin).
- **Tekshiruv savoli:** Admin Supabase'da do'kon nomini o'zgartirsa, u saytda darrov chiqadimi? Qachon chiqadi?
- **Holat:** understood (2026-12-21, `savol`: "darrov chiqmaydi, kesh ~1 soatda yangilanadi, eskirgandan keyin birinchi odam eski nusxani ko'radi, server orqada yangisini tayyorlaydi; Stage 2 da saqlaganda revalidateTag" — to'liq to'g'ri. AI qo'shimchasi (Next 16.5 docs): `revalidateTag('catalog', 'max')` ham eskisini bir marta ko'rsatadi; Server Action ichida `updateTag('catalog')` keshni darrov o'chiradi va admin o'zgarishini shu zahoti ko'radi)

## 2026-12-20 — Qidiruv telefonning o'zida va "fold": hamma yozuvni bitta lotin shakliga keltirish
- **Faza / stage:** 4 (Stage 1.5)
- **Qaror / vaziyat:** Qidiruv `lib/search.ts` da, brauzerda ishlaydi. Avval matn bitta shaklga keltiriladi ("fold"): kirill harflar lotinga o'tadi (о→o, қ→k, ў→o), o' va g' belgisi tashlanadi, q→k va x→h. So'rov ham, do'kon nomi va bo'limlar ham shu yo'ldan o'tadi, keyin solishtiriladi. Bo'limlar alohida, oldindan tayyor sahifalar: `/uz/sections/oyoq-kiyim`.
- **Nega:** 12 ta do'kon allaqachon sahifada bor, shuning uchun serverga so'rov kerak emas va natija yozish paytida chiqadi. Rus tilida yozadigan odam "кадам" yozadi, o'zbek "qadam": fold'dan keyin ikkalasi ham "kadam".
- **Muqobil:** Bazada qidirish (har harfda serverga so'rov) yoki Fuse.js kabi kutubxona (sahifa og'irlashadi).
- **Tekshiruv savoli:** Xaridor "ko‘ylak" ni boshqa apostrof bilan ("ko'ylak") yozsa, nega baribir topiladi?
- **Holat:** needs review

## 2026-12-20 — Xarita: SVG sahifaning ichida, do'kon esa havola
- **Faza / stage:** 4 (Stage 1.6)
- **Qaror / vaziyat:** Server qavat rejasini (`public/maps/floor-1.svg`) o'qib, HTML ichiga qo'yadi. Har do'kon joyi ustiga bazadagi nomi yozilgan, bosiladigan havola chiziladi. Kattalashtirish react-zoom-pan-pinch bilan: ikki barmoq, ikki marta bosish yoki +/− tugmalari. Oddiy o'lchamda barmoq bilan surish sahifani suradi, xarita "ushlab qolmaydi".
- **Nega:** Xarita JS yuklanishini kutmasdan ko'rinadi va do'konni bosish oddiy havola bo'lgani uchun JS'siz ham ishlaydi. Nom bazadan kelgani uchun do'kon nomi o'zgarsa SVG tahrirlanmaydi.
- **Muqobil:** Leaflet (og'irroq, xarita JS'dan keyin chiqadi) yoki SVG'ni oddiy rasm qilib qo'yish (do'konni bo'yab ham, bosib ham bo'lmaydi).
- **Tekshiruv savoli:** Nega kattalashtirish tugmalarini xarita ustiga emas, uning tepasiga qo'ydik?
- **Holat:** needs review

## 2026-12-20 — Do'kon sahifasi va M4 ni brauzer bilan tekshirish
- **Faza / stage:** 4 (Stage 1.7)
- **Qaror / vaziyat:** Do'kon sahifasida tartib PRD dagidek: nomi, joyi so'z bilan, xarita (do'kon qizil rang va nuqta bilan), rasmi, nima sotiladi, ish vaqti, qo'ng'iroq tugmasi (`tel:` havola telefonning qo'ng'iroq ilovasini ochadi). M4 ("xarita har doim to'g'ri do'konni ko'rsatadi") skript bilan tekshirildi: brauzer 12 ta do'konni ikkala tilda ochdi va har safar xaritada faqat o'sha do'kon belgilanganini solishtirdi: 24/24.
- **Nega:** 24 ta sahifani qo'lda ochish 10 daqiqa va xato qilish oson; skript 30 soniyada qiladi va keyin yana ishlatsa bo'ladi.
- **Muqobil:** Faqat qo'lda tekshirish (PRD da shunday yozilgan; release oldidan telefonda baribir bir marta ko'riladi).
- **Tekshiruv savoli:** Do'kon sahifasida Telegram tugmasi nega hozir ko'rinmaydi?
- **Holat:** needs review

## 2026-12-20 — Release 0.1.0: Lighthouse "lab" o'lchovi va jonli sayt farqi
- **Faza / stage:** 4 (Stage 1.8)
- **Qaror / vaziyat:** Lighthouse har sahifada 3 marta ishlatildi va mediana olindi (bosh sahifa 96, do'kon 97, xarita 100; LCP 0.77–1.42 s). Bu lokal production build'da, Lighthouse telefon va sekin internetni taqlid qilgan holda o'lchandi ("lab" o'lchovi). 9 ta sahifa 4 ta kenglikda (360, 768, 1280, 1920 px) yon tomonga surilmasligi tekshirildi: 36/36.
- **Nega:** Bitta o'lchov tasodifan yaxshi yoki yomon chiqishi mumkin, mediana barqarorroq. Lab o'lchovi CDN va haqiqiy tarmoqni ko'rmaydi, shuning uchun deploy'dan keyin jonli saytni ham o'lchaymiz.
- **Muqobil:** Faqat jonli saytni o'lchash (release'dan oldin muammoni ko'rib bo'lmaydi).
- **Tekshiruv savoli:** Nega Lighthouse'ni bir marta emas, 3 marta ishlatib, o'rtadagi (median) natijani olamiz?
- **Holat:** understood (2026-12-23: bitta o'lchov tasodifiy chiqishi mumkin, shuning uchun 3 tadan eng yuqorisi ham, eng pasti ham emas, o'rtadagisi olinadi, dedi)

## 2026-12-21 — Telefon o'rniga bir martalik taklif havolasi, kod esa xesh qilib saqlanadi
- **Faza / stage:** 4 (Stage 2.1)
- **Qaror / vaziyat:** Dasturchi do'konchidan telefon olmaslikni tanladi (B variant). Superadmin do'konchi uchun `t.me/<bot>?start=<kod>` havolasini yaratadi. Bazada kodning o'zi emas, SHA-256 xeshi turadi, havola 24 soatda eskiradi va bir marta ishlaydi.
- **Nega:** Bot do'konchini baribir Telegram ID orqali taniydi, telefon faqat bir martalik ulanish uchun kerak edi. Yig'ilmagan ma'lumotni himoya qilish ham, o'chirish ham shart emas, qonundagi "telefon telekom ma'lumotimi?" degan savol ham yo'qoladi. Kod xesh qilib saqlanadi: baza sizib chiqsa ham, xeshdan havolani tiklab bo'lmaydi. Kod uzun va tasodifiy bo'lgani uchun oddiy SHA-256 yetadi; parollar uchun esa sekin xesh (bcrypt) kerak, chunki ularni taxmin qilish oson.
- **Muqobil:** Telegram'ning "Raqamni ulashish" tugmasi (telefon saqlanadi va kontakt yuboruvchining o'ziniki ekanini tekshirish kerak).
- **Tekshiruv savoli:** Nega parolni SHA-256 bilan saqlash yomon, taklif kodini esa yaxshi?
- **Holat:** understood (2026-12-24: misoldan keyin o'g'ri parolni topishi mumkinligini, kodni topish qiyinligini aytdi; sababini aytmadi: parolni taxmin qilsa bo'ladi, uzun tasodifiy kodni esa yo'q; 2026-12-25: o'g'ri taxminlarni xeshlab solishtirishini, oson parol tez topilishini, bcrypt har taxminni sekinlashtirishini, uzun tasodifiy kodni esa taxmin qilib bo'lmasligini o'zi aytdi)

## 2026-12-21 — Rollar bazaning o'zida: xodimlar jadvali, SECURITY DEFINER funksiya va trigger yozadigan jurnal
- **Faza / stage:** 4 (Stage 2.1)
- **Qaror / vaziyat:** Yangi migration'da `staff`, `tenants`, `promotions`, `audit_log` jadvallari bor. RLS qoidalari `private.is_staff()` va `private.is_superadmin()` funksiyalarini chaqiradi. O'zgarishlar jurnalini (`audit_log`) trigger yozadi: do'kon yoki aksiya o'zgarsa, kim, qachon va nima o'zgargani o'zi tushadi. Jurnalni API orqali hech kim, hatto superadmin ham o'zgartira olmaydi. 27 ta yangi test yozildi, keyin migration 6 xil usulda buzib ko'rildi va har safar testlar xatoni ushladi.
- **Nega:** Funksiya `SECURITY DEFINER`: u jadval egasi nomidan ishlaydi. Aks holda `staff` jadvalining qoidasi rolni bilish uchun yana `staff` ni o'qirdi va bu cheksiz aylanib qolardi. Jurnalni ilova kodi emas, trigger yozadi, shuning uchun kodda uni yozish esdan chiqsa ham yoki kimdir bazaga to'g'ridan-to'g'ri kirsa ham, yozuv tushadi. Do'konchi o'chirilganda uning shaxsiy ma'lumoti jurnalda qolmasligi uchun ismi, Telegram ID si va kod xeshi jurnalga yozilmaydi.
- **Muqobil:** Rolni faqat Next.js kodida tekshirish (bitta joyda xato qilinsa, publishable kalit bilan bazaga to'g'ridan-to'g'ri yozish mumkin bo'lardi). Jurnalni har saqlashda ilova kodidan yozish (bitta joyda unutilsa, yozuv tushmaydi).
- **Tekshiruv savoli:** Kontent-menejer brauzer konsolidan `update staff set role = 'superadmin'` so'rovini yuborsa, nima bo'ladi va buni qaysi qator to'xtatadi?
- **Holat:** understood (2026-12-23: rol o'zgarmasligini, sahifani yashirish himoya emasligini, RLS to'xtatishini aytdi)

## 2026-12-21 — Admin login: Server Action ochiq manzil, getClaims va "faqat server biladigan" belgi
- **Faza / stage:** 4 (Stage 2.2)
- **Qaror / vaziyat:** Panel `/uz/admin` va `/ru/admin` da. Har sahifa va har Server Action `lib/auth.ts` ni chaqiradi: avval `getClaims()` sessiyani tekshiradi, keyin bazadan faol `staff` qatori o'qiladi. Yangi xodimga superadmin vaqtinchalik parol beradi. "Parolni o'zgartirishi shart" belgisi `app_metadata` da turadi.
- **Nega:** Server Action — tugma bosilganda chaqiriladigan server funksiyasi, lekin aslida u ochiq manzil: uni brauzerdan istalgan ma'lumot bilan to'g'ridan-to'g'ri chaqirish mumkin. Shuning uchun har action rolni o'zi tekshiradi, sahifa yoki tugmaning yashirilganiga ishonmaydi. `getSession()` faqat cookie'ni o'qiydi, uni soxtalashtirish mumkin; `getClaims()` esa tokenning imzosini tekshiradi. `user_metadata` ni foydalanuvchining o'zi o'zgartira oladi, `app_metadata` ni esa faqat secret key bilan server o'zgartiradi, shuning uchun belgi o'sha yerda.
- **Muqobil:** Rolni faqat layout'da tekshirish (layout sahifalar orasida o'tganda qayta ishlamaydi). Taklifni email bilan yuborish (Supabase'ning o'z email xizmati faqat jamoaga, soatiga 2 ta xat yuboradi; tashqi xizmat kerak bo'lardi).
- **Tekshiruv savoli:** Kontent-menejer brauzer manzil qatoriga `/uz/admin/access` ni yozsa, uni nima to'xtatadi? Sahifa ochilmasa ham, `addStaff` action'ini to'g'ridan-to'g'ri chaqirsa-chi?
- **Holat:** understood (2026-12-24: "RLS to'xtatadi" dedi; yarmi to'g'ri, RLS ikkinchi qulf. Aytilmagan: birinchi qulf `requireSuperadmin()`, u sahifada ham, action'da ham ishlaydi; login yaratish secret key bilan bo'ladi, uni RLS to'xtatmaydi; 2026-12-25: rolni funksiyaning o'zi, kalit ishlatilishidan oldin tekshirishini va bosh kalit RLS ni chetlab o'tishini o'zi aytdi)

## 2026-12-21 — Forma action'dan keyin tozalanadi: yuborilgan qiymatlarni qaytarish
- **Faza / stage:** 4 (Stage 2.3)
- **Qaror / vaziyat:** Do'kon va markaz formalari Server Action'ga yuboriladi. Action xato bo'lsa ham, saqlansa ham, yuborilgan qiymatlarni (`values`) qaytaradi, forma ularni qayta ko'rsatadi.
- **Nega:** React 19 action tugagach formani avtomatik tozalaydi (boshlang'ich qiymatlariga qaytaradi). Biz buni brauzer testida topdik: bitta noto'g'ri telefon raqami hamma kiritilgan narsani o'chirib yubordi. Xatoni maydon tagida ko'rsatish ham shu yerda: server har maydon uchun xato kodini qaytaradi.
- **Muqobil:** `preventDefault` bilan action'ni qo'lda chaqirish (JavaScript yuklanmaguncha forma ishlamay qoladi). Har maydonni "controlled" qilish (15 ta maydonga ko'p kod).
- **Tekshiruv savoli:** Nega server ham, brauzer ham (`required`, `maxLength`) maydonlarni tekshiradi? Faqat brauzer tekshirsa nima bo'ladi?
- **Holat:** understood (2026-12-24: brauzer xatoni darrov ko'rsatadi, lekin uni chetlab o'tsa bo'ladi, shuning uchun server ham tekshiradi, dedi; to'liq to'g'ri)

## 2026-12-21 — Kesh, `updateTag` va kunlik cron
- **Faza / stage:** 4 (Stage 2.3–2.4)
- **Qaror / vaziyat:** Sayt sahifalari keshdan keladi (bir soat). Panelda saqlanganda `updateTag("catalog")` keshni eskirtiradi. Har kuni 19:00 UTC da (Toshkentda yarim tundan keyin) Vercel cron `/api/cron` ni chaqiradi: u "promotions" keshini eskirtiradi va aksiya sahifalarini o'zi bir marta ochadi.
- **Nega:** Bazadagi qoida (RLS) tugagan aksiyani bermaydi, lekin keshdagi sahifa eski ma'lumotni bir soatgacha ko'rsatishi mumkin. O'lchadik: kesh eskirgandan keyingi birinchi so'rov hali eski sahifani oladi, yangisi orqada tayyorlanadi. Shuning uchun cron birinchi so'rovni o'zi qiladi. Cron manzili ochiq, shuning uchun u faqat `CRON_SECRET` bilan kelgan so'rovni qabul qiladi.
- **Muqobil:** Har soatlik cron (Hobby rejada mumkin emas). Keshni qisqartirish (har tashrifda bazaga ko'proq so'rov). Supabase'ning o'z cron'i (Vercel keshini tozalay olmaydi).
- **Tekshiruv savoli:** Cron bir kun ishlamay qolsa (Vercel qayta urinmaydi), tugagan aksiya saytda qancha turadi va nega abadiy qolmaydi?
- **Holat:** understood (2026-12-24: kesh soatiga yangilanadi, shuning uchun eski aksiya abadiy qolmaydi, dedi; AI qo'shimchasi: soatdan keyingi birinchi tashrif hali eski sahifani ko'radi, yangisi orqada tayyorlanadi)

## 2026-12-21 — Telegram bot: webhook, secret token, saqlanmaydigan til
- **Faza / stage:** 4 (Stage 2.5)
- **Qaror / vaziyat:** Bot grammY bilan, Telegram xabarlarni `/api/bot` ga yuboradi (webhook). Telegram har so'rovga maxfiy belgi qo'shadi, biz uni bot ishga tushishidan oldin tekshiramiz. Xaridorning tili saqlanmaydi: Telegram tili yoki bosilgan tugma. `/privacy` va `/delete` (ZRU-547) bor.
- **Nega:** Webhook manzili ochiq, begona odam unga soxta xabar yuborishi mumkin; maxfiy belgisiz bot "kim yubordi" deb bilmaydi. Xaridor haqida hech narsa saqlamasak, o'chiradigan narsa ham, qonun bo'yicha javobgarlik ham kam bo'ladi.
- **Muqobil:** Long polling (doimiy server kerak, Vercel'da yo'q). Tilni bazada saqlash (shaxsiy ma'lumot ko'payadi).
- **Tekshiruv savoli:** Nega maxfiy belgini tekshirmasak, begona odam botimizga zarar yetkaza oladi? Va nega bot tokenini kodga emas, `.env.local` ga qo'yamiz?
- **Holat:** understood (2026-12-23: belgisiz begona odam do'konchi nomidan so'rov yuborishi mumkinligini, ochiq repoga tushgan tokenni o'chirish yetmasligini, bekor qilib almashtirish kerakligini aytdi)

## 2026-12-21 — Stateless bot: why /promo is one message (Stage 2.6)
- **Faza / stage:** 4 / 2.6
- **Qaror / vaziyat:** aksiya bitta xabarda: `/promo`, shart, oxirgi qatorda sana; rasm bo'lsa shu matn izohda.
- **Nega:** Vercel funksiyasi xabarlar orasida hech narsani eslamaydi. Bosqichma-bosqich suhbat uchun holat jadvali kerak bo'lardi.
- **Muqobil:** holat jadvali bilan dialog (qulayroq, lekin ko'proq kod).
- **Tekshiruv savoli:** Nega "Rad etaman" bosilganda bazaga umuman murojaat qilmaymiz?
- **Holat:** understood (2026-12-22, /savol: "rad etganini yozish uchun ID kerak; yo'q degan odamni yozib qo'ysak, xohishiga qarshi ish qilamiz; havola 24 soat ishlaydi, qayta kirishi mumkin" — to'g'ri. AI tuzatishi: ID botga har bosishda keladi, biz uni roziliksiz saqlamaymiz)

## 2026-12-22 — Rate limit on serverless: why the counter lives in Postgres (Stage 2.8)
- **Faza / stage:** 4 / 2.8
- **Qaror / vaziyat:** kirish va bot uchun so'rovlar soni bazadagi jadvalda sanaladi (`rate_limit_hit`).
- **Nega:** Vercel funksiyalari xotirani bo'lishmaydi: har nusxaning o'z hisobi bo'lardi va limit ishlamasdi.
- **Muqobil:** Redis (Upstash): tezroq, lekin yangi servis va kalit kerak.
- **Tekshiruv savoli:** Hisoblagich buzilsa nega so'rovni o'tkazib yuboramiz, to'sib qo'ymaymiz?
- **Holat:** understood (2026-12-22, /savol: "to'sib qo'ysa, halol do'konchi ham so'rov yubora olmaydi; o'tkazsa, juda ko'p so'rov yuborgan odamni to'xtatmaymiz; hisoblagich yordamchi, asosiy ish aksiya yuborish" — to'g'ri, ikkala tomoni ham aytilgan)

## 2026-12-22 — "Hozir ochiq" belgisi nega brauzerda hisoblanadi
- **Faza / stage:** 4 / 2.7
- **Qaror / vaziyat:** `OpenBadge` brauzer soatidan Toshkent vaqtini hisoblaydi.
- **Nega:** sahifa bir soatga keshlanadi; serverda yozilgan "ochiq" yarim kun xato bo'lardi.
- **Muqobil:** har so'rovda serverda hisoblash (kesh o'chadi).
- **Tekshiruv savoli:** Kesh nima va u bu yerda nimani buzardi?
- **Holat:** understood (2026-12-22, /savol: "kesh bu tayyor nusxa; 21:50 dagi nusxada ochiq deb yozilgan, 22:10 da kirgan ham shuni ko'radi, aslida markaz yopiq; brauzer hozirgi vaqtga qaraydi" — to'g'ri, eski nusxani birinchi kirgan odam ko'rishini ham o'zi aytdi)

## 2026-12-22 — Serverdagi limitni chetlab o'tish: to'g'ridan-to'g'ri API
- **Faza / stage:** 4 / 2.8 (xavfsizlik tekshiruvi)
- **Qaror / vaziyat:** Login limiti faqat bizning server action'da turibdi, lekin Supabase Auth API'ni ochiq (publishable) kalit bilan to'g'ridan-to'g'ri chaqirish mumkin.
- **Nega:** Limit faqat so'rov o'tadigan yo'lda ishlaydi. Hujumchi saytni chetlab o'tsa, bizning hisoblagich hech narsani ko'rmaydi; faqat Supabase'ning IP bo'yicha limiti qoladi.
- **Muqobil:** Supabase Auth'da CAPTCHA (Turnstile/hCaptcha): token'siz to'g'ridan-to'g'ri so'rov rad etiladi; xodimlarga MFA.
- **Tekshiruv savoli:** Bizning `allow()` nega `curl` bilan Supabase'ga yuborilgan login so'rovini to'xtata olmaydi?
- **Holat:** understood (2026-12-22, /savol: "to'xtatmaydi; bizning kod faqat sahifa orqali kelgan xatolarni sanaydi, hujumchi esa sahifani ochmay, parolni to'g'ridan-to'g'ri o'sha yerga yuboradi" — to'g'ri)

## 2026-12-22 — Limit kaliti: nega email'ning o'zi emas, email + IP
- **Faza / stage:** 4 / 2.8 (xavfsizlik tekshiruvi, L2)
- **Qaror / vaziyat:** Login urinishlari endi "email + IP" bo'yicha sanaladi (10 ta / 15 daqiqa), alohida IP bo'yicha ham (40 ta).
- **Nega:** Faqat email bo'yicha sanasak, begona odam admin emailiga 10 ta xato parol yuborib, adminni o'z panelidan 15 daqiqaga chiqarib qo'yadi. Kalitga IP qo'shilsa, u faqat o'z manzilini to'sadi.
- **Muqobil:** Faqat muvaffaqiyatsiz urinishlarni sanash (lekin to'sib qo'yish baribir mumkin). Qarshi tomoni: ko'p IP'dan bir emailga hujum endi email bo'yicha to'xtamaydi.
- **Tekshiruv savoli:** Kalitda IP bo'lmasa, begona odam adminga qanday zarar yetkazadi?
- **Holat:** understood (2026-12-22, /savol: "begona odam email'ni biladi, 10 marta xato parol kiritadi, email 15 daqiqa bloklanadi, shu paytda admin kira olmaydi" — to'g'ri)

## 2026-12-22 — Avval tekshir, keyin saqla: rasm va limit tartibi (P1)
- **Faza / stage:** 4 / 2.8 (xavfsizlik tekshiruvi, P1)
- **Qaror / vaziyat:** Bot rasmni storage'ga yuklab, keyin "5 ta kutayotgan aksiya" limitini tekshirar edi; rad etilgan aksiyaning rasmi storage'da qolib ketardi. Endi limit rasmdan oldin tekshiriladi, aksiya saqlanmasa rasm o'chiriladi.
- **Nega:** Rad etiladigan so'rov hech narsa qoldirmasligi kerak. Aks holda bitta do'konchi (yoki havolani o'g'irlagan odam) yuzlab rasm yuborib bepul storage hajmini to'ldiradi.
- **Muqobil:** Rasmni avval yuklab, kechasi egasiz fayllarni tozalash (cron). Ishlaydi, lekin storage baribir vaqtincha to'ladi va yana bitta ish qo'shiladi.
- **Tekshiruv savoli:** Bot nega rasmni limit tekshiruvidan keyin yuklaydi?
- **Holat:** understood (2026-12-22: "oldin rasm saqlanib, keyin limit tekshirilardi; 100 dan ko'p yuborib Supabase limitini to'ldirish mumkin edi; hozir avval limit, to'lgan bo'lsa rasm yuklanmaydi, aksiya saqlanmasa rasm o'chiriladi" — to'liq to'g'ri. AI qo'shimchasi: o'chirish qadami ikki xabar bir vaqtda kelganda kerak (W2); daqiqasiga 30 xabar limiti hujumni faqat sekinlashtirar edi)

## 2026-12-22 — Shaxsiy ma'lumotsiz analitika: kunlik son va ochiq manzil
- **Faza / stage:** 4 / 3.1
- **Qaror / vaziyat:** Har bosish alohida yozilmaydi, kunlik son oshiriladi. Qidiruv matni telefondan chiqmaydi, faqat mos kelgan do'kon yoki bo'lim yuboriladi.
- **Nega:** Yig'ilmagan ma'lumot sizib chiqmaydi. `/api/track` hammaga ochiq, shuning uchun baza faqat haqiqiy do'kon, bo'lim va QR nomini qabul qiladi, aks holda begona odam jadvalni soxta qatorlar bilan to'ldirardi.
- **Muqobil:** Google Analytics: tayyor hisobotlar bor, lekin ma'lumot uchinchi tomonga ketadi va sahifa og'irlashadi.
- **Tekshiruv savoli:** Odam qidiruvga telefon raqamini yozsa, bizning bazaga nima yoziladi va nega?
- **Holat:** understood (2026-12-22: "hech narsa topilmaydi, bazaga faqat none yoziladi, raqamning o'zi yozilmaydi", sababi: shaxsiy ma'lumot — to'g'ri. AI qo'shimchasi: raqam telefondan umuman chiqmaydi, server ham uni ko'rmaydi)

## 2026-12-22 — Deploy tartibi: avval migration, keyin kod
- **Faza / stage:** 4 / 3.3
- **Qaror / vaziyat:** `daily_stats` migration'i jonli bazaga PR merge qilinishidan oldin push qilindi.
- **Nega:** Yangi kod yangi jadvalga murojaat qiladi. Jadval yo'q bo'lsa, xato beradi.
- **Muqobil:** Jadval yoki ustun O'CHIRILADIGAN bo'lsa, tartib teskari: avval undan foydalanmaydigan kod chiqadi, keyin migration.
- **Tekshiruv savoli:** Nega migration'ni kodni merge qilishdan oldin push qildik?
- **Holat:** understood (2026-12-22: "kod avval chiqsa, mavjud bo'lmagan jadvalga murojaat qilib, sanash va hisobot buzilardi; migration faqat yangi jadval qo'shadi, eski kod unga tegmaydi" — to'liq to'g'ri)

## 2026-12-22 — Rollback: kod qaytadi, baza qaytmaydi
- **Faza / stage:** 5
- **Qaror / vaziyat:** Sayt buzilsa, avval Vercel Instant Rollback, keyin sababini qidirish. Migration'lar faqat qo'shadigan qilib yoziladi.
- **Nega:** Rollback tayyor eski build'ni qaytaradi, shuning uchun tez. Lekin baza yangi holatda qoladi, eski kod u bilan ham ishlashi kerak.
- **Muqobil:** `git revert` va yangi deploy: istalgan versiyaga qaytaradi, lekin CI va build'ni kutish kerak.
- **Tekshiruv savoli:** Rollback'dan keyin tuzatilgan kodni merge qildingiz, lekin sayt o'zgarmadi. Nega?
- **Holat:** understood (2026-12-22: "rollback'dan keyin yangi merge saytga o'zi chiqmaydi, uni qo'lda yoqish kerak" — to'g'ri. AI qo'shimchasi: yangi deploy Vercel'da qo'lda chiqarilgach, avtomatik chiqish yana yoqiladi)

## 2026-12-23 — Rang kontrasti
- **Faza / stage:** 5 (Stage 4.1)
- **Qaror / vaziyat:** Har rang yozuv bilan birga o'lchandi: zumrad tugmada oq yozuv 9.5, sariq belgida to'q yozuv 9.4.
- **Nega:** Kontrast yozuv fonda qanchalik aniq ko'rinishini bildiradi. Oddiy matnga kamida 4.5 kerak, aks holda ko'zi xira odam yoki quyoshda turgan odam o'qiy olmaydi.
- **Muqobil:** Ko'z bilan baholash. Tez, lekin yaxshi monitorda ko'ringan yozuv arzon telefonda ko'rinmasligi mumkin.
- **Tekshiruv savoli:** Nega sariq fonga oq emas, to'q yozuv qo'ydik?
- **Holat:** needs review

## 2026-12-23 — Shriftda kerakli harflar borligini tekshirish
- **Faza / stage:** 5 (Stage 4.1)
- **Qaror / vaziyat:** AI avval Manrope'ni "o'zbekchada bir xil ko'rinadi" deb tavsiya qilgan edi. Fayl tekshirilganda unda қ, ғ, ҳ yo'q chiqdi.
- **Nega:** Shriftda harf bo'lmasa, brauzer uni boshqa shriftdan oladi va so'z ichida bitta harf begona ko'rinadi. "Kirillni qo'llaydi" degani ko'pincha faqat rus harflarini bildiradi.
- **Muqobil:** Ko'z bilan qarash. Matnda shu harf uchramasa, kamchilik sezilmay qoladi.
- **Tekshiruv savoli:** Sayt matnida қ harfi yo'q, unda nega baribir uni tekshirdik?
- **Holat:** needs review

## 2026-12-23 — Rangga ma'nosiga qarab nom berish (design token)
- **Faza / stage:** 5 (Stage 4.2)
- **Qaror / vaziyat:** Kodda `teal-700` degan tayyor rang o'rniga `brand-700`, aksiyalar uchun `promo` degan nom ochildi. Kodlari bitta faylda: `app/globals.css`.
- **Nega:** Rang yana o'zgarsa, bitta joy tuzatiladi. "teal" deb nomlansa, yashil rang "teal" nomi ostida qolib, kodni o'qigan odam adashadi.
- **Muqobil:** Har sahifada rang kodini yozish. Bir sahifalik saytda yetadi.
- **Tekshiruv savoli:** Buyurtmachi asosiy rangni almashtirsa, nechta faylni o'zgartiramiz?
- **Holat:** needs review

## 2026-12-23 — Bitta tarif, uchta ekran (breakpoint)
- **Faza / stage:** 5 (Stage 4.2)
- **Qaror / vaziyat:** Bir xil sahifa telefonda bitta ustun, 1024 px dan boshlab ikki ustun bo'ladi (`lg:` klasslari). Kompyuter uchun alohida sahifa yozilmadi.
- **Nega:** Matn yoki tugma bitta joyda o'zgaradi va hamma ekranda bir xil qoladi.
- **Muqobil:** Telefon va kompyuter uchun alohida sahifalar. Mazmuni butunlay boshqa bo'lsa kerak bo'ladi.
- **Tekshiruv savoli:** Nega avval telefon ko'rinishini yozib, `lg:` bilan kompyuterni qo'shdik?
- **Holat:** needs review

## 2026-12-23 — Rasm ustidagi yozuv kontrasti
- **Faza / stage:** 5 (Stage 4.3)
- **Qaror / vaziyat:** Banner pardasi yengillatildi, lekin faqat yozuv turgan tomonda quyuqroq qoldi. O'qilishi ko'z bilan emas, kontrast soni bilan tekshirildi.
- **Nega:** Birinchi urinish ko'zga yaxshi ko'rindi, o'lchov esa 2.3 chiqdi. Yirik yozuvga kamida 3, mayda yozuvga 4.5 kerak (WCAG AA). Hozir eng yomon nuqtada 3.7 va 5.4.
- **Muqobil:** Butun fotoni bir xil qoraytirish. O'qiladi, lekin foto ko'rinmay qoladi.
- **Tekshiruv savoli:** Nega kontrastni fotoning o'rtacha rangida emas, eng och nuqtasida o'lchadik?
- **Holat:** needs review

## 2026-12-23 — LCP va "lazy" rasm
- **Faza / stage:** 5 (Stage 4.5)
- **Qaror / vaziyat:** Do'kon sahifasida LCP 2.01 soniya edi. Do'kon fotosi `loading="lazy"` bilan, script va shriftlardan keyin yuklanardi. Endi u birinchi navbatda yuklanadi, LCP 0.92 soniya.
- **Nega:** LCP bu ekrandagi eng katta element ko'ringan payt. O'sha element rasm bo'lsa, uni kutdirib bo'lmaydi. Pastdagi rasmlar esa "lazy" qolgani yaxshi.
- **Muqobil:** Hamma rasmni birinchi navbatda yuklash. Unda ular bir-birini sekinlashtiradi.
- **Tekshiruv savoli:** Nega bosh sahifadagi bino fotosini birinchi navbatda yuklamadik?
- **Holat:** needs review

## 2026-12-23 — Layout va page farqi
- **Faza / stage:** 5 (Stage 4.4)
- **Qaror / vaziyat:** Banner fotosi har sahifaga alohida yozilmadi, umumiy `layout.tsx` ga qo'yildi. Sahifa nomi esa sahifaning o'zida.
- **Nega:** Sahifa almashganda Next.js faqat `page` ni almashtiradi, `layout` joyida qoladi. Shuning uchun foto qayta yuklanmaydi va silliq yaqinlasha oladi.
- **Muqobil:** Banner'ni har sahifaga qo'yish. Unda foto har safar yangidan chiqib, sakrab ketadi.
- **Tekshiruv savoli:** Footer va menyuni ham nega layout'ga qo'yganmiz?
- **Holat:** needs review

## 2026-12-23 — Sahifadan chiqqanda uning holati saqlanib qoladi (Next.js Activity)
- **Faza / stage:** 5 (Stage 4.5a)
- **Qaror / vaziyat:** Do'kon sahifasidan chiqilganda tanlangan qavat o'z holiga qaytariladi (`components/ShopFloorMap.tsx`, `useLayoutEffect`).
- **Nega:** Next.js sahifani o'chirmaydi, yashirib qo'yadi, shunda "Orqaga" tez ishlaydi. Lekin tanlangan qavat ham eslab qolinadi va Qadam'ga qaytgan odam boshqa qavatni ko'rar edi. Siz esa avval do'konning o'z qavati ochilsin dedingiz.
- **Muqobil:** Holatni saqlab qolish. Uzun forma yoki qidiruv filtrida shu yaxshiroq, chunki odam yozganini yo'qotmaydi.
- **Tekshiruv savoli:** Qavat tanlovini qaytaramiz, lekin qidiruvga yozilgan so'zni nega saqlab qolgan ma'qul?
- **Holat:** needs review

## 2026-12-23 — Hamma qavat sahifa bilan birga keladi
- **Faza / stage:** 5 (Stage 4.5a)
- **Qaror / vaziyat:** Ikkala qavat chizmasi sahifaning ichida keladi, tugma faqat birini ko'rsatib, ikkinchisini yashiradi.
- **Nega:** Markaz ichida internet sekin bo'lishi mumkin. Tugma bosilganda so'rov ketmaydi, xarita darrov almashadi. Sahifa siqilgan holda 11 KB, LCP o'zgarmadi (0.91 s).
- **Muqobil:** Qavatni bosilganda yuklash. Qavatlar ko'p yoki chizmalar og'ir bo'lsa, shu yaxshiroq.
- **Tekshiruv savoli:** 10 qavatli markazda nega bu usulni qayta ko'rib chiqamiz?
- **Holat:** understood (2026-12-23: 10 qavat sekin internetda sahifani og'irlashtiradi, avval xaridorga kerakli qavatni, keyin qolganini yuklash kerak, dedi)

## 2026-12-23 — sitemap.xml va robots.txt farqi
- **Faza / stage:** 5 (Stage 4.6)
- **Qaror / vaziyat:** `sitemap.xml` da faqat xaridor sahifalari ro'yxati bor, `robots.txt` esa qidiruv tizimlaridan admin panelga kirmaslikni so'raydi.
- **Nega:** Sitemap "mana shu sahifalarni ko'r" deydi, robots "bu yerga kirma" deydi. robots.txt faqat iltimos: yomon niyatli odam uni o'qib, chetlab o'tadi. Panelni login himoya qiladi.
- **Muqobil:** Hamma sahifani olib, adminni chiqarib tashlash. Unda yangi admin sahifa adashib ro'yxatga tushishi mumkin edi.
- **Tekshiruv savoli:** Admin manzilini robots.txt ga yozish uni himoya qiladimi?
- **Holat:** understood (2026-12-23: dasturchi yomon niyatli odamga robots.txt ning qizig'i yo'qligini, u zaiflik orqali kirishga urinishini aytdi)

## 2026-12-24 — Grid ustuni matnga qarab kengayib ketishi
- **Faza / stage:** 5 (Stage 4.8)
- **Qaror / vaziyat:** O'zbekcha qidiruv sahifasi 360 px telefonda yon tomonga surilardi, jonli saytda ham. `ShopList` ga `grid-cols-1` qo'shildi, bitta so'z.
- **Nega:** Grid'ga ustun qoidasi berilmasa, ustun eng uzun qatorga qarab kengayadi. Kartochkadagi joy tavsifi bir qatorda turadi (`truncate`), shuning uchun uzun o'zbekcha matn butun ro'yxatni ekrandan chiqarib yubordi. Ruscha matn qisqaroq edi, u yerda xato ko'rinmadi. `grid-cols-1` "ustun ekrandan keng bo'lmasin" deydi, sig'magan matn "..." bilan qisqaradi.
- **Muqobil:** Sahifaga `overflow-x: hidden` berish. Surilish yo'qolardi, lekin kartochkaning o'ng cheti baribir kesilib qolardi: belgi yashirilardi, sabab qolardi.
- **Tekshiruv savoli:** Bu xato nega faqat o'zbekcha sahifada chiqdi va bundan test yozishda qanday xulosa chiqaramiz?
- **Holat:** understood (2026-12-24: o'zbekcha matn uzunroq, ustun matnga qarab kengaygan, ruscha matn sig'gan, dedi; test haqidagi xulosani AI qo'shdi: har sahifa ikkala tilda tekshiriladi)

## 2026-12-24 — Backup faqat tiklab ko'rilgandan keyin ishonchli
- **Faza / stage:** 5 (DEPLOY.md 3.3)
- **Qaror / vaziyat:** Dasturchi jonli bazadan nusxa oldi va `data.sql` ni kompyuteridagi bo'sh bazaga tikladi. 4 ta jadvaldagi sonlar mos keldi, keyin sinov bazasi o'chirildi.
- **Nega:** Fayl borligi nusxa yaroqli degani emas: birinchi `schema.sql` 0 bayt edi. Tiklash bitta tranzaksiyada qilindi: bitta xato chiqsa, hammasi bekor bo'ladi, baza yarim to'lgan holda qolmaydi.
- **Muqobil:** Supabase Pro tarifidagi kunlik avtomatik nusxa. Haqiqiy markazda shu yaxshiroq, lekin uni ham vaqti-vaqti bilan tiklab ko'rish kerak.
- **Tekshiruv savoli:** Tiklashdan oldin nega bazani `--no-seed` bilan bo'shatdik?
- **Holat:** understood (2026-12-24: seed'dagi do'konlar nusxadagilar bilan bir xil ID'li, baza takrorni qabul qilmaydi va tiklash to'xtaydi, dedi; AI tuzatishi: seed aksiya qo'shmaydi)

## 2026-12-24 — Instant Rollback nega tez va nimani qaytarmaydi
- **Faza / stage:** 5 (DEPLOY.md 3.1)
- **Qaror / vaziyat:** Dasturchi Vercel'da 0.5.0 dan 0.4.2 ga qaytdi va 0.5.0 ni qayta chiqardi. Boshlashdan oldin ikki versiya orasida migration yo'qligi tekshirildi.
- **Nega:** Vercel qayta build qilmaydi, jonli manzilni oldin yig'ilgan versiyaga ulaydi, shuning uchun tez. Lekin faqat kod qaytadi, baza qaytmaydi: oraliqda migration bo'lsa, eski kod yangi baza bilan ishlamasligi mumkin.
- **Muqobil:** `git revert` va yangi PR: sekinroq, lekin istalgan eski versiyaga qaytadi va git tarixida ko'rinadi.
- **Tekshiruv savoli:** Yangi versiya bazadagi ustunni o'chirgan bo'lsa, Instant Rollback saytni tiklaydimi? Nega?
- **Holat:** understood (2026-12-24: yo'q, chunki rollback faqat sayt kodini qaytaradi, dedi; AI qo'shimchasi: eski kod o'chirilgan ustunni so'rab xato beradi)

## 2026-12-25 — Bitta sonni ikki yo'l bilan tekshirish
- **Faza / stage:** 5 (xarajat jurnali)
- **Qaror / vaziyat:** `COSTS.md` dagi noma'lum token va narxlar Claude Code jurnalidagi oxirgi `cost-state` yozuvidan olindi. Xabarlarni alohida sanash tekshiruv uchun ishlatildi.
- **Nega:** Jurnal bitta javobni bir necha qatorga bo'lib yozadi va har qatorda o'sha token sonini takrorlaydi, hammasini qo'shsak, 2–4 baravar oshib ketadi. Har xabar bir marta sanalganda bitta sessiyada `/cost` bilan aynan mos chiqdi, qolganlarida chiqish tokenlari 1–6% kam: `/cost` jurnalga xabar bo'lib yozilmagan so'rovlarni ham sanaydi. `cost-state` esa `/cost` ning o'z hisobi, shuning uchun eski qatorlar bilan bir xil o'lchov.
- **Muqobil:** Xabarlar yig'indisini yozish. `cost-state` yo'q vositada shu qoladi, lekin son biroz kam chiqadi.
- **Tekshiruv savoli:** Ikki usul bir-biriga yaqin, lekin bir xil bo'lmagan son bersa, qaysi birini yozamiz va nega?
- **Holat:** needs review

## 2026-12-25 — O'chirmasdan to'xtatish (soft delete)
- **Faza / stage:** 5 (Stage 5.1)
- **Qaror / vaziyat:** Xato aksiya bazadan o'chirilmaydi, faqat holati `approved` dan `cancelled` ga o'zgaradi. "Qaytarish" uni yana `approved` qiladi.
- **Nega:** Baza xaridorga faqat `approved` aksiyani beradi (RLS), shuning uchun holat o'zgarishi bilan u saytda ko'rinmaydi. Qator joyida turgani uchun adashganda qaytarsa bo'ladi, jurnal esa kim va qachon to'xtatganini saqlaydi.
- **Muqobil:** Qatorni butunlay o'chirish. Shaxsiy ma'lumotda aynan shu to'g'ri: do'konchining huquqi olinganda qatori o'chiriladi (N17).
- **Tekshiruv savoli:** Nega aksiyani to'xtatganda qatorni qoldiramiz, do'konchining huquqini olganda esa o'chirib tashlaymiz?
- **Holat:** understood (2026-12-25: aksiya xato to'xtatilsa qaytarish mumkinligini, do'konchi qatorida esa shaxsiy ma'lumot borligini va kerak bo'lsa qayta so'rash mumkinligini o'zi aytdi; AI qo'shimchasi: jurnalda kim va qachon to'xtatgani qoladi)

## 2026-12-25 — Kesh: birinchi kirgan odam nega eskisini ko'rdi
- **Faza / stage:** 5 (Stage 5.1)
- **Qaror / vaziyat:** Aksiya to'xtatilgach, do'kon sahifasiga birinchi kirgan odam uni baribir ko'rardi, ikkinchisi ko'rmasdi. Do'kon va bo'lim sahifasiga bitta qator qo'shildi: `ensureStatic = "navigation"`.
- **Nega:** Kesh — oldindan tayyorlab qo'yilgan javob, sayt shuning uchun tez. Next.js birinchi odamni kuttirmaslik uchun unga build paytida saqlangan nusxani berardi, uning ichida esa o'sha paytdagi aksiyalar turardi. Endi birinchi odam yangi sahifani kutadi: kompyuterda ~0,1 soniya, keyingilar ~0,01 soniya.
- **Muqobil:** Keshni butunlay o'chirish (hamma har safar kutadi) yoki o'zgarishdan keyin sahifani o'zimiz ochib qo'yish (cron shunday qiladi, lekin xaridor bizdan oldin kirib qolishi mumkin).
- **Tekshiruv savoli:** Keshni butunlay o'chirsak, bu xato yo'qoladimi? Evaziga nimani yo'qotamiz?
- **Holat:** understood (2026-12-25: keshsiz eski narsa ko'rinmasligini, lekin har kirgan odam uchun bazaga yangi so'rov ketib, server va baza zo'riqishini aytdi; AI qo'shimchasi: har bir xaridor sahifani uzoqroq kutadi)

## 2026-12-25 — "Sahifa topilmadi" o'zi chiqmaydi
- **Faza / stage:** 5 (Stage 5.1)
- **Qaror / vaziyat:** O'zimizning `not-found.tsx` 0.1.0 dan beri bor edi, lekin noto'g'ri manzilda inglizcha sahifa chiqardi. `[...rest]` nomli sahifa qo'shildi: hech bir sahifaga mos kelmagan manzilni u ushlaydi.
- **Nega:** Next.js bizning sahifani faqat kodimiz `notFound()` ni chaqirganda ko'rsatadi. Manzil hech bir sahifaga mos kelmasa, kodimiz umuman ishlamaydi va chaqiradigan joy bo'lmaydi.
- **Muqobil:** `global-not-found` fayli. U hali sinov (experimental) holatida va sahifa tilini bilmaydi.
- **Tekshiruv savoli:** `/uz/shops/yoq` da oldin ham o'zimizning sahifa chiqardi, `/uz/yoq` da esa yo'q. Farqi nimada?
- **Holat:** needs review

## 2026-12-25 — Rasmni yuborishdan oldin telefonning o'zida kichraytirish
- **Faza / stage:** 5 (Stage 5.5)
- **Qaror / vaziyat:** Telefonda olingan 5–8 MB rasm panelda tanlanganda brauzerning o'zi uni ikki o'lchamga qirqadi va faqat shu kichik nusxalarni yuboradi. 5.6 MB rasm 446 KB bo'ldi.
- **Nega:** Vercel 4.5 MB dan katta so'rovni qabul qilmaydi. Kichik rasm xaridorda ham tez ochiladi. Qayta chizilganda rasm ichidagi yashirin ma'lumot (qayerda olingani) ham yo'qoladi. Lekin brauzerdan kelganga ishonib bo'lmaydi: server rol, hajm va fayl ichini o'zi yana tekshiradi.
- **Muqobil:** Asl rasmni to'g'ridan-to'g'ri omborga yuklash. Asl sifat kerak bo'lsa (masalan, chop etish uchun) shu yaxshiroq.
- **Tekshiruv savoli:** Brauzer allaqachon faqat rasm yuborayotgan bo'lsa, server nega fayl ichini yana tekshiradi?
- **Holat:** understood (2026-12-26, `savol`: yuborayotgan odam xodimligi va JPEG nomi ostida boshqa narsa yo'qligi tekshirilishi kerakligini o'zi aytdi. AI qo'shimchasi: so'rovni brauzersiz ham yuborsa bo'ladi)

## 2026-12-25 — Xato yozilgan so'zni topish: harflar farqini sanash (edit distance)
- **Faza / stage:** 5 (Stage 5.2)
- **Qaror / vaziyat:** "Qaddam" yozilsa, sayt va bot "Balki shuni qidirgandirsiz: Qadam" deydi.
- **Nega:** Dastur bir so'zni ikkinchisiga aylantirish uchun nechta harfni qo'shish, o'chirish yoki almashtirish kerakligini sanaydi. "Qaddam" → "Qadam" uchun 1 ta. Uzun so'zda 2 tagacha, qisqasida 1 ta xatoga ruxsat bor, 3 harfgacha umuman yo'q: qisqa so'zlar bir-biriga juda o'xshash.
- **Muqobil:** Tayyor kutubxona (Fuse.js). Minglab do'kon yoki mahsulot bo'lsa, shu yaxshiroq.
- **Tekshiruv savoli:** Nega 3 harfli so'zda bitta xatoga ham ruxsat bermadik?
- **Holat:** understood (2026-12-26: 3 harfli so'zda bitta harf butunlay boshqa so'z beradi, uzun so'zda 2 ta xato bilan ham ma'no saqlanadi)

## 2026-12-25 — O'lchov natijasini solishtirishdan oldin sharoit bir xilligini tekshirish
- **Faza / stage:** 5 (dizayn)
- **Qaror / vaziyat:** Yangi dizayndan keyin tezlik 2.8 soniya chiqdi, 24-dekabrda 1.14 edi. Eski versiyani ham shu yerda o'lchadik: u ham 3.1 chiqdi.
- **Nega:** Farq koddan emas, o'lchov dasturining boshqa versiyasi va kompyuter bandligidan edi. Ikki natijani faqat bir xil sharoitda solishtirsa bo'ladi.
- **Muqobil:** Faqat jonli saytni o'lchash. Haqiqiy odam ko'radigan natijaga yaqin, lekin buning uchun avval merge kerak.
- **Tekshiruv savoli:** Kecha 1.1, bugun 2.8 chiqsa, kodni tuzatishdan oldin nimani tekshirasiz?
- **Holat:** understood (2026-12-26, `savol`: necha marta o'lchangani, internet, qurilma, birinchi yoki takroriy ochilish bir xilligini, keyin kechadan beri nima o'zgarganini tekshirishni o'zi aytdi)

## 2026-12-25 — JavaScript'siz ham ishlaydigan sahifa (progressive enhancement)
- **Faza / stage:** 5 (dizayn)
- **Qaror / vaziyat:** Server hamma narsani tayyor holda beradi: yoqilgan chiroqlar, chizilgan yo'l, ikkala qavat. JavaScript faqat pastda hali ko'rinmagan joyni "o'chirib", odam yetib kelganda "yoqadi".
- **Nega:** Skript yuklanmasa yoki xato bersa ham xaridor do'konni topadi. Teskarisi bo'lsa (server yashiradi, skript ochadi), xatoda sahifa bo'sh qoladi.
- **Muqobil:** Hammasini JavaScript bilan chizish. O'yin yoki murakkab ilova uchun shu qulayroq.
- **Tekshiruv savoli:** Bo'lim eshiklari oddiy havola bo'lgani JavaScript o'chiq telefonda nimani o'zgartiradi?
- **Holat:** understood (2026-12-26: JavaScript kelmasa ham havola ochiladi, faqat harakatlar yo'qoladi; faqat JavaScript bilan ishlaydigan eshik ochilmasdi)

## 2026-12-26 — O'lchov asbobi o'lchanayotgan narsani o'zgartirmasin
- **Faza / stage:** 5 (Ship), reliz 0.6.0
- **Qaror / vaziyat:** Jonli saytni Lighthouse bilan 15 marta ochish kerak edi, lekin har ochilish statistikada "tashrif" bo'lib sanaladi. Lighthouse'ning bloklash sozlamasi lokal sinovda sanash so'rovini to'xtatmadi, shuning uchun uni Chrome kengaytmasi bilan to'sdik.
- **Nega:** `sendBeacon` sahifa yopilganda ham ketadigan alohida turdagi so'rov, oddiy bloklash unga ta'sir qilmasligi mumkin. To'siq ishlashini avval lokal sahifada sinab, keyin jonli saytga o'tdik.
- **Muqobil:** Serverda tekshiruvni belgilab, sanamaslik (masalan, maxsus header). Tez-tez o'lchansa qulayroq, lekin kodga yangi narsa qo'shadi, relizda esa yangi funksiya qo'shilmasligi kerak edi.
- **Tekshiruv savoli:** Nega to'siqni avval jonli saytda emas, lokal sahifada sinadik?
- **Holat:** understood (2026-12-26, `savol`: to'siq ishlamasa, statistikaga xato ma'lumot tushishini va keyin xaridor tashrifini tekshiruvnikidan ajratib bo'lmasligini o'zi aytdi)

## 2026-12-26 — Open Graph va structured data: bir sahifa, ikki xil o'quvchi
- **Faza / stage:** 5 (Ship), 5.3
- **Qaror / vaziyat:** Havola Telegram'da ulashilganda rasm, nom va tavsif chiqishi, Google esa sahifa nima haqida ekanini bilishi kerak edi.
- **Nega:** Telegram sahifani odamdek ko'rmaydi, faqat `<meta property="og:...">` yozuvlarini o'qiydi. Google uchun esa `application/ld+json` ichida alohida ro'yxat bor. Do'konlar o'ylab topilgani uchun ularni Google'ga "do'kon" deb emas, "sahifa" deb aytdik.
- **Muqobil:** Hamma sahifaga bitta tayyor rasm. Oson, lekin do'kon havolasi qaysi do'konniki ekani bilinmasdi.
- **Tekshiruv savoli:** Aksiyalar rasmiga nega "−20%" deb yozmadik?
- **Holat:** needs review

## 2026-12-26 — Asosiy ish va yordamchi ishni ajratish: `after()`
- **Faza / stage:** 5 (Ship), 5.4
- **Qaror / vaziyat:** Aksiya tasdiqlanganda do'konchiga Telegram xabari ketishi kerak, lekin Telegram ishlamasa ham tasdiqlash buzilmasligi shart.
- **Nega:** Avval qaror bazaga yoziladi va xodimga javob qaytadi, xabar shundan keyin yuboriladi (`after()`). Xabardagi xato ushlanadi va faqat jurnalga yoziladi, qarorga ta'sir qilmaydi.
- **Muqobil:** Xabarni navbatga yozib, ketmaguncha qayta urinish. Ishonchliroq, lekin yangi jadval va yangi jarayon kerak.
- **Tekshiruv savoli:** Xabarni bazaga yozishdan oldin yuborsak, qanday xato bo'lishi mumkin?
- **Holat:** understood (2026-12-26: ikkinchi urinishda; avval baza bo'lsa aksiya darrov chiqadi va xodim kutmaydi, xabar orqada ketadi. Xabar yo'qolishi mumkinligini AI qo'shib aytdi)

## 2026-12-26 — Xato yozilgan so'zni topish: harflar soni va eshitilishi
- **Faza / stage:** 5 (Ship), qidiruv (F11)
- **Qaror / vaziyat:** "krasofka" yozgan xaridorga krossovka sotadigan do'konlarni taklif qilish kerak edi. Bu so'z to'g'risidan 3 ta harf bilan farq qiladi, bizning chegara esa 2 ta.
- **Nega:** Chegarani 3 ga ko'tarsak, boshqa so'zlarga noto'g'ri takliflar chiqardi. Buning o'rniga so'zlarni eshitilishi bo'yicha ham solishtirdik: a va o, v va f bir xil, qo'sh harf bitta deb olinadi.
- **Muqobil:** Ko'p uchraydigan xatolar ro'yxatini qo'lda yozish. Oson, lekin hech qachon to'liq bo'lmaydi.
- **Tekshiruv savoli:** Nega taklif faqat hech narsa topilmaganda chiqadi?
- **Holat:** needs review

## 2026-12-26 — Error boundary: buzilgan qism butun sahifani yiqitmasin
- **Faza / stage:** 5 (Ship), 5.3
- **Qaror / vaziyat:** Sahifada xato chiqsa, xaridor Next.js ning inglizcha sahifasini ko'rardi. Endi uch qavatli himoya bor: sahifa, sayt ramkasi va eng oxirgi zaxira.
- **Nega:** React'da `error.tsx` o'zining ichidagi xatoni ushlaydi, lekin yonidagi `layout.tsx` xatosini ushlamaydi. Shuning uchun bir qavat yetmaydi: shapka buzilsa, undan yuqoridagi `error.tsx` kerak. Oxirgi zaxira tarjima va bazaga umuman tayanmaydi, chunki aynan ular buzilgan bo'lishi mumkin.
- **Muqobil:** Bitta umumiy xato sahifasi. Kod kamroq, lekin kichik xatoda ham menyu va aloqa yo'qolardi.
- **Tekshiruv savoli:** Nega eng oxirgi xato sahifasi matnni ikkala tilda birdan ko'rsatadi?
- **Holat:** understood (2026-12-26: uchinchi urinishda; til aniqlanmagani uchun matn ikki tilda, bazaga tayansa zaxira sahifaning o'zi ham ochilmay qolardi)

## 2026-12-26 — aal1 va aal2: 2FA'ni sayt ham, baza ham tekshiradi
- **Faza / stage:** 5 (Ship), 5.8
- **Qaror / vaziyat:** Kirgan odamga Supabase imzolangan "ruxsatnoma" (token) beradi. Unda `aal1` (faqat parol) yoki `aal2` (parol va kod) yoziladi. 2FA ulagan xodimda `aal2` bo'lmasa, panel ham, baza ham rad etadi.
- **Nega:** Baza manzili va ochiq kaliti brauzerda ko'rinadi, shuning uchun parolni bilgan odam saytni chetlab, bazaga o'zi so'rov yuborishi mumkin. Xodimda 2FA borligini cookie'dan emas, Auth serveridan so'raymiz: cookie foydalanuvchining kompyuterida turadi va uni o'zgartirsa bo'ladi.
- **Muqobil:** Faqat saytda tekshirish. Baza tashqaridan yopiq bo'lsa (faqat server ulansa), shu yetardi.
- **Tekshiruv savoli:** O'g'ri parolni bilsa va saytga umuman kirmasa, uni nima to'xtatadi?
- **Holat:** understood (2026-12-26: ikkinchi urinishda; 2FA ulagan, lekin kod kiritmagan xodimga baza bermaydi, ulamaganga beradi)
