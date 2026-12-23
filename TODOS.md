## Now
Phase 5 (Ship): 0.4.2 is live, merged (PR #13) and tagged. Uncommitted notes (TODOS, ai-log) go into the next branch's first commit.
Dec 23, developer: backup and restore test (docs/DEPLOY.md 3.3), rollback drill (3.1), agree with 3 people for the M1 test, `vercel logout` (the CLI uses an old account).
Dec 23, AI: remind about these first; README screenshot of promotions once "Rasmli test" is gone.

## Open
- [ ] Low: the PR #13 preview said "TELEGRAM_BOT_USERNAME o'rnatilmagan" (the live site is fine): developer checks in Vercel that the Preview value covers all branches
- [ ] Rollback drill: developer does one Instant Rollback in Vercel and brings the new version back (docs/DEPLOY.md 3.1)
- [ ] Developer: take the first database backup and do the restore test (docs/DEPLOY.md 3.3, N5)
- [ ] N5 asks for a DAILY backup: choose where it runs and is kept (personal data: not in GitHub artifacts of a public repository)
- [ ] Test with 3 people (M1) and fix what they find
- [ ] From the 0.3.0 phone test: manual and e2e tests run against the live database; decide on a separate test project in Supabase before real mall data goes in
- [ ] README: add a screenshot of the promotions page after the test promotion "Rasmli test" ends (Dec 23)
- [ ] Legal check of the consent text shown by the bot (question 32, stakeholder)
- [ ] Developer: upgrade local Node to 22 or 24 (CI uses 24; supabase-js needs 22+, on Node 20 scripts need --experimental-websocket)
- [ ] After the first deploy of 0.2: check that a saved shop and an ended promotion change the live site (measured only on `next start` so far)
- [ ] Security review W1 (low): a bot update that takes over 10 s is retried by Telegram, so one promotion can be saved twice; store `update_id` with a unique constraint (`app/api/bot/route.ts`)
- [ ] Security review W2 (low): two `/promo` messages at the same moment can pass the limit of 5 waiting; check it in the database with a trigger (`app/api/bot/route.ts`)
- [ ] Security review P3 (low): visitors can read every promotions column (`reviewed_by`, `tenant_id`, `reject_reason`) through the API; grant `anon` only the columns the site needs
- [ ] Security review L3 (low): if the rate-limit counter fails the request goes through; for login consider refusing instead (`lib/rate-limit.ts`)
- [ ] Developer: confirm in the Supabase dashboard (Auth) that sign-ups are off and see the sign-in rate limit
- [ ] Turn on branch protection for main with the CI check required (developer, GitHub settings)

## Phases
- [ ] 5. Ship: live URL, docs/DEPLOY.md with rollback steps
- [ ] 6. Reflect: PORTFOLIO.md, ai-log/PROGRESS.md

## Done
- [x] Live check of 0.4.2 by the developer: link and `/start` command shown together, the link opened the consent question, refusing said "nothing saved"; the link said "yaroqsiz" later, probably after the invite was removed in the panel (refusing does not use up a link) (0.4.2)
- [x] Release 0.4.2: PR #13, tag v0.4.2, GitHub Release, live /api/health = 0.4.2; the developer saw the command and the copy button on the preview (0.4.2)
- [x] Invite: `/start <code>` next to the link, copy buttons for both; 187 tests and a browser check pass (0.4.2)
- [x] docs/DEPLOY.md: normal deploy, setup from zero, rollback; README screenshots of home, search, shop and map renewed (0.4.1)
- [x] Phase 4: Build, stages 1–3 (0.4.1)
- [x] Live check of 0.4.1: the developer sent the old code in Telegram, the bot said "allaqachon ulangansiz" and did not ask for consent (0.4.1)
- [x] Release 0.4.1: PR #12, tag v0.4.1, GitHub Release; the developer saw the translation warning on the preview (phone) and pressed Cancel (0.4.1)
- [x] Phone test notes: a used invite link says so at once; the panel asks before approving a promotion with one language missing; 187 tests and a browser check pass (0.4.1)
- [x] Live check of 0.4.0 by the developer on the phone (2026-12-22): QR code, search, shop page, phone button and promotions page are all counted and shown in the report (0.4.0)
- [x] GitHub Release for v0.3.0 created, like 0.1.0 and 0.2.0 (0.3.0)
- [x] Stage 3.3, release 0.4.0: PR #11, tag v0.4.0, GitHub Release; VERSION, package.json, CHANGELOG and README at 0.4.0; the developer looked at the report page on the preview (0.4.0)
- [x] Stage 3.2: report page in the panel (today, last 7 and 30 days; QR codes apart), checked end to end; `daily_stats` migration pushed to the live database (0.4.0)
- [x] Stage 3.1 code: anonymous daily counters, `/api/track`, search counted without its text; 181 tests and 10 browser checks pass (0.4.0)
- [x] Live test of 0.3.0 on the phone by the developer (2026-12-22; Android, Telegram, Chrome): 11 of 11 points passed, photo promotion appeared on the site, `audit_log` checked (0.3.0)
- [x] Release 0.3.0: PR #10 merged, tag v0.3.0, VERSION, package.json, CHANGELOG and README at 0.3.0 (0.3.0)
- [x] Security review P4: developer checked in Supabase (2026-12-22) that the `promotions` bucket has no Storage policies, so strangers cannot list or upload files (public reading by link only); bucket limited to 5 MB, JPEG and PNG (0.3.0)
- [x] Independent security review of 0.3.0 (2026-12-22): no high findings; fixed P1 (photo stored before the limit check), L2 (login lock-out of the admin), I1 (invite now lasts 24 hours, as decided), L4 and P2 (migration `20261222123500_security_review_fixes.sql`, pushed to the live database); L1 recorded in decisions.md (0.3.0, not released yet)
- [x] Developer pushed migration 20261222090000_rate_limits.sql to the live database (`supabase db push` finished, 2026-12-22); TELEGRAM_BOT_USERNAME is set in Vercel for Production and Preview (0.3.0, not released yet)
- [x] Developer checked in Vercel Settings (2026-12-22): SUPABASE_SECRET_KEY is set for Production and Preview, CRON_SECRET for Production (0.3.0, not released yet)
- [x] Stages 2.7–2.8: review panel, mall promotions, change log, invites, open/closed badge, web app button, 5 demo promotions, rate limits; 160 tests, build passes (0.3.0)
- [x] Stage 2.6 code: invite + consent, /promo (text or photo), pending promotions, limit of 5 waiting; 152 tests pass (0.3.0, not released yet)
- [x] Bot tried on the live site: /start, search, buttons, Russian, /privacy work; `/delete` answers "nothing stored" for a customer, as designed (0.2.0)
- [x] Release 0.2.0: tag v0.2.0, GitHub Release, live site checked, Telegram webhook connected (0.2.0)
- [x] Stage 2.5: Telegram bot, webhook with secret, uz/ru, shop search, /privacy, /delete (0.2.0)
- [x] Fork the template (0.0.0)
- [x] Choose a project: mall-portal (0.0.0)
- [x] Phase 1: first brainstorm discussion (0.0.0)
- [x] Phase 1: confirm the scope of 0.1 and what gets cut first (0.0.0)
- [x] Phase 1: decide the bot content, floor editing and the second thing to cut (0.0.0)
- [x] Phase 1: discuss the design before the PRD (0.0.0)
- [x] Phase 1: developer answers questions 15, 18, 23, 24 and 25 (0.0.0)
- [x] Phase 1: PRD part 1, problem, goals and users (0.0.0)
- [x] Phase 1: PRD part 2, stories, requirements and screens (0.0.0)
- [x] Phase 1: PRD part 3, non-functional requirements, out of scope and risks (0.0.0)
- [x] Phase 1: Brainstorm, with docs/brainstorm/, docs/OPEN_QUESTIONS.md and docs/PRD.md v1 (0.0.0)
- [x] Phase 2: compare similar mall sites (0.0.0)
- [x] Phase 2: check personal data law, free hosting limits, load and the 2.5 second target with sources (0.0.0)
- [x] Phase 2: compare map approaches (0.0.0)
- [x] Phase 2: Research, docs/RESEARCH.md sections 1–5 (0.0.0)
- [x] Phase 3: choose the stack: Next.js + Supabase on Vercel (0.0.0)
- [x] Phase 3: bot in TypeScript, 2FA in 0.2, CSV import in 0.4 (0.0.0)
- [x] Phase 3: docs/ARCHITECTURE.md (0.0.0)
- [x] Phase 3: docs/STAGES.md with hour estimates (0.0.0)
- [x] Phase 3: project README (0.0.0)
- [x] Phase 3: Planning, with docs/ARCHITECTURE.md, docs/STAGES.md, docs/decisions.md and README (0.0.0)
- [x] Stage 1.1: Next.js project, first deploy to Vercel, speed check: LCP 1.09 s, checked on a phone (0.0.0)
- [x] Stage 1.2: Supabase in Frankfurt, 6 tables with read-only RLS, /api/health live in fra1 (0.0.0)
- [x] Stage 1.2a: 22 RLS tests on PGlite (npm test), GitHub Actions CI: lint, test, build (0.0.0)
- [x] Stage 1.3: 2 SVG floors, 6 sections, 12 shops; seed loaded into the live database (0.0.0)
- [x] Stage 1.4: home page: search, banner, 6 sections, map button, contacts (0.0.0)
- [x] Stage 1.5: section pages with floor filter, search in Latin, Cyrillic and Russian (0.0.0)
- [x] Stage 1.6: map page: floor tabs, clickable shops, zoom (0.0.0)
- [x] Stage 1.7: shop page with its place marked on the map, call button, localized not-found page (0.0.0)
- [x] Stage 1.8: 46 tests, Lighthouse medians 96–100, 36/36 size checks, VERSION 0.1.0, CHANGELOG (0.1.0)
- [x] Phone check of 0.1.0 by the developer: search, sections, floor filter, shop page, zoom, call button, map, language switch (0.1.0)
- [x] 0.1.0 live: PR #8 merged, tag v0.1.0, /api/health 0.1.0, live Lighthouse medians 90–97, LCP ≤ 1.99 s (0.1.0)
- [x] GitHub Release for v0.1.0 (0.1.0)
- [x] Stage 2.2: admin login in uz/ru, two roles, temporary passwords, grant and revoke; developer is superadmin; 16/16 browser checks (0.1.0)
- [x] Stage 2.3: panel for shops (add, edit, hide, map place, place in words) and mall info; 14/14 browser checks (0.1.0)
- [x] Stage 2.4: promotions page and home link, daily cron for ended promotions; 9/9 checks (0.1.0)
- [x] Stage 2.1: staff, tenants (no phone), promotions, audit_log; role-based RLS; 27 role tests, 73 in all; live database migrated, site checked before and after (0.1.0)
