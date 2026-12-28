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
3. Push to `main`. The workflow builds the pages, downloads and resizes the images, and deploys.
   The demo is live at `/demo/<slug>/` a minute or two later.

Local build: `node build.mjs`, then `python scripts/fetch_images.py dist/img` (needs Pillow), then open `dist/index.html`.

Reviews in demo files are labeled samples. Never publish invented reviews on a live client site.


## Client sites

A paying client's site is built on its own, with its own files, address and working form. `client.mjs` does it; the demos are never published as a client's site.

1. `node client.mjs new <slug>` starts `clients/<slug>/` from the prospect's mockup. `site.json` is the homepage and business details,
   `pages.json` the inner pages with a TODO for every sentence. For a one-page site, delete `pages.json`. A restaurant or hotel can drop
   the parts it has no use for (`parties`, `about`, `visit`, `breakfast`, `area`).
2. Put the client's photos in `clients/<slug>/photos/`. `hero.jpg` is used wherever the JSON says `"image": "hero"`. Straight from a
   phone is fine, HEIC included: rotation is fixed and location data removed. `before` and `detail` photos of a project are optional.
3. `node client.mjs check <slug>` lists what is missing. It refuses TODOs, demo wording, reviews without a `source` link, 555 numbers,
   unreadable colors, and stand-in photos shown as the client's own work.
4. Push to `main`. The preview appears at `/preview/<slug>-<previewCode>/`: unlisted, hidden from search, and its form sends nothing.
5. Run the workflow **Launch a client site** with `trial`, test it, then run it with `domain`.

Settings only client sites have, in `site.json`:

- `live`: `domain`, `approved` (the date the client approved it in writing), and if needed `stockPhotos` (stand-ins the client agreed
  to), `analyticsToken` (Cloudflare Web Analytics), `leadFrom`, `phoneOnly` (medical), `"www": false`.
- `booking` and `ordering`, each `{ "url", "label" }`: the service a restaurant or hotel already uses. `booking` replaces our form;
  requests for private parties keep it.
- `previewCode`: remove it to take the preview down.

**The form.** `worker/index.mjs` runs beside each live site and emails requests to the client through Cloudflare Email Service, which is free
when every recipient is a verified destination address. The recipient is the Worker secret `LEAD_TO`, set in Cloudflare and never in this
public repository. If sending fails, the visitor sees the phone number instead of a thank-you.

**This repository is public.** Put nothing in `clients/` that will not be on the client's website.

Tests: `node --test`. They build a site of every kind and follow every link.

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
