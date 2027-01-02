// Inner pages of a multi-page medical site: services, providers, new patients, locations, book and accessibility.
// They exist only when there is a sites/pages/<slug>.json file. No forms, for the reason given in medical.mjs.
import { esc, img, hoursList, mapLink, page } from "./shell.mjs";
import { sharedBase, carry, facts, photo, promises, footerLinks } from "./parts.mjs";

export function medicalSite(d, { root = "", current = "" }) {
  const b = d.business;
  const tel = (o) => `<a href="tel:${o.phoneHref}">${esc(o.phone)}</a>`;
  if (!d.pages) {
    return {
      book: "#book",
      nav: [
        { href: "#services", label: "Services" },
        ...(d.providers ? [{ href: "#providers", label: "Providers" }] : []),
        { href: "#visit", label: "Your visit" },
        { href: "#locations", label: "Locations" }
      ],
      footer: `    <div>
      <p class="brand">${esc(b.name)}</p>
      <p>${esc(d.locations[0].address)}</p>
    </div>
    <p>${tel(b)}<br><a href="#accessibility">Accessibility</a></p>`
    };
  }
  const nav = [["services/", "Services"], ["providers/", "Providers"], ["new-patients/", "New patients"], ["locations/", "Locations"]]
    .map(([p, label]) => ({ href: root + p, label, current: p === current }));
  const link = (p, label) => ({ href: root + p, label, current: p === current });
  return {
    book: `${root}book/`,
    nav,
    footer: `    <div>
      <p class="brand">${esc(b.name)}</p>
      ${d.locations.map((l) => `<p>${esc(l.name)}<br>${tel(l)}</p>`).join("\n      ")}
    </div>
    ${footerLinks([...nav, link("book/", "Book a visit"), link("accessibility/", "Accessibility")])}
    <p>In an emergency, call 911.</p>`
  };
}

