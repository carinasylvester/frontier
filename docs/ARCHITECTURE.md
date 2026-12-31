# Architecture and deployment

FRONTIER is a static React application built with TypeScript and Vite. No runtime data fetches, analytics, location prompts or proprietary map services are required. External links open only on request.

## Reader journey

- src/main.tsx owns the shell, responsive navigation and five manually selected landscapes. Motion respects reduced-motion preferences. Lower spreads enter the image request queue near the viewport.
- src/Pages.tsx loads secondary routes. src/Directory.tsx encodes filters, views and sorts in hash-route query parameters. Clear all resets the last query. A return visit to the bare directory can restore it.
- src/Atlas.tsx lazily loads US Atlas and D3. Nearby markers are grouped by projected distance at the current zoom. Keyboard-selectable groups reveal individual parks. Native overflow provides panning and the directory provides a list equivalent.
- src/Destination.tsx renders park records, 2025 monthly counts, longer historical averages for two parks, trail profiles and artwork downloads. Chart values are available as tables. A canvas lays out the selected square artwork with local Anton type, then exports PNG via a temporary object URL.
- src/ParkPreview.tsx shares passport, roadbook and comparison state with the full pages. The active group is derived from the current projection, zoom and filter set.
- src/Compare.tsx lays out the side-by-side profiles. src/Visits.tsx uses a common scale for the selected parks and year. Percentage mode divides each monthly value by its own park’s annual total. An expandable table always provides raw counts.
- src/Explore.tsx hosts the calendar, illustrated species index, numerical comparisons and discovery flow. src/recommend.ts matches explicit traits, uses visible weights and resolves ties by name. No personal answers leave the page.
- src/shared.tsx exposes browser state through React context. src/core.ts defines records and validates backup shape, IDs, comparison size and selected attractions. src/Journal.tsx keeps wishlist, visit and planning fields distinct, escapes exported text, and prints local records.
- src/style.css holds the design tokens, component styles, responsive breakpoints, reduced motion and print rules. The mountain symbol, contour motif, textures and image derivatives are in public.

## State and privacy

Local storage holds two keys, frontier and filters. The backup includes journal entries, wishlist, favorite prints, comparison and roadbook. The last search is deliberately omitted. There is one journal entry per park, one current itinerary and one comparison set. Import requires confirmation and replaces existing data. Browser storage is origin scoped, so moving from a preview to a live hostname requires export and import. Private mode or clearing site data can erase local work. Do not store sensitive information in a shared browser.

## GitHub Pages

1. Use Node 22.13 or later in the 22 series and run npm ci. Run the checks in the README.
2. Place the contents of the project at the repository root, including .github. Exclude node_modules, dist and test reports. Review the image manifest and license notices.
3. In repository Settings → Pages select GitHub Actions as the source. Authorize a deployment when ready. The included workflow triggers on pushes to main or manual dispatch. It installs the locked packages, checks the generated dataset, runs tests, builds and uploads only dist.
4. After deployment, check the site root and refresh a link such as /REPOSITORY/#/park/yose. GitHub serves the same index document for each fragment. Vite’s relative base and document-relative assets support project and root deployments with no custom 404 or rewrite.

For other static hosts serve the contents of dist from an HTTP directory ending with a slash. Local file URLs are unsuitable for JavaScript module loading. scripts/serve.mjs mounts the production bundle on loopback under /frontier/ for tests. It is a local test harness only.

## Quality checks

Regenerate notices with node scripts/notices.mjs after changing dependencies. The code formatter uses the included Prettier configuration. The two data entry points are documented in [Sources](SOURCES.md). Updating the inventory also requires new illustrations, photographs, planning links, filter coverage and tests for the new count.
