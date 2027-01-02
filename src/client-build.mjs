// Builds one paying client's site into its own folder, with nothing from the demos or the offer pages in it.
//   clients/<slug>/site.json    the same format as sites/*.json, plus "live" (see README)
//   clients/<slug>/pages.json   inner pages, the same format as sites/pages/*.json
//   clients/<slug>/photos/      the client's own photos; hero.jpg is used by "image": "hero"
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, existsSync, rmSync } from "node:fs";
import { renderHome, renderInner } from "./render.mjs";
import { esc, page } from "./shell.mjs";
import { contractorSite } from "./pages-contractor.mjs";
import { hospitalitySite } from "./pages-hospitality.mjs";
import { medicalSite } from "./pages-medical.mjs";
import { KINDS } from "./hospitality.mjs";
import { checkClient } from "./client-check.mjs";

const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const PHOTO = /\.(jpe?g|png|webp|heic|heif)$/i;

export function loadClient(slug, dir = `clients/${slug}`) {
  const d = read(`${dir}/site.json`);
  if (existsSync(`${dir}/pages.json`)) d.pages = read(`${dir}/pages.json`);
  const photos = existsSync(`${dir}/photos`) ? readdirSync(`${dir}/photos`).filter((f) => PHOTO.test(f)) : [];
  return { d, dir, photos: Object.fromEntries(photos.map((f) => [f.replace(PHOTO, ""), `${dir}/photos/${f}`])) };
}

