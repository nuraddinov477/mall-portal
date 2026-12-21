# Lessons

One line per mistake that was corrected or gotcha that was found, plus the rule
that prevents it next time. Newest first.

<!--
- YYYY-MM-DD — <what happened> → Rule: <what we do from now on>
  e.g. 2026-12-20 — Deploy failed because .env was missing on the server → Rule: every new env var goes into .env.example in the same commit.
-->

- 2026-12-21 — A webhook with the wrong secret still made grammY call Telegram (`getMe`) because it starts the bot before checking the secret → Rule: check the secret ourselves first, before any outgoing call or database read.
- 2026-12-21 — After `updateTag` / `revalidateTag(tag, { expire: 0 })` the first request to a cached page still got the old page (`next start`, measured: new page from the second request, ~0.5 s later) → Rule: never test "the site changed" with one request; poll for a few seconds, and when a first visitor must see the change (the cron), open the page yourself in `after()`.
- 2026-12-21 — `next start` answers a missing shop with the not-found page and status 200, while Vercel sends 404 (same in v0.1.0) → Rule: in local checks, tell pages apart by their title, not by the status code.
- 2026-12-21 — Browser checks matched two "Saqlash" buttons: Next.js 16 keeps the previous page in the DOM, hidden, for a quick "back" → Rule: in browser tests use `:visible` selectors, and after a save wait for the button to come back before typing (React resets the form then).
- 2026-12-21 — Admin pages failed with "Next.js encountered the unstable value Date.now() while prerendering": Supabase's getClaims() reads the clock, and Cache Components prerenders even dynamic pages (`instant = false` does not help) → Rule: call `await connection()` before any library that reads the clock or randomness on a request-time page.
- 2026-12-21 — After the password change the browser stayed on the password page: its router cache still held /admin's earlier answer "go to the password page" → Rule: every Server Action that changes the session (sign in, sign out, password) calls `revalidatePath('/<locale>/admin', 'layout')` before redirecting.
- 2026-12-21 — My browser test clicked the first submit button on the page, which was the header's "Sign out", and reported a bug that was not there → Rule: in browser tests click buttons by their text or form, never by `button[type=submit]` alone; check for form elements, not for words (translations are in every page's payload).
- 2026-12-21 — After a new build, the admin pages answered 404: an older `next start` I had launched was still holding port 3100 and serving the previous build (`pkill -f "next start"` did not match the process, which is named `next-server`); the new server failed with EADDRINUSE in its log → Rule: stop a local server by its pid (`ss -ltnp | grep <port>`), and check that the port is free before starting another.
- 2026-12-20 — The PR #8 preview build failed: the Supabase variables in Vercel were set for Production only, and since 0.1.0 the build reads the catalog (the developer enabled Preview and redeployed) → Rule: every variable the build needs is set for Production and Preview in Vercel; docs/DEPLOY.md will list them.
- 2026-12-20 — I pushed to feat/stage-1 and rewrote PR #7's title and description after the developer had already merged it, so the merged PR described work it did not contain (restored at once) → Rule: before pushing to a PR branch or editing a PR, check `gh pr view --json state`; after a merge, open a new PR.
- 2026-12-20 — Lighthouse under WSL wrote its Chrome profiles into folders named `C:\Users\...\lighthouse.*` inside the repo (chrome-launcher picks the Windows temp path), and the next `next build` crashed reading their socket file → Rule: run Lighthouse with the working directory outside the repo, and run `git status` after any measurement.
- 2026-12-20 — With Cache Components (Next 16) an unknown shop or section slug shows the not-found page but answers HTTP 200 (the static shell is sent before notFound() runs); the page carries `noindex` → Rule: check unknown URLs by page content, not by status code, and add a localized `not-found.tsx` to every route group.
- 2026-12-20 — The 19 PGlite RLS checks of 2026-12-18 ran from a temporary folder and were lost after a reboot, so they had to be rewritten → Rule: a check that proves something goes into the repo as a test (`npm test`) in the same step.
- 2026-12-18 — `! npx supabase login` failed (LoginMissingTokenError): Claude Code's `!` shell is not a TTY, so interactive prompts cannot run → Rule: run interactive CLI commands (login, prompts for passwords) in the developer's own terminal, and never paste tokens or passwords into the chat (the prompt hook saves them in git-tracked `ai-log/raw/`).
- 2026-12-18 — The prompt hook logged three subagent reports as the developer's prompts → Rule: `scripts/log_prompt.py` skips text that starts with `<agent-message` or `<task-notification`.
- 2026-12-18 — The PageSpeed Insights API without a key returned 429 (daily quota used up) → Rule: measure with local Lighthouse (same mobile throttling: 150 ms RTT, 1.6 Mbps, CPU x4) and say which tool gave the number.
- 2026-12-18 — I gave `supabase db push` without `--remote`; Supabase CLI 3.x pushes to the local Docker stack by default and failed → Rule: with CLI 3.x use `supabase db push --remote`, and run `--dry-run` first.
- 2026-12-18 — I wrote session-journal times from estimates; after ~13:00 they drifted hours behind the real clock (raw log: last prompt 22:52) → Rule: take the journal time from `date +%H:%M`, never estimate it.
