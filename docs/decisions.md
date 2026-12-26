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

## 2026-12-26 — The "You are here" marker on the map moves to the next version (supersedes its 0.4 date of 2026-12-17)
Why: 0.4 to 0.7 came out without it, so the PRD promised something that is not there. The TZ also puts it in stage 2 (developer's decision).
Rejected: keeping 0.4 in the PRD (that version is already out).
Revisit when: work on the next version starts.

## 2026-12-26 — Shop import from CSV/Excel waits for the mall's real shop list (supersedes "moves to 0.4" of 2026-12-18)
Why: the developer: there are 12 shops, and they are entered by hand. 0.4 to 0.7 came out without the import, so the PRD still promised something that is not there. The TZ lists the import in sections 7–8, not in the MVP table, so it is postponed, not dropped.
Rejected: building it now (file checks and error messages for a list nobody has, and we would guess its columns).
Revisit when: the mall sends its real shop list (question 2).

## 2026-12-26 — 2FA ships with the known risk of guessing codes at Supabase directly (question 44)
Why: the developer accepted it after the review. Today a stolen password alone opens the panel; with 2FA the thief must also guess a code, and only someone who already has the password can try. A stolen password is changed at once.
Rejected: checking the codes ourselves instead of Supabase (every try would be counted, but we would keep the secrets, and it needs a new review); the Team plan (cost).
Revisit when: real staff accounts are given out, or the project moves to a paid plan.

## 2026-12-26 — 2FA is optional, and the panel and the database check it separately (N18)
Why: the developer: a stolen password must not open the panel, also when the thief skips the site and asks the database directly. The panel asks Supabase Auth for the person's second factors on every request; the database reads the same from `auth.mfa_factors` inside `is_staff()` and `is_superadmin()`, the only two functions all staff rights go through. The panel does not use a database function for it, so the code works before the migration and after its rollback. If the Auth server or the counter of tries does not answer, the panel refuses.
The way out came first: `scripts/reset-2fa.mjs`, plus a button for a superadmin, written to the change log. No second superadmin for now (developer).
Known limits: (1) someone with the password can guess codes at Supabase directly, where our counter does not see them; Supabase allows 15 requests a minute per address and the stricter hook is only in the Team plan (its docs, 2026-12-26). Our estimate: one address has about a 6% chance a day and 50% in 11 days, many addresses need hours. The independent review rated this HIGH; what to do is question 44 (docs/OPEN_QUESTIONS.md). Its idea, "the database accepts only sessions the panel approved", was tried and does not close it: Supabase accepts the same code twice, so a code found directly can be typed into the panel. (2) Someone with the password of a person WITHOUT 2FA can connect their own phone; the reset takes it off, and the change log shows the connecting. (3) After a reset an old session with the code can still read data until its token ends (at most 1 hour). (4) 20 wrong codes from several addresses keep the owner out for up to 15 minutes; that happens only to someone whose password is known, so the answer is a new password.
Rejected: `mfa.getAuthenticatorAssuranceLevel()` (it can read the factors from the cookie, which its owner can edit); a check only in the panel; 2FA for everybody (developer); counting tries without the address (a thief could keep the owner out).
Revisit when: more staff get accounts (then required for superadmins), or the project moves to a paid plan.

## 2026-12-26 — Large letters get their own layout only when the letters are large
Why: at 200% text every visitor page scrolled sideways on a phone (up to 206 px) and the header stood in white on a light background. A rem in a media query follows the visitor's letter size, so one rule, "narrower than 19.9rem" (`big-text`), is true only then; an ordinary phone of 320 px is 20rem and never gets it. 72 page pictures before and after are the same at the normal size. A broken page has three levels: the page (header and footer stay), the site's frame (logo only, no database), and the last one, in both languages without any of our texts.
Not included: the panel's sign-in page still moves 12-62 px sideways at 200% (developer: visitor pages first).
Rejected: hiding the overflow (text would be cut off); smaller fonts everywhere (a change of the design).
Revisit when: a design change moves the smallest supported phone below 320 px.

## 2026-12-26 — A misspelled product or section also gets a suggestion (supersedes "names only" of 2026-12-25, F11)
Why: visitors type goods more often than shop names (developer). The typed word is now compared with every word a shop is found by: name, keywords, sections and "what it sells". "krasofka" is 3 letters away from "krossovka", so words are also compared by sound (a = o, v = f, double letters = one). Allowing 3 mistakes for everybody would have been simpler, but gives wrong guesses. A guess appears only when nothing was found, and only the closest shops are shown (at most 5). Tested with goods the mall does not sell (fridge, pharmacy, furniture, bread and others): no guess. The bot uses the same code. Statistics still count such a search as not found.
Side effect: the text "what it sells" is searched directly too, because "kiyim" (clothes) found only the shoe shops.
Rejected: a search library (more script, the developer asked for none); a hand-written list of common mistakes (never complete, somebody must keep it).
Revisit when: the statistics show many searches with no result, or the mall has hundreds of shops.

## 2026-12-26 — The shopkeeper hears the decision after it is saved, and a lost message is not repeated (F25)
Why: the developer: approving must work even when the message cannot be sent. So the message goes out in `after()`, when the panel already has its answer, waits 5 seconds at most and never throws. Its log has neither the token nor the Telegram ID. It is sent when staff approve, reject, stop or bring back; bringing back was added by the AI, because a shopkeeper told "stopped" would otherwise believe it is still off the site. A corrected text or date sends nothing. The privacy page and the consent text now name this second use of the Telegram ID.
ASSUMPTION: shopkeepers who agreed to the older text are not asked again (the live database has none with a promotion today); question 32 covers the legal check.
Rejected: sending before the answer (a slow Telegram would hold up the panel); a queue with repeats (a new table, for a message that can be read in /mypromos anyway).
Revisit when: shopkeepers say that messages do not arrive.

## 2026-12-26 — A promotion cancelled by the shopkeeper cannot be brought back by staff (F35)
Why: the status "cancelled" already meant "stopped by staff", and the panel offers to bring those back. A waiting promotion cancelled in the bot would then reach the site without a review. The database stays as it is: when the shopkeeper cancels, the review (who and when) is emptied, and staff can only bring back a stopped promotion that has a review. In the panel it stands in the history as "do'konchi bekor qilgan". The audit log keeps the earlier review.
Only the shopkeeper who sent it can cancel it, not a colleague from the same shop (developer: only their own).
Rejected: a new status (a migration on the live database for one word).
Revisit when: two shopkeepers of one shop need to manage each other's promotions.

## 2026-12-26 — The bot reads a whole sentence by keeping the words it knows (F21)
Why: people write "krossovka qayerda sotiladi", and a search for all the words finds nothing. The bot leaves out about 200 question words, compares the rest with the words shops are found by, also with other endings ("krossovkani", "книгу"), and shows the shops with the most matches. 60 sentences were tried; goods the mall does not have give no answer.
Known limit: it looks at words, not at meaning. "Telefon raqamingiz nechchi" (what is your number) still offers the phone shop.
Rejected: an AI model (cost, delay, and the visitor's text would go to another company).
Revisit when: many questions in the bot end with "not found".

## 2026-12-26 — Structured data calls our shops pages, not shops
Why: the TZ asks for structured data, but the shops, addresses and phone numbers are invented. `Store` or `LocalBusiness` would tell Google that they are real businesses. So only `WebSite`, `WebPage` and `BreadcrumbList` are used, and every shared title, description and picture says "demo" (developer: demo shops must not look real).
Rejected: `Store` with "demo" in its name (Google may still show the phone and hours); no structured data at all.
Revisit when: real shops are entered (then `Store` with address, phone and hours).

## 2026-12-26 — Pictures of shared links are drawn on the server by Next.js
Why: a shop added or a photo changed in the panel gets its picture without a developer, in both languages. `next/og` comes with Next.js, so there is no new library. It cannot draw WebP, so the demo photos have JPEG copies in `assets/og` (about 0.8 MB with the font, only on the server). The promotions picture names no percent or date: messengers keep a picture after a promotion has ended.
Rejected: ready-made pictures in `public/` (a new shop would have none).
Revisit when: the demo photos are replaced (then the copies go too).

## 2026-12-26 — Every inner page gets the dark top; the maps stay light
Why: the developer: after the new home page the other pages looked like another site. One component (`components/PageTop.tsx`) makes the top; the map drawing stays light because names are easier to read and the red mark is clear. An arch is never empty: the shop's photo, else its section's, else the logo. Each step is a commit of its own and was undone alone in a trial copy without errors.
Safe choices made while the developer was away: the yellow "Aksiya" mark on a shop page stays as it was (the plan names only the lists); the code of the old banner stays until the developer accepts the new look, because a step taken back needs it.
Rejected: a dark map; a photo at the top of the map and the lists (pushes the map and the results down).
Revisit when: the developer accepts the look (then remove `SiteBanner`, `BannerTitle`, `lib/banner.ts` and the old banner photos).

## 2026-12-25 — Wide doors, the evening building in the gate, small photos in the promotions list
Why: the developer updated the sample: in narrow arches half of each section photo was cut off, so the doors are wide now, three on a line on a computer and two on a phone (the page gets a little longer there, accepted). The gate shows the evening building with its sky, cut from the 6000 px original, and grows to 1.3 at most, so it stays sharp. The arch of a section page is as wide as its door.
Rejected: the photo of people inside the mall (built an hour earlier, replaced by the developer); six narrow doors on one line.
Revisit when: the mall sends its own photos (question 10).

## 2026-12-25 — A section page opens with the photo of its own door
Why: the developer: who enters through the "Shoes" door saw a general photo of the mall, so it did not feel like going in. The top is dark green now, with the same photo in the same arch. The section's map, the lists and the shop pages keep the low banner. In the promotions list a gift stands where the terms name no percent; shop names on the home page map are at least 12 px on a phone (names that do not fit go on two lines).
Rejected: the same change on every page now (the developer: other pages later).
Revisit when: the other pages get the new look.

## 2026-12-25 — New logo: arches one inside another, with the name in wide capitals
Why: the developer: in the old logo the way is unclear and the door looks heavy; the new one says "shopping mall" best and is the clearest at 16 px. The style (no box, thin and thick lines, calm lettering) is inspired by Tashkent City Mall, the drawing is our own. The name is a drawing, so no font file is loaded. Supersedes logo A of 2026-12-23.
Rejected: 2 (open door: blurred at 16 px); 3 (a way shaped like an S: people see only the letter). All are in `docs/design/variantlar/`.
Revisit when: the stakeholder gives the real name, logo or brand book (question 10).

## 2026-12-25 — The home page becomes a walk into the mall (supersedes the taller banner below)
Why: the developer chose a sample of their own: the arch fits the logo and the words "the way to your shop", and no other mall site looks like it. Only the look was taken; the code is ours, without a library or a video. Arches open in 0.98 s, then lamps, then light on the floor. The way on the map is worked out from the real floor plans (`lib/route.ts`) for both floors, from the entrance or the escalator. The door says until when the mall is open only while it is open. Without JavaScript or with motion switched off everything is visible and still.
Price: the block with the address and the photo of a building is gone (address and contacts are in the footer of every page); yellow is no longer only for promotions; a banner uploaded in the panel is now shown inside the arch, so its middle part is what visitors see.
Rejected: scroll animations in pure CSS (missing in Firefox and older iPhones); hiding things on the server until JavaScript lights them (nothing would show without it).
Revisit when: visitors get lost on the way to the search or the map.

## 2026-12-25 — Home page: a taller, lighter banner and larger section cards shaped like the logo
Why: the developer found the design lifeless. The banner is taller (240 px on a phone, 500 px on a computer), its veil is lighter and the title is larger and thinner. The cards are arches that come up one after another within 0.95 s; nothing moves for people who switched motion off. Price: the map button and promotions are lower on the page than in the choice of 2026-12-23. A banner uploaded in the panel gets a stronger veil, because on a white photo the title could not be read (contrast 1.6; now at least 4.8).
Rejected: a new font for titles (more to load; Marcellus has no Cyrillic).
Revisit when: visitors stop finding the map button or the promotions.

## 2026-12-25 — A misspelled name is compared with shop names letter by letter (F11)
Why: 12 shops are already on the phone, so counting the changed letters takes no request and no library (35 lines in `lib/search.ts`, shared with the bot). Words of 4-7 letters may have 1 mistake, longer ones 2, shorter ones none. The suggestion appears only when nothing was found and says "maybe", and the statistics still count it as not found.
Rejected: a search library such as Fuse.js (more script on the page for 12 names); fuzzy matching of goods and sections too (false suggestions).
Revisit when: the mall has hundreds of shops, or people often misspell goods.

## 2026-12-25 — A section on the map has its own page (F37)
Why: `/sections/<name>/map` can be built ahead like the others, shared as a link and found by Back. It opens on the first floor that has a shop of the section, and each floor button shows how many are there.
Rejected: `/map?section=...` (reading the address would make the map page wait for the server on every visit).
Revisit when: the map gets more filters than the section.

## 2026-12-25 — The browser makes a panel photo small before sending it (F36)
Why: the developer asked for 5-8 MB phone photos without a new library, and Vercel refuses a request over 4.5 MB. A canvas cuts the photo to the two sizes the site shows (a 5.6 MB test photo became 446 KB for the banner, 66 KB for a shop), which also removes hidden data such as the place where it was taken. The server does not trust that: it checks the staff role, the size and the first and last bytes of each file.
Rejected: sending the original straight to the storage with a signed link (visitors would then download 5-8 MB, or we would need resizing on the server); `sharp` (a new library, and the 4.5 MB limit stays).
Revisit when: staff need HEIC files from a computer, or sharper photos.

## 2026-12-25 — Panel photos use the `promotions` bucket; replaced files are kept
Why: that bucket already exists on the live project with a 5 MB limit, pictures only and no public writing, so nothing has to be set up by hand on the hand-in day. Files go to its `catalog/` folder under new names, so no cache can show an old photo under the same address. A replaced file is not deleted: a cached page or a rolled back version may still show it (seen in our own test: after deleting the files the cached pages had broken pictures). The address in the database changes last, so any failure keeps the old photo.
Rejected: a bucket of its own (cleaner, but one more manual step on the live project); deleting the old file at once.
Revisit when: the storage gets near 1 GB (about 2,000 photos), or the bucket needs other limits.

## 2026-12-25 — Only the home page photo of the banner can be changed (ASSUMPTION)
Why: the requirement and the database have one banner. The photos inside the mall and inside a shop belong to the effect of walking in and stay as they are.
Rejected: three upload fields (nobody asked for them).
Revisit when: the mall sends its own photos (question 10).

## 2026-12-25 — Stage 5 closes the weak points first; 2FA comes last, products and prices go to the next version
Why: the developer set the order after the check of the site: the two fixes, map and search, site look, bot, photos in the panel, protection, documents and 0.6.0, then 2FA if time is left. The TZ puts the product catalogue in phase 2. Supersedes the order of 2026-12-23 ("2FA only if time is left") and its "then products and prices".
Rejected: 2FA before the weak points that visitors and staff meet every day.
Revisit when: real staff accounts are given out (then 2FA goes first), or the stakeholder answers question 3.

## 2026-12-25 — A wrong promotion is stopped, not deleted, by either role (F39)
Why: the developer: an approved promotion with a mistake stayed on the site until its last day. Stopping only sets the status `cancelled`, which the table already allowed, so there is no migration: the database stops giving the row to visitors, the row stays for bringing it back, and the audit log keeps who and when. There is no "are you sure": the button to bring it back appears in the same place. Approving a new promotion works as before: these buttons refuse waiting and rejected ones, and an ended one is history.
Rejected: deleting the row (nothing to bring back; staff have no right to delete by design); letting only the superadmin stop it (a mistake would wait for one person); sending a corrected promotion back to review (the same people approve it).
Revisit when: shopkeepers can cancel their own promotion (F35): it needs a mark of its own, or staff could bring back what the shop took down.

## 2026-12-25 — Shop and section pages make the first visitor wait for the new page
Why: a stopped promotion must be gone at once, but the first visitor of the shop page still got it, in 0.5.0 too (measured on `next start`). With `partialPrefetching` Next.js answers that visitor from a shell saved by the build, with the promotions of that moment inside. `ensureStatic = "navigation"` makes the visitor wait for the new page: about 0.1 s instead of 0.01 s, once after each change. A wrong shop name is now a 404 on its first visit too.
Rejected: switching `partialPrefetching` off (changes how every link on the site loads); opening the pages ourselves after a change, as the cron does (a visitor can still come first).
Revisit when: the wait on the live site is longer than 1 s, or a new Next.js version changes this.

## 2026-12-25 — One page catches every wrong address (F40)
Why: Next.js shows our `not-found.tsx` only when a page calls `notFound()`. An address that matches no page got the built-in English one, with no way back. `app/[locale]/[...rest]/page.tsx` now catches those. An address with a dot (`/index.html`) skips `proxy.ts`, so `i18n/request.ts` sends it to the Uzbek version first.
Rejected: `global-not-found` (experimental in Next.js 16.5, and it does not know the page's language).
Revisit when: Next.js makes it stable.

## 2026-12-25 — M1 counts as passed for the first version
Why: the developer: 3 of 3 people found the shop without help, and the teacher found the section needed in under 1 minute and called it easy. The first version is itself a trial. Known gap: M1 in `docs/PRD.md` asks for a shop within 1 minute for each of the 3 people, and the others were not timed.
Rejected: keeping M1 as partial until every person is timed.
Revisit when: the next version: the developer tests with more people, because 3 are too few.

## 2026-12-23 — The privacy page says what the code stores, also where no time limit is set
Why: the developer: only data we really collect, why and for how long. The text was written from the tables and the code, not from a template. So it also names what is easy to forget: a bot user's Telegram ID and a staff login's IP and email stay about a day in `rate_limits`; the audit log, promotions and staff accounts have no time limit (question 43). A lawyer has not checked it (question 32).
Rejected: a ready-made policy template (promises things we do not do); inventing retention periods that no code carries out.
Revisit when: anything new is stored about a person, or the stakeholder answers question 32 or 43.

## 2026-12-23 — The shop page map gets its own floor switch
Why: on a phone the developer had to leave the shop page to see another floor, and section 3 of the TZ asks for a floor choice on the map. Every floor is already in the page, so a tap only shows another drawing: no request, no new address, the shop stays on the screen. The page always opens on the shop's own floor, also after Back (Next.js keeps a hidden page's state, so it is reset when the page is hidden). Switching also resets the zoom. The note "Qadam 1-qavatda" sits in the empty top margin of the drawing: a line of its own would push the map off a 360x640 screen.
Rejected: a link to `/map` with the floor in the address (leaves the shop); loading the other floor on tap (waits on slow mobile internet).
Revisit when: the mall has more than 4 floors, or real floor plans are heavy enough to slow the page.

## 2026-12-23 — Demo promotions stay on the live site (question 37)
Why: the developer: judges and testers must see how a promotion works. The site says "Demo" in its name.
Rejected: removing them now.
Revisit when: real mall data goes in; delete them before that.

## 2026-12-23 — 2FA only if time is left; the test with 3 people and the backup come first
Why: hand-in is Dec 25 evening. The test (M1) can find problems that need fixing, and without a tested backup lost data cannot come back. Login already has a rate limit.
Rejected: 2FA before the test.
Revisit when: M1 and the restore test are done.

## 2026-12-23 — The visit numbers of Dec 23 stay as they are and are not used for conclusions
Why: most of them are our own check of the live site after the merge of PR #16: about 33 of 44 visits, all 10 views of Qadam, 4 of 5 views of the promotions page and 1 Telegram press. 33 is an estimate, so subtracting it would not make the count exact. From now on live checks block `/api/track`.
Rejected: subtracting our estimate from `daily_stats` in the live database.
Revisit when: never for this day; leave Dec 23 out of any report or comparison.

## 2026-12-23 — Banner photos: the building of the address block outside, a neutral shop inside
Why: supersedes the outside and shop photos of the entry below. The developer asked for the same building as in the "Manzil" block, coming closer to its doors, and for a shop without pillows and plates, which do not fit shoes or coffee. The photo also moves up while it comes closer, because the inner banner is lower and would cut the doors off. The new files are lighter: mobile LCP is 1.14 s on the home page and 0.91 s on a shop page.
Rejected: shops with goods, brands or people in the photo; the glass building with a New Year tree.
Revisit when: the mall gives its own photos.

## 2026-12-23 — Three banner photos instead of one: outside, inside the mall, inside a shop
Why: the developer liked the movement but not the photo: it must look like walking in. One photo cannot show all three places. The outer photo comes closer to the entrance and melts into the next one (0.5 s). The other two load after the page, so mobile LCP is 1.44 s on the home page and 1.29 s on a shop page (limit set by the developer: 1.5 s for a shop).
Rejected: a video (heavy); each shop's own photo as the inside (they are close-ups of goods, not rooms); a taller banner on inner pages of a phone (the developer's limit is 100 px, and the whole map must fit the first screen).
Revisit when: the holidays are over (the outside photo has a New Year tree), or the mall gives its own photos.

## 2026-12-23 — The banner photo lives in the layout and only the photo moves
Why: supersedes "The zoom between pages animates only the new page": the developer meant the photo, not the page. A layout stays when the page changes, so the photo is requested once and a plain CSS transition (0.5 s) also works with Back. The text belongs to the page and never waits. Mobile LCP: home 1.07 -> 1.29 s, shop 0.92 -> 1.21 s, because every page now shows the banner and its file is sharper (13 -> 19 KB).
Rejected: a banner inside each page (it would load and jump again); blur (the developer ruled it out).
Revisit when: the mall gives its own banner photo; then measure the text contrast again (large text 3, small 4.5).

## 2026-12-23 — The zoom between pages animates only the new page, without View Transitions
Why: the developer wants it on the phone's Back button too, and Next.js says its View Transitions do not run there (`node_modules/next/dist/docs/app/guides/view-transitions.md`). `components/PageZoom.tsx` watches the address and scales the new page for 0.25 s; the router is not touched. Shop page LCP is 0.92 s before and after.
Rejected: View Transitions (no effect on Back); an animation library (not allowed, and heavier).
Revisit when: it stutters on a real phone (revert commit 0814e16), or Next.js supports Back.

## 2026-12-23 — The big promotion on the home page is the one that ends first
Why: the developer asked for one big card and small ones, not which one is big. The list is already sorted by end date, and the one that ends first is the most urgent for a visitor. A badge shows a percent only when the terms name exactly one; otherwise it says "Aksiya". A picture sent through the bot is kept; only the demo squares became shop photos.
Rejected: the biggest percent (some promotions have no percent); a "main" switch in the panel (needs a database change).
Revisit when: the mall wants to choose the main promotion itself.

## 2026-12-23 — Demo shop photos are mapped in code, not in the database
Why: the live database still names the old drawings (`/shops/qadam.svg`), and the developer allowed only the Telegram field to change. The current live site also needs those names until 0.5.0 is out. `lib/photos.ts` turns the old name into the photo's name, and a test checks that all 12 files exist.
Rejected: updating `image_path` in the live database now. The live site has no photo files yet, so its shop pictures would break.
Revisit when: 0.5.0 is live; then `image_path` can be updated and the mapping removed.

## 2026-12-23 — Font: Onest
Why: the only one of the three candidates with all Uzbek letters: Cyrillic қ, ғ, ҳ and the Latin oʻ sign (checked in the font files). About 50 KB for Latin and Cyrillic together; served from our own site.
Rejected: Manrope (no қ, ғ, ҳ; the AI's first suggestion, made before checking); Golos Text (no oʻ sign, about 60 KB); the phone's own font (no download, but looks different on every phone).
Revisit when: mobile Lighthouse falls below 80 or LCP goes over 2.5 s because of the font.

## 2026-12-23 — Hand-in moves to the evening of Dec 25; Dec 26–27 are spare days
Why: the developer's decision: two clean spare days instead of one. Supersedes the Dec 26 date (question 18). The 3-person test moves to Dec 24 so its findings can be fixed on Dec 25 (the AI's split of the days). Products and prices only if time is left.
Rejected: keeping Dec 26 with one spare day.
Revisit when: 0.5.0 is not released by the end of Dec 24; then 0.6.0 is cut first.

## 2026-12-23 — Mockups chosen: logo A, home page with 6 small sections, shop page with the map on top
Why: the developer: on this home page the map button and promotions are close, so people scroll less; the client's voice message asks for the map right after a shop is tapped. Sections also show the number of shops; the map shows shop names. Red stays for errors in the admin panel, on visitor pages it is only the map marker. The rejected mockups and logos are in `docs/design/variantlar/`.
Rejected: large section photos (two sections fall below a small screen); shop page with a large photo (map below the first screen).
Revisit when: the 3-person test (M1) shows people do not find a shop within a minute.

## 2026-12-23 — Brand: Storeway, dark emerald, yellow only for promotions, red only for the map marker; mockups are approved before site code
Why: the developer's choice. The name means "the way to a shop", the problem visitors have; two web searches showed no mall or shop with this name (not a trademark check). The client asked for a minimalist, premium look; the developer adds "warm". Search sits on a low photo so both fit the first screen. Until real pictures arrive, photos come from Unsplash or Pexels with the source of each written in a file.
Rejected: Peshvoz and dark blue (the AI's suggestions); a map pin or a letter in the logo (developer).
Revisit when: the stakeholder gives the real name, logo or brand book (question 10).

## 2026-12-23 — Two more releases before Dec 26: 0.5.0 (brand and public pages) today, 0.6.0 (2FA, then products and prices if time is left)
Why: the developer looked through the live site on Dec 22 and found these missing. Stages 1–3 were released by Dec 22, one day ahead of the plan. They are built during Phase 5 (Ship). Name, main colour and first screen are decided before any design work (questions 39–41), because the logo, buttons and photos all depend on them. Products and prices were out of scope until the stakeholder answers question 3; the developer moved them to 0.6.0 as "if time is left" (developer override).
Rejected: starting the design at once (it would be redone after the name or colour changes); putting 2FA in 0.5.0 (a change to the login needs its own security review).
Revisit when: 0.5.0 is not released by the end of Dec 24 (then 0.6.0 is cut so the 3-person test on Dec 25 stays), or the stakeholder answers question 3.

## 2026-12-22 — The typed search text is not stored (confirmed); report periods are rolling: today, last 7 days, last 30 days
Why: the developer confirmed that search text may hold a name or phone number, which is personal data; this closes question 38 and confirms the entry below. Rolling periods (AI's choice) always hold a full span, while a calendar week would show almost nothing on a Monday.
Rejected: F34, the list of searches that found nothing (needs the text); calendar week and month.
Revisit when: the mall wants to compare calendar months for its own reporting.

## 2026-12-22 — Analytics are our own daily counters; the typed search text is never sent
Why: N16 allows only numbers in the report, and people may type a name or phone number into search. The phone sends only what the search matched (`shop:<slug>`, `section:<slug>`, `found` or `none`), and the database accepts only keys that exist, so the public endpoint cannot be used to fill the table. One row per day, metric and key. The IP address is used only for the rate limit, as a keyed hash that changes daily. Only production counts, because previews and local runs share the live database. A visit is one browser tab session. Proposed by the AI; the developer was asked and answered that the live test passed, so work went on with the proposal.
Rejected: storing the search text (shows which missing shops people want, F34, but may hold personal data); Google Analytics or Vercel Analytics (third party, more script on the page, no separate QR report in our panel).
Revisit when: the mall asks which missing shops people look for (question 38).

## 2026-12-22 — Login limit stays in our server action; direct calls to Supabase Auth are an accepted risk in 0.3 (security review L1, medium)
Why: our counter runs only inside `signIn`, but the publishable key is public by design, so anyone can call Supabase Auth's password login directly and skip it; then only Supabase's own per-IP limit applies, which an attacker can get around with many IPs. Accepted for now because: passwords must be at least 12 characters, there are very few staff accounts, and the check that sign-ups are off in the Supabase dashboard is an open task in TODOS.md.
Rejected: CAPTCHA (Turnstile/hCaptcha) now, because it needs a new account, secrets and a widget on the login page; MFA for the superadmin, same reason. Both are the real fix.
Revisit when: before real mall staff start using the panel, or when Supabase's Auth logs show repeated failed sign-ins; the fix is CAPTCHA in the dashboard plus `options: { captchaToken }` in `signInWithPassword`.

## 2026-12-22 — Rate limit counted in Postgres (fixed windows), fail-open
Why: Vercel functions share no memory, so an in-memory counter would reset per instance; Supabase's own login limit sees one Vercel IP. One table and one function (`rate_limit_hit`, service_role only) need no new service. If the counter fails the request goes through and is logged, so a broken counter cannot lock out the admin or shopkeepers.
Rejected: Upstash Redis (new account and secret for 2 limits); in-memory Map (useless on serverless).
Revisit when: real abuse is seen, or the extra database call per message becomes too slow.

## 2026-12-22 — "Open now" is computed in the browser
Why: site pages are cached for an hour, so a server-rendered label would be wrong half the time. A small client component reads the clock in Tashkent time and renders nothing on the server.
Rejected: server rendering per request (kills the cache).
Revisit when: hours differ by weekday (question 34).

## 2026-12-21 — Consent is asked once, at the invite link; a refusal saves nothing
Why: the Telegram ID is personal data (ZRU-547). `tenants` already forbids a Telegram ID without `consent_at`, so "Rad etaman" makes no database call at all; "Roziman" fills both fields in one update. Asking again before each promotion would add no legal value and needs state between messages.
Rejected: consent before every promotion (stateless bot cannot carry the text in a 64-byte button); consent inside the admin panel (the tenant is not there).
Revisit when: the customer's lawyer wants separate consent per purpose (question 32).

## 2026-12-21 — A promotion is one Telegram message: `/promo`, terms, last line = end date
Why: Vercel functions keep no memory between messages, so a step-by-step dialog would need a new state table. One message (text, or a photo with the same caption) needs none. Start date = today (Tashkent); max 1 year; 1000 characters; photo at most 5 MB; at most 5 waiting promotions per shopkeeper until the real rate limit in 2.8.
Rejected: multi-step dialog (extra table and cleanup); Telegram web app (more work than 2.6's 2.5 hours).
Revisit when: shopkeepers find the format hard in the 3-person test (M1).

## 2026-12-21 — Release 0.2.0 = Stages 2.1–2.5 today; 2.6–2.8 become 0.3.0; Stage 3 becomes 0.4.0
Why: 2.1–2.5 are finished and tested; holding them back until 2.6–2.8 are done gives no benefit and puts more changes into one risky release. The admin login was reviewed before release: sign-up is off (`enable_signup=false` in `supabase/config.jsonc`, hosted setting still to be confirmed in the dashboard), `SUPABASE_SECRET_KEY` is read only in files that import `server-only`, and there is no own rate limit yet (planned in 2.8; until then only Supabase's per-IP limit applies, and Vercel shows Supabase one shared IP).
Rejected: one release for 2.1–2.8 on Dec 22 (a late release for finished work); releasing without the login check (the admin panel becomes public with this release).
Revisit when: 2.8 is done (own rate limit for the login) or the hosted Auth settings turn out to differ from the config file.

## 2026-12-21 — Bot: language is not stored; webhook secret is checked before the bot starts; /delete asks first
Why: N16 says nothing is asked or kept about a customer, so the language comes from Telegram's `language_code` and from the button the customer pressed (every button carries `:uz` or `:ru`); typing a shop name after switching the language falls back to the Telegram language. The webhook secret is compared (constant time) before grammY starts, so a stranger's request cannot make us call Telegram (a wrong secret used to cost a `getMe` call). `/delete` shows a confirmation, then removes the caller's `tenants` row, and says "nothing stored" to everyone else (ZRU-547: the data subject can ask for deletion).
Rejected: a `bot_users` table with a language column (personal data we do not need); grammY's built-in `secretToken` check (runs after `getMe`).
Revisit when: customers complain that the language resets, or we add analytics that need a customer id (then ask consent).


## 2026-12-21 — A promotion shows on the site only from its start day (developer confirmed); the whole-mall promotion form comes in Stage 2.7
Why: The developer: a shopper must not see a promotion that has not started and go to the shop for nothing. This closes the ASSUMPTION made in Stage 2.4. F20's form belongs with the other promotion screens of 2.7 (approve, reject, translate).
Rejected: showing upcoming promotions marked "starts on ..." (more text for the shopper, and the risk above).
Revisit when: the stakeholder asks to announce promotions before they start.

## 2026-12-21 — Promotions leave the site through a daily Vercel cron at 19:00 UTC that expires the cache tag and then opens the pages itself
Why: F19 needs an ended promotion gone "the next day". The database already hides ended ones (RLS), but pages come from a cache that lives an hour. Hobby allows one cron a day, run anywhere in the hour (19:00–19:59 UTC = 00:00–00:59 Tashkent). Measured locally: after an expiry the first request still gets the old page, so the cron opens the 4 promotion pages in `after()` and visitors get the new one (9/9 checks, twice).
Rejected: an hourly cron (Hobby allows daily only); a short cache life for promotions (more database reads for every visit); a Supabase pg_cron job (it cannot clear Vercel's cache).
Revisit when: the plan moves to Vercel Pro (exact-minute crons) or promotions must start or end at a set hour, not by day.

## 2026-12-21 — Shop and mall forms send back what was typed; React resets a form after its action
Why: React 19 resets an action form after the action runs. Without the values, one wrong phone number wiped every field, and the required name then blocked the next submit (found by the browser check).
Rejected: preventDefault and calling the action by hand (the form would stop working before JavaScript loads); controlled inputs for 15 fields (more code for the same result).
Revisit when: React offers a switch to keep the values.

## 2026-12-21 — The AI works through Stage 2.3 and 2.4 without stopping, asks only what the developer must decide, and answers briefly (developer override)
Why: The developer's explicit instruction ("2.3 va 2.4 ni to'xtamasdan qil, faqat men hal qiladigan savol bo'lsa so'ra, qisqa javob"), to save time and tokens. It overrides the AGENTS.md rule "before starting a stage, restate its goal and tasks and confirm". Each task is still its own commit with tests.
Rejected: confirming before each task (slower, more tokens).
Revisit when: a task needs a password, a login, money or a live-database change the developer has not approved.

## 2026-12-21 — Admin login: Supabase Auth through @supabase/ssr cookies; new staff get a one-time temporary password instead of an invitation email; the panel is in Uzbek and Russian
Why: Supabase's built-in email reaches only the project team and sends 2 messages per hour on every plan (supabase.com/docs/guides/auth/auth-smtp, checked 2026-12-21), so invitation emails would not reach a new content manager. The superadmin's form creates the login with the secret key (`auth.admin.createUser`, email confirmed) and shows a 16-character random password once; `app_metadata.must_change_password` (only the secret key can change it, unlike `user_metadata`) keeps the person on the password page until they set their own. Sessions use @supabase/ssr 0.12.7 cookies, refreshed by proxy.ts on admin paths only, and checked with `getClaims()` in lib/auth.ts on every page and Server Action (Supabase docs: never trust `getSession()` on the server; Next.js docs: layouts do not re-run on navigation). The panel is bilingual because the developer chose it (option 2, 2026-12-21; the AI recommended Uzbek only to save ~1 hour).
Rejected: invitation emails through a custom SMTP service such as Resend (an account, a domain and ~1 hour of setup); the superadmin typing the temporary password (weak passwords); trusting the role check in a layout only.
Revisit when: the mall wants staff to reset forgotten passwords by email (then a custom SMTP service), or 2FA (N18) is built.

## 2026-12-21 — Roles are checked in the database: RLS policies call private.is_staff() / is_superadmin(); triggers write the audit log; tenants are deleted on revoke, staff are deactivated
Why: N13 says rights are checked on every action, and the publishable key is public, so the check must sit in the database, not only in Next.js. The helper functions are SECURITY DEFINER (a staff policy reading the staff table would otherwise loop) and live in a `private` schema the Data API does not expose. Triggers write `audit_log` (F30), so a forgotten call in app code or a direct database edit is still logged; no API role may write or change the log. Revoking a tenant deletes the row, as N17 requires, and the audit log never stores a tenant's name, Telegram ID or invite hash; a staff row is only set inactive, so the log still says who made each change. No API deletes for shops or promotions: a shop is hidden, a promotion cancelled. 27 tests in tests/db/roles.test.ts; six deliberate breaks of the migration were each caught.
Rejected: role checks only in the app (one missed check and anyone with the public key could write); audit rows written by app code (easy to forget); `is_active` on tenants (keeps personal data after access is revoked).
Revisit when: tenants get their own login (then they need policies of their own), or the audit log grows past what the free 500 MB allows (then a retention period).

## 2026-12-21 — Tenants give no phone number: the bot knows them by Telegram ID, linked once through a one-time invite link
Why: The bot already identifies a tenant by Telegram ID (ARCHITECTURE flow B); a phone would only serve to link the account once. The TZ says phone and Telegram ID are collected "only when necessary", and RESEARCH 2.1 leaves open whether a phone number counts as telecom subscriber data that must stay in Uzbekistan; not collecting it removes that question and leaves less personal data to protect and delete. The superadmin creates a one-time link (`t.me/<bot>?start=<code>`) for a tenant and sends it to them; the database keeps only a hash of the code, and it expires after 24 hours. A Telegram ID is still personal data, so the "Roziman" consent stays (N17). Developer's choice (option B), 2026-12-21.
Rejected: A, a phone shared with Telegram's "share contact" button and matched against a phone the admin enters (stores a phone, and the bot must check that the contact belongs to the sender); the admin typing the tenant's Telegram ID (tenants do not know it).
Revisit when: the mall needs tenants' personal phones for another purpose, or the admin cannot send each tenant a link.

## 2026-12-20 — Stage 2 starts on Dec 21 instead of Dec 22; the v0.2.0 date stays Dec 22
Why: Stage 1 (0.1.0) was finished and phone-checked on Dec 20, a day early, which frees Dec 21. Stage 2 is the largest (18 h planned) and riskiest stage (admin login, bot webhook, independent review), so it gets two days: 2.1–2.4 on Dec 21 (no bot token needed), 2.5–2.8 and the review on Dec 22. The developer agreed ("stage 2 ni ertaga boshlaymiz roziman").
Rejected: keeping Dec 21 free and doing all of Stage 2 on Dec 22 (one day for 18 h of work plus a security review); moving v0.2.0 to Dec 21 (no time left for the review).
Revisit when: 2.1–2.4 are not done by the end of Dec 21; then v0.2.0 moves to Dec 23 and Stage 3 to the "if time" days.

## 2026-12-20 — The map inlines the floor SVG on the server and draws shop shapes as links on top; zoom with react-zoom-pan-pinch 4.4
Why: RESEARCH.md 2.4 chose SVG + react-zoom-pan-pinch. The drawing arrives with the HTML (no JS needed to see it), names come from the database, and each shop is a real link, so a tap opens its page even before JS loads (F14). The library's releaseAtBounds hands a swipe back to the page at normal size, so the map does not trap scrolling on a phone; the + / − buttons sit outside the map so they never cover a shop. Tested in a mobile browser: floor switch, zoom to 1.5x, tap opens the shop page. public/maps is added to the server bundle (outputFileTracingIncludes) because pages rebuilt on Vercel read the SVG from disk.
Rejected: Leaflet (~42 KB, no server render); an <img> of the SVG (shapes could not be coloured or clicked); CSS-only zoom buttons (no pinch inside the map).
Revisit when: the 3-person test (M1) shows zooming is awkward on a real phone (then Leaflet, as RESEARCH.md says), or real floor plans have non-rectangular shops (then parse paths, not only rects).

## 2026-12-20 — Search runs in the browser over all shops, with Uzbek Cyrillic and Russian folded to one Latin spelling; each section has its own static page
Why: ARCHITECTURE.md flow A: the 12 shops are already in the page, so results change while typing with no request. fold() maps Cyrillic to Latin, drops o'/g' marks in every form and folds q→k, x→h, so "oyoq kiyim", "оёқ кийим" and "обувь" return the same 3 shops (tests/search.test.ts, run on the real seed). Section lists are separate prerendered pages (/uz/sections/oyoq-kiyim) instead of ?section=, because a query string would make the server render each request or flash the full list first.
Rejected: Postgres full-text search per request (a server round trip for 12 rows, and Postgres has no Uzbek Cyrillic-Latin rules); a search library such as Fuse.js (extra KB in the page for what 40 lines do).
Revisit when: there are hundreds of shops (send a smaller index, or search on the server), or typo tolerance is built (F11, a Should for Dec 24).

## 2026-12-20 — Pages are prerendered from one cached read of the whole catalog (cacheLife "hours", tag "catalog"); CI builds with the public Supabase values as repository variables
Why: 12 shops are a few KB, so one read serves every page and filtering happens in memory; the pages stay static on the CDN (N1) and refresh in the background at most hourly, which also keeps the free Supabase project active. Stage 2 can refresh at once with revalidateTag("catalog") on save. The build now needs NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; both reach the browser anyway, so GitHub variables (not secrets) hold them.
Rejected: a database request per page view (slower and uses the free limits); static data only at deploy time (every admin change would need a redeploy).
Revisit when: the catalog grows past a few hundred shops (then read per section and per shop), or admin edits must show within seconds (Stage 2, revalidateTag).

## 2026-12-20 — Faster schedule: v0.1.0 on Dec 21, v0.2.0 on Dec 22, v0.3.0 on Dec 23; Dec 24–26 for "if time" features and quality; Dec 27 reserve
Why: Tasks 1.2a and 1.3 (4.5 planned hours) took about 25 minutes of AI time, so the developer moved every release forward (developer's decision). Supersedes "New schedule: 3 h on Dec 20 ..." from earlier today. AI's warning: the hour estimates also covered the developer's review, and Stage 2 needs tokens and logins only the developer can create (Telegram BotFather, Vercel variables) plus an independent review of auth and the bot webhook before release (AGENTS.md section 7), so one day for 18 planned hours is tight.
Rejected: keeping the releases on Dec 22, 25 and 26 (the developer wants three days for Should and Could features and for quality).
Revisit when: a release slips by more than half a day (then the "if time" work on Dec 24–26 is cut first), or the developer cannot answer a stage's check questions (then slow down).

## 2026-12-20 — The AI works through tasks 1.4–1.8 without asking before each one, and stops only for a password, a login or money
Why: The developer's explicit instruction. It overrides the AGENTS.md rule "before starting a stage, restate its goal and tasks and confirm". Each task is still its own commit with tests, so any step can be reverted alone.
Rejected: confirming every task (slower; the developer reviews the finished result instead).
Revisit when: the developer cannot explain a finished task, or a task needs a product decision the PRD does not cover (that goes to OPEN_QUESTIONS as an ASSUMPTION and work continues).

## 2026-12-20 — Demo data lives in supabase/seed.sql as re-runnable upserts; demo phones use the non-existent code +998 00, Telegram stays empty
Why: Demo rows are content, not schema: a migration runs once and would mix them into the database history, while a seed can be fixed and loaded again (`db push --include-seed`). Upserts by unique keys make a second run change nothing (tested). Invented phones or Telegram names could belong to real people; +998 00 is not an operator code, and the Telegram question is OPEN_QUESTIONS 35.
Rejected: a migration with demo rows (hard to remove when the mall sends real data); typing rows in the Supabase dashboard (no history, cannot be rebuilt); a TRUNCATE before inserting (would also wipe real rows added later).
Revisit when: the mall sends its real shop list (OPEN_QUESTIONS 2); then real data is entered in the admin panel and the seed stays for local and test databases only.

## 2026-12-20 — Floor SVGs hold shop shapes and unit numbers only; shop names come from the database
Why: A shop that changes its name or moves needs only a database edit, never an SVG edit (F28: the admin picks a shape id). A test checks that every shop's map_shape_id exists in its floor's SVG and that no shape is left empty (M4). Shapes use ids like shop-101 that are unique across both floors, so both plans can sit on one page.
Rejected: names drawn into the SVG (every rename would need a designer and could disagree with the database).
Revisit when: the mall sends real floor plans (DWG or PDF), which will have to be traced into the same id scheme.

## 2026-12-20 — CI on GitHub Actions: lint, test and build on every pull request and every push to main, on Node 24
Why: Vercel deploys whatever reaches main, so the check has to run before the merge. Actions is free for this public repo, and these steps need no secrets (the build reads no Supabase data yet). Node 24 is the active LTS; Node 20 reached end of life on 2026-04-30. The same steps passed in a clean clone on Node 20, and the tests passed on Node 24.24.
Rejected: running the tests inside the Vercel build (it blocks a bad deploy, but the result hides in Vercel logs and pull requests get no check); no CI (the rule "no deploy when tests fail" would depend on memory).
Revisit when: pages read Supabase at build time (CI then needs the URL and publishable key as repository variables), or the Vercel project runs a Node version other than 24.

## 2026-12-20 — RLS tests run with Vitest 4 on PGlite (Postgres in memory), not against Supabase
Why: PGlite runs the real migration files in ~3 s with no Docker, no network and no keys, so the same tests run on a laptop and in CI. The setup copies Supabase's default grants (every new table open to anon and authenticated), so the tests prove the migration closes them. Three deliberate breaks of the migration (hidden shops visible, no REVOKE, RLS off) each made tests fail. Vitest 5 needs Node 22.12+, the local machine has Node 20.20, so Vitest 4.1 is used.
Rejected: tests against the live Supabase project (a broken policy would let the test write into the real database, and CI would need its keys); local Supabase in Docker (closest to production, but minutes per run and Docker is not set up here); Node's built-in test runner (no TypeScript on Node 20 without extra tools).
Revisit when: Stage 2 policies use auth.uid() or JWT claims that PGlite cannot imitate simply (then run local Supabase in CI), or the local Node is upgraded (then Vitest 5).

## 2026-12-20 — New schedule: 3 h on Dec 20, then 7 h a day on Dec 21–26; v0.1.0 on Dec 22, v0.2.0 on Dec 25, v0.3.0 on Dec 26
Why: There was no work on Dec 19, so Stage 1 fell about 6 h behind the 2026-12-18 plan and its 4.5 h reserve was gone (the developer counted 5 h). The developer set the new hours and release days. 4.5 h done on Dec 18 + 3 h + 6 × 7 h = 49.5 h for 49 h of planned work, which includes 2 h added today for RLS tests and CI (task 1.2a; task 1.8 shrinks by 0.5 h because the test setup moves earlier). Supersedes "Plan capacity is 52 hours" of 2026-12-18.
Rejected: staying at 6 h a day and dropping 0.3 now (the developer keeps 0.3 as the goal); planning work on Dec 27 (it stays a reserve for unexpected bugs only).
Revisit when: Stage 1 is more than 3 h behind this plan (then 0.3 drops and the goal becomes 0.2), or a day ends more than 0.5 h behind the day table in STAGES.md.

## 2026-12-18 — Use Supabase publishable and secret keys, not anon and service_role
Why: Supabase deprecates the legacy anon and service_role keys in early 2027 (docs checked 2026-12-18); the new keys can be rotated one by one, and a secret key is refused when sent from a browser.
Rejected: legacy JWT keys, as ARCHITECTURE.md first said (they would have to be replaced within weeks of the demo).
Revisit when: Supabase changes its key system again.

## 2026-12-18 — The health check lives at /api/health and returns 503 when the database is unreachable
Why: AGENTS.md asks for GET /health, but every page path goes through the locale proxy (/health would redirect to /uz/health); /api is excluded from it. A 503 makes a deploy with wrong Supabase variables fail the check instead of looking healthy.
Rejected: /health with an extra rewrite (one more rule for the same result); always 200 (hides a broken database).
Revisit when: An uptime monitor needs a different path or format.

## 2026-12-18 — Text fields are stored in both languages as _uz and _ru columns; opening hours as one opens_at/closes_at pair
Why: The site is in Uzbek and Russian (F4), there are only two languages, and plain columns are the simplest to validate and query. An empty Russian text falls back to the Uzbek one. One pair of hours is enough until the mall says otherwise (question 34).
Rejected: a translations table or JSON per language (more joins and code for two fixed languages); per-weekday hours (no requirement yet).
Revisit when: A third language is added, or the mall has different hours on some days.

## 2026-12-18 — The repository is renamed from savdo-markazi-portal to mall-portal
Why: The developer chose a short English name; it also names the package, the README title and the Vercel project. GitHub redirects the old URL. The local folder keeps its old name.
Rejected: savdo-markazi, mall-navigator (offered by the AI).
Revisit when: The mall gives its real name (question 10).

## 2026-12-18 — Plan capacity is 52 hours; Stage 1 starts today; 2026-12-27 is an unplanned reserve day
Why: The developer has 4 more hours today after the README, plus 6 hours a day from 2026-12-19 to 26 (52 hours). The plan needs 47.5 hours, so the reserve is 4.5 hours (developer's decision). 2026-12-27 is kept only for unexpected bugs.
Rejected: Starting Stage 1 tomorrow (4 hours lost); putting planned work on 2026-12-27 (no reserve left).
Revisit when: 2026-12-27 is used: the ready date in question 18 then moves from 26 to 27.

## 2026-12-18 — Libraries: Tailwind CSS, next-intl, zod, Fuse.js
Why: Tailwind for fast styling that is common with Next.js; next-intl for the two languages (F4); zod to check data that comes from the bot and the panel (N15); Fuse.js to find misspelled names (F11), to be checked in Phase 4. Proposed by the AI, accepted by the developer.
Rejected: Plain CSS modules (slower to write); hand-written translation and validation code (more code to test).
Revisit when: Fuse.js does not find "zarra" → ZARA in the Phase 4 test, or a library adds noticeably to page weight (N1, N2).

## 2026-12-18 — Shop import from CSV/Excel moves to 0.4
Why: The 10–15 demo shops are entered by hand in minutes, while an import needs file checks and error messages (proposed by the AI, accepted by the developer). The TZ lists it in sections 7–8, not in the MVP table. Closes question 21 together with the 2FA entry.
Rejected: Import in 0.1 (time taken from search and map, which are Must).
Revisit when: The mall sends a real list with dozens of shops (question 2).

## 2026-12-18 — Admin 2FA (N18) is built in 0.2 as a Should, with Supabase Auth TOTP
Why: Supabase Auth has TOTP (a code from a phone app) built in and free on all plans, so it costs little work; the admin panel itself is built in 0.2 (proposed by the AI, accepted by the developer).
Rejected: 2FA in 0.4 (the TZ asks for it); SMS codes (a paid Supabase add-on, $75 a month).
Revisit when: 0.2 runs late: then 2FA moves to 0.4 like every other Should.

## 2026-12-18 — The Telegram bot is written in TypeScript (grammY) inside the Next.js app
Why: One code base, which is why variant A was chosen (developer's reason). The bot reuses the same database client, types and checks as the site.
Rejected: Python (aiogram), which the developer knows better, but it would be a second app with its own deploy.
Revisit when: The bot needs a long-running process that a webhook cannot do.

## 2026-12-18 — Stack: Next.js + Supabase on Vercel (variant A); the bot also lives in the Next.js app as a webhook
Why: One code base and one deploy; Supabase has no compute-hour cap like Neon (180 CU-hours needed vs 100 free if the database never sleeps); admin login is ready in Supabase Auth (developer's reasons, docs/RESEARCH.md 3.3, 5). Database in Supabase Frankfurt (eu-central-1), functions in fra1, because the EU is on the adequacy list (RESEARCH 2.1). The developer will learn Supabase Row Level Security (RLS) on purpose.
Rejected: B, Next.js + FastAPI + Neon (two apps, twice the work, Neon's compute-hour trap); C, Next.js on Cloudflare + Supabase (new platform, adapter needed).
Revisit when: The mall goes live (Vercel Hobby is non-commercial, question 14) or traffic passes ~900 visits a day (RESEARCH 2.3).

## 2026-12-18 — Raw log entries created from subagent reports are marked, not deleted (developer override)
Why: The developer asked for it. The prompt hook (`scripts/log_prompt.py`) also logged three subagent reports (10:50:17 and two at 10:53:41) as if they were prompts. Unmarked, they would be counted as the developer's prompts. AGENTS.md says the raw log is never edited; this is a recorded exception: one note line was added under each of the three headings, nothing was removed.
Rejected: Deleting the entries (the raw log must keep its history); leaving them unmarked (they look like prompts).
Revisit when: The hook skips subagent reports, so no marking is needed.

## 2026-12-18 — The 2.5 second target (M2, N1) is LCP of at most 2.5 s on a phone for 75% of page loads, not for every load
Why: 2.5 s is Google's "good" LCP threshold, and Google measures it at the 75th percentile, phones and computers separately (web.dev, docs/RESEARCH.md 2.2). Before launch we check it with Lighthouse in mobile mode, 3 runs, median; after deploy, on a real phone. Closes question 27.
Rejected: Every load within 2.5 s (one slow network or phone would fail it, so it cannot be guaranteed); only the Lighthouse score (it does not say how many seconds a person waits).
Revisit when: Real measurements after deploy show that the mall's indoor internet makes 2.5 s unreachable (question 9).

## 2026-12-17 — Search also finds a shop name typed in another alphabet, for example "зара" finds ZARA (F7, Must)
Why: People type names in different alphabets (developer's reasoning). In our test "зара" found nothing on Tashkent City Mall, while Dostyk Plaza found ZARA and Aviapark found LIMÉ for "лайм" (docs/RESEARCH.md, section 1). Until now F7 was checked only with category words.
Rejected: Checking F7 only with category words (a shop name in the other alphabet could still fail).
Revisit when: The list of real shops shows names that cannot be matched this way.

## 2026-12-17 — Suggesting a similar shop for a misspelled name (F11) goes from Could to Should, but does not block 0.1
Why: This is a weak spot of Tashkent City Mall (developer's reasoning). In our test 3 of the 5 sites with a working search failed on a misspelled name (docs/RESEARCH.md, section 1). If it is not ready in time, 0.1 is released without it and it moves to 0.4, like every other Should. Supersedes the Could rating in PRD v1.
Rejected: Keeping it as a Could (it would probably never be built); making it a Must (it could delay 0.1).
Revisit when: The usability test (M1) shows that people often misspell names.

## 2026-12-17 — Each build step is its own version: 0.1 site, 0.2 admin, bot and promotions, 0.3 analytics, 0.4 leftovers and "You are here"
Why: By 2026-12-26 the goal is 0.3 and the minimum is 0.2, because the TZ calls the bot and the admin panel mandatory (developer's reasoning). A version that is not ready comes out later, so nothing looks half-finished. It also matches the rule in AGENTS.md that every stage is a release. Proposed by the AI, accepted by the developer. Supersedes the version numbers in "No Must requirement is cut; 0.1 is built in 3 steps", "Release 0.1 is due by 2026-12-26; if it is finished earlier, work on 0.2 starts" and "Release 0.2 first finishes what was left over from 0.1". Closes question 26.
Rejected: One release 0.1 with all 37 Must requirements (nothing could be released until the last one is done).
Revisit when: Phase 3 shows that even 0.2 does not fit before 2026-12-26.

## 2026-12-17 — No Must requirement is cut; 0.1 is built in 3 steps: site, search and map; then admin, bot and promotions; then analytics
Why: There is a working site after every step (developer's reasoning). Analytics comes last, which fits the earlier decision to simplify it first if time runs short.
Rejected: Cutting about half of the 37 Must requirements before research (proposed by the AI, declined by the developer).
Revisit when: The stage plan in Phase 3 shows that the 3 steps do not fit before 2026-12-26.

## 2026-12-17 — Deviation from the TZ: tenants do not update their shop info, the content manager does
Why: Phone numbers and opening hours rarely change (developer's reasoning). The TZ (section 5) lets tenants edit the data of their own shop; in 0.1 they only send promotions through the bot. Adds to "Where release 0.1 deviates from the TZ".
Rejected: Editing shop info in the bot (one more bot flow and one more approval queue for rarely changed data).
Revisit when: The content manager cannot keep up with the changes, or the stakeholder requires it.

## 2026-12-17 — Mall info is edited in the panel, a category can be shown on the map, and today's opening hours are on top
Why: Found while comparing the PRD with the TZ. Mall info (opening hours, address, contacts, banner) is a Must so that a developer is not needed for every change. Showing all shops of a category on the map is a Should because the stakeholder asked for it (voice message 1, TZ section 2). Today's opening hours move to one line at the top because visitors must see them at once. Supersedes the home page order in `docs/brainstorm/02dizayn.md`, which is updated. All three are the developer's reasons.
Rejected: Mall info fixed in the code; only single shops on the map; opening hours below the promotions.
Revisit when: The stage plan in Phase 3 does not fit. Then the category view on the map can be cut, as one more deviation from the TZ.

## 2026-12-17 — Tenants can cancel a promotion and send a corrected one; it is approved again
Why: The TZ (section 4) lets tenants edit promotions. Cancel and resend gives the same result through the existing approval step (developer's choice). It is a Should. Closes question 31.
Rejected: Editing a published promotion directly (unchecked text would reach visitors); no correction by the tenant at all (the AI's first proposal, further from the TZ).
Revisit when: Tenants often correct small typos and the repeated approval slows them down.

## 2026-12-17 — The home page banner is a Must, and the bot menu gets a "Floor map" button that opens the site
Why: Both are in the TZ (sections 3 and 4) and the banner is easy to build (developer's reasoning). The map button extends "The bot answers opening hours, contacts and address itself; categories and promotions open the site".
Rejected: The banner as a Should (the AI's proposal, which could have led to one more deviation from the TZ); a map inside the bot (the TZ allows opening the mobile site).
Revisit when: The banner makes the home page miss the loading target (N1).

## 2026-12-17 — The superadmin can approve promotions as a backup; the content manager can also edit and translate them
Why: Without a backup, promotions wait whenever the content manager is away (developer's reasoning). A promotion is shown in the language it was sent in until someone adds a translation, so a missing translation never blocks it. Extends "The content manager approves promotions; the superadmin grants access and can also edit content" and answers its "Revisit when". Closes question 30.
Rejected: Only the content manager approves (one person becomes a bottleneck); requiring both languages from the tenant (fewer promotions would be sent).
Revisit when: Tenants complain that their text was changed, or many visitors see promotions in the wrong language.

## 2026-12-17 — Release 0.2 first finishes what was left over from 0.1, then adds the "You are here" marker to the map
Why: Work that was started must not stay half-finished (developer's reasoning). Closes question 29.
Rejected: Starting with new features while Should and Could items of 0.1 are still open.
Revisit when: The stakeholder asks for products and prices first (question 3), or the usability test shows a more urgent problem.

## 2026-12-17 — The content manager approves promotions; the superadmin grants access and can also edit content
Why: The content manager runs the daily work (developer's reasoning), so promotions do not wait for a second person. Answers question 28 and confirms the reading in "Superadmin grants access, the content manager runs shops and promotions, both see reports". The stakeholder still has to confirm it (question 6).
Rejected: The superadmin approves every promotion (promotions would go stale while the superadmin is busy).
Revisit when: A wrong promotion gets published, or the content manager is away and nobody else can approve.

## 2026-12-17 — Every QR code is counted separately
Why: It shows which location works (developer's reasoning); section 12 of the TZ recommends the same. Each code gets its own link, but it is still a plain link that opens the home page.
Rejected: One QR code for all locations (cheaper to print, but it only gives a total).
Revisit when: There are too many codes to manage, or stage 2 adds "You are here".

## 2026-12-17 — Release 0.1 is due by 2026-12-26; if it is finished earlier, work on 0.2 starts
Why: Developer's choice. Spare days go into a new release instead of growing the scope of 0.1.
Rejected: Adding more features to 0.1 when time is left (the release would never be finished).
Revisit when: The stage plan in Phase 3 shows that the Must requirements do not fit the deadline. The content of 0.2 is open (question 29).

## 2026-12-17 — Superadmin grants access, the content manager runs shops and promotions, both see reports
Why: Each role has its own job (developer's reasoning). Since the analyst role is dropped, reports stay visible to both remaining roles. Extends "The admin panel has 2 roles from the start".
Rejected: Reports for the superadmin only (the person who runs promotions would not see how they perform).
Revisit when: Question 28 is answered: "grants access" is read as access rights, not as approval of promotions, and that reading is an ASSUMPTION.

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
