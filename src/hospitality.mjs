// Renders one restaurant or lodging site from a JSON config (sites/*.json with "kind": "restaurant" or "hotel").
// Shares contractor.css for the base (header, buttons, hero, form, footer) and adds hospitality.css.
import { esc, img, fontLink, heroMedia } from "./contractor.mjs";

const KINDS = {
  restaurant: { schema: "Restaurant", cta: "Reserve a table", formTitle: "Reserve a table", submit: "Request this table" },
  hotel: { schema: "Hotel", cta: "Check dates", formTitle: "Check dates", submit: "Check availability" }
};

export function renderHospitality(d, { base = "../../", agency } = {}) {
  const b = d.business;
  const t = d.theme;
  const k = KINDS[d.kind];
  const hotel = d.kind === "hotel";
  const cta = d.cta || k.cta;
  const offer = `${base}${hotel ? "hotels" : "restaurants"}/`;
  const sample = d.demo || d.mockup;
  const hoursList = b.hours && b.hours.length
    ? `<dl class="hours">${b.hours.map(([day, time]) => `<div><dt>${esc(day)}</dt><dd>${esc(time)}</dd></div>`).join("")}</dl>`
    : "";
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.name}, ${b.address}`)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": k.schema,
    name: b.name,
    telephone: b.phone,
    address: b.address,
    ...(d.cuisine ? { servesCuisine: d.cuisine } : {})
  };

  const field = (id, label, attrs, wide = "") =>
    `<div class="field ${wide}"><label for="f-${id}">${label}</label><input id="f-${id}" name="${id}" ${attrs} required></div>`;
  const guests = d.groups ? field("guests", "Number of people", 'type="number" min="1" inputmode="numeric" value="20"') : `<div class="field"><label for="f-guests">Guests</label><select id="f-guests" name="guests">${(hotel ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6, 7, 8])
    .map((n) => `<option${n === 2 ? " selected" : ""}>${n}</option>`)
    .join("")}</select></div>`;

  const form = `<form class="form" id="booking-form" novalidate>
      ${hotel
        ? field("arrive", "Arrive", 'type="date"') + field("depart", "Depart", 'type="date"')
        : field("date", "Date", 'type="date"') + field("time", "Time", 'type="time" value="19:00"')}
      ${guests}
      ${field("phone", "Phone", 'type="tel" autocomplete="tel" inputmode="tel"')}
      ${field("name", "Your name", 'autocomplete="name"', "field-wide")}
      <p class="form-error" id="form-error" role="alert" hidden></p>
      <button class="btn btn-primary btn-lg field-wide" type="submit">${esc(d.submit || k.submit)}</button>
      <div class="form-done field-wide" id="form-done" hidden role="status">
        <h3>Thanks, we have your request.</h3>
        <p>${sample ? "This is a sample site, so nothing was sent." : "We will call you to confirm."}</p>
      </div>
    </form>`;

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
<link rel="stylesheet" href="${base}hospitality.css">
<style>:root{--ink:${t.ink};--accent:${t.accent};--accent-ink:${t.accentInk};--surface:${t.surface};--font-head:"${t.headingFont}",system-ui,sans-serif;--font-body:"${t.bodyFont}",system-ui,sans-serif}</style>
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body class="${d.kind}">
${
  d.demo
    ? `<aside class="demo-bar" aria-label="About this sample">This is a demo site by <a href="${offer}">${esc(agency.name)}</a>. ${esc(b.name)} is a fictional business and the phone number is not in service.</aside>`
    : d.mockup
    ? `<aside class="demo-bar" aria-label="About this sample">A homepage mockup made by <a href="${offer}">${esc(agency.name)}</a> for ${esc(b.name)}. Not the business's official site. Photos are placeholders.</aside>`
    : ""
}
<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="#top">${esc(b.name)}</a>
    <nav class="nav" aria-label="Main">
      ${d.menu ? `<a href="#menu">${esc(d.menuNav || "Menu")}</a>` : ""}
      ${d.rooms ? '<a href="#rooms">Rooms</a>' : ""}
      ${d.feature ? `<a href="#feature">${esc(d.feature.nav)}</a>` : ""}
      <a href="#visit">${hotel ? "Location" : "Hours and location"}</a>
    </nav>
    <div class="header-cta">
      <a class="phone" href="tel:${b.phoneHref}">${esc(b.phone)}</a>
      <a class="btn btn-primary" href="#book">${esc(cta)}</a>
    </div>
  </div>
</header>

