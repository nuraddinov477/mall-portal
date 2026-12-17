# 02 — Dizayn: sayt qanday ko'rinadi va xaridor unda qanday yuradi

**Sana:** 2026-12-17 · **Qatnashchilar:** dasturchi, AI mentor
**Asos:** 3 ta ovozli xabar, TZ (`tz/TZ_UZ_RU.md`) va `01-birinchi-suhbat.md`

> Belgilar: **QAROR** — dasturchi aytgan. **ASSUMPTION** — tasdiqlanmagan taxmin.
> **TAKLIF** — AI taklifi, dasturchi hali tasdiqlamagan.
> Rang, shrift va texnologiya bu yerda tanlanmagan.

## Buyurtmachi talablari
| Manba | Talab |
|---|---|
| Ovozli xabar 3 | Zamonaviy, minimalistik, ko'zni chalg'itmaydigan, qulay, "premium darajada" |
| Ovozli xabar 1 | Markaz darajasini ko'rsatsin. Kategoriya → do'konlar ro'yxati. Do'kon bosilsa, darhol xarita: qizil nuqta, qavat, qisqa ma'lumot |
| Ovozli xabar 2 | Zamonaviy rasmlar, alohida aksiyalar bo'limi, qulay qidiruv, telefon, planshet va kompyuterda ishlashi |
| TZ | Asosiy ma'lumot 2–3 bosishda. Bosh sahifada banner, ish vaqti, manzil, aloqa, qidiruv, aksiyalar. 360 px ekran, 2 til, yengil sahifalar |

## Asosiy fikr
Xaridorlar har xil, ba'zilari hayotida kompyuter ishlatmagan. Shuning uchun sayt yordamsiz tushunarli
bo'lishi kerak, lekin arzon yoki chala ko'rinmasligi kerak (dasturchi fikri).

## Dasturchi qarorlari
1. **Bo'lim tanlash majburiy emas**, lekin bosh sahifaning eng ko'zga tashlanadigan qismi. Ish vaqti kerak odam bo'lim tanlamasdan uni ko'radi.
2. **Qidiruv doim tepada**, do'kon nomini biladigan odam uchun.
3. **6 ta bo'lim:** erkaklar, ayollar, bolalar, oyoq kiyim, kosmetika, boshqalar.
4. **Aksiyalar bo'limlar qatorida emas**, alohida, pastroqda turadi.
5. **Hamma bo'lim bir xil ishlaydi:** bo'lim → do'konlar ro'yxati (nomi, rasmi, qavati) → do'kon ma'lumoti va xarita.
6. **Joy so'z bilan ham yoziladi:** "2-qavat, eskalator yonida". Xaritani o'qiy olmagan odam ham topadi.
7. **"Yengil fon" = och rangli, kam elementli va tez ochiladigan.** Aniq rang keyin tanlanadi.
8. **Bosh sahifadagi rasm kichik**, qidiruvni pastga surmaydi.
9. **Tushunarlilik test bilan tekshiriladi** (pastda).
10. **Sayt yengil va tez ishlaydi**, qotmaydi. QR dan kirgan odam kutib qolmaydi (pastda).
11. **Til tugmasi** (o'zbek, rus) tepada turadi, alohida "til tanlang" ekrani yo'q.
12. **Bosh sahifada "Xarita" tugmasi, bo'lim ro'yxatida qavat filtri bor.** TZ ikkalasini ham talab qiladi.
13. **QR oddiy havola**, bosh sahifani ochadi.
14. **Bitta do'kon bir nechta bo'limda chiqa oladi**, masalan bolalar oyoq kiyimi.
15. **Joy matnini admin kiritadi**, do'konni xaritadagi joyga biriktirganda.

## Xaridor yo'li
QR → bosh sahifa → bo'lim (1-bosish) → do'kon (2-bosish) → ma'lumot va xarita.
Bu TZ dagi "2–3 bosish" mezoniga to'g'ri keladi.

| Ekran | Nimalar bor (tepadan pastga) |
|---|---|
| Bosh sahifa | Til tugmasi, bugungi ish vaqti (bitta qator), qidiruv, kichik rasm, 6 ta bo'lim, "Xarita" tugmasi, aksiyalar, manzil, aloqa |
| Bo'lim | Qavat filtri, do'konlar ro'yxati: nomi, rasmi, qavati |
| Do'kon | Nomi, nima sotiladi, joyi so'z bilan, ish vaqti, telefon, Telegram, xaritada ajratib ko'rsatilgan joyi |
| Aksiyalar | Muddat, shart, qaysi do'kon yoki butun markaz |

## Tezlik talabi (QAROR 10)
- **TZ talabi:** mobil Lighthouse Performance ≥80, sayt oyiga kamida 99.5% vaqt ishlaydi, sahifalar yengil.
- **ASSUMPTION:** asosiy qism oddiy mobil internetda 2.5 soniyagacha chiqadi (savol 27).
- **Dizaynga ta'siri:** rasmlar siqilgan va kichik, bosh sahifada video yo'q, ro'yxatdagi rasmlar pastga tushganda yuklanadi.
- **Chegarasi:** markaz ichida internet yomon bo'lsa, sayt buni to'liq hal qila olmaydi (savol 9).

## Tushunarlilik testi (QAROR)
- **Kim:** 3 kishi: dasturchining yoshi katta ustozi va 2 kursdoshi.
- **Vazifa:** do'konni saytda topish.
- **Mezon:** har biri yordamsiz, 1 daqiqada topadi.
- **TAKLIF:** test oxirgi kunga qolmasin, topilgan xatoni tuzatishga vaqt kerak. Aniq kuni Phase 3 da `STAGES.md` ga yoziladi.

## Talqinlar
Dasturchi 2026-12-17 da tasdiqladi:
- "Yengil fon" uchta ma'noni ham bildiradi: och rangli, kam elementli, tez ochiladigan.
- "Erkaklar", "ayollar", "bolalar" = kiyim do'konlari. Ovozli xabar 1 va TZ da ham shunday.

## Xavflar
- **"Boshqalar" to'lib ketishi mumkin:** kafe, elektronika, dorixona shu yerga tushadi. Do'kon ko'paysa, yangi bo'lim ochiladi.
- **Test kichik:** kursdoshlar telefonni yaxshi biladi, shuning uchun eng muhim natija ustozniki.
- **"Premium" rasmlarga bog'liq:** markaz rasm bermagan (savol 10). Kam elementli saytda sifatsiz rasm darrov ko'rinadi.
- **Bepul hosting sekin uyg'onishi mumkin:** ba'zi bepul xizmatlar uzoq kirilmasa uxlab qoladi va birinchi odam kutadi. Phase 2 da tekshiramiz.

## Ochiq savollar
`../OPEN_QUESTIONS.md`: 9, 10 va 11 (buyurtmachi), 27 (dasturchi).

## Keyingi qadam
`docs/PRD.md` ning 1-versiyasi. Ekranlar ro'yxati shu fayldan olinadi.
