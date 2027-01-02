// The parts every client page shares: head, sample banner, header, footer and the phone call bar.
// The homepages (contractor.mjs, hospitality.mjs, medical.mjs) and the inner pages (pages-*.mjs) all go through page().
export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const img = (base, name, alt, { sizes = "100vw", eager = false, cls = "" } = {}) =>
  `<img class="${cls}" src="${base}img/${name}-1200.jpg" srcset="${base}img/${name}-640.jpg 640w, ${base}img/${name}-1200.jpg 1200w, ${base}img/${name}-1920.jpg 1920w" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high" decoding="sync"' : 'loading="lazy" decoding="async"'} width="1200" height="900">`;

// Archivo has a width axis; headings use it slightly wide.
const AXES = { Archivo: "wdth,wght@100..125,400..800" };

const fontLink = (t) => {
  const fams = [...new Set([t.headingFont, t.bodyFont])]
    .map((f) => `family=${f.replace(/ /g, "+")}:${AXES[f] || "wght@400;500;600;700;800"}`)
    .join("&");
  return `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fams}&display=swap">`;
};

// The full-bleed opening photo. Its view-transition-name matches the photo on the offer page (see foundation.css).
export const heroMedia = (base, d, alt) =>
  `<div class="hero-media carry" style="view-transition-name:shot-${d.slug}">${img(base, d.hero.image, alt, { eager: true, cls: "hero-img stays" })}<div class="hero-shade"></div></div>`;

export const mapLink = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export const hoursList = (hours) =>
  `<dl class="hours">${hours.map(([day, time]) => `<div><dt>${esc(day)}</dt><dd>${esc(time)}</dd></div>`).join("")}</dl>`;

// What differs between the kinds of client.
const CONTRACTOR = { offer: "", css: [], bar: "company", owner: "company's", about: "this sample", phones: "phone number is" };
const HOSPITALITY = { css: ["hospitality.css"], bar: "business", owner: "business's", about: "this sample", phones: "phone number is" };
const CHROME = {
  contractor: CONTRACTOR,
  restaurant: { ...HOSPITALITY, offer: "restaurants/" },
  hotel: { ...HOSPITALITY, offer: "hotels/" },
  medical: { offer: "medical/", css: ["medical.css"], bar: "practice", owner: "practice's", about: "this demo", phones: "phone numbers are", medical: true }
};

/**
 * One full HTML page.
 *   d       the site's JSON
 *   ctx     { base: path to dist/, root: path to this site's homepage ("" on the homepage itself), agency,
 *             path: this page's own path within the site, such as "services/" }
 *   p       { title, description, ogTitle, ogDescription, image, jsonLd, nav, cta: {href, label}, body, script, footer }
 * nav is a list of { href, label, current, key }. `key` keeps that link visible in the header on phones.
 */
