# Portfolio: Storeway

## 1. Bir jumlada
Storeway savdo markaziga kelgan xaridorga kerakli do'konni tez topishga va aksiyalarni bitta joyda ko'rishga yordam beradigan sayt va Telegram bot.

**Muammo.** Xaridor do'kon qaysi qavatda ekanini bilmaydi, aylanib yuradi yoki qorovuldan so'raydi. Tashkent City Mall saytini sinab ko'rdik: qidiruvi do'konni faqat aniq yozilgan nomi bilan topdi, "зара" deb yozilsa, ZARA chiqmadi.

**Nega xaridor birinchi o'rinda.** Xaridor bo'lmasa, bu ishlar befoyda. Loyiha markaz va do'konlarga xaridor chaqirish uchun qilinyapti, shuning uchun avval xaridorga qulay bo'lishi kerak. Do'konchi aksiyasini bot orqali yuboradi, markaz xodimi uni panelda tasdiqlaydi.

## 2. Havolalar
- Jonli sayt: https://mall-portal-sigma.vercel.app
- Telegram bot: https://t.me/mall_savdo_markazi_bot
- Repo: https://github.com/nuraddinov477/mall-portal
- Dizayn: [`docs/design/`](docs/design/)
- Demo video: https://youtu.be/t_UWjaM4t1w

*Do'konlar sinov uchun o'ylab topilgan, fotolar Unsplash'dan. Ishga tushirishda haqiqiy ma'lumotlar buyurtmachidan olinadi.*

## 3. Mening rolim va jarayon
1. **Brainstorm.** Buyurtmachining 3 ta ovozli xabari va TZ'dan asosiy foydalanuvchini aniqladim.
2. **PRD.** TZ'dagi 8 ta MVP modulning hammasini oldim va versiyalarga bo'ldim.
3. **Research.** Savdo markazlari saytlarini solishtirdik. Ikki ustunlik tanlandi: xatoni kechiradigan qidiruv va tezlik.
4. **Qurish.** Har o'zgarish: branch → PR → avtomatik tekshiruv (CI) → merge. Versiyalar 0.1.0 dan 0.7.0 gacha, 35 dan ortiq PR.

**Mening qarorlarim**
- **Storeway nomi:** savdo markazi sohasiga mos.
- **Yashil rang:** premiumga yaqin va ko'zga yengil.
- **Do'konchidan telefon raqami so'ralmaydi:** faqat ismi, Telegram ID va rozilik.
- **Ulgurmasak, avval hisobot soddalashadi, qidiruv va xaritaga tegilmaydi:** saytning asosiy vazifasi do'konni topish.