<main id="top">
<section class="hero">
  ${heroMedia(base, d, d.hero.alt)}
  <div class="wrap hero-copy">
    <h1>${esc(d.hero.headline)}</h1>
    <div class="hero-side">
      <p class="lede">${esc(d.hero.sub)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="#book">${esc(cta)}</a>
        ${d.menu ? `<a class="btn btn-ghost btn-lg" href="#menu">See the ${esc((d.menuNav || "menu").toLowerCase())}</a>` : `<a class="btn btn-ghost btn-lg" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a>`}
      </div>
    </div>
  </div>
</section>

${d.menu ? `<section id="menu" class="section">
  <div class="wrap">
    <div class="menu-head"><h2>${esc(d.menuTitle || "Menu")}</h2>${d.menuNote ? `<p class="muted">${esc(d.menuNote)}</p>` : ""}</div>
    <div class="menu">
      ${d.menu.map((s) => `<div class="menu-part"><h3>${esc(s.section)}</h3><ul>
        ${s.items.map((i) => `<li><div><strong>${esc(i.name)}</strong>${i.text ? `<span>${esc(i.text)}</span>` : ""}</div>${i.price ? `<b>${esc(i.price)}</b>` : ""}</li>`).join("\n        ")}
      </ul></div>`).join("\n      ")}
    </div>
  </div>
</section>` : ""}

${d.photos ? `<section class="photo-pair wrap" aria-label="Photos">
  ${d.photos.map((p) => `<figure class="shot">${img(base, p.image, p.alt, { sizes: "(min-width: 900px) 50vw, 100vw" })}</figure>`).join("\n  ")}
</section>` : ""}

${d.rooms ? `<section id="rooms" class="section">
  <div class="wrap">
    <h2>${esc(d.roomsTitle || "Rooms")}</h2>
    <ul class="rooms">
      ${d.rooms.map((r) => `<li${r.image ? "" : ' class="no-photo"'}>
        ${r.image ? `<div class="shot">${img(base, r.image, r.alt || r.name, { sizes: "(min-width: 900px) 60vw, 100vw" })}</div>` : ""}
        <div><h3>${esc(r.name)}</h3>${r.rate ? `<p class="rate">${esc(r.rate)}</p>` : ""}<p>${esc(r.text)}</p><a class="text-link" href="#book">Check dates<span class="vh"> for the ${esc(r.name)}</span></a></div>
      </li>`).join("\n      ")}
    </ul>
  </div>
</section>` : ""}

${d.feature ? `<section id="feature" class="section section-ink opens">
  <div class="wrap about">
    <div>
      <h2>${esc(d.feature.title)}</h2>
      <p>${esc(d.feature.text)}</p>
      <a class="text-link" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a>
    </div>
    <figure class="shot">${img(base, d.feature.image, d.feature.alt, { sizes: "(min-width: 900px) 40vw, 100vw" })}</figure>
  </div>
</section>` : ""}

<section id="book" class="section${d.feature ? "" : " section-tint opens"}">
  <div class="wrap estimate">
    <div id="visit">
      <h2>${esc(d.formTitle || k.formTitle)}</h2>
      <p>${esc(d.formText)} Or call <a href="tel:${b.phoneHref}">${esc(b.phone)}</a>.</p>
      ${hoursList}
      <p><strong>${esc(b.address)}</strong><br><a class="text-link" href="${mapLink}">Get directions</a></p>
    </div>
    ${form}
  </div>
</section>
</main>

<footer class="site-footer">
  <div class="wrap footer-row">
    <div>
      <p class="brand">${esc(b.name)}</p>
      <p>${esc(b.address)}</p>
    </div>
    <p><a href="tel:${b.phoneHref}">${esc(b.phone)}</a></p>
    <p class="fine">Website by <a href="${offer}">${esc(agency.name)}</a></p>
  </div>
</footer>

<nav class="call-bar" aria-label="Contact">
  <a class="btn btn-ghost-dark" href="tel:${b.phoneHref}">Call now</a>
  <a class="btn btn-primary" href="#book">${esc(cta)}</a>
</nav>

<script>
(function () {
  var f = document.getElementById("booking-form"), err = document.getElementById("form-error");
  var now = new Date(), today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  f.querySelectorAll("input[type=date]").forEach(function (i) { i.min = today; });
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var msg = "";
    var first = f.arrive || f.date;
    if (!first.value || first.value < today) msg = "Please choose a date from today on.";
    else if (f.depart && f.depart.value <= f.arrive.value) msg = "Please choose a departure date after your arrival date.";
    else if (f.time && !f.time.value) msg = "Please choose a time.";
    else if (!f.elements.name.value.trim() || f.phone.value.replace(/\\D/g, "").length < 10) msg = "Please add your name and a phone number so we can confirm.";
    err.textContent = msg;
    err.hidden = !msg;
    if (msg) return;
    f.querySelectorAll(".field, button[type=submit]").forEach(function (el) { el.hidden = true; });
    document.getElementById("form-done").hidden = false;
  });
})();
</script>
</body>
</html>
`;
}
