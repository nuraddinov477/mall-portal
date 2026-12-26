# Xarajatlar (Costs)

> Har sessiya oxirida AI bitta qator qo'shadi. Oxirida loyiha qancha vaqt va pulga tushganini bilasiz:
> buyurtmachi ham, ish beruvchi ham aynan shuni so'raydi.
> Tokenlar va narx vositadan olinadi (Claude Code: `/cost` yoki `/usage`, Codex: `/status`, Gemini CLI: `/stats`).
> Noma'lum bo'lsa `unknown` yoziladi, hech qachon o'ylab topilmaydi.

| Sana | Vosita / model | Faza | Vaqt (soat) | Tokenlar (in / out) | Narx ($) | Izoh |
|---|---|---|---|---|---|---|
| 2026-12-16 | Claude Code / Opus 5.5 (+ Haiku 5.5 $0.0001) | 1 | 3.4 | 5.1k (+ 4.3m cache read, 172.9k cache write) / 58.7k | 3.43 | 16:32–19:57, tanaffuslar bilan. Brainstorm, hajm va qarorlar |
| 2026-12-17 | Claude Code / Opus 5.5 (+ Haiku 5.5 $0.0479) | 1, 2 | 9.1 | 62.9k (+ 14.5m cache read, 543.9k cache write) / 183.7k | 10.90 | 12:25–21:33, tanaffuslar bilan. Dizayn, PRD v1, Phase 1 yopildi, 6 ta savdo markazi sayti solishtirildi |
| 2026-12-18 | Claude Code / Opus 5.5 (+ Haiku 5.5 $0.5215) | 2, 3, 4 | 12.7 | 629.2k (+ 51.3m cache read, 1.3m cache write) / 353.3k | 24.50 | 10:10–22:53 (raw log), tanaffuslar bilan. Research va reja yopildi; Stage 1.1 (demo, LCP 1.09 s) va 1.2 (Supabase, RLS, /api/health fra1) |
| 2026-12-20 | Claude Code / Opus 5.5 (+ Haiku 5.5 $0.0001) | 4 | 3.0 | 8.8k (+ 46.2m cache read, 447.5k cache write) / 239.3k | 17.64 | 19:40–22:39 (`/cost` wall 2h 59m, API 44m). Reja tezlashtirildi; Stage 1.2a–1.8; 0.1.0 jonli, `v0.1.0` tag |
| 2026-12-21 | Claude Code / Opus 5.5 (+ Haiku 5.5 $0.0149) | 4 | 6.5 | 7.7k (+ 46.0m cache read, 589.0k cache write) / 306.9k | 20.10 | 12:32–19:01 (`/cost` wall 6h 30m, API 53m). GitHub Release v0.1.0; Stage 2.1 (jadvallar, RLS, jonli bazada), 2.2 (admin login), 2.3 (do'kon va markaz formalari), 2.4 (aksiyalar, cron); +1418 qator |
| 2026-12-21 (2-sessiya) | Claude Code / Sonnet 5.5 (+ Haiku 5.5 $0.0003) | 4 | unknown | 2.2k (+ 2.4m cache read, 83.7k cache write) / 26.4k | 0.84 | 19:05–19:20. Stage 2.5: bot (grammY), webhook, uz/ru, /privacy, /delete, 14 test |
| 2026-12-21 (3-sessiya) | Claude Code / Sonnet 5.5 (+ Haiku 5.5 $0.0002) | 4 | 1.0 | 3.0k (+ 4.1m cache read, 79.5k cache write) / 24.7k | 0.98 | 19:57–20:54 (raw log). 0.2.0 release: xavfsizlik tekshiruvi, PR #9, e2e foydalanuvchilarni tozalash, tag v0.2.0 va Release, webhook ulandi, bot va /delete tekshirildi |
| 2026-12-21 (4-sessiya) | Claude Code / Sonnet 5.5 (+ Haiku 5.5 $0.0003) | 4 | unknown | 2.8k (+ 4.4m cache read, 125.6k cache write) / 54.7k | 1.49 | 20:59–22:10 (raw log). Stage 2.6–2.8: bot /promo va rozilik, panel, ochiq/yopiq belgisi, cheklov, PR #10 |
| 2026-12-22 | Claude Code / Opus 5.5 (+ Sonnet 5.5 $0.97, Haiku 5.5 $0.0243) | 4 | 2.2 | 33.5k (+ 8.2m cache read, 373.3k cache write) / 79.1k | 5.22 | 11:43–13:52 (`/cost` wall 2h 10m, API 14m 30s). Mustaqil xavfsizlik tekshiruvi, 5 ta tuzatish + migration (jonli), PR #10 merge, tag v0.3.0, /api/health 0.3.0 |
| 2026-12-22 (davomi) | Claude Code / Opus 5.6 $10.41 (+ Opus 5.5 $0.20, Haiku 5.5 $0.0032) | 4, 5 | 5.1 | 7.1k (+ 23.0m cache read, 473.3k cache write) / 118.3k | 10.62 | 13:52–22:56, tanaffus bilan. Sessiya jami `/cost`: $15.84, wall 7h 13m, API 33m 23s; bu qator undan ertalabki qatorning ayirmasi. Stage 3 analitika; 0.4.0, 0.4.1, 0.4.2 jonli; docs/DEPLOY.md; /savol 5/5 |
| 2026-12-23 | Claude Code / Opus 5.6 $18.18 (+ Haiku 5.5 $0.0708) | 4, 5 | 7.2 | 102.6k (+ 24.7m cache read, 1.0m cache write) / 255.8k | 18.25 | 12:40–19:49, tanaffuslar bilan (`/cost` wall 7h 11m, API 37m 36s). 0.5.0 dizayni: logo, 19 foto, aksiyalar, ulashish, 3 fotoli banner; PR #15, #16, #17 merge, yangi ko'rinish jonli |
| 2026-12-23 (2-sessiya) | Claude Code / Opus 5.6 $5.58 (+ Haiku 5.5 $0.0003) | 5 | 2.0 | 1.3k (+ 10.1m cache read, 245.0k cache write) / 80.3k | 5.58 | 19:54–21:55 (`/cost` wall 2h 2m, API 13m 59s). Qavat tanlash, sitemap, maxfiylik sahifasi, bot matnlari; PR #18, #19, #20 merge va jonli; /savol 5/5 |
| 2026-12-24 | Claude Code / Opus 5.6 $7.15 (+ Haiku 5.5 $0.0003) | 5 | 3.7 | 16.3k (+ 17.6m cache read, 276.4k cache write) / 68.3k | 7.15 | 10:44–14:25 (wall 3h 41m) va 21:13–21:17 (`/holat`), API 12m. Stage 4.8, 0.5.0 jonli (PR #22, `v0.5.0` tegi); zaxiradan tiklash sinovi; rollback mashqi; PR #23 merge; /savol |
| 2026-12-25 | Claude Code / Opus 5.6 $22.86 (+ Haiku 5.5 $0.0001) | 5 | 3.4 | 41.3k (+ 26.2m cache read, 1.1m cache write) / 416.0k | 22.86 | 10:39–14:03 (wall 3h 27m, API 57m 54s). M1 natijasi, sayt kamchiliklarini topish, PR #24 va #25 merge (aksiyani to'xtatish, noto'g'ri manzil), jonli tekshiruv, /saqla |
| 2026-12-25 (2-sessiya) | Claude Code / Opus 5.6 $1.54 (+ Haiku 5.5 $0.0003) | 5 | 0.7 (1-sessiya bilan bir vaqtda) | 3.7k (+ 2.5m cache read, 90.3k cache write) / 15.7k | 1.54 | 12:35–13:19. /holat, /savol 4/4, /saqla |
| 2026-12-25 (3-sessiya, 26-dekabr 00:30 gacha) | Claude Code / Opus 5.6 $23.81 (+ Haiku 5.5 $0.0001) | 5 | 5.2 | 3.2k (+ 55.3m cache read, 872.0k cache write) / 288.4k | 23.81 | 14:06–15:26 va 21:11–00:25, tanaffuslar bilan (jurnaldagi oxirgi `cost-state`: wall 5h 17m, API 50m 48s). Panelda rasm (PR #26), xato yozilgan nom va bo'lim xaritada (#27), yangi logotip va bosh sahifa (#28), ichki sahifalar (#29) |
| 2026-12-26 | Claude Code / Opus 5.6 $16.91 (+ Haiku 5.5 $0.0002) | 5 | 4.9 | 11.7k (+ 31.9m cache read, 783.9k cache write) / 211.4k | 16.91 | 10:25–15:17, tanaffuslar bilan (`/cost` wall 4h 52m, API 32m 54s). 0.6.0 jonli; ulashish rasmlari (PR #31), xato yozilgan mahsulot nomi (#32), xato sahifasi va 200% shrift (#33), bot: gapdan qidirish, natija xabari, `/mypromos` (#34); hammasi merge va jonli tekshirilgan |
| 2026-12-26 (2-sessiya) | Claude Code / Opus 5.6 $7.74 (+ Haiku 5.5 $0.0157) | 5, 6 | 1.7 | 37.5k (+ 12.8m cache read, 397.8k cache write) / 122.1k | 7.75 | 15:22 dan, tanaffuslar bilan (`/cost` wall 1h 44m, API 16m 58s). 2FA jonli (PR #35), mustaqil xavfsizlik ko'rigi, jonli migratsiya va nusxa, PORTFOLIO.md (PR #36) |
| 2026-12-26 (2-sessiya, davomi) | Claude Code / Opus 5.6 | 5, 6 | 2.3 | 26.2k (+ 22.8m cache read, 156.7k cache write) / 42.9k | 6.78 | 17:05–19:21, tanaffuslar bilan. Sessiya jami `/cost`: $14.53, wall 4h 0m, API 25m 16s; bu qator undan yuqoridagi qatorning ayirmasi. Portfolio tuzatishlari va demo video (PR #37), 0.7.0 relizi (#38), texnik qiyinchilik (#39), CSV qarori va /savol 9/9 (#40) |

**Jami:** 73.4 soat (21-dekabr 2- va 4-sessiya vaqti unknown, 25-dekabr 2-sessiya vaqti qo'shilmagan) · token: 2946.0k out · narx: $206.35 (26-dekabr 19:21 gacha). Jurnal bo'yicha hamma sessiya, 26-dekabr 00:33 gacha: $178.84, 2620.4k out. 25-dekabr 3-sessiya 26-dekabrda oxirgi yozuv bo'yicha to'ldirildi (+$1.22). Farq (25-dekabrda hisoblangan, $3.94): 2 ta qisqa sessiya (22-dekabr 11:43, 23-dekabr 22:07) jadvalda yo'q, ayrim qatorlarga esa `/cost` dan keyingi ish kirmagan.

**Manba (2026-12-25):** 16–18-dekabr, 21-dekabr 2–4-sessiyalar va 24-dekabr token va narxi Claude Code jurnalidan olindi: `~/.claude/projects/` dagi har sessiyaning oxirgi `cost-state` yozuvi. Bu `/cost` ning saqlangan hisobi, narx ham undagi "Estimated cost". Tekshirish uchun xabarlar alohida sanaldi, takror yozuv bir marta. 25-dekabr: 1- va 2-sessiya `cost-state` dan, 3-sessiya dasturchi yuborgan `/cost` dan (jurnaldagi 280.2k chiqish tokeni bilan mos).

**Nimaga ishonish mumkin (2026-12-25, dasturchi aytdi):** dasturchi boshqa terminallarda boshqa loyihalarda ham Claude bilan ishlaydi.
- Token va narx (jadval): faqat shu loyihaniki. Tekshirildi: `/cost` dagi 102 so'rov 25-dekabr 1-sessiya jurnalidagi 102 so'rovga teng, jurnaldagi hamma sessiya faqat shu loyiha papkasida ishlagan.
- Vaqt (jadval): sessiya ochiq turgan vaqt. Ichida tanaffuslar va boshqa loyihalardagi ish ham bo'lishi mumkin, shuning uchun bu sof ish vaqti emas.
- Quyidagi hamma "Limit holati" yozuvlari: foizlar butun akkauntniki, sarf sabablari shu kompyuterdagi hamma loyihaniki. Ular shu loyihaning sarfini ko'rsatmaydi.

**Limit holati (2026-12-20 22:38, Claude Code `/cost`):**
- Sessiya oynasi: 78% ishlatilgan, 00:30 da (Toshkent) yangilanadi.
- Haftalik limit: 55% ishlatilgan (haftaning 4-kuni), 24-dekabr 00:00 da yangilanadi. Usage credits o'chiq: limit tugasa, ish 24-dekabrgacha to'xtaydi.
- Sarf manbai (oxirgi 24 soat): uzun sessiya, eski suhbat har so'rovda qayta yuboriladi, 77%; `AGENTS.md` har so'rovga ~5k token, 18%.
- Xavf: qolgan 45% ga Stage 2 (21–22-dekabr) va Stage 3 (23-dekabr) sig'ishi kerak.
- Choralar: har vazifa yangi sessiyada (`/clear`), holat `TODOS.md` da turadi; limit yetmasa birinchi `AGENTS.md` qisqartiriladi.

**Limit holati (2026-12-21 19:01, Claude Code `/cost`):**
- Sessiya oynasi: 33% ishlatilgan, 22:10 da (Toshkent) yangilanadi.
- Haftalik limit: 65% ishlatilgan (haftaning 5-kuni), 24-dekabr 00:00 da yangilanadi. Usage credits o'chiq.
- Sarf manbai (oxirgi 24 soat): uzun sessiya 72% (vazifa almashganda `/clear`); subagent modellari 52% (butun sessiyalar ulushi, ustma-ust tushadi); `AGENTS.md` har so'rovga ~6k token, 19%.
- Xavf: qolgan 35% ga Stage 2.5–2.8 (22-dekabr) va Stage 3 (23-dekabr) sig'ishi kerak.
- Choralar: 22-dekabr yangi sessiyadan boshlanadi (`/clear`), holat `TODOS.md` da; har bosqich alohida sessiya.

**Limit holati (2026-12-22 14:14, Claude Code `/cost`):**
- Sessiya oynasi: 19% ishlatilgan, 16:40 da (Toshkent) yangilanadi.
- Haftalik limit: 70% ishlatilgan (haftaning 6-kuni), 24-dekabr 00:00 da yangilanadi. Usage credits o'chiq. 3-yanvargacha 2 baravar limit aksiyasi bor.
- Sarf manbai (oxirgi 24 soat, ustma-ust tushadi): subagent modellari 71% (butun sessiyalar ulushi); uzun sessiya 60% (vazifa almashganda `/clear`); `AGENTS.md` har so'rovga ~6k token, 23%.
- Xavf: qolgan 30% ga Stage 3 (23-dekabr) va 24-dekabrgacha live test sig'ishi kerak.
- Choralar: Stage 3 yangi sessiyada (`/clear`), subagent'larsiz; holat `TODOS.md` da.

**Limit holati (2026-12-22 22:56, Claude Code `/cost`):**
- Sessiya oynasi: 0% ishlatilgan, 03:50 da (Toshkent) yangilanadi.
- Haftalik limit: 75% ishlatilgan (14:14 da 70% edi), 24-dekabr 00:00 da yangilanadi. 3-yanvargacha 2 baravar limit aksiyasi bor.
- Sarf manbai (oxirgi 24 soat, ustma-ust tushadi): ko'p soat ochiq turgan sessiyalar 96%; vazifa almashganda `/clear` qilinmagani 70%; `AGENTS.md` 21%.
- Choralar: 23-dekabr yangi sessiyadan boshlanadi, holat `TODOS.md` da.

**Limit holati (2026-12-23 19:50, Claude Code `/cost`):**
- Sessiya oynasi: 1% ishlatilgan, 00:40 da (Toshkent) yangilanadi.
- Haftalik limit: 84% ishlatilgan (22-dekabr kechqurun 75% edi), 24-dekabr 00:00 da yangilanadi.
- Sarf manbai (oxirgi 24 soat, ustma-ust tushadi): vazifa almashganda `/clear` qilinmagani 75%; ko'p soat ochiq turgan sessiyalar 71%; `AGENTS.md` 17%.
- Choralar: 4.6 yangi sessiyada boshlanadi, holat `TODOS.md` da.

**Limit holati (2026-12-23 21:56, Claude Code `/cost`):**
- Sessiya oynasi: 14% ishlatilgan, 00:40 da (Toshkent) yangilanadi.
- Haftalik limit: 86% ishlatilgan (19:50 da 84% edi), 24-dekabr 00:00 da yangilanadi. 3-yanvargacha 2 baravar limit, 24-dekabrgacha bitta bepul limit yangilash bor.
- Sarf manbai (oxirgi 24 soat, ustma-ust tushadi): vazifa almashganda `/clear` qilinmagani 71%; ko'p soat ochiq turgan sessiyalar 69%; `AGENTS.md` 19%.
- Choralar: 4.8 ertaga yangi sessiyada boshlanadi, holat `TODOS.md` da.

**Limit holati (2026-12-25 13:46, Claude Code `/cost`, hamma loyihalar birga):**
- 5 soatlik oyna: 80% ishlatilgan, 15:00 da (Toshkent) yangilanadi.
- Haftalik limit: 20% ishlatilgan (haftaning 2-kuni), 31-dekabr 00:00 da yangilanadi. 3-yanvargacha 2 baravar limit.
- Sarf manbai (oxirgi 24 soat, shu kompyuterdagi hamma loyiha, ustma-ust tushadi): `max` effort 82%; vazifa almashganda `/clear` qilinmagani 77%; `AGENTS.md` har so'rovga ~6k token, 17%.
- Choralar: Stage 5.2 yangi sessiyada (`/clear`), `/effort auto` bilan va 15:00 dan keyin; holat `TODOS.md` da.

**Limit holati (2026-12-26 00:31, Claude Code `/cost`, hamma loyihalar birga):**
- 5 soatlik oyna: 4% ishlatilgan, 05:00 da (Toshkent) yangilanadi.
- Haftalik limit: 28% ishlatilgan (haftaning 3-kuni), 31-dekabr 00:00 da yangilanadi. 3-yanvargacha 2 baravar limit.
- Sarf manbai (oxirgi 24 soat, shu kompyuterdagi hamma loyiha, ustma-ust tushadi): vazifa almashganda `/clear` qilinmagani 85%; `max` effort 43%; `AGENTS.md` 12%.
- Chora: reliz yangi sessiyada boshlanadi (`/clear`), holat `TODOS.md` da.

**Limit holati (2026-12-26 15:17, Claude Code `/cost`, hamma loyihalar birga):**
- 5 soatlik oyna: 2% ishlatilgan, 20:10 da (Toshkent) yangilanadi.
- Haftalik limit: 38% ishlatilgan (haftaning 3-kuni), 31-dekabr 00:00 da yangilanadi. 3-yanvargacha 2 baravar limit. Usage credits tugagan.
- Sarf manbai (oxirgi 24 soat, shu kompyuterdagi hamma loyiha, ustma-ust tushadi): vazifa almashganda `/clear` qilinmagani 90%; `AGENTS.md` har so'rovga ~6k token, 12%.
- Chora: 2FA yangi sessiyada boshlanadi (`/clear`), holat `TODOS.md` da.

**Limit holati (2026-12-26 17:05, Claude Code `/cost`, hamma loyihalar birga):**
- 5 soatlik oyna: 26% ishlatilgan, 20:10 da (Toshkent) yangilanadi.
- Haftalik limit: 41% ishlatilgan (haftaning 3-kuni), 31-dekabr 00:00 da yangilanadi. 3-yanvargacha 2 baravar limit.
- Sarf manbai (oxirgi 24 soat, shu kompyuterdagi hamma loyiha, ustma-ust tushadi): vazifa almashganda `/clear` qilinmagani 86%; subagent ishlatilgan sessiyalar 16%; `AGENTS.md` 13%.
- Chora: keyingi vazifa (0.7.0 yoki 5.6) yangi sessiyada (`/clear`), holat `TODOS.md` da.

**Limit holati (2026-12-26 19:21, Claude Code `/cost`, hamma loyihalar birga):**
- 5 soatlik oyna: 43% ishlatilgan, 20:10 da (Toshkent) yangilanadi.
- Haftalik limit: 43% ishlatilgan (haftaning 3-kuni), 31-dekabr 00:00 da yangilanadi.
- Sarf manbai (oxirgi 24 soat, ustma-ust tushadi): vazifa almashganda `/clear` qilinmagani 86%; subagent ishlatilgan sessiyalar 26%; `AGENTS.md` 13%.
- Chora: keyingi ish yangi sessiyada (`/clear`), holat `TODOS.md` da.
