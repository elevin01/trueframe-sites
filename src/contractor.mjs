// Renders one contractor site from a JSON config (see sites/*.json).
// Re-skin for a prospect: copy a JSON file, change the text, theme and images, run `node build.mjs`.

export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const img = (base, name, alt, { sizes = "100vw", eager = false, cls = "" } = {}) =>
  `<img class="${cls}" src="${base}img/${name}-1200.jpg" srcset="${base}img/${name}-640.jpg 640w, ${base}img/${name}-1200.jpg 1200w, ${base}img/${name}-1920.jpg 1920w" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high" decoding="sync"' : 'loading="lazy" decoding="async"'} width="1200" height="900">`;

// Archivo has a width axis; headings use it slightly wide.
const AXES = { Archivo: "wdth,wght@100..125,400..800" };

// The full-bleed opening photo. Its view-transition-name matches the photo on the offer page (see foundation.css).
export const heroMedia = (base, d, alt) =>
  `<div class="hero-media carry" style="view-transition-name:shot-${d.slug}">${img(base, d.hero.image, alt, { eager: true, cls: "hero-img stays" })}<div class="hero-shade"></div></div>`;

export const fontLink = (t) => {
  const fams = [...new Set([t.headingFont, t.bodyFont])]
    .map((f) => `family=${f.replace(/ /g, "+")}:${AXES[f] || "wght@400;500;600;700;800"}`)
    .join("&");
  return `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fams}&display=swap">`;
};

export function renderContractor(d, { base = "../../", agency } = {}) {
  const b = d.business;
  const t = d.theme;
  // Open the services photo on one that is not repeated in the large project photo below it.
  const first = Math.max(0, d.services.findIndex((s) => s.image !== d.projects[0].image));
  const phoneLink = `<a class="phone" href="tel:${b.phoneHref}">${esc(b.phone)}</a>`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: b.name,
    telephone: b.phone,
    areaServed: d.areas,
    address: { "@type": "PostalAddress", addressLocality: b.city, addressRegion: b.state },
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(b.name)} | ${esc(d.services.slice(0, 2).map((s) => s.name).join(" and "))} in ${esc(b.city)}, ${esc(b.state)}</title>
<meta name="description" content="${esc(d.hero.sub)}">
${d.demo || d.mockup ? '<meta name="robots" content="noindex">' : ""}
<meta property="og:title" content="${esc(b.name)}">
<meta property="og:description" content="${esc(d.hero.headline)}">
<meta property="og:image" content="${base}img/${d.hero.image}-1200.jpg">
${fontLink(t)}
<link rel="stylesheet" href="${base}foundation.css">
<link rel="stylesheet" href="${base}contractor.css">
<style>:root{--ink:${t.ink};--accent:${t.accent};--accent-ink:${t.accentInk};--surface:${t.surface};--font-head:"${t.headingFont}",system-ui,sans-serif;--font-body:"${t.bodyFont}",system-ui,sans-serif}</style>
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
${
  d.demo
    ? `<aside class="demo-bar" aria-label="About this sample">This is a demo site by <a href="${base}">${esc(agency.name)}</a>. ${esc(b.name)} is a fictional company and the phone number is not in service.</aside>`
    : d.mockup
    ? `<aside class="demo-bar" aria-label="About this sample">A homepage mockup made by <a href="${base}">${esc(agency.name)}</a> for ${esc(b.name)}. Not the company's official site. Photos are placeholders.</aside>`
    : ""
}
<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="#top">${esc(b.name)}</a>
    <nav class="nav" aria-label="Main">
      <a href="#services">Services</a>
      <a href="#work">Our work</a>
      ${d.about ? '<a href="#about">About</a>' : ""}
      ${d.areas && d.areas.length ? '<a href="#areas">Areas</a>' : ""}
    </nav>
    <div class="header-cta">
      ${phoneLink}
      <a class="btn btn-primary" href="#estimate">${esc(d.ctaShort || "Free estimate")}</a>
    </div>
  </div>
</header>

