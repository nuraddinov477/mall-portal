# Lessons

One line per mistake that was corrected or gotcha that was found, plus the rule
that prevents it next time. Newest first.

<!--
- YYYY-MM-DD — <what happened> → Rule: <what we do from now on>
  e.g. 2026-12-20 — Deploy failed because .env was missing on the server → Rule: every new env var goes into .env.example in the same commit.
-->

- 2026-12-18 — The prompt hook logged three subagent reports as the developer's prompts → Rule: `scripts/log_prompt.py` skips text that starts with `<agent-message` or `<task-notification`.
- 2026-12-18 — The PageSpeed Insights API without a key returned 429 (daily quota used up) → Rule: measure with local Lighthouse (same mobile throttling: 150 ms RTT, 1.6 Mbps, CPU x4) and say which tool gave the number.
