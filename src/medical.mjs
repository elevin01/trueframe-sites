// Renders one medical or dental practice site from a JSON config (sites/*.json with "kind": "medical").
// Shares contractor.css for the base and adds medical.css. There is no form on purpose: booking and
// patient messages go through the practice's own systems, so this site never collects patient information.
import { esc, img, fontLink } from "./contractor.mjs";

export function renderMedical(d, { base = "../../", agency } = {}) {
  const b = d.business;
  const t = d.theme;
  const sample = d.demo || d.mockup;
  const tel = (o) => `<a href="tel:${o.phoneHref}">${esc(o.phone)}</a>`;
  const mapLink = (l) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.name}, ${l.address}`)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": d.schema || "MedicalClinic",
    name: b.name,
    telephone: b.phone,
    address: d.locations[0].address
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(b.name)} | ${esc(b.tagline)} in ${esc(b.city)}, ${esc(b.state)}</title>
<meta name="description" content="${esc(d.hero.sub)}">
${sample ? '<meta name="robots" content="noindex">' : ""}
<meta property="og:title" content="${esc(b.name)}">
<meta property="og:description" content="${esc(d.hero.headline)}">
<meta property="og:image" content="${base}img/${d.hero.image}-1200.jpg">
${fontLink(t)}
<link rel="stylesheet" href="${base}foundation.css">
<link rel="stylesheet" href="${base}contractor.css">
<link rel="stylesheet" href="${base}medical.css">
<style>:root{--ink:${t.ink};--accent:${t.accent};--accent-ink:${t.accentInk};--surface:${t.surface};--font-head:"${t.headingFont}",system-ui,sans-serif;--font-body:"${t.bodyFont}",system-ui,sans-serif}</style>
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body class="medical">
<a class="skip" href="#main">Skip to main content</a>
${
  d.demo
    ? `<aside class="demo-bar" aria-label="About this demo">This is a demo site by <a href="${base}medical/">${esc(agency.name)}</a>. ${esc(b.name)} is a fictional practice and the phone numbers are not in service.</aside>`
    : d.mockup
    ? `<aside class="demo-bar" aria-label="About this sample">A homepage mockup made by <a href="${base}medical/">${esc(agency.name)}</a> for ${esc(b.name)}. Not the practice's official site. Photos are placeholders.</aside>`
    : ""
}
<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="#main">${esc(b.name)}</a>
    <nav class="nav" aria-label="Main">
      <a href="#services">Services</a>
      ${d.providers ? '<a href="#providers">Providers</a>' : ""}
      <a href="#visit">Your visit</a>
      <a href="#locations">Locations</a>
    </nav>
    <a class="btn btn-primary" href="#book">Book a visit</a>
  </div>
</header>

<main id="main" tabindex="-1">
<section class="wrap opening">
  <h1>${esc(d.hero.headline)}</h1>
  <div class="opening-side">
    <p class="lede">${esc(d.hero.sub)}</p>
    <div class="hero-actions">
      <a class="btn btn-primary btn-lg" href="#book">Book a visit</a>
      <a class="btn btn-ghost-dark btn-lg" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a>
    </div>
    <p class="urgent">In an emergency, call 911.</p>
  </div>
  <div class="shot carry" style="view-transition-name:shot-${d.slug}">${img(base, d.hero.image, d.hero.alt, { eager: true, sizes: "(min-width: 900px) 66vw, 100vw" })}</div>
</section>

<section id="services" class="section">
  <div class="wrap split">
    <h2>${esc(d.servicesTitle || "What we treat")}</h2>
    <ul class="service-list">
      ${d.services.map((s) => `<li><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p></li>`).join("\n      ")}
    </ul>
  </div>
</section>

${d.providers ? `<section id="providers" class="section section-tint opens">
  <div class="wrap split">
    <h2>Our providers</h2>
    <ul class="providers">
      ${d.providers.map((p) => `<li><h3>${esc(p.name)}</h3><p>${esc(p.role)}. ${esc(p.note)}</p></li>`).join("\n      ")}
    </ul>
  </div>
</section>` : ""}

<section id="visit" class="section">
  <div class="wrap about">
    <div>
      <h2>${esc(d.visit.title)}</h2>
      ${d.visit.items.map((i) => `<h3>${esc(i.name)}</h3><p>${esc(i.text)}</p>`).join("\n      ")}
    </div>
    <figure class="shot">${img(base, d.visit.image, d.visit.alt, { sizes: "(min-width: 900px) 40vw, 100vw" })}</figure>
  </div>
</section>

<section id="locations" class="section section-tint opens">
  <div class="wrap">
    <h2>Locations and hours</h2>
    <div class="locations">
      ${d.locations.map((l) => `<div>
        <h3>${esc(l.name)}</h3>
        <p>${esc(l.address)}<br>${tel(l)}</p>
        <dl class="hours">${l.hours.map(([day, time]) => `<div><dt>${esc(day)}</dt><dd>${esc(time)}</dd></div>`).join("")}</dl>
        ${l.access ? `<p>${esc(l.access)}</p>` : ""}
        <a class="text-link" href="${mapLink(l)}">Directions to ${esc(l.name)}</a>
      </div>`).join("\n      ")}
    </div>
  </div>
</section>

<section id="book" class="section">
  <div class="wrap split">
    <h2>Book a visit</h2>
    <div>
      <p class="lede">${esc(d.book.text)}</p>
      <p><a class="btn btn-primary btn-lg" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a></p>
      ${sample ? `<p>On the finished site, a second button here opens the practice's own online booking system or patient portal.</p>` : `<p><a class="text-link" href="${esc(d.book.url)}">${esc(d.book.label)}</a></p>`}
    </div>
  </div>
</section>

<section id="accessibility" class="section section-tint opens">
  <div class="wrap split">
    <h2>Accessibility</h2>
    <div>
      <p>${esc(d.accessibility)}</p>
      <p>If something on this site is hard to use, call ${tel(b)} and we will give you the information another way.</p>
    </div>
  </div>
</section>
</main>

<footer class="site-footer">
  <div class="wrap footer-row">
    <div>
      <p class="brand">${esc(b.name)}</p>
      <p>${esc(d.locations[0].address)}</p>
    </div>
    <p>${tel(b)}<br><a href="#accessibility">Accessibility</a></p>
    <p>Website by <a href="${base}medical/">${esc(agency.name)}</a></p>
  </div>
</footer>
</body>
</html>
`;
}
