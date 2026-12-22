# Xarajatlar (Costs)

> Har sessiya oxirida AI bitta qator qo'shadi. Oxirida loyiha qancha vaqt va pulga tushganini bilasiz:
> buyurtmachi ham, ish beruvchi ham aynan shuni so'raydi.
> Tokenlar va narx vositadan olinadi (Claude Code: `/cost` yoki `/usage`, Codex: `/status`, Gemini CLI: `/stats`).
> Noma'lum bo'lsa `unknown` yoziladi, hech qachon o'ylab topilmaydi.

| Sana | Vosita / model | Faza | Vaqt (soat) | Tokenlar (in / out) | Narx ($) | Izoh |
|---|---|---|---|---|---|---|
| 2026-12-16 | Claude Code / Opus 5.5 | 1 | 3.4 | unknown | unknown | 16:32–19:57, tanaffuslar bilan. Brainstorm, hajm va qarorlar |
| 2026-12-17 | Claude Code / Opus 5.5 | 1, 2 | 9.1 | unknown | unknown | 12:25–21:33, tanaffuslar bilan. Dizayn, PRD v1, Phase 1 yopildi, 6 ta savdo markazi sayti solishtirildi |
| 2026-12-18 | Claude Code / Opus 5.5 | 2, 3, 4 | 12.7 | unknown | unknown | 10:10–22:53 (raw log), tanaffuslar bilan. Research va reja yopildi; Stage 1.1 (demo, LCP 1.09 s) va 1.2 (Supabase, RLS, /api/health fra1) |
| 2026-12-20 | Claude Code / Opus 5.5 (+ Haiku 5.5 $0.0001) | 4 | 3.0 | 8.8k (+ 46.2m cache read, 447.5k cache write) / 239.3k | 17.64 | 19:40–22:39 (`/cost` wall 2h 59m, API 44m). Reja tezlashtirildi; Stage 1.2a–1.8; 0.1.0 jonli, `v0.1.0` tag |
| 2026-12-21 | Claude Code / Opus 5.5 (+ Haiku 5.5 $0.0149) | 4 | 6.5 | 7.7k (+ 46.0m cache read, 589.0k cache write) / 306.9k | 20.10 | 12:32–19:01 (`/cost` wall 6h 30m, API 53m). GitHub Release v0.1.0; Stage 2.1 (jadvallar, RLS, jonli bazada), 2.2 (admin login), 2.3 (do'kon va markaz formalari), 2.4 (aksiyalar, cron); +1418 qator |
| 2026-12-21 (2-sessiya) | Claude Code / Sonnet 5.5 | 4 | unknown | unknown | unknown | 19:05–19:20. Stage 2.5: bot (grammY), webhook, uz/ru, /privacy, /delete, 14 test |
| 2026-12-21 (3-sessiya) | Claude Code / Sonnet 5.5 | 4 | 1.0 | unknown | unknown | 19:57–20:54 (raw log). 0.2.0 release: xavfsizlik tekshiruvi, PR #9, e2e foydalanuvchilarni tozalash, tag v0.2.0 va Release, webhook ulandi, bot va /delete tekshirildi |
| 2026-12-21 (4-sessiya) | Claude Code / Sonnet 5.5 | 4 | unknown | unknown | unknown | 20:59–22:10 (raw log). Stage 2.6–2.8: bot /promo va rozilik, panel, ochiq/yopiq belgisi, cheklov, PR #10 |

**Jami:** 34.7 soat · token: faqat 20–21-dekabr ma'lum (546.2k out) · narx: $37.74 (faqat 20–21-dekabr; 16–18-dekabr unknown)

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
