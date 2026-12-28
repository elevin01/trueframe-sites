// Renders one restaurant or lodging site from a JSON config (sites/*.json with "kind": "restaurant" or "hotel").
// Shares contractor.css for the base (header, buttons, hero, form, footer) and adds hospitality.css.
import { esc, img, heroMedia, hoursList, mapLink, page } from "./shell.mjs";
import { hospitalitySite } from "./pages-hospitality.mjs";
import { carry } from "./parts.mjs";
import { formAttrs, formExtras, sentText, whenValid } from "./lead-form.mjs";

export const KINDS = {
  restaurant: { schema: "Restaurant", cta: "Reserve a table", formTitle: "Reserve a table", submit: "Request this table" },
  hotel: { schema: "Hotel", cta: "Check dates", formTitle: "Check dates", submit: "Check availability" }
};

export function bookingForm(d, { groups = d.groups, submit = d.submit } = {}) {
  const hotel = d.kind === "hotel";
  // A client's own booking service (OpenTable, Resy, a hotel booking engine) replaces the form. Party requests keep it.
  if (d.booking && !groups) return `<div class="form-link"><a class="btn btn-primary btn-lg" href="${esc(d.booking.url)}">${esc(d.booking.label)}</a></div>`;
  const field = (id, label, attrs, wide = "") =>
    `<div class="field ${wide}"><label for="f-${id}">${label}</label><input id="f-${id}" name="${id}" ${attrs} required></div>`;
  const guests = groups ? field("guests", "Number of people", 'type="number" min="1" inputmode="numeric" value="20"') : `<div class="field"><label for="f-guests">Guests</label><select id="f-guests" name="guests">${(hotel ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6, 7, 8])
    .map((n) => `<option${n === 2 ? " selected" : ""}>${n}</option>`)
    .join("")}</select></div>`;

  return `<form class="form" id="booking-form"${formAttrs(d)} novalidate>
      ${hotel
        ? field("arrive", "Arrive", 'type="date"') + field("depart", "Depart", 'type="date"')
        : field("date", "Date", 'type="date"') + field("time", "Time", 'type="time" value="19:00"')}
      ${guests}${hotel && d.pages ? `
      <div class="field"><label for="f-room">Room</label><select id="f-room" name="room"><option value="">Any room</option>${d.rooms.map((r) => `<option>${esc(r.name)}</option>`).join("")}</select></div>` : ""}
      ${field("phone", "Phone", 'type="tel" autocomplete="tel" inputmode="tel"', hotel && d.pages ? "field-wide" : "")}
      ${field("name", "Your name", 'autocomplete="name"', "field-wide")}
      <p class="form-error" id="form-error" role="alert" hidden></p>
      ${formExtras(d)}<button class="btn btn-primary btn-lg field-wide" type="submit">${esc(submit || KINDS[d.kind].submit)}</button>
      <div class="form-done field-wide" id="form-done" hidden role="status">
        <h3>Thanks, we have your request.</h3>
        <p>${sentText(d, "This is a sample site, so nothing was sent.", "We will call you to confirm.")}</p>
      </div>
    </form>`;
}

export const bookingScript = (d) => `(function () {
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
    ${whenValid(d, `f.querySelectorAll(".field, button[type=submit]").forEach(function (el) { el.hidden = true; });
    document.getElementById("form-done").hidden = false;`)}
  });
})();
`;

export function renderHospitality(d, { base = "../../", agency } = {}) {
  const b = d.business;
  const k = KINDS[d.kind];
  const hotel = d.kind === "hotel";
  const cta = d.cta || k.cta;
  const bookHref = d.booking ? esc(d.booking.url) : "#book";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": k.schema,
    name: b.name,
    telephone: b.phone,
    address: b.address,
    ...(d.cuisine ? { servesCuisine: d.cuisine } : {})
  };

  const site = hospitalitySite(d, { base });
  // On a multi-page site the homepage shows part of the menu and links on to the inner pages.
  const multi = !!d.pages;
  const hasFeaturePage = multi && !!(hotel ? d.pages.breakfast : d.pages.parties);
  const menu = d.menu && multi ? d.menu.filter((s) => d.pages.homeMenu.includes(s.section)) : d.menu;
  const roomPage = (i) => `rooms/${d.pages.rooms.items[i].slug}/`;
  const body = `<section class="hero">
  ${heroMedia(base, d, d.hero.alt)}
  <div class="wrap hero-copy">
    <h1>${esc(d.hero.headline)}</h1>
    <div class="hero-side">
      <p class="lede">${esc(d.hero.sub)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="${bookHref}">${esc(cta)}</a>
        ${d.ordering ? `<a class="btn btn-ghost btn-lg" href="${esc(d.ordering.url)}">${esc(d.ordering.label)}</a>
        ` : ""}${d.menu ? `<a class="btn btn-ghost btn-lg" href="${multi ? "menu/" : "#menu"}">See the ${esc((d.menuNav || "menu").toLowerCase())}</a>` : `<a class="btn btn-ghost btn-lg" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a>`}
      </div>
    </div>
  </div>
