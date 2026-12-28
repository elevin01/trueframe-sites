# Trueframe Sites

The agency offer pages and the contractor, restaurant, hotel and medical demo sites, published with GitHub Pages.

- `/`, `/restaurants/`, `/hotels/` and `/medical/` are the offer pages (`src/agency.mjs`, one entry each in `AUDIENCES`; shared
  settings such as price are in `agency.json`, and an entry's `offer` overrides them for that page).
- `/demo/<slug>/` is one site per file in `sites/`. Files with `"kind": "restaurant"` or `"hotel"` use
  `src/hospitality.mjs`; `"medical"` uses `src/medical.mjs`, which has no form on purpose, so the
  site never collects patient information; the rest use `src/contractor.mjs`.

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
