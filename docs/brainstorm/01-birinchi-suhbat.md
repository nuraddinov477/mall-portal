# 01 — Birinchi suhbat: loyiha kim uchun va qanday muammoni yechadi

**Sana:** 2026-12-16 · **Qatnashchilar:** dasturchi, AI mentor
**Asos:** `projects/mall-portal/inputs/` dagi 3 ta ovozli xabar va TZ (`tz/TZ_UZ_RU.md`)

> Belgilar: **QAROR** — dasturchi aytgan. **ASSUMPTION** — buyurtmachi tasdiqlamagan taxmin.
> **TAKLIF** — AI taklifi, dasturchi hali tasdiqlamagan.

## Loyiha nima haqida
Savdo markazi uchun onlayn portal: xaridor kerakli do'konni tez topadi va xaritada ko'radi,
aksiyalardan xabardor bo'ladi. Sayt markazning darajasini ham ko'rsatadi va odamlarni kelishga qiziqtiradi.

Ovozli xabarlarni markaz **xodimi rahbariyatga taklif** sifatida yuborgan. Rahbariyat nimani
tasdiqlagani materiallarda yo'q.

## Kim uchun
| Kim | Nima kerak | Saytdagi o'rni |
|---|---|---|
| Markaz ichidagi xaridor | Do'kon qayerdaligini tez topish | **QAROR:** asosiy foydalanuvchi |
| Uydagi xaridor | Kelishdan oldin do'kon va aksiyalarni bilish | Ikkinchi o'rinda, shu saytdan foyda oladi |
| Do'konchi | Aksiyasini xaridorga yetkazish | Ma'lumotni bot orqali yuboradi |
| Markaz xodimi (admin) | Ma'lumot to'g'ri va yangi bo'lishi | Tekshiradi, tasdiqlaydi |
| Markaz rahbariyati | Obro' va ko'proq tashrif | Buyurtmachi |

**Muhokama:** dastlabki fikr "sayt faqat xaridor uchun, chunki do'konchi va xodim qayerda nima borligini
biladi" edi. Bu ularga xarita kerak emasligini ko'rsatadi, lekin ma'lumotni ular yangilab turadi.

