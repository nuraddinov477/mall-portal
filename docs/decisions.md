# Decisions

Every decision someone could question later: a library, database, architecture,
hosting, data format, or an approach tried and rejected. Newest first.
Never edit an old entry: add a new one that supersedes it and say so.

<!--
## YYYY-MM-DD — <the decision, one line>
Why: <the reason, with the number or evidence that settled it>
Rejected: <alternatives and why not>
Revisit when: <the condition that would change it>
-->

## 2026-12-17 — The admin panel has 2 roles from the start: superadmin and content manager
Why: Developer's choice; 2 roles are enough for 0.1 (the developer said so on 2026-12-16). Supersedes "If simplifying analytics is not enough, reduce the admin roles to 2; the bot is not cut": the roles are no longer a fallback cut, so the second cut is open again (question 26). The bot is still not cut.
Rejected: All TZ roles. The analyst role is dropped, which is one more deviation from the TZ (section 5); tenants work only through the Telegram bot.
Revisit when: The stakeholder needs someone who can see reports but must not edit content.

## 2026-12-17 — Fast loading is a design requirement: a visitor coming from a QR code must not wait
Why: The primary user opens the site inside the mall on mobile internet that may be slow (question 9). The TZ asks for light pages, mobile Lighthouse Performance of at least 80 and 99.5% monthly availability. The target of 2.5 seconds for the main content is an ASSUMPTION (question 27).
Rejected: A large banner or video on the home page (slow to load and pushes search down).
Revisit when: Phase 2 research gives a better sourced number, or a test on a real phone misses the target.

## 2026-12-17 — QR codes are plain links, a shop can appear in several categories, and admins type the location text
Why: The developer accepted the AI's proposals. "You are here" is stage 2 in the TZ and takes much more work; a children's shoe shop must be found under both "Children" and "Shoes"; the admin already assigns shops to places on the map, so text like "2nd floor, near the escalator" is entered in the same step. Closes questions 15, 24 and 25.
Rejected: A QR code that shows the visitor's position; one category per shop; location text sent by tenants (it could contradict the map).
Revisit when: Stage 2 starts, or admins forget to update the text when a shop moves.

