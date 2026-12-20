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

**Jami:** 28.2 soat · token: faqat 2026-12-20 ma'lum (239.3k out) · narx: $17.64 (faqat 2026-12-20; 16–18-dekabr unknown)
