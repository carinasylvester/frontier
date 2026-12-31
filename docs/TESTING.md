# Verification record

December 31, 2026 · macOS arm64 · Node 22.23.2 · Chromium via Playwright 1.66.1

## Production checks

- TypeScript checking and Vite production bundling passed. Vite reported dependency-level “use client” directive warnings. The app renders entirely in the browser.
- 5 Vitest checks passed. They cover inventory and asset integrity, deterministic recommendations, seasonal boundaries, invalid backups and all 3,900 monthly counts against the expected coverage and 2025 annual totals.
- 20 Playwright tests passed against the production bundle served under /frontier/. The checks cover search, refresh, California filtering, map zoom and previews, comparison, visit stamps, note persistence, backup restoration, recommendations, three artwork formats, itinerary reordering, escaping in exported HTML, mobile navigation, keyboard selection, seasonal data, species switching, artwork favorites and diacritic-insensitive search.
- A route sweep opened 65 destinations and 65 prints at 360 × 800. It decoded each main image and checked document width, HTTP errors and uncaught errors. This is an automated check, not individual visual approval of every page.
- The five homepage transitions were exercised separately with motion enabled. The main suite requests reduced motion. Screenshots in this directory show the production site at the documented viewport sizes.
- The three PNG formats were checked by opening sample exports for Yosemite (1800 × 2400), Black Canyon of the Gunnison (2560 × 1440) and Zion (1440 × 2880).
- The 65 annual totals were matched to the NPS report. All 65 areas were extracted from the federal acreage workbook. The NPS link check identified 18 conventional safety or permits URLs that returned HTTP 404. These now open their respective planning hubs. External pages can change.

### Map and comparison review

The revised production build was checked with Badlands and Wind Cave selected from the same marker. Automated coverage includes group switching, saved actions, Escape and focus return, comparison persistence, year and month changes, relative shares and the 2025 totals. Additional runs added Yosemite and Black Canyon of the Gunnison and measured column visibility at 360, 390, 820 and 1440 pixels. A separate check at 390 pixels verified two whole columns in a viewport screenshot. The populated preview and four-park comparison returned no violations under the configured axe tags at 390, 820 and 1366 pixels. The screenshot examples in the README show the updated comparison and map preview.

## Responsive review

A second route sweep checked all 65 destinations and all 65 print pages at 360 and 1440 pixels. Additional checks covered the main screens at 320, 390, 768, 980 and 1280 pixels in Chromium, and 375 pixels in Playwright WebKit. The browser tests cover the narrow sort menu, credit search, restored recommendations and plates, cross-tab journal changes, reversed trip dates, print media styles, and calendar charts. WebKit here runs on macOS with a simulated phone viewport.

## Accessibility

Axe scans with WCAG 2 A, AA, 2.1 AA and 2.2 AA tags reported no violations on the tested initial views at 390 and 1440 pixels wide. Routes included home, park grid, posters, map, Yosemite, field guide, passport, discovery, seasonal calendar, numbers, roadbook, comparison and the Yosemite print. Earlier runs flagged a 23-pixel menu control. The revised control is at least 32 × 44 pixels.

Automated results do not establish WCAG conformance. The scans do not cover every expanded state, photo contrast at every crop, screen reader behavior, touch hardware or low-vision usability. Physical-device, Firefox, assistive technology and real-world print testing remain outside this run.

## Performance

Baseline before the comparison update. Single cold-page samples from headless Chromium on local loopback without artificial throttling. New browser contexts, reduced motion and an uncompressed static server. Largest contentful paint is in milliseconds. Bytes include requested resources at capture time. These observations are not field metrics or estimates of wide-area network performance.

| Page | Viewport | LCP ms | Layout shift | Bytes |
| --- | --- | ---: | ---: | ---: |
| Home | 1440 × 900 | 188 | 0.00009 | 1,715,352 |
| Home | 820 × 1100 | 92 | 0 | 1,327,666 |
| Home | 390 × 844 | 84 | 0 | 1,327,666 |
| Atlas | 1340 × 1320 | 448 | 0.00007 | 939,460 |
| Yosemite | 1440 × 1080 | 464 | 0.00040 | 1,479,399 |
| Posters | 1440 × 1160 | 412 | 0.00005 | 1,746,755 |
| Guide | 1366 × 1150 | 424 | 0.00021 | 1,799,284 |

[Raw measurements](metrics.json) are collected by scripts/screens.mjs. The first mobile measurement was 2,529,055 bytes. Deferring distant editorial spreads and serving responsive photos reduced it by approximately 47.5%. Reserving space for lazy routes reduced the measured layout shift on Yosemite from 0.167 to below 0.001. Gallery proofs allow smaller files during browsing.

See the [GitHub Actions run history](https://github.com/carinasylvester/frontier/actions) for automated checks and deployment status.