## 2026-12-17 — Ease of use is accepted by a test: 3 people each find a shop within 1 minute without help
Why: "Simple but not too simple" cannot be checked, a time limit can. Visitors differ a lot and some have never used a computer (developer's reasoning), so one tester is an older person.
Rejected: Judging simplicity by the developer's own opinion (the developer already knows where everything is).
Revisit when: A tester fails (fix the screen and test again), or real visitors become available for testing.

## 2026-12-17 — The home page leads with search and 6 categories; choosing a category is optional and all categories work the same way
Why: A visitor who needs the opening hours or knows the shop name should not have to pick a category first. One flow (category, shop list, shop info with map) has to be learned only once and reaches a shop in 2 taps; the TZ asks for 2–3. Details: `docs/brainstorm/02dizayn.md`.
Rejected: A mandatory category choice after the QR scan (an extra step for some visitors); different functions per category (harder to learn, more screens to build); promotions as a category (a promotion can belong to a shop from any category).
Revisit when: The usability test shows that people get lost, or "Others" collects too many shops.

## 2026-12-16 — Admins cannot edit floor plans in release 0.1
Why: Floor plans rarely change (developer's reasoning). Plans are prepared in advance and admins only assign shops to places. Confirms point 8 of "Where release 0.1 deviates from the TZ", which was an ASSUMPTION.
Rejected: A floor plan editor in the admin panel (a large task for something that is rarely used).
Revisit when: The mall changes its layout often, or the stakeholder requires floor editing.

## 2026-12-16 — The bot answers opening hours, contacts and address itself; categories and promotions open the site
Why: Developer's choice; the reason was not stated. Supersedes point 7 of "Where release 0.1 deviates from the TZ", where address and contacts also opened the site. Only category search and promotions inside the bot still deviate from the TZ.
Rejected: Everything inside the bot, as the TZ asks (more work in 10 days); every button opening the site (an extra step for a one-line answer).
Revisit when: Visitors use the bot much more than the site, or the stakeholder requires categories and promotions inside the bot.

## 2026-12-16 — If simplifying analytics is not enough, reduce the admin roles to 2; the bot is not cut
Why: The developer considers 2 roles enough and keeps the buyer search in the bot. The developer also expects to finish 0.1 in 10 days without cuts. Extends the entry "If time runs short, simplify analytics first and never cut search or the map".
Rejected: Cutting the buyer search in the bot (proposed by the AI, declined by the developer).
Revisit when: The stage plan in Phase 3 does not fit the remaining days. Fewer roles would be one more deviation from the TZ; which 2 roles stay is open (question 23).

## 2026-12-16 — Where release 0.1 deviates from the TZ
Why: The release is due in 10 days and has no real mall data. Each deviation has its own reason below. "Developer" means the developer decided it; "ASSUMPTION" means it was proposed by the AI and is still open in `docs/OPEN_QUESTIONS.md` (number in brackets).

| # | TZ asks for | Release 0.1 | Reason | Status |
|---|---|---|---|---|
| 1 | 8–13 weeks for the MVP (section 10) | 10 days, by 2026-12-26 | Project deadline | Developer |
| 2 | Tenants manage products, prices and availability (2, 4, 5) | Only what the shop sells, plus promotions | Enough for a visitor to find a shop; the TZ itself puts the product catalogue in stage 2 | Developer; stakeholder to confirm (3) |
| 3 | Tenant cabinet (5) | Tenants use only the Telegram bot | Staff cannot update every shop, and the TZ allows "bot/cabinet" (2) | Developer |
| 4 | QR codes only as a recommendation, "You are here" in stage 2 (9, 12) | QR codes that open the site are the main entry point | The primary user is already inside the mall | Developer; QR type is an ASSUMPTION (15) |
| 5 | Pilot on 1 floor (12) | 2 demo floors with 10–15 shops | Floor switching is mandatory and cannot be tested on 1 floor | ASSUMPTION (2) |
| 6 | Every promotion belongs to a shop (2, 3) | A promotion can also belong to the whole mall | Voice message 2 mentions promotions run by the mall | ASSUMPTION (4) |
| 7 | Category search, promotions, address and contacts inside the bot (3, 4) | The bot searches by shop name; the rest opens the site | Saves time without losing the function | ASSUMPTION (19) |
| 8 | Admins manage floors (3) | Floor plans are prepared in advance; admins only assign shops to places | No real floor plans were provided, and a plan editor is a large task | ASSUMPTION (20) |
| 9 | Real photos and a drone video (2) | Invented mall name and demo images, no drone video | The mall provided no media | ASSUMPTION (10) |

Rejected: Following the TZ in full (does not fit 10 days); leaving the differences undocumented (the stakeholder would find them at acceptance).
Revisit when: The stakeholder answers a question above, or Phase 3 planning shows the scope does not fit. Admin 2FA and CSV/Excel import are not decided yet (21).

## 2026-12-16 — If time runs short, simplify analytics first and never cut search or the map
Why: Visitors can find a shop without analytics, and finding a shop is the main job of the site (developer's reasoning).
Rejected: Cutting search or the map (the site would lose its purpose); reducing every module a little (everything would end up half-finished).
Revisit when: Simplifying analytics does not save enough time (question 22). Dropping the day/week/month reports would be one more deviation from the TZ and must be logged here.

## 2026-12-16 — Scope of release 0.1 confirmed: all 8 MVP modules with the developer's additions
Why: Section 3 of the TZ calls all 8 modules mandatory. The developer added shop-name search in the bot (with a shop card and a "View on map" button), two languages (Uzbek and Russian), admin roles, a change log, map zoom and day/week/month reports; all of them are in the TZ. Supersedes the entry "Release 0.1 includes all 8 MVP modules from the TZ in a reduced form", where the reason was still missing.
Rejected: 4–5 modules built in full (safer for the deadline, but it would miss mandatory modules).
Revisit when: The stage plan in Phase 3 does not fit into the remaining days.

## 2026-12-16 — Release 0.1 includes all 8 MVP modules from the TZ in a reduced form, without a full product catalogue
Why: Developer's choice; the reason for keeping all 8 was not stated yet. They must be reduced because the release is due in 10 days (by 2026-12-26), while the TZ estimates 8–13 weeks for the full MVP. According to the developer, what a shop sells plus its promotions is enough for now.
Rejected: Fewer modules built in full (safer for the deadline, but the developer chose to keep all 8); a product catalogue with prices (the TZ plans it for stage 2, although voice message 2 asks for it).
Revisit when: The reduced scope does not fit the stage plan in Phase 3, or the stakeholder requires products and prices.

## 2026-12-16 — Tenants submit content through a Telegram bot and an admin approves it
Why: Mall staff cannot keep every shop up to date by themselves. Voice message 2 suggests a bot for shops and the TZ requires approval before publishing.
Rejected: Staff entering everything (does not scale); tenants publishing without review (wrong or unsuitable content could go public).
Revisit when: Approval becomes a bottleneck, or tenants do not use the bot.

## 2026-12-16 — The primary user is a shopper who is already inside the mall
Why: Their problem is the most concrete (finding a shop now), and the same site also helps people planning a visit from home. They enter through QR codes at entrances, lifts and escalators.
Rejected: The shopper at home as the primary user (less concrete need); treating shoppers as the only users (tenants and admins keep the data fresh).
Revisit when: The mall does not allow QR codes, or analytics show that most visits come from outside the mall.
