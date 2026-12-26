# PRD — Product Requirements Document

> Faza 1 da birinchi versiya (nima va nega), Faza 3 da batafsil versiya.
> Stakeholder hal qilishi kerak bo'lgan savollar → `OPEN_QUESTIONS.md`. Taxminlar **ASSUMPTION** deb belgilanadi.
> **QAROR** — dasturchi hal qilgan. **ASSUMPTION** — hali tasdiqlanmagan taxmin.
> "Savol 12" kabi raqamlar `OPEN_QUESTIONS.md` dagi savollarga ishora qiladi.

- **Versiya:** 0.2 (Faza 3, batafsil) · **Sana:** 2026-12-18 · **Holat:** tasdiqlangan
- **1-qism** (1–3-bo'limlar): dasturchi o'qidi, tuzatildi. **2-qism** (4, 5 va 8-bo'limlar): dasturchi o'qidi, tuzatildi. **3-qism** (6, 7 va 10-bo'limlar): dasturchi o'qidi, tuzatildi.
- **0.2 da nima qo'shildi:** versiyalar kunlari, N5, N6 va N17 ni tekshirish usuli, 9-bo'lim (texnik yo'nalish), yangi xavflar X10 va X11, CSV import keyingi versiyada, haqiqiy do'konlar ro'yxati kelganda (2026-12-26 da o'zgardi, oldin 0.4 edi). Dasturchi o'qidi, 2026-12-26.

## 1. Muammo
Savdo markaziga kelgan xaridor kerakli do'kon qaysi qavatda va qayerda ekanini bilmaydi.
Aksiyalarni ham bitta joydan ko'ra olmaydi.

| Kim | Qanday muammo | Hozir nima qiladi (ASSUMPTION) |
|---|---|---|
| Markaz ichidagi xaridor | Do'kon qaysi qavatda va qayerda ekanini bilmaydi | Aylanib yuradi yoki qorovuldan so'raydi |
| Uydagi xaridor | Qaysi do'kon va aksiyalar borligini oldindan bilmaydi | Borib ko'radi |
| Do'konchi | Aksiyasini markazga kelgan hammaga yetkaza olmaydi | O'z Telegram kanalida e'lon qiladi |
| Markaz rahbariyati | Markaz darajasi internetda ko'rinmaydi, xaridor nimani qidirishi noma'lum | Bunday sayti yo'q |

**Nima hali isbotlanmagan:**
- Xaridorlar haqiqatan qiynalayotgani haqida raqam yoki shikoyat berilmagan (savol 12).
- Ovozli xabarlar xodimning taklifi. Rahbariyat qaysi birini tasdiqlagani noma'lum (savol 1).

## 2. Maqsad va muvaffaqiyat mezonlari
**Asosiy maqsad:** QR kodni ochgan xaridor, hatto telefonni kam ishlatadigan odam ham, kerakli do'konni
yordamsiz va tez topadi.

**Qo'shimcha maqsadlar:**
- Aksiyalar bitta joyda turadi va eskirib qolmaydi.
- Sayt markazning darajasini ko'rsatadi.
- Markaz xaridorlar nimani qidirayotganini biladi.

| ID | Mezon | Qanday tekshiramiz | Asos |
|---|---|---|---|
| M1 (asosiy) | 3 kishining **har biri** do'konni yordamsiz 1 daqiqada topadi | Quyidagi test | QAROR |
| M2 | Sahifaning asosiy qismi 2.5 soniyagacha ochiladi (ochilishlarning 75 foizida) | Lighthouse mobil rejimida 3 marta, mediana; deploy'dan keyin telefonda | QAROR (savol 27, `RESEARCH.md` 2.2) |
| M3 | Do'kon ko'pi bilan 3 bosishda topiladi | Bosh sahifa → bo'lim → do'kon yo'lida bosishlarni sanaymiz | TZ, 3-bo'lim |
| M4 | Xarita har doim to'g'ri do'konni ko'rsatadi | Hamma demo do'konni bittalab ochib, ro'yxat bilan solishtiramiz | TZ, 3-bo'lim |
| M5 | Muddati o'tgan aksiya o'zi yo'qoladi | Bugun tugaydigan sinov aksiyasi ertaga saytda ham, botda ham ko'rinmaydi, hech kim qo'lda o'chirmaydi | QAROR; TZ, 3-bo'lim |

**M1 testi qanday o'tadi:**
- **Kim (QAROR):** yoshi katta ustoz va 2 kursdosh.
- **Vazifa (ASSUMPTION):** har kim 2 ta do'kon topadi: birini nomi bilan, birini bo'lim orqali. Saytni oldin ko'rmagan bo'ladi.
- **Vaqt (ASSUMPTION):** har do'kon uchun alohida 1 daqiqa, bosh sahifa ochilgandan boshlab. Odam do'kon qavati va joyini aytsa, topgan hisoblanadi.
- **Natija:** bitta odam topa olmasa ham, test o'tmaydi. U to'xtagan ekranni tuzatib, testni qaytaramiz.

**M1 holati: birinchi versiya uchun o'tdi (dasturchi qarori, 2026-12-25, `decisions.md`).**
- 3 kishining hammasi kerakli do'konni yordamsiz topdi.
- Ustoz o'ziga kerakli bo'limni 1 daqiqaga yetmasdan topdi va "oson" dedi.
- Chegarasi: qolganlarning vaqti o'lchanmagan. 3 kishi kam, keyingi versiyalarda sinov ko'proq odam bilan o'tkaziladi.
- Kuzatuv: birinchi kirishda saytga biroz ko'nikish kerak bo'ldi.
- Kuzatuv: bitta telefonda birinchi ochilish sal sekinroq bo'ldi. Sababi mobil internet yoki eskiroq, protsessori kuchsizroq telefon bo'lishi mumkin, tekshirilmagan.

**Ishga tushgandan keyin nimani kuzatamiz** (maqsad raqami berilmagan, savol 13):
- qidiruv → do'kon sahifasi → aloqa bosishlari;
- aksiya ko'rishlari;
- QR dan kirishlar, **har bir QR alohida (QAROR)**: qaysi joydagi QR ishlashini bilamiz.

Saytga kirish markazga kelish degani emas, ularni alohida hisoblaymiz (TZ, 10-bo'lim).

**Versiyalar (QAROR):** har qadam alohida versiya, har biridan keyin ishlaydigan sayt bo'ladi.

| Versiya | Nima kiradi | Talablar | Mezon |
|---|---|---|---|
| 0.1 | Sayt: bosh sahifa, qidiruv, xarita, do'kon sahifasi (aksiyalarsiz). 18–21-dekabr | F1–F17, F37 | M1–M4 |
| 0.2 | Admin panel, bot, aksiyalar, 2FA (N18). 22–24-dekabr | F18–F30, F35, F36 | M5 |
| 0.3 | Analitika. 25-dekabr | F31–F34, F38 | — |
| 0.4 | Avval qolib ketgan ishlar | — | — |
| 0.5 | Brend va logotip, fotolar, bosh sahifada aksiyalar, ulashish tugmasi, sitemap, maxfiylik sahifasi. 23-dekabr | F3, F5, N10, N17 | — |
| 0.6 | Topilgan kamchiliklar, tartibi `STAGES.md` Stage 5 da; 2FA oxirida, vaqt qolsa (dasturchi qarori, 2026-12-25) | F39, F40, F11, F37, F25, F35, F36, N4, N5, N8, N11, N18 | — |
| Keyingi versiya | Mahsulot va narx: TZ da ham 2-bosqich (dasturchi qarori, 2026-12-25). CSV/Excel import: haqiqiy do'konlar ro'yxati kelganda (dasturchi qarori, 2026-12-26). Xaritada "Siz shu yerdasiz" belgisi (dasturchi qarori, 2026-12-26) | — | — |

**Eslatma (2026-12-23):** 0.2–0.4 qatorlari dastlabki reja. Amalda bot orqali aksiya yuborish 0.3.0 da, analitika 0.4.0 da chiqdi. Amaldagi reja: `STAGES.md`.

Vazifalar va soatlar: `STAGES.md` (47.5 / 52 soat, 27-dekabr faqat zaxira).

QR kodlar 0.1 da ham ishlaydi, har birining o'z havolasi bo'ladi. Sanash 0.3 da qo'shiladi (F32).

**Muddat (QAROR, 2026-12-23):** topshirish 2026-12-25 kechqurun, 26–27-dekabr zaxira. Dastlabki qaror: 2026-12-26 gacha maqsad 0.3, eng kami 0.2, chunki TZ da bot va admin panel majburiy.
Ulgurmagan versiya keyin chiqadi, Must qisqarmaydi.
**ASSUMPTION:** versiya "tugadi" degani uning hamma Must talabi tekshiruvdan o'tgan, mezoni bajarilgan va sayt ishga tushgan.

## 3. Foydalanuvchilar (personas)
| Rol | Kim | Asosiy ehtiyoj | Qayerda ishlaydi |
|---|---|---|---|
| **Markaz ichidagi xaridor** (asosiy) | QR kodni telefonda ochgan odam | Do'konni tez topish | Sayt, bot |
| Uydagi xaridor | Kelishni rejalayotgan odam | Do'kon va aksiyalarni oldindan bilish | Sayt, bot |
| Do'konchi | Do'kon vakili | Aksiyasini xaridorga yetkazish | Faqat bot, faqat o'z do'koni |
| Kontent-menejer | Markaz xodimi | Do'kon va aksiyalarni yangi va to'g'ri saqlash | Admin panel |
| Superadmin | Markazning mas'ul xodimi | Kim nima qila olishini nazorat qilish | Admin panel |

Buyurtmachi — markaz rahbariyati. Uning tizimda alohida roli yo'q.

**Asosiy foydalanuvchi qanday odam:**
- Yoshi va tajribasi har xil, ba'zilari kompyuter ishlatmagan.
- Markaz ichida turibdi, shoshayotgan va interneti sekin bo'lishi mumkin (**ASSUMPTION**, savol 9).
- O'zbek yoki rus tilida o'qiydi. Ro'yxatdan o'tmaydi (TZ).

**Admin panelda kim nima qiladi (QAROR):**

| Ish | Superadmin | Kontent-menejer |
|---|---|---|
| Kirish huquqini berish va olib qo'yish | Ha | Yo'q |
| Do'kon va aksiyalarni tahrirlash | Ha | Ha |
| Markaz ma'lumotini tahrirlash (ish vaqti, manzil, aloqa, banner) | Ha (**ASSUMPTION**) | Ha |
| Do'konchi yuborgan aksiyani tasdiqlash | Zaxira: kontent-menejer yo'q bo'lsa | Ha, asosiy |
| Hisobotni ko'rish | Ha | Ha |

Kirish huquqi xodimga (panel) va do'konchiga (bot) beriladi. Aksiyani kontent-menejer tasdiqlaydi, chunki
kundalik ishni u yuritadi. U yo'q bo'lsa, superadmin tasdiqlaydi, aks holda aksiya kutib qoladi.
Buyurtmachi buni hali tasdiqlamagan (savol 6).

Panel o'zbek va rus tilida, sayt kabi (dasturchi qarori, 2026-12-21). Yangi xodimni superadmin vaqtinchalik
parol bilan qo'shadi, xodim birinchi kirishda parolini o'zgartiradi (email yuborilmaydi, `decisions.md`).

## 4. Asosiy foydalanish ssenariylari (user stories)
**Xaridor**
- **S1.** Men markaz ichidagi xaridor sifatida do'konni nomi bilan qidirmoqchiman, chunki qayerda ekanini bilmayman.
- **S2.** Men markaz ichidagi xaridor sifatida bo'lim tanlamoqchiman, chunki menga oyoq kiyim kerak, lekin do'kon nomini bilmayman.
- **S3.** Men markaz ichidagi xaridor sifatida do'kon joyini xaritada ham, so'z bilan ham ko'rmoqchiman, chunki xaritani o'qishga qiynalaman.
- **S4.** Men xaridor sifatida ish vaqtini darhol ko'rmoqchiman, chunki menga boshqa narsa kerak emas.
- **S5.** Men uydagi xaridor sifatida aksiyalarni ko'rmoqchiman, chunki borishga arziydimi, shuni bilmoqchiman.
- **S6.** Men uydagi xaridor sifatida do'konga qo'ng'iroq qilmoqchiman, chunki kerakli tovar bor-yo'qligini so'ramoqchiman.
- **S7.** Men xaridor sifatida do'konni botdan topmoqchiman, chunki Telegram menda doim ochiq.

**Do'konchi va markaz xodimlari**
- **S8.** Men do'konchi sifatida aksiyani botdan yubormoqchiman, chunki alohida panelni o'rganishga vaqtim yo'q.
- **S9.** Men kontent-menejer sifatida aksiyani chiqishidan oldin tekshirmoqchiman, chunki xato ma'lumot xaridorni aldaydi.
- **S10.** Men kontent-menejer sifatida do'kon ma'lumotini yangilamoqchiman, chunki eskirgan ma'lumotga xaridor ishonmay qo'yadi.
- **S11.** Men superadmin sifatida kirish huquqini berib, olib qo'ymoqchiman, chunki begona odam yoki ishdan ketgan xodim hech narsani o'zgartirmasligi kerak.
- **S12.** Men superadmin yoki kontent-menejer sifatida hisobotni ko'rmoqchiman, chunki odamlar nimani qidirishini va qaysi QR ishlashini bilmoqchiman.

## 5. Funksional talablar
- **Must** — busiz o'z versiyasi chiqmaydi (versiyalar 2-bo'limda). Har birining tekshiruvi yozilgan.
- **Should** — o'z versiyasi rejasida bor, lekin ulgurmasak 0.4 ga qoladi.
- **Could** — faqat vaqt ortsa qilinadi, aks holda 0.4 ga qoladi.

Muhimlik darajalarini AI taklif qildi, dasturchi ko'rib chiqib, tuzatdi (2026-12-17). Yulduzcha (*) — TZ da majburiy, lekin bu yerda Should.
Qisqarsa, TZ dan chetga chiqish sifatida `decisions.md` ga yoziladi.

### Bosh sahifa va til
| ID | Talab | Muhimlik | Qanday tekshiramiz |
|---|---|---|---|
| F1 | Qidiruv tepada turadi | Must | 360 px ekranda sahifani surmasdan ko'rinadi |
| F2 | 6 ta bo'lim (erkaklar, ayollar, bolalar, oyoq kiyim, kosmetika, boshqalar) eng ko'zga tashlanadi, tanlash majburiy emas | Must | Har bo'lim o'z ro'yxatini ochadi; ish vaqtini bo'lim tanlamasdan ko'rsa bo'ladi |
| F3 | Bugungi ish vaqti tepada bitta qatorda ("Bugun 10:00–22:00"); manzil, aloqa, faol aksiyalar va "Xarita" tugmasi ham bor | Must | 360 px ekranda ish vaqti surmasdan ko'rinadi; qolganlari bosh sahifada topiladi, tugma xaritani ochadi |
| F4 | Sayt o'zbek va rus tilida, til tugmasi tepada | Must | Har ekranda til almashtiriladi: tugma va sarlavhalar o'zgaradi, odam o'sha ekranda qoladi |
| F5 | Qidiruvni pastga surmaydigan kichik rasm (banner) | Must | Banner bosh sahifada ko'rinadi, 360 px ekranda qidiruv va bo'limlar boshi surmasdan ko'rinib turadi |
| F40 | Noto'g'ri manzilda o'zimizning sahifa chiqadi: o'zbekcha yoki ruscha, logotip va bosh sahifa tugmasi bilan (dasturchi, 2026-12-25) | Must | Yo'q sahifa, yo'q do'kon va `/index.html` kabi manzil: 404 va bizning sahifa, 360 va 1280 px da |

### Qidiruv va bo'limlar
| ID | Talab | Muhimlik | Qanday tekshiramiz |
|---|---|---|---|
| F6 | Nom, bo'lim va kalit so'z bo'yicha qidirish | Must | Har turdan bittadan so'rov yozamiz, to'g'ri demo do'kon chiqadi |
| F7 | Qidiruv o'zbekcha lotin va kirillni hamda ruschani tushunadi | Must | "oyoq kiyim", "оёқ кийим" va "обувь" bir xil do'konlarni chiqaradi; do'kon nomi ham boshqa alifboda topiladi ("зара" → ZARA) |
| F8 | Ro'yxatda do'kon nomi, rasmi va qavati bor, qavatni tanlasa bo'ladi | Must | 2-qavat tanlansa, faqat 2-qavat do'konlari qoladi |
| F9 | Bitta do'kon bir nechta bo'limda chiqa oladi | Must | Bolalar oyoq kiyimi do'koni "Bolalar" da ham, "Oyoq kiyim" da ham bor |
| F10 | Hech narsa topilmasa, tushunarli xabar va bo'limlar chiqadi | Should | |
| F11 | Nom xato yozilsa, o'xshash do'kon taklif qilinadi | Should | "zarra" yozilsa, ZARA taklif qilinadi. Ulgurmasa, 0.1 ni to'xtatmaydi |

### Xarita
| ID | Talab | Muhimlik | Qanday tekshiramiz |
|---|---|---|---|
| F12 | 2 ta demo qavat, ular almashtiriladi | Must | Qavat almashsa, o'sha qavat do'konlari ko'rinadi |
| F13 | Tanlangan do'kon rang va belgi bilan ajralib turadi, kerakli qavat o'zi ochiladi | Must | M4: hamma demo do'kon bittalab tekshiriladi |
| F14 | Xaritada do'kon bosilsa, uning sahifasi ochiladi | Must | 360 px telefonda barmoq bilan bosib ko'ramiz |
| F15 | Xarita kattalashadi va kichrayadi | Must | Telefonda kattalashtirib, eng kichik do'kon nomini o'qiymiz |
| F37 | Bo'lim ro'yxatidagi "Xaritada ko'rish" tugmasi shu bo'limning hamma do'konini xaritada ajratib ko'rsatadi | Should* | |

### Do'kon sahifasi
| ID | Talab | Muhimlik | Qanday tekshiramiz |
|---|---|---|---|
| F16 | Nomi, rasmi, nima sotilishi, ish vaqti va joyi ("2-qavat, eskalator yonida") xarita bilan bitta sahifada | Must | Hamma demo do'konda bu maydonlar to'la |
| F17 | Telefon va Telegram tugmalari ishlaydi | Must | Telefon tugmasi qo'ng'iroqni, Telegram tugmasi do'konning Telegramini ochadi |

### Aksiyalar
| ID | Talab | Muhimlik | Qanday tekshiramiz |
|---|---|---|---|
| F18 | Alohida bo'lim: har aksiyada rasm, muddat, shart va qaysi do'konniki ekani bor. Boshlanish kuni kelmagan aksiya hali ko'rinmaydi (dasturchi qarori, 2026-12-21: xaridor boshlanmagan aksiya uchun do'konga borib qolmasin) | Must | Har demo aksiyada to'rttasi ham ko'rinadi |
| F19 | Muddati o'tgan aksiya o'zi yo'qoladi. **ASSUMPTION:** oxirgi kun ham amal qiladi | Must | M5: ertasi kuni saytda ham, botda ham yo'q |
| F20 | Butun markazning aksiyasi ham bo'ladi (savol 4), uni kontent-menejer qo'shadi | Should | |

### Telegram bot
| ID | Talab | Muhimlik | Qanday tekshiramiz |
|---|---|---|---|
| F21 | Do'kon nomi yozilsa, qisqa ma'lumot va "Xaritada ko'rish" tugmasi chiqadi | Must | Tugma saytda aynan shu do'konni ochadi |
| F22 | Ish vaqti, aloqa va manzilni bot o'zi yozadi; bo'limlar, aksiyalar va "Qavatlar xaritasi" saytni ochadi | Must | Har tugmani bosib ko'ramiz, har biri o'z sahifasini ochadi yoki javobini yozadi |
| F23 | Bot o'zbek va rus tilida | Must | Til almashsa, menyu va javoblar o'zgaradi |
| F24 | Do'konchi faqat o'z do'koni uchun aksiya yuboradi: rasm, shart, muddat | Must | Huquqi yo'q odam yubora olmaydi; do'konchi boshqa do'konni tanlay olmaydi |
| F25 | Do'konchiga aksiyasi tasdiqlangani yoki rad etilgani va sababi yoziladi | Should | |
| F35 | Do'konchi o'z aksiyasini bekor qilib, tuzatilganini qayta yuboradi, kontent-menejer yana tasdiqlaydi. Bekor qilingani darhol yo'qoladi, xodim uni qaytara olmaydi (`decisions.md`, 2026-12-26) | Should* | |
| F26 | "Biz haqimizda" tugmasi | Could | |

### Admin panel
| ID | Talab | Muhimlik | Qanday tekshiramiz |
|---|---|---|---|
| F27 | 2 ta rol 3-bo'limdagi huquqlar jadvali bo'yicha ishlaydi | Must | Kontent-menejer huquq bera olmaydi; huquqi olingan odam kira olmaydi |
| F28 | Do'kon qo'shiladi, tahrirlanadi, yashiriladi, xaritadagi joyga biriktiriladi, joyi so'z bilan yoziladi | Must | Bitta do'konni o'zgartiramiz: saytda ham, botda ham yangisi ko'rinadi |
| F36 | Markazning ish vaqti, manzili, aloqasi va banneri paneldan o'zgartiriladi | Must | Ish vaqtini o'zgartiramiz: dasturchisiz saytda ham, botda ham yangisi ko'rinadi. Banner va do'kon rasmi telefonda olingan 5–8 MB rasm bilan almashadi, saytda darhol ko'rinadi; yuklash xato bersa, eskisi qoladi |
| F29 | Kontent-menejer aksiyani tasdiqlaydi, rad etadi, tahrirlaydi va tarjima qo'sha oladi. U yo'q bo'lsa, superadmin tasdiqlaydi | Must | Tasdiqlanmagan va rad etilgan aksiya xaridorga ko'rinmaydi; superadmin ham tasdiqlay oladi; tarjimasiz aksiya ikkala tildagi saytda yuborilgan tilida chiqadi |
| F39 | Tasdiqlangan aksiyani ikkala rol ham to'xtatadi, adashsa qaytaradi, matni va sanalarini tuzatadi (dasturchi, 2026-12-25) | Must | To'xtatilgani saytdan darhol yo'qoladi, bazada va jurnalda qoladi; kutayotgan va rad etilgan aksiyaga bu tugmalar ta'sir qilmaydi |
| F30 | O'zgarishlar jurnali: kim, qachon, nimani o'zgartirgan | Must | Do'kon va aksiyani o'zgartiramiz, ikkalasi ham jurnalda bor |

### Analitika
| ID | Talab | Muhimlik | Qanday tekshiramiz |
|---|---|---|---|
| F31 | Sayt tashrifi, qidiruv, do'kon sahifasi, aloqa bosish va aksiya ko'rish sanaladi, panelda umumiy sonlar ko'rinadi | Must | Har amalni 1 marta qilamiz, o'z soni 1 taga oshadi |
| F32 | Har QR bosh sahifani ochadi va alohida sanaladi | Must | Kirish va lift QR kodidan bittadan kiramiz: bosh sahifa ochiladi, ikkalasi alohida 1 taga oshadi |
| F33 | Kun, hafta va oy bo'yicha hisobot | Should* | |
| F34 | Hech narsa topilmagan qidiruvlar ro'yxati | Could | |
| F38 | Ma'lumoti to'liq do'konlar ulushi | Could | |

**CSV/Excel import:** keyingi versiyada, haqiqiy do'konlar ro'yxati kelganda (savol 21). Ungacha 12 ta demo do'kon qo'lda kiritiladi.

## 6. Nofunksional talablar
Must, Should, Could va yulduzcha (*) ma'nosi 5-bo'limdagidek. Darajalarni AI taklif qildi, dasturchi ko'rib chiqdi (2026-12-17).

### Tezlik va ishonchlilik
| ID | Talab | Muhimlik | Qanday tekshiramiz |
|---|---|---|---|
| N1 | Sahifaning asosiy qismi 2.5 soniyagacha ochiladi, ochilishlarning 75 foizida (savol 27) | Must | M2: Lighthouse mobil rejimida 3 marta, mediana; deploy'dan keyin telefonda |
| N2 | Mobil Lighthouse Performance kamida 80 | Must | Bosh sahifa, do'kon sahifasi va xaritani o'lchaymiz |
| N3 | Sayt oyiga kamida 99.5% vaqt ishlaydi, ya'ni ko'pi bilan 3.6 soat to'xtaydi | Should* | |
| N4 | Xatolar, to'xtashlar va tezlik kuzatiladi | Should* | |
| N5 | Har kuni zaxira nusxa olinadi va undan tiklab ko'rilgan | Should* | Supabase bepul tarifida zaxira yo'q, o'zimiz olamiz. Bitta nusxadan bo'sh bazaga tiklab ko'ramiz |
| N6 | Bir vaqtda 50 kishi kirsa ham sekinlashmaydi (**ASSUMPTION**, savol 33) | Should | Bu soniyasiga ~10 so'rov (`RESEARCH.md` 2.3). Sahifa keshdan kelishini va bazaga tegmasligini tekshiramiz |

N3 ni 26-dekabrgacha isbotlab bo'lmaydi: buning uchun bir oy kuzatish kerak.

### Qurilmalar va qulaylik
| ID | Talab | Muhimlik | Qanday tekshiramiz |
|---|---|---|---|
| N7 | Telefon (360 px dan), planshet, noutbuk va katta monitorda to'g'ri ko'rinadi | Must | Har ekranni 4 ta o'lchamda ochamiz: hech narsa kesilmaydi va yon tomonga surilmaydi |
| N8 | Asosiy brauzerlarda va Telegram ichida ochilganda ishlaydi | Must | Android va iPhone da S1–S3 yo'lini o'tamiz, bitta marta bot havolasi orqali |
| N9 | Klaviatura, ekran o'qigich va telefondagi katta shrift bilan ham ishlatsa bo'ladi | Should* | |
| N10 | Do'kon sahifalarini internet qidiruv tizimlari topa oladi | Should* | |
| N11 | Admin uchun qisqa qo'llanma bor | Should* | |

### Xavfsizlik va shaxsiy ma'lumotlar
| ID | Talab | Muhimlik | Qanday tekshiramiz |
|---|---|---|---|
| N12 | Sayt va panel faqat himoyalangan ulanishda (HTTPS) ishlaydi | Must | `http://` bilan ochsak, o'zi `https://` ga o'tadi |
| N13 | Huquq har bir amalda tekshiriladi, tugmani yashirish yetmaydi | Must | Kontent-menejer "Kirish huquqlari" sahifasining manzilini qo'lda yozadi va kira olmaydi |
| N14 | Juda ko'p urinish vaqtincha to'xtatiladi: panelga kirish, qidiruv, bot | Must | Parolni ketma-ket xato kiritamiz, kirish vaqtincha yopiladi |
| N15 | Odam yozgan matn va yuborgan fayl tekshiriladi | Must | Qidiruvga va aksiyaga kod yozamiz, u oddiy matn bo'lib ko'rinadi; rasm o'rniga boshqa fayl qabul qilinmaydi |
| N16 | Xaridordan ism, telefon yoki ro'yxatdan o'tish so'ralmaydi, hisobotda faqat sonlar bor | Must | S1–S7 yo'lida hech narsa so'ralmaydi; saqlangan hisobotda shaxsiy ma'lumot yo'q |
| N17 | Maxfiylik sahifasi, do'konchi roziligi va ma'lumot saqlash muddati bor (savol 32) | Should* | Do'konchi taklif havolasini ochganda bot avval "Roziman" tugmasini ko'rsatadi va bosilgan vaqtni saqlaydi. Telefon so'ralmaydi, faqat Telegram ID saqlanadi (`decisions.md`, 2026-12-21). Huquq olinsa, ma'lumot o'chiriladi. Maxfiylik sahifasida ma'lumot Germaniyada saqlanishi yozilgan (`RESEARCH.md` 2.1) |
| N18 | Adminlar parol va telefondagi ilova kodi bilan kiradi (2FA), 0.2 da (savol 21). Ixtiyoriy: kod faqat uni ulagan xodimdan so'raladi (dasturchi, 2026-12-26) | Should* | Kodsiz sessiya panelning hech bir sahifasini ocholmaydi va bazadan ma'lumot ololmaydi |

N17 demo uchun Should, lekin **haqiqiy do'konchilar ulanishidan oldin shart**.

### TZ ning 7 va 8-bo'limlari bilan solishtirish
| TZ talabi | PRD da |
|---|---|
| HTTPS · rollar · o'zgarishlar jurnali | N12 · F27, N13 · F30 |
| 2FA | N18, 0.2 da (savol 21) |
| So'rovlarni cheklash · kiritilgan ma'lumotni tekshirish | N14 · N15 |
| Telefon va Telegram ID faqat zarurda | N16; do'konchidan faqat Telegram ID olinadi, telefon yig'ilmaydi (`decisions.md`, 2026-12-21) |
| Rozilik, maxfiylik siyosati, saqlash muddati | N17 (savol 32) |
| Qonunchilikni yurist tekshirishi | Qilmaymiz, 7-bo'lim |
| Zaxira nusxa va tiklash · xatolar kuzatuvi | N5 · N4 |
| Xodim ketsa, huquqni bekor qilish | F27 |
| 360 px, brauzerlar · klaviatura va ekran o'qigich | N7, N8 · N9 |
| Lighthouse ≥80 · Core Web Vitals kuzatuvi · 99.5% | N2 · N1, N4 · N3 |
| Sinovlar: qidiruv, filtr, qavat almashish, to'g'ri do'kon | F6, F7 · F8 · F12 · F13 |
| Sinovlar: ikki til, aksiya muddati, do'konchi huquqi, botdan saytga o'tish | F4, F23 · F19 · F24 · F21 |
| CSV/Excel import | Keyingi versiyada, haqiqiy do'konlar ro'yxati kelganda (savol 21) |
| Qo'llanma | N11 |
| 2 soatlik trening, 30 kunlik kafolat | Qilmaymiz, 7-bo'lim |

## 7. Doiradan tashqari (Out of scope)
0.1, 0.2 va 0.3 da bularni **qilmaymiz**:

| Nima | Nega | Qachon |
|---|---|---|
| Xaritada "Siz shu yerdasiz" belgisi | TZ da ham 2-bosqich | Keyingi versiyada (QAROR, 2026-12-26) |
| Do'kongacha yo'l chizib berish | TZ da ham 2-bosqich | 0.4 dan keyin |
| Mahsulotlar katalogi va narxlar | Do'kon topish uchun nima sotilishi yetadi (savol 3). TZ da ham 2-bosqich | Keyingi versiya (dasturchi qarori, 2026-12-25) |
| Onlayn savdo, to'lov, yetkazib berish, bonus dasturi, promokod | TZ da 3-bosqich yoki ixtiyoriy | Rejada yo'q |
| Do'konchi uchun alohida kabinet va hisobot | Do'konchi faqat bot orqali ishlaydi | Rejada yo'q |
| Do'konchi telefon, ish vaqti kabi do'kon ma'lumotini o'zi yangilashi | Bu ma'lumot kam o'zgaradi, kontent-menejer yangilaydi (F28). TZ dan farq | Rejada yo'q |
| Alohida analitik roli | Hisobotni superadmin va kontent-menejer ko'radi, 2 ta rol yetadi | Rejada yo'q |
| Do'konchi chiqib turgan aksiyani tasdiqsiz o'zgartirishi | Bekor qilib, tuzatilganini qayta yuboradi (F35) | Rejada yo'q |
| Bot ichida xarita, bo'limlar va aksiyalar | Bular saytni ochadi | Rejada yo'q |
| Qavat rejasini panelda chizish | Reja kam o'zgaradi | Rejada yo'q |
| Do'konlarni CSV/Excel dan import qilish | 12 ta demo do'kon qo'lda kiritiladi (savol 21) | Keyingi versiyada, haqiqiy do'konlar ro'yxati kelganda (QAROR, 2026-12-26) |
| Pullik hosting va haqiqiy domen | Demo bepul tarifda ishlaydi, Vercel'ning bepul tarifi tijorat uchun emas (savol 14) | Haqiqiy ishga tushirishda |
| Yangiliklar, tadbirlar, fikr-mulohaza | MVP da yo'q (savol 5) | Buyurtmachi javobidan keyin |
| Dron videosi, haqiqiy do'konlar va rasmlar | Markaz bermagan. 2 qavat va 10–15 ta demo do'kon ishlatamiz (savol 2, 10) | Markaz berganda |
| Yurist tekshiruvi, admin treningi, 30 kunlik kafolat | Haqiqiy markaz bilan kelishuv kerak | Haqiqiy ishga tushirishda |

## 8. Ekranlar / sahifalar ro'yxati
**Ko'rinish (QAROR):** zamonaviy, och fonli, kam elementli, ko'zni chalg'itmaydigan. Rang va shrift hali tanlanmagan. "Premium" nimani anglatishi buyurtmachidan so'raladi (savol 11).

**Sayt** (tartib `brainstorm/02dizayn.md` dan)

| ID | Ekran | Nimalar bor (tepadan pastga) | Qayerga olib boradi | Talablar |
|---|---|---|---|---|
| E1 | Bosh sahifa | Til tugmasi, bugungi ish vaqti (bitta qator), qidiruv, kichik rasm, 6 ta bo'lim, "Xarita" tugmasi, aksiyalar, manzil, aloqa | E2, E3, E4, E5 | F1–F5 |
| E2 | Do'konlar ro'yxati (bo'lim yoki qidiruv natijasi) | Qidiruv, qavat tanlash, "Xaritada ko'rish" tugmasi, do'konlar: nomi, rasmi, qavati | E3, E4 | F6–F11, F37 |
| E3 | Do'kon sahifasi | Nomi, joyi so'z bilan, xarita, rasmi, nima sotiladi, ish vaqti, telefon, Telegram, shu do'kon aksiyalari | E4, qo'ng'iroq, Telegram | F13, F16, F17 |
| E4 | Xarita | Qavat tanlash, do'konlar, kattalashtirish | E3 | F12–F15, F37 |
| E5 | Aksiyalar | Faol aksiyalar: rasm, muddat, shart, kimniki | E3 | F18–F20 |

**Telegram bot**

| ID | Ekran | Nimalar bor | Qayerga olib boradi | Talablar |
|---|---|---|---|---|
| E6 | Xaridor menyusi | Do'kon topish, bo'limlar, qavatlar xaritasi, aksiyalar, ish vaqti, manzil, aloqa, til | E2, E3, E4, E5 | F21–F23, F26 |
| E7 | Do'konchi: aksiya yuborish | Rasm, shart, muddat, yuborish, natija xabari, o'z aksiyalari va bekor qilish | E10 | F24, F25, F35 |

**Admin panel**

| ID | Ekran | Nimalar bor | Kim ko'radi | Talablar |
|---|---|---|---|---|
| E8 | Kirish | Panelga kirish | Ikkala rol | F27 |
| E9 | Do'konlar | Ro'yxat, qo'shish, tahrirlash, yashirish, xaritadagi joyi | Ikkala rol | F28 |
| E10 | Aksiyalar | Tasdiq kutayotganlar, tasdiqlanganlar (to'xtatish, qaytarish, tuzatish), tugaganlar | Ikkala rol; superadmin zaxira sifatida tasdiqlaydi | F20, F29, F39 |
| E11 | Hisobot | Umumiy sonlar, QR lar alohida, davr tanlash | Ikkala rol | F31–F34, F38 |
| E12 | Kirish huquqlari | Xodimlar va do'konchilar, huquq berish va olish, do'konchi uchun bir martalik taklif havolasi | Faqat superadmin | F27 |
| E13 | O'zgarishlar jurnali | Kim, qachon, nimani | Ikkala rol (**ASSUMPTION**) | F30 |
| E14 | Markaz ma'lumoti | Ish vaqti, manzil, aloqa, banner | Ikkala rol (**ASSUMPTION**) | F36 |

## 9. Texnik yo'nalish
Batafsil: `ARCHITECTURE.md`, `decisions.md`.

- **Stack (QAROR):** bitta Next.js ilova saytni, admin panelni va botni (grammY, webhook) beradi. Baza, login va rasmlar Supabase'da. Hosting Vercel, demo uchun bepul tarif.
- **Ma'lumot qayerda:** Supabase Frankfurt, funksiyalar fra1 da. EI adekvat davlatlar ro'yxatida, shuning uchun server O'zbekistonda bo'lishi shart emas (`RESEARCH.md` 2.1).
- **Bepul limitlar yetishi uchun 3 ta qoida:** sahifalar keshdan beriladi, qidiruv telefonda ishlaydi, analitika kunlik sonlarni saqlaydi (`RESEARCH.md` 2.3).
- **Xarita:** SVG, har do'kon alohida shakl (`RESEARCH.md` 2.4).
- **Xavfsizlik:** har jadvalda RLS, maxfiy kalitlar faqat serverda (`ARCHITECTURE.md` 5).

## 10. Xavf va taxminlar
| # | Xavf | Ehtimol | Zarar | Nima qilamiz |
|---|---|---|---|---|
| X1 | 37 ta Must muddatga sig'maydi | Yuqori | Yuqori | Must qisqarmaydi, lekin 3 ta versiyaga bo'lingan. 2026-12-26 gacha maqsad 0.3, eng kami 0.2. `STAGES.md`: 47.5 / 52 soat, kechikish har kuni tekshiriladi, 27-dekabr zaxira |
| X2 | Tajribasiz odam xaritani tushunmaydi | O'rta | Yuqori | Joy so'z bilan ham yoziladi. M1 testini oxirgi kunga qoldirmaymiz |
| X3 | Markaz ichida internet yomon | O'rta | Yuqori | Sahifalar yengil (N1, N2). Internetning o'zini biz tuzata olmaymiz (savol 9) |
| X4 | Ma'lumot eskiradi, xaridor ishonmay qo'yadi | O'rta | Yuqori | Aksiya o'zi yo'qoladi (F19), superadmin zaxirada tasdiqlaydi (F29) |
| X5 | Begona odam do'kon nomidan aksiya yuboradi | Past | Yuqori | Huquqni superadmin beradi (F24, F27), har aksiya tasdiqlanadi (F29) |
| X6 | Bepul xizmat "uxlab qoladi", birinchi odam kutadi | Past | O'rta | Render 15 daqiqada, Neon 5 daqiqada uxlaydi. Uxlamaydigan xizmat tanlanadi (`RESEARCH.md` 3.1) |
| X7 | Qonun shaxsiy ma'lumotni O'zbekistondagi serverda saqlashni talab qilishi mumkin | Past | Yuqori | 2026-03-27 dan faqat biometrik, genetik va telekom abonentlari ma'lumoti O'zbekistonda saqlanadi. Baza Frankfurt'da (EI adekvat ro'yxatda) bo'ladi, ma'lumotni kam yig'amiz (N16, `RESEARCH.md` 2.1) |
| X8 | Sifatsiz demo rasmlar saytni arzon ko'rsatadi | O'rta | O'rta | Foydalanishga ruxsat berilgan, bir xil uslubdagi rasmlarni tanlaymiz |
| X9 | Muammo aslida katta emas: xaridorlar do'konni shundoq ham topadi | Noma'lum | Yuqori | QR kirishlari va qidiruvlar soniga qaraymiz (F31, F32, savol 12) |
| X10 | Vercel bepul limiti oshib, sayt 30 kunga to'xtaydi | Past (demo), Yuqori (haqiqiy markaz) | Yuqori | Demo uchun limit kuniga ~900 tashrifgacha yetadi. Haqiqiy ishga tushirishda pullik tarif kerak (savol 14, `RESEARCH.md` 3.2) |
| X11 | Supabase bepul loyihani 7 kun faolsiz qolsa to'xtatadi | O'rta | O'rta | Kunlik cron har kuni jadvalni o'qiydi (`ARCHITECTURE.md` 4.B). Bu kafolat emas, to'xtasa dashboard'dan qayta yoqiladi |

**Loyihani eng ko'p o'zgartirishi mumkin bo'lgan taxminlar:**
- Rahbariyat TZ dagi MVP ni tasdiqlagan (savol 1).
- Mahsulot va narxlar birinchi versiyada shart emas (savol 3).
- QR kodlarni markazga joylashtirishga ruxsat beriladi (savol 8).

Hamma taxminlar va ochiq savollar: `OPEN_QUESTIONS.md`.
