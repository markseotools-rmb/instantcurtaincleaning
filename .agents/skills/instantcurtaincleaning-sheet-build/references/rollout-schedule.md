# Rollout Schedule, Waves & Seasonality

Derived from Google Sheet tabs `Start Here`, `Rollout Calendar`, `Seasonality`, `Core Pages`, `State & Region Hubs`, `Blog Plan`, and the six State Suburb tabs.

## Rollout Calendar

- **Publish start date**: `Tue 1 Dec 2026`
- **Target cadence**: `35` pages per day (`1,092` scheduled pages across `data/all_pages.csv`; plus `1,571` `Reserved` URLs kept unpublished in `all_suburbs.csv` = `2,580` total suburb URLs).

| Window | Scope | Reason (from Sheet) | Publish / QA Gate |
| :--- | :--- | :--- | :--- |
| **By 15 Dec 2026** | `17` Core pages, `6` State hubs, `40` Region hubs (`Core launch`), plus **Wave 1** suburbs (`31`) | January booking index `1.15` | Submit sitemap (published pages only) |
| **Jan to Feb 2027** | **Wave 2** suburbs (`106`) in batches of ~`20` | Feb index `0.78`: quieter month to add proof | Check indexing before each batch |
| **Mar to May 2027** | **Wave 3** suburbs (`71`) in batches | Only with real photo, review, or `LOCAL NOTE` | Merge or hold pages that stay unindexed |
| **Jun to Aug 2027** | **Wave 4** suburbs (`334`) in batches | Finish ahead of Oct (`1.24`) and Nov (`1.22`) peak | Same photo/review/uniqueness gate |
| **Any time** | **Hold** suburbs (`467`) | Single historical booking — keep unpublished | Publish **only** after a real job or review |
| **Never bulk build** | **Reserved** suburbs (`1,571`) | Mapped postcode/suburb URL reservation only | Searchable in suburb autocomplete/search, routes to published parent hub or `/contact/` |

## Breakdown by Sheet Tab & Scheduled Start Dates

- **Core Pages (`17` pages, `C0001`–`C0017`)**: `Publish order` `1`–`17`, scheduled `Tue 1 Dec 2026`.
- **State Hubs (`6` pages, `C0018`–`C0023`)**: `Publish order` `18`–`23`, scheduled `Tue 1 Dec 2026` (`VIC`, `NSW`, `QLD`, `WA`, `SA`, `ACT`).
- **Region Hubs (`40` pages, `C0024`–`C0063`)**:
  - `C0024`–`C0035` (`12` NSW regions): scheduled `Tue 1 Dec 2026`.
  - `C0036`–`C0063` (`28` remaining NSW/QLD/VIC/WA/SA regions): scheduled `Wed 2 Dec 2026`.
- **Wave 1 Suburbs (`31` pages)**: `11` NSW, `10` VIC, `9` QLD, `1` WA — scheduled starting `Wed 2 Dec 2026` (`#64` Potts Point, `#65` Melbourne, `#66` Milton, …).
- **Blog Plan (`20` articles)**: Spread monthly from `Wed 2 Dec 2026` (`Dec`: 2, `Jan`: 3, `Feb`: 2, `Mar`: 2, `Apr`: 1, `May`: 2, `Jun`: 2, `Jul`: 1, `Aug`: 1, `Sep`: 1, `Oct`: 1, `Nov`: 2).
- **Wave 2 (`106`)**, **Wave 3 (`71`)**, **Wave 4 (`334`)**, **Hold (`467`)**: Scheduled sequentially in `sheet-pages-manifest.csv` by `Publish order` (`#1`–`#1092`).

## 2025 Booking Seasonality Reference

| Month | Bookings (2025) | Share | Index vs Average |
| :--- | :--- | :--- | :--- |
| Jan | 66 | 9.6% | 1.15 |
| Feb | 45 | 6.5% | 0.78 |
| Mar | 55 | 8.0% | 0.96 |
| Apr | 47 | 6.8% | 0.82 |
| May | 53 | 7.7% | 0.92 |
| Jun | 55 | 8.0% | 0.96 |
| Jul | 60 | 8.7% | 1.05 |
| Aug | 61 | 8.9% | 1.06 |
| Sep | 59 | 8.6% | 1.03 |
| Oct | 71 | 10.3% | 1.24 |
| Nov | 70 | 10.2% | 1.22 |
| Dec | 46 | 6.7% | 0.80 |
