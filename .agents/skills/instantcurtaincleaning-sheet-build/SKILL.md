---
name: instantcurtaincleaning-sheet-build
description: >-
  Build, verify, and schedule pure static HTML pages for Instant Curtain Cleaning
  directly from the Google Sheet blueprint (Settings, [COLOURS], Wording Rules,
  Core Pages, State & Region Hubs, Suburb tabs, Blog Plan, Rollout Calendar, and QA Checklist).
  Use whenever creating, editing, styling, reviewing, or deploying any page on
  instantcurtaincleaning.com.au, checking colour compliance, or determining which pages
  to create next according to the rollout schedule.
---

# Instant Curtain Cleaning — Google Sheet Build & Verification Skill

Use this skill as the single source of truth whenever building, updating, or auditing pages for **Instant Curtain Cleaning** (`https://instantcurtaincleaning.com.au/`, phone `485934146`, email `info@instantcurtaincleaning.com.au`).

Source Google Sheet ID: `1DydeGmf0Ei_SxdPyrnncGOtO7KHKfH90NEazrmNL_50`

## Non-Negotiable Architecture & Design Rules

1. **Pure static HTML/CSS/JS only**:
   - No Astro, Next.js, React, Node runtime, or `node_modules`.
   - Clean lowercase URLs matching [sheet-pages-manifest.csv](./references/sheet-pages-manifest.csv) verbatim with trailing slash (`/{slug}/index.html` or root `index.html`).
   - Root-relative internal links only (`/pricing/`, `/contact/#booking-form`); render links only to built/published targets, otherwise plain text.

2. **Exact `[COLOURS]` palette** — read [design-colours.md](./references/design-colours.md):
   - Only use the `11` approved hex values from `Settings`: `#0F2A43`, `#0B7F8A`, `#12A5B3`, `#F28C28`, `#E07B14`, `#F7F4EF`, `#EAF4F5`, `#FFFFFF`, `#1B2733`, `#5B6B7A`, `#D9E2E7`.
   - `#12A5B3` (**Light Teal**) is **strictly for shapes and dividers only — never text** (`sirf shapes aur dividers, text ke liye nahi`).
   - `#F28C28` (**Warm Amber**, hover `#E07B14`) CTA buttons **always use `#0F2A43` Deep Navy text** (`navy text ke saath`).

3. **Wording, Pricing, Form & Truth Rules** — read [wording-and-pricing-rules.md](./references/wording-and-pricing-rules.md):
   - Strictly Australian English; apply the approved phrases and evidence requirements in the wording reference, then scan for prohibited terms.
   - Any price/quote statement uses an asterisk `*` and includes the exact word-for-word `$69*` line and ACL Conditions note on the same page. No prices in titles, metas, or blog posts; no price ranges or minimum call-out fee wording.
   - Every booking/enquiry form requires the checked Terms checkbox directly under the submit area (`I accept the Terms and Conditions and the Booking Payment Cancellation Terms.`) linking to `/terms-and-conditions/` and `/payment-condition/`.
   - Unknown facts stay marked `[CONFIRM ...]` / `[SUPPLY ...]` / `[PLACEHOLDER ...]` and block switching `Status` from `draft` (`noindex, nofollow`) to `publish`.

4. **Templates, Sections & Schedule** — read [templates-and-sections.md](./references/templates-and-sections.md) and [rollout-schedule.md](./references/rollout-schedule.md):
   - Every page's `H1`, `SEO title`, `Meta description`, `S1..S9` structure, and `JSON-LD` (`BreadcrumbList`, `LocalBusiness`, `Service`, and matching `FAQPage`) comes directly from its row in `data/all_pages.csv` and [sheet-pages-manifest.csv](./references/sheet-pages-manifest.csv).
   - Create pages in **schedule order** (`Publish order`, `Publish date`, `Build wave`, `Rollout Calendar`). Never bulk-publish `Hold` (`467`) or `Reserved` (`1,571`) suburbs.

## Workflow: Creating Next Scheduled Pages

1. Run the schedule inspector to see which pages are built, what is due next for the target date or wave, and print the exact sheet brief (`S1..S9`, `JSON-LD`, `LOCAL NOTE`):
   ```bash
   python .agents/skills/instantcurtaincleaning-sheet-build/scripts/schedule_next.py --summary
   python .agents/skills/instantcurtaincleaning-sheet-build/scripts/schedule_next.py --next 10
   ```
2. Build each new static HTML file strictly from the matching row in `data/all_pages.csv` / [sheet-pages-manifest.csv](./references/sheet-pages-manifest.csv), reusing `/assets/css/styles.css` and `/assets/js/main.js`.
3. Keep `noindex, nofollow` and `sitemap-core.xml` empty until the user approves removing draft gates; never publish a page with `[CONFIRM]`, `[SUPPLY]`, or `[PLACEHOLDER]` remaining.
4. Assign every new customer-facing page a navigation path during the build. Add or activate its link in the same release that publishes it. Use the shared mega menu for core pages and state hubs, state and region directories for regional and suburb pages, and the Blog index for articles. Keep drafted targets as plain text. Check that the live destination is reachable from the appropriate desktop and mobile menu group after release.

## Verification Checklist (Mandatory After Every Edit)

Run the compliance verifier from the repository root before committing or deploying:

```bash
python .agents/skills/instantcurtaincleaning-sheet-build/scripts/verify_sheet_compliance.py
```

When preparing to remove `noindex, nofollow` for production launch (`Status = publish`), also pass `--strict-publish` so any leftover `[CONFIRM]`, `[SUPPLY]`, or `[PLACEHOLDER]` fails the gate:

```bash
python .agents/skills/instantcurtaincleaning-sheet-build/scripts/verify_sheet_compliance.py --strict-publish
```
