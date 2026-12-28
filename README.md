# Trueframe Sites

The agency offer pages and the contractor, restaurant, hotel and medical demo sites, published with GitHub Pages.

- `/`, `/restaurants/`, `/hotels/` and `/medical/` are the offer pages (`src/agency.mjs`, one entry each in `AUDIENCES`; shared
  settings such as price are in `agency.json`, and an entry's `offer` overrides them for that page).
- `/demo/<slug>/` is one site per file in `sites/`. Files with `"kind": "restaurant"` or `"hotel"` use
  `src/hospitality.mjs`; `"medical"` uses `src/medical.mjs`, which has no form on purpose, so the
  site never collects patient information; the rest use `src/contractor.mjs`.

- `/demo/<slug>/<page>/` are the inner pages of the four demos: services, projects, menu, rooms and so on. A site gets them
  when `sites/pages/<slug>.json` exists; without that file it stays a single page, as the prospect mockups do. The layouts
  are in `src/pages-*.mjs` and `static/pages.css`, and `src/shell.mjs` holds the header and footer every page shares.

## Make a demo for a prospect

1. Copy `sites/kestrel.json` (contractor), `sites/trattoria-ondina.json` (restaurant) or `sites/alder-post-inn.json`
   (hotel) to `sites/<prospect>.json` and change `slug`, the business details, services,
   projects, service areas and `theme` (brand colors and Google Fonts).
2. Add the prospect's photos to `images.json` (name to URL) and point `hero.image`, `services[].image`,
   `projects[].image` and `about.image` at those names.
3. Set `"demo": false` when it becomes a paying client's live site (removes the demo banner and `noindex`).
4. Push to `main`. The workflow builds the pages, downloads and resizes the images, and deploys.
   The demo is live at `/demo/<slug>/` a minute or two later.

Local build: `node build.mjs`, then `python scripts/fetch_images.py dist/img` (needs Pillow), then open `dist/index.html`.

Reviews in demo files are labeled samples. Never publish invented reviews on a live client site.


## Design rules

Every page loads `static/foundation.css` first. It holds the type scale, spacing and all motion, so the pages stay consistent.

- **Type:** use the `--t-*` steps. `--t-3xl` is for one figure per page, such as the price.
- **Priority:** each section says one thing. A line of small text stays only if a customer would miss it.
- **Page transitions:** a photo with class `carry` and the same `view-transition-name` on two pages travels between them.
  Demo photos use `shot-<slug>`, so the offer page photo grows into the demo's opening photo.
  Offer pages prepare the next page when someone points at a link, so its photo is ready for the transition.
  On sites with inner pages, project, room and feature photos use `shot-<slug>-<id>` (`carry()` in `src/parts.mjs`), so
  the photo someone presses grows into the top of the next page. An id can appear only once on a page.
- **Section transitions:** `opens` widens a colored band to the screen edges, `shot` settles a photo in its frame, and
  `stays` lets the next section slide over the opening photo. All follow the scroll position. Text never fades or moves.
- **Fallbacks:** with reduced motion turned on, or in a browser without these features, pages load and scroll normally.
