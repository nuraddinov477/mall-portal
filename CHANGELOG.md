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