**Natija**
- **Eng faxrlanadigan joyim:** sayt ham, bot ham tez ochiladi, xaridorni kuttirmaydi.
- 295 ta avtomatik test.
- Telefon rejimida tezlik: Lighthouse 97, asosiy qism 1.50 soniyada chiqadi 
- **3 kishi bilan sinov:** kerakli do'konni yordamsiz topishdi, vaqti soniyalab o'lchanmadi. Ikki kuzatuv: birinchi kirishda saytga biroz ko'nikish kerak bo'ldi, bitta telefonda birinchi ochilish sekinroq edi (ehtimol, mobil internet va bo'sh kesh sabab).

**Ikki bosqichli kirish (2FA):** TZ talabi bo'yicha adminlar uchun jonli saytga chiqarildi, ulash ixtiyoriy ([PR #35](https://github.com/nuraddinov477/mall-portal/pull/35)). O'z hisobimga ulab sinadim: email va paroldan keyin telefondagi ilova kodi so'raldi va panelga kirdim. Ma'lum xavfi: parolni bilgan odam kodni to'g'ridan-to'g'ri Supabase orqali taxmin qilib ko'rishi mumkin.

**Hali yo'q:** mahsulot va narxlar, do'konlarni CSV'dan import qilish, kunlik avtomatik zaxira nusxa, xatolarni avtomatik kuzatish, haqiqiy iPhone'da sinov.

## 4. Texnik qarorlar
| Qaror | Nima tanladim | Nega | Muqobil |
|---|---|---|---|
| Stack | Next.js | Tez ochiladi; sayt, panel va bot bitta loyihada | Python (FastAPI) + Neon: menga tanish, lekin ikkita alohida ilova bo'lardi, ish ikki baravar ko'p |
| Ma'lumotlar bazasi | Supabase (PostgreSQL) | Baza huquqni o'zi tekshiradi, login va rasm saqlash tayyor | O'z serverimda Postgres |
| Hosting | Vercel | Render sekin ochilishini ko'rganman, QR koddan kirgan xaridor esa kutmasligi kerak | Render (bepul tarifda uxlaydi) |
| Qidiruv | Lotin, kirill va ruscha bir xil tushuniladi | "оёқ кийим" va "обувь" ham do'konni topadi | Faqat aniq nom bo'yicha qidirish |

Batafsil: [`docs/decisions.md`](docs/decisions.md)

## 5. Nimani o'rgandim (eng muhim bo'lim)
Bu bandlar tekshiruv savollariga bergan javoblarimdan olingan ([`ai-log/LEARNING.md`](ai-log/LEARNING.md)).

1. **Tugmani yashirish himoya emas.** Oldin huquqni menyuda tekshirish yetadi deb o'ylardim. Endi bilaman: menyuni chetlab o'tib, so'rovga boshqa do'konning raqamini yozsa bo'ladi. Shuning uchun huquq so'rovni qabul qiladigan joyda tekshiriladi. Loyihada: [`lib/auth.ts`](lib/auth.ts).
2. **Bazaning o'z qulfi bor (RLS).** Begona odam faqat ochiq ma'lumotni o'qiydi. Yozishdan oldin baza odamning xodim ekanini o'zi tekshiradi. Loyihada: [`supabase/migrations/`](supabase/migrations/).
3. **Bot xabar Telegram'dan kelganini tekshirishi kerak.** Maxsus belgi bo'lmasa, begona odam do'konchi nomidan so'rov yuborishi mumkin. Token ochiq repoga tushib qolsa, uni o'chirish yetmaydi: bekor qilib, yangisini olish kerak. Loyihada: [`app/api/bot/`](app/api/bot/).
4. **Bitta o'lchovga ishonib bo'lmaydi.** U tasodifiy chiqishi mumkin. Shuning uchun tezlikni bir necha marta o'lchab, o'rtadagisini olamiz.
5. **Eski versiyaga qaytish bazani qaytarmaydi.** U faqat sayt kodini qaytaradi, shuning uchun baza nusxasi alohida kerak. Loyihada: [`docs/DEPLOY.md`](docs/DEPLOY.md).

## 6. AI bilan qanday ishladim
- **Kim nima qildi.** Qarorlar meniki. Kodning katta qismini Claude yozdi, men natijani tekshirdim. 
- **Narxi:** ~71 soat, ~2.9 mln chiqish tokeni, ~$200 ([`ai-log/COSTS.md`](ai-log/COSTS.md))
- **Promptlar:** 169 ta baholangan, o'rtacha 4.4/5: birinchi kuni 4.0, 24-dekabrda 4.9 ([`ai-log/PROGRESS.md`](ai-log/PROGRESS.md)).
- **Eng yaxshi promptim:** 0.3.0 dan oldin so'ragan xavfsizlik ko'rigi. 4 ta aniq joyni sanadim, "kodni o'zgartirma, faqat ro'yxat qil" deb chegara qo'ydim va javob shaklini aytdim. 11 ta kamchilik chiqdi, 5 tasi tuzatildi.
- **AI xatosini topganim:** hisobotni tekshirayotganimda Claude oddiy foydalanuvchi bo'lib kirishni aytdi. Kirib ko'rdim, u sahifada bunday joy yo'q edi. Hisobot admin panelida bo'lishi kerakligini aytdim va shunday chiqdi.

## 7. Qiyinchiliklar
**1. Dizaynni tanlash.** Eng ko'p o'ylagan joyim shu bo'ldi. Ko'p sayt va dizaynlarni ko'rib, solishtirib chiqdim va o'zimga eng yoqqan yo'nalishni tanladim. Buni ishning bir qismi deb bilaman: shuni ham qila olmasam, dasturchi bo'la olmasdim. Birinchi dizayn menga oddiy ko'rindi, logotip va nom ham biroz oddiy edi. Keyin o'zim premiumroq va yaxshiroq narsa o'ylab topishga harakat qildim, Claude'dan maslahat ham oldim. Natijada Storeway nomi, yangi logo va bosh sahifadagi ravoq chiqdi, eng yoqqani shu bo'ldi.

**2. AI'ga noto'g'ri tushuntirganim.** Bo'limga kirganda tepadagi rasm yaqinlashishini, orqaga qaytganda uzoqlashishini xohlagandim. Ko'rsatmani noaniq berganim uchun Claude butun sahifani yaqinlashtirdi. Telefonda ko'rib, aynan qaysi rasm va qachon harakat qilishini qayta tushuntirdim.
*Xulosa:* AI'ga "nima bo'lsin" deyish yetmaydi, aynan qayerda va qachon ekanini ham aytish kerak.

**3. Tekshiruv statistikaga tushib qolgani.** Saytda kirishlarni hisoblaydigan hisoblagich bor. 23-dekabrda Claude jonli saytni test uchun kirib tekshirganda, hisoblagich uni ham foydalanuvchi deb yozib yuborgan. Bu noto'g'ri edi, chunki hisoblagich jonli foydalanuvchilar uchun. Yozilgan sonlarni o'chirmadik: qaysi biri odam, qaysi biri Claude ekanini bilib bo'lmaydi, o'chirsak, haqiqiy odamlar ham o'chib ketardi. Endi Claude saytni tekshirishdan oldin hisoblagichni to'sib qo'yadi, shunda u sanalmaydi.

## 8. Keyingi qadam
**Python.** Uni universitetda va darslarda o'rganganman, bir nechta loyiha ham qurganman. Lekin o'zimga hali past baho beraman, shuning uchun birinchi navbatda shuni chuqurlashtiraman. U universal: backend ham yoziladi, AI sohasiga ham yaqin.

**Next.js.** Shu loyihada ishlatdim, endi chuqurroq o'rganmoqchiman.

**Storeway.** Keyingi versiyalar uchun dizayn rejalarim bor.
