# Master Prompt, URL Structure & Page Templates

Derived from Google Sheet tabs `Master Prompt`, `URL Structure`, `Build Steps`, `Section Library`, `Core Page Sections`, and `QA Checklist`.

## Exact URL Patterns (`URL Structure`)

| Level | Pattern | Example |
| :--- | :--- | :--- |
| Home | `/` | `/` |
| All areas | `/curtain-cleaning/` | `/curtain-cleaning/` |
| State hub | `/curtain-cleaning/{state}/` | `/curtain-cleaning/vic/` |
| Region hub | `/curtain-cleaning/{state}/{region}/` | `/curtain-cleaning/qld/sunshine-coast/` |
| Suburb page (with region hub) | `/curtain-cleaning/{state}/{region}/{suburb}/` | `/curtain-cleaning/qld/sunshine-coast/maroochydore/` |
| Suburb page (no own region hub) | `/curtain-cleaning/{state}/{suburb}/` | `/curtain-cleaning/wa/maylands/` |
| ACT suburb (no region level) | `/curtain-cleaning/act/{suburb}/` | `/curtain-cleaning/act/ainslie/` |
| Service page | `/services/{service}/` | `/services/onsite-curtain-cleaning/` |
| Core page | `/{page}/` | `/pricing/` |
| Blog article | `/blog/{article}/` | `/blog/how-often-should-curtains-be-cleaned/` |

- Lowercase, hyphens, trailing slash (`/`). Apostrophes removed (`O'Connor` → `oconnor`).
- Council names never appear in URLs.
- Internal links follow hierarchy: `Home > All areas > State > Region > Suburb`, linking only to built/published URLs (unpublished targets render as plain text).
- Assign menu placement when drafting each page. At release, update the shared menu across all pages for a new core page or state hub. Link a region from its state directory and a suburb from its region or state directory, so both can be reached from **Service areas**. Link each published article from **Company & policies → Blog** through the Blog index. Use an existing related menu group for other page types. Utility routes such as the 404 and booking confirmation have contextual entry points.

## Template Structure Rules

### Core Pages (`17` pages: `C0001`–`C0017`)
- Use each row's exact `H1`, `SEO title`, `Meta description`, `S1..S9` sections (`Core Page Sections` 67 prompts), and `JSON-LD` graph.
- Keep `404.html` (real 404 with suburb search + Core navigation) and `/style-guide/` (`noindex, nofollow` token/component preview per `Build Steps` Step 3).

### State Hubs (`6` pages: `C0018`–`C0023`)
- Sections `S1`–`S7`: Hero (`H1: Curtain Cleaning in {State}` + 40–60 word intro) → Cards (Region cards + Direct Suburb cards) → `ALSO SERVING` (plain text list, no dead links) → `How an Onsite Curtain Visit Works` (4 steps tailored to state) → Mandatory `$69*` Pricing Block → `4` State FAQs (`40–60` words each, matching `FAQPage` JSON-LD) → Booking CTA & Form.
- Word target: `450–700` words.

### Region Hubs (`40` pages: `C0024`–`C0063`)
- Sections `S1`–`S7`: Hero → Every published suburb under the region listed once (unpublished suburbs in plain text) → Local/building context (`LOCAL NOTE` only where real facts exist) → Onsite visit process → Mandatory `$69*` Pricing Block → Region FAQs (`FAQPage` schema) → Booking Form.

### Suburb Pages (Wave 1–4 when scheduled & gate passed)
- Template sections `S1`–`S9` in order: Hero (`H1: Curtain Cleaning in {Suburb}`) → Curtain styles / local context → `LOCAL NOTE` (strictly inside `S3` and `S7`, only real supplied notes) → Process → Mandatory Pricing Block → Gallery/Review strip (hide empty slots cleanly) → Nearby suburbs (`Up` to Region & State, `Sideways` to nearby published suburbs) → Suburb FAQs (`FAQPage` matching visible text) → Booking Form.
- After every batch of 10 written pages, compare openings, H2s, and FAQ answers across siblings so each suburb page reads distinctly (`QA Checklist` #8).

### Blog Articles (`20` planned articles in `Blog Plan`)
- Layout: Author + Publish date + Original WebP photo (`width`, `height`, descriptive `alt`) + `OPENING` (`60–90` words linking `/services/...`) + Question `H2` sections (`134–160` words, direct answer first) + Internal hub/core links + **4 FAQs** (`FAQPage` JSON-LD) + Booking CTA link to `/contact/`.
- **Zero prices anywhere on blog posts** (`Master Prompt` section 7 & `Wording Rules`).

## Mandatory Pre-Release `QA Checklist` (Items 1–12)

1. `Settings` filled and `[BRAND]`, `[DOMAIN]`, `[PHONE]`, `[EMAIL]`, `[CRM]`, `[COLOURS]` replaced.
2. Every built URL matches `URL` column verbatim.
3. Avoid-list scan returns `0` matches outside mandatory ACL note.
4. Price block exact word for word wherever price/quote appears.
5. Booking form blocks submit unless Terms checkbox is ticked.
6. Mobile sticky call bar works without covering form fields or submit button.
7. Zero `[CONFIRM]`, `[SUPPLY]`, `[PLACEHOLDER]`, or `[REAL ...]` on `publish` pages.
8. Sibling suburb pages read uniquely.
9. Real WebP photos (`width`, `height`, `alt`) and CRM reviews only; hide empty slots cleanly.
10. `Data Check` resolved.
11. Zero broken links; sitemap contains only `status = publish` URLs.
12. JSON-LD validates (`LocalBusiness`, `Service`, `BreadcrumbList`, `FAQPage`) and matches visible FAQ text.
13. Each newly published page is reachable from its designated menu group and directory on desktop and mobile. Check the exact URL, navigation label and destination after deployment.
