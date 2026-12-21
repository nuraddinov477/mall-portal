## Now
Phase 4, Stage 2. 2.1 is live in the database; 2.2 (admin login, uz/ru, temporary passwords) is coded and tested without a real login (3ef89ba, local only).
Next: the developer creates their login in Supabase and fills .env.local, the AI runs scripts/grant-superadmin.mjs and checks 2.2 with real logins, then 2.3.

## Open
- [ ] Developer: create your own login in Supabase (Authentication → Users → Add user, Auto Confirm), then put SUPABASE_SECRET_KEY and SUPERADMIN_EMAIL in .env.local yourself (not in the chat)
- [ ] Developer: turn off "Allow new users to sign up" in Supabase (Authentication → Sign In / Providers)
- [ ] Developer: add SUPABASE_SECRET_KEY in Vercel for Production and Preview
- [ ] 2.2 check with real logins: grant-superadmin script, add a content manager, temporary password change, N13 (content manager cannot open the access page)
- [ ] Stage 2.3–2.4 on Dec 21: panel for shops and mall info, promotions on the site
- [ ] 2.8: our own rate limit for the admin login (Supabase sees every login as coming from one Vercel IP)
- [ ] Stage 2.5–2.8 on Dec 22 with an independent security review (0.2.0)
- [ ] 0.2.0 CHANGELOG: include the Stage 2.1 tables and RLS, live in the database since Dec 21 (no 0.1.1: nothing a user would notice)
- [ ] Turn on branch protection for main with the CI check required (developer, GitHub settings)

## Phases
- [ ] 4. Build: stage by stage, VERSION + CHANGELOG + git tag per stage
- [ ] 5. Ship: live URL, docs/DEPLOY.md with rollback steps
- [ ] 6. Reflect: PORTFOLIO.md, ai-log/PROGRESS.md

## Done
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
- [x] Stage 2.1: staff, tenants (no phone), promotions, audit_log; role-based RLS; 27 role tests, 73 in all; live database migrated, site checked before and after (0.1.0)