export function medicalPages(d, { agency }) {
  const P = d.pages;
  const b = d.business;
  const tel = (o) => `<a href="tel:${o.phoneHref}">${esc(o.phone)}</a>`;
  const list = (items) => `<ul class="ticks">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

  const make = (path, p, body) => {
    const root = "../";
    const base = sharedBase(d, root);
    const site = medicalSite(d, { root, current: path });
    return {
      path,
      html: page(d, { base, root, path, agency }, {
        ...p,
        nav: site.nav,
        footer: site.footer,
        cta: { href: site.book, label: "Book a visit" },
        body: body({ root, base })
      })
    };
  };

  const title = (h, lede) => `<section class="wrap title-row">
  <h1>${esc(h)}</h1>
  <p class="lede">${lede}</p>
</section>`;

  const ask = `<section class="section-ink band">
  <div class="wrap band-row">
    <h2>Call to book a visit</h2>
    <div class="hero-actions"><a class="btn btn-invert btn-lg" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a></div>
  </div>
</section>`;

  return [
    make("services/", {
      title: `Services | ${b.name}`,
      description: P.services.description || `${d.services.map((s) => s.name).join(", ")} in ${b.city}, ${b.state}.`,
      image: P.services.photo.image
    }, ({ base }) => `${title(P.services.title, esc(P.services.lede))}
<div class="wrap card">
  <div>
  ${P.services.items.map((s, i) => `<section class="care" id="${s.id}">
    <h2>${esc(d.services[i].name)}</h2>
    <p>${esc(d.services[i].text)}</p>
    ${list(s.points)}
    ${s.note ? `<p><strong>${esc(s.note)}</strong></p>` : ""}
  </section>`).join("\n  ")}
  </div>
  <div class="card-photos">${photo(base, P.services.photo, "(min-width: 900px) 40vw, 100vw")}</div>
</div>
${ask}`),

    make("providers/", {
      title: `Providers | ${b.name}`,
      description: P.providers.lede
    }, () => `${title(P.providers.title, esc(P.providers.lede))}
<div class="wrap people">
  ${d.providers.map((p, i) => {
    const x = P.providers.items[i];
    return `<section>
    <div><h2>${esc(p.name)}</h2><p>${esc(p.role)}</p></div>
    <p class="lede">${esc(x.text)}</p>
    ${facts([["Office", x.office], ["Languages", x.languages], ["New patients", x.new]])}
  </section>`;
  }).join("\n  ")}
</div>
${ask}`),

    make("new-patients/", {
      title: `New patients | ${b.name}`,
      description: P.newPatients.lede,
      image: d.visit.image
    }, ({ base }) => `<section class="wrap lead-split">
  <div>
    <h1>${esc(P.newPatients.title)}</h1>
    <p class="lede">${esc(P.newPatients.lede)}</p>
    <p class="links"><a class="btn btn-primary btn-lg" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a></p>
  </div>
  ${carry(d, "visit", img(base, d.visit.image, d.visit.alt, { sizes: "(min-width: 900px) 50vw, 100vw", eager: true }))}
</section>
<section class="section wrap two-col">
  <h2>${esc(P.newPatients.bringTitle)}</h2>
  <ul class="ticks ticks-lg">${P.newPatients.bring.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
</section>
<section class="section section-tint opens">
  <div class="wrap two-col">
    <h2>Before your visit</h2>
    ${promises(P.newPatients.sections)}
  </div>
</section>`),

    make("locations/", {
      title: `Locations and hours | ${b.name}`,
      description: P.locations.description || `Addresses, hours, parking and access for ${b.name}.`,
      image: P.locations.photo.image
    }, ({ base }) => `<section class="wrap lead-split">
  <div>
    <h1>${esc(P.locations.title)}</h1>
    <p class="lede">${esc(P.locations.closed)}</p>
  </div>
  <div class="shot">${img(base, P.locations.photo.image, P.locations.photo.alt, { sizes: "(min-width: 900px) 50vw, 100vw", eager: true })}</div>
</section>
<div class="wrap offices">
  ${d.locations.map((l, i) => `<section>
    <h2>${esc(l.name)}</h2>
    <p>${esc(l.address)}<br>${tel(l)}</p>
    ${hoursList(l.hours)}
    ${promises(P.locations.details[i])}
    <p><a class="text-link" href="${mapLink(`${b.name}, ${l.address}`)}">Directions to the ${esc(l.name)}</a></p>
  </section>`).join("\n  ")}
</div>`),

    make("book/", {
      title: `Book a visit | ${b.name}`,
      description: d.book.text
    }, () => `${title(P.book.title, esc(d.book.text))}
<section class="wrap two-col even">
  ${d.locations.map((l) => `<div class="call-office">
    <h2>${esc(l.name)}</h2>
    <p><a class="btn btn-primary btn-lg" href="tel:${l.phoneHref}">Call ${esc(l.phone)}</a></p>
    ${hoursList(l.hours)}
  </div>`).join("\n  ")}
</section>
${d.demo || d.mockup || (d.preview && !d.book.url) ? `<p class="wrap after-call">On the finished site, a button here opens the practice's own online booking system or patient portal.</p>` : d.book.url ? `<p class="wrap after-call"><a class="text-link" href="${esc(d.book.url)}">${esc(d.book.label)}</a></p>` : ""}
<section class="section section-tint opens">
  <div class="wrap two-col">
    <h2>${esc(P.book.otherTitle)}</h2>
    ${promises(P.book.other)}
  </div>
</section>`),

    make("accessibility/", {
      title: `Accessibility | ${b.name}`,
      description: "How this website is built to work for everyone, and how to tell us about a problem."
    }, () => `${title(P.accessibility.title, `${esc(P.accessibility.help)} ${tel(b)}`)}
<div class="wrap people">
  ${P.accessibility.sections.map(([h, items]) => `<section class="statement">
    <h2>${esc(h)}</h2>
    ${items.length > 1 ? list(items) : `<p>${esc(items[0])}</p>`}
  </section>`).join("\n  ")}
</div>`)
  ];
}