export function page(d, { base, root = "", path = "", agency }, p) {
  const b = d.business;
  const t = d.theme;
  const c = CHROME[d.kind || "contractor"];
  const sample = d.demo || d.mockup || d.preview;
  // Client sites are built on their own, away from the offer pages, so their links to us are full addresses.
  const offer = d.client ? `https://${agency.domain}/${c.offer}` : `${base}${c.offer}`;
  const url = d.live && `https://${d.live.domain}/${path}`;
  const shareImage = `${d.live ? `https://${d.live.domain}/` : base}img/${p.image || d.hero.image}-1200.jpg`;
  const multi = !!d.pages;
  const home = root || (multi ? "./" : c.medical ? "#main" : "#top");
  const tel = `<a class="phone" href="tel:${b.phoneHref}">${esc(b.phone)}</a>`;
  const link = (n, cls = "") => `<a${cls} href="${n.href}"${n.current ? ' aria-current="page"' : ""}>${esc(n.label)}</a>`;
  const cta = `<a class="btn btn-primary" href="${p.cta.href}">${esc(p.cta.label)}</a>`;
  const key = p.nav.find((n) => n.key);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${sample ? '<meta name="robots" content="noindex">' : ""}
<meta property="og:title" content="${esc(p.ogTitle || p.title)}">
<meta property="og:description" content="${esc(p.ogDescription || p.description)}">
<meta property="og:image" content="${shareImage}">${url ? `
<meta property="og:url" content="${url}">
<link rel="canonical" href="${url}">` : ""}${d.client ? `
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">` : ""}
${fontLink(t)}
<link rel="stylesheet" href="${base}foundation.css">
<link rel="stylesheet" href="${base}contractor.css">
${c.css.map((f) => `<link rel="stylesheet" href="${base}${f}">`).join("\n")}
${multi ? `<link rel="stylesheet" href="${base}pages.css">
<script type="speculationrules">{"prerender":[{"where":{"selector_matches":"a[href$='/']"},"eagerness":"moderate"}]}</script>` : ""}
<style>:root{--ink:${t.ink};--accent:${t.accent};--accent-ink:${t.accentInk};--surface:${t.surface};--font-head:"${t.headingFont}",system-ui,sans-serif;--font-body:"${t.bodyFont}",system-ui,sans-serif}</style>
${p.jsonLd ? `<script type="application/ld+json">${JSON.stringify(url ? { ...p.jsonLd, url, image: shareImage } : p.jsonLd).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body${[d.kind, multi && "multi"].some(Boolean) ? ` class="${[d.kind, multi && "multi"].filter(Boolean).join(" ")}"` : ""}>
${c.medical || multi ? '<a class="skip" href="#main">Skip to main content</a>' : ""}
${
  d.demo
    ? `<aside class="demo-bar" aria-label="About ${c.about}">This is a demo site by <a href="${offer}">${esc(agency.name)}</a>. ${esc(b.name)} is a fictional ${c.bar} and the ${c.phones} not in service.</aside>`
    : d.mockup
    ? `<aside class="demo-bar" aria-label="About this sample">A homepage mockup made by <a href="${offer}">${esc(agency.name)}</a> for ${esc(b.name)}. Not the ${c.owner} official site. Photos are placeholders.</aside>`
    : d.preview
    ? `<aside class="demo-bar" aria-label="About this preview">A preview of the new ${esc(b.name)} website. It is not live yet, and the form does not send.</aside>`
    : ""
}
<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="${home}">${esc(b.name)}</a>
    <nav class="nav" aria-label="Main">
      ${p.nav.map((n) => link(n)).join("\n      ")}
    </nav>
    ${c.medical ? cta : `<div class="header-cta">
      ${tel}
      ${cta}
    </div>`}
    ${multi && !c.medical ? `${key ? link(key, ' class="nav-key"') : ""}
    <details class="nav-menu">
      <summary><span class="vh">Site pages</span><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 8h18M3 16h18"/></svg></summary>
      <nav aria-label="Main, small screens">
        ${[{ href: home, label: "Home", current: !root }, ...p.nav].map((n) => link(n)).join("\n        ")}
      </nav>
    </details>` : ""}
  </div>
</header>

<main id="${c.medical || multi ? "main" : "top"}"${c.medical || multi ? ' tabindex="-1"' : ""}>
${p.body}
</main>

<footer class="site-footer">
  <div class="wrap footer-row">
${p.footer}
    <p${c.medical ? "" : ' class="fine"'}>${d.privacyPage ? `<a href="${root}privacy/">Privacy</a><br>` : ""}Website by <a href="${offer}">${esc(agency.name)}</a></p>
  </div>
</footer>
${c.medical ? "" : `
<nav class="call-bar" aria-label="Contact">
  <a class="btn btn-ghost-dark" href="tel:${b.phoneHref}">Call now</a>
  ${cta}
</nav>
`}${multi && !c.medical ? `
<script>
// Close the phone menu with Escape or by pressing outside it.
(function () {
  var m = document.querySelector(".nav-menu");
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && m.open) { m.open = false; m.querySelector("summary").focus(); } });
  document.addEventListener("click", function (e) { if (m.open && !m.contains(e.target)) m.open = false; });
})();
</script>` : ""}${p.script ? `
<script>
${p.script}
</script>` : ""}${d.live && d.live.analyticsToken ? `
<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${esc(d.live.analyticsToken)}"}'></script>` : ""}
</body>
</html>
`;
}
