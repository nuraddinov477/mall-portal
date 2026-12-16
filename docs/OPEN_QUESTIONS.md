# Ochiq savollar va kutilayotgan qarorlar

> Loyiha to'xtab qolmasligi uchun AI ba'zan biror narsani **taxmin qiladi**. Bu taxminlar yo'qolmasligi kerak:
> har biri shu yerga yoziladi, kim hal qilishi kerakligi bilan — **buyurtmachi** (stakeholder) yoki **dasturchi** (siz).
> Qaror qabul qilingach: holat `hal qilindi`, javob yoziladi va qaror `decisions.md` ga ko'chiriladi.

| # | Savol | Kim hal qiladi | Hozircha nima taxmin qilindi | Nega muhim | Holat | Javob |
|---|---|---|---|---|---|---|
| 1 | Rahbariyat ovozli xabarlardagi takliflarning qaysilarini tasdiqlagan? | buyurtmachi | **ASSUMPTION:** TZ dagi MVP asos qilib olinadi | Ovozli xabarlar xodimning taklifi, rahbariyat qarori emas | ochiq | |
| 2 | Nechta qavat va do'kon bor? Qavat rejalari (DWG/PDF) va do'konlar ro'yxati qayerda? | buyurtmachi | **ASSUMPTION:** demo ma'lumot: 2 qavat, 10–15 do'kon (1 qavatda qavat almashtirishni tekshirib bo'lmaydi) | Xarita va katalog shunga bog'liq | ochiq | |
| 3 | Do'konchi mahsulot va narxlarni birinchi versiyadayoq yangilashi shartmi? | buyurtmachi | **ASSUMPTION:** yo'q, nima sotilishi va aksiyalar yetadi (dasturchi qarori) | Ovozli xabar 2 va TZ da so'ralgan, biz 0.1 dan chiqardik | ochiq | |
| 4 | Markazning o'zi o'tkazadigan, do'konga bog'lanmagan aksiyalar ham ko'rsatiladimi? | buyurtmachi | **ASSUMPTION:** ha, aksiya bitta do'konga yoki butun markazga tegishli bo'ladi | Ovozli xabarda bor, TZ da har bir aksiya do'konga bog'langan | ochiq | |
| 5 | Alohida yangiliklar bo'limi kerakmi? | buyurtmachi | **ASSUMPTION:** 0.1 da yo'q, aksiyalar bo'limi yetadi | Ovozli xabarda so'ralgan, TZ ning MVP sida yo'q | ochiq | |
| 6 | Aksiyalarni kim va qancha vaqtda tasdiqlaydi? | buyurtmachi | **ASSUMPTION:** markazning bitta mas'ul xodimi | Tasdiq kechiksa, aksiya eskirib qoladi | ochiq | |
| 7 | Botdan yozayotgan odam haqiqatan shu do'kon vakili ekanini kim tasdiqlaydi? | buyurtmachi | **ASSUMPTION:** admin har bir do'kon vakilini o'zi ro'yxatga qo'shadi | Aks holda begona odam do'kon nomidan aksiya yuborishi mumkin | ochiq | |
| 8 | QR kodlarni joylashtirishga ruxsat bormi, ularni kim chop etadi va joylashtiradi? | buyurtmachi | **ASSUMPTION:** ruxsat beriladi; biz faqat QR ni tayyorlaymiz | QR saytga kirishning asosiy yo'li | ochiq | |
| 9 | Markaz ichida mobil internet yoki Wi-Fi yaxshi ishlaydimi? | buyurtmachi | **ASSUMPTION:** mobil internet bor, lekin sekin bo'lishi mumkin, sahifalar yengil bo'ladi | Asosiy foydalanuvchi saytni markaz ichida ochadi | ochiq | |
| 10 | Logotip, brendbook, domen, rasmlar va dron videosi bormi yoki ularni kim tayyorlaydi? | buyurtmachi | **ASSUMPTION:** o'ylab topilgan nom va demo rasmlar ishlatiladi | "Premium" ko'rinish ko'p jihatdan rasmlarga bog'liq | ochiq | |
| 11 | "Premium", "xalqaro standart" nimani anglatadi va qaysi markaz sayti namuna qilingan? | buyurtmachi | **ASSUMPTION:** kam elementli, chalg'itmaydigan dizayn; namunalarni research da o'zimiz topamiz | Dizaynni nimaga qarab qabul qilish noma'lum | ochiq | |
| 12 | Xaridorlar haqiqatan do'kon topishga qiynalyaptimi: raqam yoki shikoyatlar bormi? | buyurtmachi | **ASSUMPTION:** ha, qiynalyapti | Loyihaning asosiy foydasi shunga tayanadi | ochiq | |
| 13 | Muvaffaqiyat qaysi raqam bilan o'lchanadi? | buyurtmachi | **ASSUMPTION:** maqsad raqamsiz, 0.1 da faqat qidiruv → kartochka → aloqa kuzatiladi | TZ da KPI nomlari bor, maqsad raqamlari yo'q | ochiq | |
| 14 | Byudjet chegarasi va rasmiy ishga tushirish sanasi qanday? Kelajakdagi onlayn savdoda sotuvchi kim bo'ladi? | buyurtmachi | **ASSUMPTION:** bepul yoki arzon xizmatlar; onlayn savdo 0.1 ga kirmaydi | Byudjet hosting tanlashga, sotuvchi masalasi marketplace bosqichiga ta'sir qiladi | ochiq | |
| 15 | QR oddiy havola bo'ladimi yoki "Siz shu yerdasiz" nuqtasini ham ko'rsatadimi? | dasturchi | **ASSUMPTION:** oddiy havola (TZ da "Siz shu yerdasiz" 2-bosqichda) | Ikkinchisi ancha ko'p ish talab qiladi | ochiq | |
| 16 | "Kichik ko'rinish" har bir modulda aniq nimani anglatadi? | dasturchi | **ASSUMPTION:** `brainstorm/01-birinchi-suhbat.md` dagi taklif jadvali | PRD dagi talablar shu jadvalga tayanadi | hal qilindi | Tasdiqlangan jadval: `brainstorm/01-birinchi-suhbat.md` (2026-12-16) |
| 17 | 10 kunga sig'masa, qaysi modullar birinchi bo'lib qisqaradi? | dasturchi | **ASSUMPTION:** avval analitika, keyin botning xaridor qismi | Oldindan kelishilmasa, oxirgi kunlarda hammasi chala qoladi | hal qilindi | Avval analitika soddalashtiriladi; qidiruv va xaritaga tegilmaydi (2026-12-16) |
| 18 | 10 kunga research, planning va deploy ham kiradimi? | dasturchi | **ASSUMPTION:** kiradi, tayyor sana 2026-12-26 | Kod yozishga qoladigan kunlar soni shunga bog'liq | ochiq | |
| 19 | Botda nom bo'yicha qidiruvdan tashqari TZ so'ragan kategoriya, aksiyalar, manzil va aloqa ham bo'ladimi? | dasturchi | **ASSUMPTION:** bu tugmalar saytning kerakli sahifasini ochadi | TZ da bot uchun majburiy, har birini bot ichida qilish esa vaqt oladi | hal qilindi | Kategoriya va aksiyalar saytni ochadi; ish vaqti, aloqa va manzilni bot o'zi yozib beradi (2026-12-16) |
| 20 | Admin qavat rejasini ham o'zgartira oladimi? | dasturchi | **ASSUMPTION:** yo'q, reja oldindan tayyorlanadi; admin faqat do'konni xaritadagi joyga biriktiradi | TZ ning admin panelida qavatlar ham bor | hal qilindi | Yo'q, chunki qavat rejasi kam o'zgaradi (2026-12-16) |
| 21 | Adminlar uchun 2FA va do'konlarni CSV/Excel dan import qilish 0.1 ga kiradimi? | dasturchi | **ASSUMPTION:** Phase 3 da hal qilinadi | TZ ning 7 va 8-bo'limlarida bor, MVP jadvalida yo'q | ochiq | |
| 22 | Analitikani soddalashtirish yetmasa, keyin nima qisqaradi? | dasturchi | **ASSUMPTION:** botdagi xaridor qidiruvi, chunki shu qidiruv saytda ham bor | Hajm o'sdi, muddat o'zgarmadi | hal qilindi | Bot qisqarmaydi; admin rollari 2 taga qisqaradi (2026-12-16) |
| 23 | Admin panelda qaysi 2 ta rol qoladi va ular boshidanoq 2 tami yoki faqat ulgurmasakmi? | dasturchi | **ASSUMPTION:** superadmin va kontent-menejer qoladi; faqat ulgurmasak qisqaradi | TZ da admin panel uchun 3 ta rol bor: superadmin, kontent-menejer, analitik (do'konchi bot orqali ishlaydi) | ochiq | |
