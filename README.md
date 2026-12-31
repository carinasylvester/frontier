# FRONTIER

[Open the field guide](https://carinasylvester.github.io/frontier/)

An independent digital field guide to all 65 US national parks, built for GitHub Pages with React, TypeScript, Vite, D3, Motion and a custom CSS system.

![Opening landscape in Glacier National Park](docs/desktop.jpg)

## Explore

Start with a landscape, browse the illustrated atlas or answer six questions for a shortlist of three parks. Compare up to four parks, collect prints and stamps, and arrange an itinerary. The field guide includes twelve illustrated natural history plates, a seasonal calendar, park statistics and deeper stories for twelve destinations.

| The atlas | The print collection |
| --- | --- |
| ![Map with clustered markers](docs/map.jpg) | ![Illustrated posters](docs/prints.jpg) |
| **Yosemite** | **Natural history** |
| ![Yosemite Valley and field notes](docs/yosemite.jpg) | ![Natural history plates and bison illustration](docs/guide.jpg) |

## Comparing parks

Open a marker to save a park, add it to your roadbook or compare it with up to three others. Search by park or state in the comparison picker. Select a month or a bar to inspect the same month across all parks. The annual statistics in the profile rows retain their labeled reporting periods as you change the chart year.

| A group in South Dakota | Monthly recreation visits |
| --- | --- |
| ![Badlands and Wind Cave map preview](docs/map-open.jpg) | ![Monthly counts plotted on the same scale](docs/visits.jpg) |

[View the full comparison](docs/comparison.jpg)

## Run locally

Use Node.js 22.13+ in the 22 series and npm. From the project root run

```sh
npm ci
npm run dev
```

Open the local address Vite prints. No API keys, login, remote fonts, tile service or database are needed. All photography and artwork ship locally. Links to official NPS alerts and planning pages require internet access.

## Build and check

```sh
npm run data
npm test
npm run build
npx playwright install chromium
npm run e2e
```

To preview the production build, run `node scripts/serve.mjs` and open [the local subdirectory preview](http://127.0.0.1:4268/frontier/). With the preview running, `node scripts/screens.mjs` regenerates the screenshot set and performance samples. The test harness mounts dist under a repository-like path and checks deep links, refreshes, download flows and local persistence.

## Deployment

The included [GitHub Actions workflow](.github/workflows/pages.yml) builds the project, runs tests and uploads dist. Choose GitHub Actions as the Pages source before deployment. Hash routing supports direct URLs such as `#/park/yose`. No server rewrites are required. This package contains no remote repository configuration or credentials.

## Small screens

<p><img src="docs/mobile.jpg" width="30%" alt="Mobile home at 390 pixels"> <img src="docs/tablet.jpg" width="48%" alt="Tablet home at 820 pixels"></p>

## Editorial scope

This static edition reflects the [NPS inventory](https://www.nps.gov/aboutus/national-park-system.htm) as of December 31, 2026. Annual visits use 2025 figures and gross acreage uses the September 2026 release. All parks have monthly recreation counts for 2025. Compare parks across 2021–2025 in absolute counts or as shares of annual visits. America in Numbers also shows longer historical averages for Yosemite and Yellowstone. The seasonal calendar highlights the selected month in two 2025 charts. The lower-visits filter requires a positive count below the park’s own monthly average in each of the five years. Seasonal recommendations are editorial. Verify current conditions, trail access, permits, fees and safety advice with the parks.

Passport and planning data stay in local browser storage. Use the passport’s backup controls before clearing site data or moving devices. HTML exports are standalone documents. Print or save as PDF through the browser. Roadbook connections are illustrative and distances are straight-line estimates.

- [Source manifest, photography rights and data reproduction](docs/SOURCES.md)
- [Architecture, privacy and deployment](docs/ARCHITECTURE.md)
- [Accessibility, performance and test results](docs/TESTING.md)
- [Per-image credits and raw source fields](data/sources.json)

FRONTIER is an independent portfolio project. It is unaffiliated with the National Park Service. Photography and illustrations are distinct. Image and software rights are documented separately.
