<h1 align="center">Mall Portal</h1>

<p align="center">
  A website and Telegram bot that help shoppers find any shop inside a shopping mall, and help the mall publish promotions.<br>
  <sub>Version 0.0.0 · web + Telegram bot · Next.js · Supabase · Vercel</sub>
</p>

<p align="center"><a href="#part-2-for-engineers">For engineers</a></p>

> **Status (2026-12-18):** research and planning are done; building starts now. There is no working app or live demo yet.
> The plan is in [docs/STAGES.md](docs/STAGES.md).

---

# Part 1: the product

## Shoppers cannot find the shop they need

A visitor in a shopping mall does not know which floor a shop is on or where it is on that floor, and cannot see the mall's promotions in one place. They walk around or ask a guard.
In our test, Tashkent City Mall's search found shops only by their exact name: not in the other alphabet ("зара") and not when misspelled ([docs/RESEARCH.md](docs/RESEARCH.md), section 1).

A QR code at an entrance or in a lift opens a light website where the shopper searches by name or category in Uzbek or Russian and sees the shop on the floor map. Tenants send promotions through a Telegram bot, and a mall content manager approves them.

## What will be built, and when

| Version | What the user can do |
|---|---|
| 0.1 | Find a shop by name or category and see it on a 2-floor map |
| 0.2 | Tenants send promotions through the bot; staff manage shops and approve promotions in a panel |
| 0.3 | The mall sees visits, searches and which QR code works |

Deadline: 2026-12-26. Requirements: [docs/PRD.md](docs/PRD.md).

---

# Part 2: for engineers

## How it fits together

- **Next.js app** (Vercel, region fra1): the website, the admin panel and the Telegram bot webhook in one code base.
- **Supabase** (Frankfurt): Postgres database with Row Level Security, Auth for staff, Storage for images.
- **Floor map**: SVG files with one shape per shop, zoomed with react-zoom-pan-pinch.

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Run it locally

There is no code yet. Setup steps arrive with Stage 1 (0.1.0).

## Deploy

[docs/DEPLOY.md](docs/DEPLOY.md) will be written with the first deploy and will include rollback steps.

## Docs

[PRD](docs/PRD.md) · [Research](docs/RESEARCH.md) · [Architecture](docs/ARCHITECTURE.md) · [Stages](docs/STAGES.md) · [Decisions](docs/decisions.md) · [Open questions](docs/OPEN_QUESTIONS.md) · [Changelog](CHANGELOG.md) · [What I learned](PORTFOLIO.md)

<sub>Built with the Mohirdev end-to-end template, see guide/README.md.</sub>