</section>

${d.menu ? `<section id="menu" class="section">
  <div class="wrap">
    <div class="menu-head"><h2>${esc(d.menuTitle || (multi ? "From the menu" : "Menu"))}</h2>${multi ? '<p><a class="text-link" href="menu/">See the full menu</a></p>' : d.menuNote ? `<p class="muted">${esc(d.menuNote)}</p>` : ""}</div>
    <div class="menu">
      ${menu.map((s) => `<div class="menu-part"><h3>${esc(s.section)}</h3><ul>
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
      ${d.rooms.map((r, i) => `<li${r.image ? "" : ' class="no-photo"'}>
        ${r.image ? (multi
          ? `<a href="${roomPage(i)}" tabindex="-1" aria-hidden="true">${carry(d, d.pages.rooms.items[i].slug, img(base, r.image, "", { sizes: "(min-width: 900px) 60vw, 100vw" }))}</a>`
          : `<div class="shot">${img(base, r.image, r.alt || r.name, { sizes: "(min-width: 900px) 60vw, 100vw" })}</div>`) : ""}
        <div><h3>${esc(r.name)}</h3>${r.rate ? `<p class="rate">${esc(r.rate)}</p>` : ""}<p>${esc(r.text)}</p>${multi ? `<a class="text-link" href="${roomPage(i)}">See the ${esc(r.name.toLowerCase())}</a>` : `<a class="text-link" href="${bookHref}">Check dates<span class="vh"> for the ${esc(r.name)}</span></a>`}</div>
      </li>`).join("\n      ")}
    </ul>
  </div>
</section>` : ""}

${d.feature ? `<section id="feature" class="section section-ink opens">
  <div class="wrap about">
    <div>
      <h2>${esc(d.feature.title)}</h2>
      <p>${esc(d.feature.text)}</p>
      ${hasFeaturePage ? `<a class="text-link" href="${hotel ? "breakfast/" : "private-parties/"}">${hotel ? "What we cook" : "Party menu and prices"}</a>` : `<a class="text-link" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a>`}
    </div>
    ${hasFeaturePage ? carry(d, hotel ? "breakfast" : "party", img(base, d.feature.image, d.feature.alt, { sizes: "(min-width: 900px) 40vw, 100vw" })) : `<figure class="shot">${img(base, d.feature.image, d.feature.alt, { sizes: "(min-width: 900px) 40vw, 100vw" })}</figure>`}
  </div>
</section>` : ""}

<section id="book" class="section${d.feature ? "" : " section-tint opens"}">
  <div class="wrap estimate">
    <div id="visit">
      <h2>${esc(d.formTitle || k.formTitle)}</h2>
      <p>${esc(d.formText)} Or call <a href="tel:${b.phoneHref}">${esc(b.phone)}</a>.</p>
      ${b.hours && b.hours.length ? hoursList(b.hours) : ""}
      <p><strong>${esc(b.address)}</strong><br><a class="text-link" href="${mapLink(`${b.name}, ${b.address}`)}">Get directions</a></p>
    </div>
    ${bookingForm(d)}
  </div>
</section>`;

  return page(d, { base, agency }, {
    title: `${b.name} | ${b.tagline} in ${b.city}, ${b.state}`,
    description: d.hero.sub,
    ogTitle: b.name,
    ogDescription: d.hero.headline,
    jsonLd,
    nav: site.nav,
    cta: { href: bookHref, label: cta },
    body,
    footer: site.footer,
    script: d.booking && !d.groups ? "" : bookingScript(d)
  });
}
