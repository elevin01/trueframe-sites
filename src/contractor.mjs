// Renders one contractor site from a JSON config (see sites/*.json).
// Re-skin for a prospect: copy a JSON file, change the text, theme and images, run `node build.mjs`.

import { esc, img, heroMedia, page } from "./shell.mjs";
import { contractorSite, featured } from "./pages-contractor.mjs";
import { formAttrs, formExtras, sentText, whenValid } from "./lead-form.mjs";

const CALL_BACK = "We call back the same business day.";
export const callBack = (d) => d.estimateText || CALL_BACK;

export const estimateForm = (d) => `<form class="form" id="estimate-form"${formAttrs(d)} novalidate>
      <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" required></div>
      <div class="field"><label for="f-phone">Phone</label><input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required></div>
      <div class="field"><label for="f-zip">ZIP code</label><input id="f-zip" name="zip" inputmode="numeric" autocomplete="postal-code" maxlength="5" required></div>
      <div class="field"><label for="f-type">Project</label><select id="f-type" name="type">${d.projectTypes
        .map((p) => `<option>${esc(p)}</option>`)
        .join("")}</select></div>
      <div class="field field-wide"><label for="f-msg">Details <span class="muted">(optional)</span></label><textarea id="f-msg" name="message" rows="3"></textarea></div>
      <p class="form-error" id="form-error" role="alert" hidden>Please add your name, a phone number and a 5-digit ZIP code so we can call you back.</p>
      ${formExtras(d)}<button class="btn btn-primary btn-lg field-wide" type="submit">Request my estimate</button>
      <div class="form-done field-wide" id="form-done" hidden role="status">
        <h3>Thanks, we have your request.</h3>
        <p>${sentText(d, "This is a mockup, so nothing was sent.", "We will call you back soon.")}</p>
      </div>
    </form>`;

const SWAP_SCRIPT = `// Pointing at a service shows its photo. The list reads the same without it.
(function () {
  var photos = document.querySelectorAll(".swap img");
  document.querySelectorAll(".service-list li").forEach(function (li, n) {
    li.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "mouse") return;
      photos.forEach(function (p, i) { p.classList.toggle("on", i === n); });
    });
  });
})();
`;

export const estimateScript = (d) => `document.getElementById("estimate-form").addEventListener("submit", function (e) {
  e.preventDefault();
  var f = e.target, err = document.getElementById("form-error");
  var ok = f.name.value.trim() && f.phone.value.replace(/\\D/g, "").length >= 10 && /^\\d{5}$/.test(f.zip.value.trim());
  err.hidden = !!ok;
  if (!ok) return;
  ${whenValid(d, `Array.prototype.forEach.call(f.querySelectorAll(".field, button[type=submit]"), function (el) { el.hidden = true; });
  document.getElementById("form-done").hidden = false;`)}
});
`;

export function renderContractor(d, { base = "../../", agency } = {}) {
  const b = d.business;
  // Open the services photo on one that is not repeated in the large project photo below it.
  const first = Math.max(0, d.services.findIndex((s) => s.image !== d.projects[0].image));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: b.name,
    telephone: b.phone,
    areaServed: d.areas,
    address: { "@type": "PostalAddress", addressLocality: b.city, addressRegion: b.state },
  };

  const site = contractorSite(d, { base });
  // On a multi-page site the homepage shows only the featured projects and links on to the inner pages.
  const jobs = d.pages ? featured(d) : d.projects;
  const body = `<section class="hero">
  ${heroMedia(base, d, d.hero.alt || `A home in ${b.city} after a ${b.short} project`)}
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
      ${d.services.map((s, i) => `<li><h3>${d.pages ? `<a href="services/#${d.pages.services.items[i].id}">${esc(s.name)}</a>` : esc(s.name)}</h3><p>${esc(s.text)}</p></li>`).join("\n      ")}
    </ul>
  </div>
</section>

<section id="work" class="work">
  ${jobs
    .map((p, i) => {
      const photo = img(base, p.image, p.title, { sizes: i === 0 ? "100vw" : "(min-width: 900px) 55vw, 100vw" });
      const frame = `<div class="shot${i === 0 ? " opens" : ""}${p.slug ? " carry" : ""}"${p.slug ? ` style="view-transition-name:shot-${d.slug}-${p.slug}"` : ""}>${photo}</div>`;
      return `<figure class="${i === 0 ? "work-lead" : ""}">
    ${p.slug ? `<a href="projects/${p.slug}/" tabindex="-1" aria-hidden="true">${frame}</a>` : frame}
    <figcaption>${i === 0 ? `<h2>${esc(d.projectsTitle || "Recent projects")}</h2>` : ""}<p>${p.slug ? `<a href="projects/${p.slug}/">${esc(p.title)}</a>` : esc(p.title)}${p.where ? `<span>${esc(p.where)}</span>` : ""}</p></figcaption>
  </figure>`;
    })
    .join("\n  ")}
  ${d.pages ? '<p class="work-all"><a class="btn btn-ghost-dark btn-lg" href="projects/">See all projects</a></p>' : ""}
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
      ${d.pages ? `<p><a class="text-link" href="about/">About ${esc(b.short)}</a></p>` : ""}
    </div>
    <figure class="shot">${img(base, d.about.image, d.about.alt || `${b.short} crew at work`, { sizes: "(min-width: 900px) 40vw, 100vw" })}</figure>
  </div>
</section>` : ""}

${!d.pages && d.areas && d.areas.length ? `<section id="areas" class="section areas">
  <div class="wrap about">
    <h2>Where we work</h2>
    <ul class="area-list">${d.areas.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
  </div>
</section>` : ""}

<section id="estimate" class="section section-tint opens">
  <div class="wrap estimate">
    <div>
      <h2>${esc(d.cta || "Get a free estimate")}</h2>
      <p>${esc(callBack(d))} Or call <a href="tel:${b.phoneHref}">${esc(b.phone)}</a>.</p>
      ${d.steps && d.steps.length > 1 ? `<h3 class="next-title">What happens next</h3>
      <ol class="next">${d.steps.slice(1).map((s) => `<li>${esc(s.name)}</li>`).join("")}</ol>` : ""}
    </div>
    ${estimateForm(d)}
  </div>
</section>`;

  return page(d, { base, agency }, {
    title: `${b.name} | ${d.services.slice(0, 2).map((s) => s.name).join(" and ")} in ${b.city}${b.state ? `, ${b.state}` : ""}`,
    description: d.hero.sub,
    ogTitle: b.name,
    ogDescription: d.hero.headline,
    jsonLd,
    nav: site.nav,
    cta: { href: "#estimate", label: d.ctaShort || "Free estimate" },
    body,
    footer: site.footer,
    script: SWAP_SCRIPT + estimateScript(d)
  });
}
