# Trueframe Sites

The agency offer page and contractor demo sites, published with GitHub Pages.

- `/` is the Trueframe Sites offer page (`src/agency.mjs`, settings in `agency.json`).
- `/demo/<slug>/` is one contractor site per file in `sites/` (`src/contractor.mjs`).

## Make a demo for a prospect

1. Copy `sites/kestrel.json` to `sites/<prospect>.json` and change `slug`, the business details, services,
   projects, service areas and `theme` (brand colors and Google Fonts).
2. Add the prospect's photos to `images.json` (name to URL) and point `hero.image`, `services[].image`,
   `projects[].image` and `about.image` at those names.
3. Set `"demo": false` when it becomes a paying client's live site (removes the demo banner and `noindex`).
4. Push to `main`. The workflow builds the pages, downloads and resizes the images, and deploys.
   The demo is live at `/demo/<slug>/` a minute or two later.

Local build: `node build.mjs`, then `python scripts/fetch_images.py dist/img` (needs Pillow), then open `dist/index.html`.

Reviews in demo files are labeled samples. Never publish invented reviews on a live client site.
