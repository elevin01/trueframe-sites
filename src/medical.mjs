// Renders one medical or dental practice site from a JSON config (sites/*.json with "kind": "medical").
// Shares contractor.css for the base and adds medical.css. There is no form on purpose: booking and
// patient messages go through the practice's own systems, so this site never collects patient information.
import { esc, img, hoursList, mapLink, page } from "./shell.mjs";
import { medicalSite } from "./pages-medical.mjs";
import { carry } from "./parts.mjs";

export function renderMedical(d, { base = "../../", agency } = {}) {
  const b = d.business;
  const sample = d.demo || d.mockup || (d.preview && !d.book.url);
  const tel = (o) => `<a href="tel:${o.phoneHref}">${esc(o.phone)}</a>`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": d.schema || "MedicalClinic",
    name: b.name,
    telephone: b.phone,
    address: d.locations[0].address
  };

  const site = medicalSite(d, { base });
  const body = `<section class="wrap opening">
  <h1>${esc(d.hero.headline)}</h1>
  <div class="opening-side">
    <p class="lede">${esc(d.hero.sub)}</p>
    <div class="hero-actions">
      <a class="btn btn-primary btn-lg" href="${site.book}">Book a visit</a>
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
      ${d.services.map((s, i) => `<li><h3>${d.pages ? `<a href="services/#${d.pages.services.items[i].id}">${esc(s.name)}</a>` : esc(s.name)}</h3><p>${esc(s.text)}</p></li>`).join("\n      ")}
    </ul>
  </div>
</section>

${d.providers ? `<section id="providers" class="section section-tint opens">
  <div class="wrap split">
    <h2>Our providers</h2>
    <ul class="providers">
      ${d.providers.map((p) => `<li><h3>${esc(p.name)}</h3><p>${esc(p.role)}. ${esc(p.note)}</p></li>`).join("\n      ")}
    </ul>
    ${d.pages ? '<p class="split-end"><a class="text-link" href="providers/">More about our providers</a></p>' : ""}
  </div>
</section>` : ""}

<section id="visit" class="section">
  <div class="wrap about">
    <div>
      <h2>${esc(d.visit.title)}</h2>
      ${(d.pages ? d.visit.items.slice(0, 2) : d.visit.items).map((i) => `<h3>${esc(i.name)}</h3><p>${esc(i.text)}</p>`).join("\n      ")}
      ${d.pages ? '<p><a class="text-link" href="new-patients/">All new patient information</a></p>' : ""}
    </div>
    ${d.pages ? carry(d, "visit", img(base, d.visit.image, d.visit.alt, { sizes: "(min-width: 900px) 40vw, 100vw" })) : `<figure class="shot">${img(base, d.visit.image, d.visit.alt, { sizes: "(min-width: 900px) 40vw, 100vw" })}</figure>`}
  </div>
</section>

<section id="locations" class="section section-tint opens">
  <div class="wrap">
    <h2>Locations and hours</h2>
    <div class="locations">
      ${d.locations.map((l) => `<div>
        <h3>${esc(l.name)}</h3>
        <p>${esc(l.address)}<br>${tel(l)}</p>
        ${hoursList(l.hours)}
        ${!d.pages && l.access ? `<p>${esc(l.access)}</p>` : ""}
        <a class="text-link" href="${mapLink(`${b.name}, ${l.address}`)}">Directions to ${esc(l.name)}</a>
      </div>`).join("\n      ")}
    </div>
    ${d.pages ? '<p><a class="text-link" href="locations/">Parking and step-free access</a></p>' : ""}
  </div>
</section>

${d.pages ? "" : `<section id="book" class="section">
  <div class="wrap split">
    <h2>Book a visit</h2>
    <div>
      <p class="lede">${esc(d.book.text)}</p>
      <p><a class="btn btn-primary btn-lg" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a></p>
      ${sample ? `<p>On the finished site, a second button here opens the practice's own online booking system or patient portal.</p>` : d.book.url ? `<p><a class="text-link" href="${esc(d.book.url)}">${esc(d.book.label)}</a></p>` : ""}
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
</section>`}`;

  return page(d, { base, agency }, {
    title: `${b.name} | ${b.tagline} in ${b.city}, ${b.state}`,
    description: d.hero.sub,
    ogTitle: b.name,
    ogDescription: d.hero.headline,
    jsonLd,
    nav: site.nav,
    cta: { href: site.book, label: "Book a visit" },
    body,
    footer: site.footer
  });
}
