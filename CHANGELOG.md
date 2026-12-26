# Changelog

Notable changes to this project. Newest first. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions: [SemVer](https://semver.org/).

<!--
Every release (end of a stage) gets one entry. The version in parentheses equals the VERSION file.

## YYYY-MM-DD — Short description (X.Y.Z)
Source: <who asked>, <date> (<their words or the reason>)

### Added
- One item per bullet; the first line stands alone.
### Changed
### Fixed
### Removed

Then: git tag -a vX.Y.Z -m "Short description" && git push --tags
-->

## 2026-12-26 — Two-step sign-in for the panel, the bot reads sentences, pictures for shared links (0.7.0)
Source: developer, 2026-12-26 (section 7 of the TZ asks for 2FA for admins: a stolen password must not open the panel)

### Added
- Panel: two-step sign-in (2FA) with an authenticator app. It is optional: only people who connected it are asked for the 6-digit code, and the database checks it too (N18).
  Known limit: someone who already has the password can still guess codes at Supabase directly, where only its own limit applies (`docs/decisions.md`, question 44).
- Panel: a superadmin takes 2FA off for a colleague who lost the phone, and the change log shows it; `scripts/reset-2fa.mjs` does the same in an emergency.
- Bot: understands a whole sentence, for example "krossovka qayerda sotiladi".
- Bot: the shopkeeper gets a message when a promotion is approved, rejected, stopped or brought back (F25), and can see and cancel their own promotions with `/mypromos` (F35).
- Search on the site and in the bot: a misspelled product or section also gets a suggestion, "krasofka" finds the shoe shops (F11).
- A shared link shows a picture, a name and a text in Telegram; structured data for search engines (N10).
- Our own page in both languages when a page breaks, with "try again".
- A one-page guide for the mall staff: `docs/QOLLANMA.md` (N11).

### Changed
- The "page not found" page has the new look, and the browser bar on a phone is dark green.
- The privacy page and the bot's consent text name the messages about the shopkeeper's promotions.

### Fixed
- Letters at 200%: the visitor pages no longer scroll sideways.
- Shop page: the arch shows the logo until the photo has loaded, it is not empty.
- The Russian title of the home page takes at most two lines.

## 2026-12-26 — New logo and look, wrong promotions can be stopped, photos from the panel (0.6.0)
Source: developer, 2026-12-25/26 (went through the weak points of 0.5.0 and chose the new look: after the home page the other pages must not feel like another site)

### Added
- Panel: staff of both roles stop an approved promotion, bring it back and correct its text and dates; a stopped one leaves the site at once (F39).
- Panel: staff change the home page banner and a shop's photo; the browser makes the photo smaller before sending it (F36).
- Search on the site and in the bot: a misspelled name suggests the shop, "Qaddam" finds Qadam (F11).
- A section on the map: all its shops are marked, and each floor button says how many are there (F37).
- Home page: pressing a shop on the map draws the way to it from the entrance or the escalator.

### Changed
- New logo on the site, in the panel and in the browser tab.
- New home page: an arch that opens to the mall, six wide section doors, one large promotion with the others in a list, an evening footer on every page.
- Section, shop, map, search, promotions and privacy pages have the same dark green top; the shop page shows the shop's own photo in the arch.
- Promotions list: small shop photos, and a gift where the terms name no percent.
- Shop names on the maps are at least 12 px on a phone.
- README: new screenshots and speed numbers.

### Fixed
- A wrong address shows our own page in Uzbek or Russian, not the English one of Next.js (F40).
- The first visitor after a change gets the new shop or section page, not the one saved by the build.
- A search of only an emoji no longer lists all the shops (site and bot).
- The Russian home page and the search page no longer jump while the fonts load.

## 2026-12-24 — Storeway brand with photos, promotions on the home page, privacy page (0.5.0)
Source: developer, 2026-12-22/23 (looked at the site and named what was missing: a name, a logo, photos, promotions on the home page)

### Added
- Storeway name, logo, favicon, emerald colours and the Onest font; a menu on computers and a footer on every page.
- Photos (Unsplash, sources in `docs/design/fotolar/MANBALAR.md`) on the banner, the 6 sections and the 12 shops.
- The banner walks from outside the mall into a shop as the visitor opens a section and a shop.
- Home page: the current promotions themselves, with the discount in a yellow badge (before, only a link).
- Shop page: share button (copies the link where the browser has no share window) and the shop's own promotions.
- Shop page: floor switch on the map without leaving the page.
- `/sitemap.xml` and `/robots.txt` (the panel is left out).
- Privacy page in Uzbek and Russian: what is stored, why, for how long and where (Germany). Not checked by a lawyer.
- `npm run e2e:release`: a read-only browser check of the 0.5.0 criteria.

### Changed
- Bot: the consent, `/privacy` and `/delete` texts name everything that is stored.
- README: new screenshots with the 0.5.0 design, also of the promotions page and of a computer.

### Fixed
- Search page in Uzbek: the shop list was wider than a 360 px phone, so the page scrolled sideways.

## 2026-12-22 — Copy buttons for the shopkeeper invite, deploy guide (0.4.2)
Source: developer, 2026-12-22 (phone test: with the bot's chat already open the link sends no code)

### Added
- Panel: a new invite also shows the `/start <code>` command for when Telegram shows no Start button; the link and the command each have a copy button.
- `docs/DEPLOY.md`: normal deploy, setup from zero, rollback, database backup and a restore test.

### Changed
- README: new screenshots of the home, search, shop and map pages.

## 2026-12-22 — Clearer invite link and a warning about a missing translation (0.4.1)
Source: developer, 2026-12-22 (found in the phone test of 0.3.0: "foydalanuvchini chalg'itadi")

### Changed
- Panel: approving or adding a promotion with text in one language only asks first and says what the other language's site will show.
- Bot: a shopkeeper who is already connected and opens an invite link is told so, with how to send a promotion.

### Fixed
- Bot: a used or expired invite link says so as soon as it is opened; before, it asked for consent and refused only after "Roziman".

## 2026-12-22 — Anonymous analytics: visits, QR codes, searches and a report in the panel (0.4.0)
Source: developer, 2026-12-22 ("tayyor bo'lsa panelda kunlik haftalik oylik hisobot ko'rinsin")

### Added
- Panel: report page for today, the last 7 days and the last 30 days, for both roles, in Uzbek and Russian (F31, F33).
- Counting of visits, searches, shop pages, phone and Telegram presses and the promotions page, as daily numbers without anything about the visitor (F31, N16).
- Each QR code is counted apart: `/?qr=kirish` and `/?qr=lift-1` (F32).
- A search is counted by the shop or section it matched; the typed text never leaves the phone.
- `/api/track` accepts only shops, sections and QR codes that exist, at most 300 requests a minute per address; only the live site counts.

## 2026-12-22 — Shopkeepers send promotions, staff review them, rate limits (0.3.0)
Source: developer, 2026-12-21/22 ("2.7 ni qil keyin 2.8"; open/closed badge and bot web app button added on request)

### Added
- Bot: shopkeeper invite (`/start <code>`) with consent first; a refusal saves nothing (N17, ZRU-547).
- Bot: `/promo` sends a promotion as one message (terms, last line = end date), with an optional photo stored in the public `promotions` bucket (F24).
- Bot: "open the site" web app button in the menu.
- Panel: promotions page to approve or reject (reason), add the other language, and add whole-mall promotions (F20, F29).
- Panel: change log page (F30) and shopkeeper invites with a one-time link, plus removing a shopkeeper with their data (F27, N17).
- "Open now / Closed" badge for the mall and every shop, worked out in Tashkent time in the browser (F2).
- 5 demo promotions with pictures (`scripts/seed-demo-promotions.mjs`).
- Our own rate limit in Postgres (`rate_limit_hit`): 10 admin logins per email and 40 per IP per 15 minutes, 30 bot messages per user per minute (N14).

### Changed
- The panel home and access pages no longer say "invites come later".
- Shopkeeper invite links now last 24 hours (they lasted 7 days by mistake; 24 hours was decided on 2026-12-21).

### Fixed
- Security review: a photo sent with `/promo` is no longer stored when the shopkeeper already has 5 promotions waiting, and is removed if the promotion cannot be saved.
- Security review: a stranger can no longer lock the admin out by sending wrong passwords for their email (the login counter now counts per email and IP).
- Security review: the database no longer shows an approved promotion before its start date to visitors; faster clean-up of old rate-limit rows.

## 2026-12-21 — Admin panel, promotions on the site and the Telegram bot menu (0.2.0)
Source: developer, 2026-12-21 ("bugungi ishni mainga chiqaramiz, 2.6–2.8 ertaga alohida release")

### Added
- Database: `staff`, `tenants`, `promotions` and `audit_log` tables with role-based RLS (Stage 2.1; already live in the database since Dec 21).
- Admin login with Supabase Auth, two roles, granting and revoking staff access, temporary passwords and a password change page (F27).
- Admin forms to add, edit and hide shops, place them on the map and edit the mall info (F28, F36).
- Promotions page on the site with picture, dates, terms and shop, and a link on the home page (F18).
- Daily cron that removes ended promotions from the site after midnight in Tashkent (F19).
- Telegram bot: webhook with a secret, Uzbek and Russian, shop search, menu, `/privacy` and `/delete` (F21–F23, N17).

### Changed
- Visitor pages moved into a `(site)` route group.

## 2026-12-20 — Shop finder: home page, search, sections, floor map and shop pages (0.1.0)
Source: developer, 2026-12-20 ("v0.1.0 ertaga (21-dek)"; Stage 1 of docs/STAGES.md)

### Added
- Home page: search, small banner, the 6 sections with shop counts, today's hours, map button, address and phone (F1–F5).
- Language switch on every page that keeps the visitor on the same page (F4).
- Section pages with a floor filter (F2, F8, F9).
- Search while typing that treats Latin, Uzbek Cyrillic and Russian alike, with a "nothing found" message and the sections (F6, F7, F10).
- Floor map with floor tabs, clickable shops and zoom by pinch, double tap or buttons (F12, F14, F15).
- Shop page with its place in words, marked in red on the map, what it sells, hours and a call button (F13, F16, F17).
- Demo data: 2 floor plans, 6 sections and 12 shops with placeholder images, in the live database.
- 46 automated tests (RLS, demo data, search, floor plans) and CI on GitHub Actions: lint, tests, build.
- Not-found page in both languages.