<main id="top">
<section class="hero">
  ${heroMedia(base, d, `A home in ${b.city} after a ${b.short} project`)}
  <div class="wrap hero-copy">
    <h1>${esc(d.hero.headline)}</h1>
    <div class="hero-side">
      <p class="lede">${esc(d.hero.note || d.hero.sub)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="#estimate">${esc(d.cta || "Get a free estimate")}</a>
        <a class="btn btn-ghost btn-lg" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a>
      </div>
    </div>
  </div>
</section>

<section id="services" class="section">
  <div class="wrap services">
    <div class="services-side">
      <h2>${esc(d.servicesTitle || "What we build")}</h2>
      <figure class="shot swap">
        ${d.services.map((s, i) => img(base, s.image, i === first ? s.name : "", { sizes: "(min-width: 900px) 45vw, 100vw", cls: i === first ? "on" : "" })).join("\n        ")}
      </figure>
    </div>
    <ul class="service-list">
      ${d.services.map((s) => `<li><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p></li>`).join("\n      ")}
    </ul>
  </div>
</section>

<section id="work" class="work">
  ${d.projects
    .map(
      (p, i) => `<figure class="${i === 0 ? "work-lead" : ""}">
    <div class="shot${i === 0 ? " opens" : ""}">${img(base, p.image, p.title, { sizes: i === 0 ? "100vw" : "(min-width: 900px) 55vw, 100vw" })}</div>
    <figcaption>${i === 0 ? `<h2>${esc(d.projectsTitle || "Recent projects")}</h2>` : ""}<p>${esc(p.title)}${p.where ? `<span>${esc(p.where)}</span>` : ""}</p></figcaption>
  </figure>`
    )
    .join("\n  ")}
</section>

${d.reviews && d.reviews.length ? `<section class="section section-ink opens">
  <div class="wrap">
    <h2 class="small-title">What homeowners say</h2>
    <div class="reviews">
      ${d.reviews
        .map(
          (r) => `<blockquote><p>${esc(r.quote)}</p><footer>${esc(r.name)}, ${esc(r.where)}</footer></blockquote>`
        )
        .join("\n      ")}
    </div>
    ${d.reviewsNote ? `<p class="fine">${esc(d.reviewsNote)}</p>` : ""}
  </div>
</section>` : ""}

${d.about ? `<section id="about" class="section">
  <div class="wrap about">
    <div>
      <h2>${esc(d.about.title)}</h2>
      <p>${esc(d.about.text)}</p>
    </div>
    <figure class="shot">${img(base, d.about.image, `${b.short} crew at work`, { sizes: "(min-width: 900px) 40vw, 100vw" })}</figure>
  </div>
</section>` : ""}

${d.areas && d.areas.length ? `<section id="areas" class="section areas">
  <div class="wrap about">
    <h2>Where we work</h2>
    <ul class="area-list">${d.areas.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
  </div>
</section>` : ""}

<section id="estimate" class="section section-tint opens">
  <div class="wrap estimate">
    <div>
      <h2>${esc(d.cta || "Get a free estimate")}</h2>
      <p>${esc(d.estimateText || "We call back the same business day.")} Or call <a href="tel:${b.phoneHref}">${esc(b.phone)}</a>.</p>
      ${d.steps && d.steps.length > 1 ? `<h3 class="next-title">What happens next</h3>
      <ol class="next">${d.steps.slice(1).map((s) => `<li>${esc(s.name)}</li>`).join("")}</ol>` : ""}
    </div>
    <form class="form" id="estimate-form" novalidate>
      <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" required></div>
      <div class="field"><label for="f-phone">Phone</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required></div>
      <div class="field"><label for="f-zip">ZIP code</label><input id="f-zip" name="zip" inputmode="numeric" autocomplete="postal-code" maxlength="5" required></div>
      <div class="field"><label for="f-type">Project</label><select id="f-type" name="type">${d.projectTypes
        .map((p) => `<option>${esc(p)}</option>`)
        .join("")}</select></div>
      <div class="field field-wide"><label for="f-msg">Details <span class="muted">(optional)</span></label><textarea id="f-msg" name="message" rows="3"></textarea></div>
      <p class="form-error" id="form-error" role="alert" hidden>Please add your name, a phone number and a 5-digit ZIP code so we can call you back.</p>
      <button class="btn btn-primary btn-lg field-wide" type="submit">Request my estimate</button>
      <div class="form-done field-wide" id="form-done" hidden role="status">
        <h3>Thanks, we have your request.</h3>
        <p>${d.demo || d.mockup ? "This is a mockup, so nothing was sent." : "We will call you back soon."}</p>
      </div>
    </form>
  </div>
</section>
</main>

<footer class="site-footer">
  <div class="wrap footer-row">
    <div>
      <p class="brand">${esc(b.name)}</p>
      <p>${esc(b.address)}${b.license ? `<br>${esc(b.license)}` : ""}</p>
    </div>
    <div>
      <p><a href="tel:${b.phoneHref}">${esc(b.phone)}</a></p>
      ${b.hours ? `<p>${esc(b.hours)}</p>` : ""}
    </div>
    <p class="fine">Website by <a href="${base}">${esc(agency.name)}</a></p>
  </div>
</footer>

<nav class="call-bar" aria-label="Contact">
  <a class="btn btn-ghost-dark" href="tel:${b.phoneHref}">Call now</a>
  <a class="btn btn-primary" href="#estimate">${esc(d.ctaShort || "Free estimate")}</a>
</nav>

<script>
// Pointing at a service shows its photo. The list reads the same without it.
(function () {
  var photos = document.querySelectorAll(".swap img");
  document.querySelectorAll(".service-list li").forEach(function (li, n) {
    li.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      photos.forEach(function (p, i) { p.classList.toggle("on", i === n); });
    });
  });
})();
document.getElementById("estimate-form").addEventListener("submit", function (e) {
  e.preventDefault();
  var f = e.target, err = document.getElementById("form-error");
  var ok = f.name.value.trim() && f.phone.value.replace(/\\D/g, "").length >= 10 && /^\\d{5}$/.test(f.zip.value.trim());
  err.hidden = !!ok;
  if (!ok) return;
  Array.prototype.forEach.call(f.querySelectorAll(".field, button[type=submit]"), function (el) { el.hidden = true; });
  document.getElementById("form-done").hidden = false;
});
</script>
</body>
</html>
`;
}