// Every photo name the site uses.
export function imagesUsed(value, out = new Set()) {
  if (Array.isArray(value)) value.forEach((v) => imagesUsed(v, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) k === "image" && typeof v === "string" ? out.add(v) : imagesUsed(v, out);
  return out;
}

const hasForm = (d) => d.kind !== "medical" && (!d.booking || !!d.groups || !!(d.pages && d.pages.parties));

// The privacy and "not found" pages, with the same header and footer as the rest of the site.
const simplePage = (d, ctx, path, title, body) => {
  const root = path ? "../" : "/";
  const fromHere = (href) => (href.startsWith("#") ? root + href : href);
  const site = (d.kind === "medical" ? medicalSite : d.kind ? hospitalitySite : contractorSite)(d, { root });
  const cta = d.kind === "medical" ? { href: fromHere(site.book), label: "Book a visit" }
    : d.kind ? { href: d.booking ? esc(d.booking.url) : root + (!d.pages ? "#book" : d.kind === "hotel" ? "book/" : "reserve/"), label: d.cta || KINDS[d.kind].cta }
    : { href: root + (d.pages ? "estimate/" : "#estimate"), label: d.ctaShort || "Free estimate" };
  return page(d, { ...ctx, base: root, root, path }, {
    title: `${title} | ${d.business.name}`, description: title, cta, footer: site.footer.replaceAll('href="#', `href="${root}#`),
    nav: site.nav.map((n) => ({ ...n, href: fromHere(n.href) })),
    body: `<section class="wrap section plain">${body}</section>`
  });
};

const privacy = (d, ctx) => {
  const b = d.business;
  const analytics = d.live && d.live.analyticsToken;
  return simplePage(d, ctx, "privacy/", "Privacy", `<h1>Privacy</h1>
  <p class="lede">What this website does with your information.</p>
  <h2>When you send a form</h2>
  <p>Your answers are emailed to ${esc(b.name)}, who uses them to reply to you. This website does not keep its own copy.</p>
  <h2>When you visit</h2>
  <p>The site is hosted by Cloudflare and loads its fonts from Google. Both receive your IP address to deliver the page.${analytics ? " Cloudflare Web Analytics counts visits without cookies." : ""} This website sets no advertising cookies.</p>
  <h2>Questions</h2>
  <p>Call <a href="tel:${b.phoneHref}">${esc(b.phone)}</a> to ask what we have about you, or to have it deleted.</p>`);
};

/** mode: "live" or "preview". `trial` deploys the live site to a workers.dev address instead of the client's domain. Returns the problems found; writes nothing when there are any. */
export function buildClient(slug, { agency, mode, out, dir, trial = false }) {
  const { d, dir: from, photos } = loadClient(slug, dir);
  const problems = checkClient(d, { photos, mode, used: imagesUsed(d) });
  if (problems.length) return problems;

  const live = d.live;
  delete d.demo;
  delete d.mockup;
  delete d.live;
  d.client = true;
  d.privacyPage = hasForm(d);
  if (mode === "live") d.live = live;
  else d.preview = true;

  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const css = ["foundation.css", "contractor.css", ...(d.pages ? ["pages.css"] : []), ...(d.kind === "medical" ? ["medical.css"] : d.kind ? ["hospitality.css"] : [])];
  css.forEach((f) => copyFileSync(`static/${f}`, `${out}/${f}`));

  const ctx = { base: "", agency };
  const pages = [{ path: "", html: renderHome(d, ctx) }, ...renderInner(d, ctx)];
  if (d.privacyPage) pages.push({ path: "privacy/", html: privacy(d, ctx) });
  for (const p of pages) {
    mkdirSync(`${out}/${p.path}`, { recursive: true });
    writeFileSync(`${out}/${p.path}index.html`, p.html);
  }

  const letter = esc((d.business.name.replace(/^the\s+/i, "")[0] || "").toUpperCase());
  writeFileSync(`${out}/favicon.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="${d.theme.accent}"/><text x="16" y="23" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="20" fill="${d.theme.accentInk}">${letter}</text></svg>\n`);

  // scripts/fetch_images.py reads this list, from the repository root.
  const stock = read("images.json");
  writeFileSync(`${out}.images.json`, JSON.stringify(Object.fromEntries([...imagesUsed(d)].map((n) => [n, photos[n] || stock[n]])), null, 2));

  if (mode === "live") {
    const site = `https://${live.domain}/`;
    // Pages meant for people arriving from a search. The 404 page and the privacy page are left out.
    writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => p.path !== "privacy/").map((p) => `  <url><loc>${site}${p.path}</loc></url>`).join("\n")}\n</urlset>\n`);
    writeFileSync(`${out}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`);
    writeFileSync(`${out}/404.html`, simplePage({ ...d, live: undefined }, ctx, "", "Page not found", `<h1>Page not found</h1>\n  <p class="lede"><a href="/">Go to the homepage</a> or call <a href="tel:${d.business.phoneHref}">${esc(d.business.phone)}</a>.</p>`));
    writeFileSync(`${out}.wrangler.json`, JSON.stringify({
      name: `site-${slug}`,
      main: "worker.mjs",
      compatibility_date: "2026-12-01",
      assets: { directory: slug, not_found_handling: "404-page", run_worker_first: ["/api/*"] },
      ...(d.privacyPage ? { send_email: [{ name: "EMAIL" }], vars: { SITE_NAME: d.business.name, LEAD_FROM: live.leadFrom || `website@${agency.domain}` } } : {}),
      ...(trial ? { workers_dev: true } : { routes: [live.domain, ...(live.www === false ? [] : [`www.${live.domain}`])].map((pattern) => ({ pattern, custom_domain: true })) }),
      observability: { enabled: true }
    }, null, 2));
    copyFileSync("worker/index.mjs", `${out.replace(/[^/]+$/, "")}worker.mjs`);
  }
  return [];
}

// Previews are unlisted, not secret: anyone with the link can open them, and this repository is public.
export function publishPreviews(agency) {
  if (!existsSync("clients")) return;
  const lists = {};
  for (const slug of readdirSync("clients")) {
    if (!existsSync(`clients/${slug}/site.json`)) continue;
    const { previewCode } = read(`clients/${slug}/site.json`);
    if (!previewCode) continue;
    const at = `preview/${slug}-${previewCode}`;
    const problems = buildClient(slug, { agency, mode: "preview", out: `dist/${at}` });
    if (problems.length) {
      // One client's unfinished preview must not stop everyone else's pages from being published.
      console.log(`::warning::Preview of ${slug} was not published:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
      continue;
    }
    rmSync(`dist/${at}.images.json`);
    lists[`${at}/img`] = Object.fromEntries([...imagesUsed(loadClient(slug).d)].map((n) => [n, loadClient(slug).photos[n] || read("images.json")[n]]));
    console.log(`built ${at}/`);
  }
  mkdirSync("build", { recursive: true });
  writeFileSync("build/preview-images.json", JSON.stringify(lists, null, 2));
}