## Dasturchi qarorlari
1. **Asosiy foydalanuvchi — markaz ichidagi xaridor.** Uning muammosi aniq, uydagi xaridorga ham foyda beradi.
2. **Saytga kirish QR kod orqali:** kirish eshigi, lift va eskalator yonida. Qorovulni izlash shart emas, saytda aksiyalar ham bor.
3. **Do'konchi ma'lumotni bot orqali yuboradi, admin tasdiqlaydi.** Xodim hammasini o'zi yangilab ulgurmaydi.
4. **To'liq mahsulot katalogi yo'q.** Do'konda nima sotilishi va aksiyalar yetadi.
5. **TZ dagi 8 ta MVP moduli ham bo'ladi, lekin kichik ko'rinishda.** Sabab: TZ da hammasi majburiy. Muddat: 10 kun (2026-12-26 gacha).
6. **Ulgurmasak, avval analitika soddalashtiriladi.** Analitikasiz ham xaridor do'konni topa oladi.
7. **Qidiruv va xaritaga tegilmaydi.** Saytning asosiy vazifasi — do'konni topish.
8. **Bot qisqarmaydi.** Admin rollari boshidanoq 2 ta: superadmin va kontent-menejer (2026-12-17 da o'zgardi). Analitikadan keyin nima qisqarishi → savol 26.
9. **Botda ish vaqti, aloqa va manzilni bot o'zi yozadi**, kategoriya va aksiyalar saytni ochadi.
10. **Admin qavat rejasini o'zgartirmaydi**, chunki u kam o'zgaradi.

## Ovozli xabar va TZ farqlari
| Mavzu | Ovozli xabar | TZ | Hozirgi holat |
|---|---|---|---|
| Telegram bot | Do'konchi uchun, "qilish mumkin" | Asosan xaridor uchun, MVP da majburiy | Do'konchi qismi: QAROR 3. Xaridor qismi: QAROR 9 |
| Mahsulot va narx | Do'konchi joylaydi va yangilaydi | Do'konchi qo'shadi, katalog 2-bosqichda | QAROR 4. Ovozli xabardan farq qiladi → savol 3 |
| Do'konchi kabineti | Faqat bot | Batafsil yozilgan, MVP jadvalida yo'q | QAROR 3: faqat bot |
| Aksiyalar | Markazning o'z aksiyalari ham bor | Har biri bitta do'konga bog'langan | → savol 4 |
| Yangiliklar | So'ralgan | MVP da yo'q | → savol 5 |
| QR kod | Aytilmagan | Joylashtirish tavsiya qilingan, "Siz shu yerdasiz" 2-bosqichda | QAROR 2. Turi: oddiy havola (2026-12-17) |
| Hajm | Aytilmagan | MVP da qavat tanlash, pilot esa 1 qavat va 10–15 do'kon | → savol 2 |
| Muddat | Aytilmagan | 8–13 hafta | 10 kun: QAROR 5. Research, planning va deploy ham kiradi (2026-12-17) |

## Transkripsiya talqini
- **ASSUMPTION:** "to'lov moslashgan" — transkripsiya xatosi, gap to'lov haqida emas. Ma'nosi: sayt har xil ekranga
  to'liq moslashadi: telefon, planshet, noutbuk va katta monitor. Dasturchi shu talqinni tasdiqladi (2026-12-16).
  Gapning o'zida ham telefon, planshet va kompyuter sanalgan, TZ da esa onlayn to'lov faqat 3-bosqichda.
- **ASSUMPTION:** "turetskiy" = Turkiya mahsuloti; "narxlarni yengillab" = "yangilab"; "ish taqasini ochish" = "ishtahasini ochish".

## 8 modulning kichik ko'rinishi (QAROR)
Dasturchi jadvalni 2026-12-16 da tasdiqladi va **qalin** yozilganlarni qo'shdi. *Kursiv* — AI TZ bilan qayta
solishtirganda topgan, birinchi jadvalda tushib qolgan majburiy talablar.

| Modul | 0.1 da bor | Keyinga qoladi |
|---|---|---|
| Bosh sahifa | Qidiruv, ish vaqti, manzil, aksiyalar, *banner, aloqa* | Dron videosi, yangiliklar |
| Katalog | Nom, kategoriya, qavat va *kalit so'z* bo'yicha qidirish | Mahsulotlar katalogi |
| Xarita | 2 ta demo qavat, tanlangan do'kon ajralib turadi, **masshtab** | "Siz shu yerdasiz", yo'l ko'rsatish |
| Do'kon kartochkasi | Nima sotiladi, rasm, qavat, telefon, Telegram, *ish vaqti* | Mahsulot va narxlar |
| Aksiyalar | *Muddat, shart, banner*; muddati o'tgani o'zi yashiriladi | Promokod |
| Telegram bot | Do'konchi aksiya yuboradi. **Xaridor do'kon nomini yozib qidiradi, kartochka va "Xaritada ko'rish" tugmasi chiqadi. Ish vaqti, aloqa va manzilni bot yozadi; kategoriya va aksiyalar saytni ochadi** | Bot ichida kategoriya qidiruvi va aksiyalar, Mini App |
| Admin panel | Do'konni tahrirlash, aksiyani tasdiqlash yoki rad etish, **2 ta rol, o'zgarishlar jurnali** | Qavat rejasini tahrirlash |
| Analitika | Qidiruv, kartochka, aloqa bosishlari, *sayt tashriflari*; **kun, hafta, oy hisoboti** | Do'konchi uchun analitika |

**2 til** (o'zbek va rus) sayt va botga tegishli. TZ ga ko'ra qidiruv o'zbekcha lotin va kirill yozuvini tushunadi.

## Xavflar
- **Hajm:** TZ 8–13 haftaga mo'ljallagan 8 modulni 10 kunda qilish eng katta xavf. Jadval tasdiqlanganda hajm yana o'sdi,
  muddat esa o'zgarmadi. Dasturchi vaqt yetadi deb hisoblaydi; Phase 3 da bosqichlar rejasi bilan tekshiramiz.
- **Eskirgan ma'lumot:** do'konchi yubormasa yoki admin kech tasdiqlasa, xaridor saytga ishonmay qo'yadi.
- **QR markazga bog'liq:** uni joylashtirishga ruxsat va markaz ichida internet kerak.
- **Muammo isbotlanmagan:** xaridorlar do'kon topishga qiynalayotgani haqida raqam yoki shikoyat yo'q.

## Ochiq savollar
Hammasi `../OPEN_QUESTIONS.md` da. TZ dan chetga chiqqan joylar sababi bilan: `../decisions.md`.

## Keyingi qadam
`docs/PRD.md` ning 1-versiyasi: nima va nega, texnologiyasiz.
