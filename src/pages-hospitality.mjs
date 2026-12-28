// Inner pages of a multi-page restaurant or inn site. They exist only when there is a sites/pages/<slug>.json file.
//   restaurant: menu, private parties, about, hours and location, reserve
//   inn:        rooms, one page per room, breakfast, area, book
import { esc, img, hoursList, mapLink, page } from "./shell.mjs";
import { KINDS, bookingForm, bookingScript } from "./hospitality.mjs";
import { PREFILL, sharedBase, carry, facts, photo, promises, footerLinks } from "./parts.mjs";

const NAV = {
  restaurant: [["menu/", "Menu"], ["private-parties/", "Private parties"], ["about/", "About"], ["visit/", "Hours and location"]],
  hotel: [["rooms/", "Rooms"], ["breakfast/", "Breakfast"], ["area/", "Around Rhinebeck"]]
};
// Pages a business may not need. Each exists only when its part of the pages file does.
const PART = { "private-parties/": "parties", "about/": "about", "visit/": "visit", "breakfast/": "breakfast", "area/": "area" };
const BOOK = { restaurant: "reserve/", hotel: "book/" };

export function hospitalitySite(d, { root = "", current = "" }) {
  const b = d.business;
  const hotel = d.kind === "hotel";
  const phone = `<a href="tel:${b.phoneHref}">${esc(b.phone)}</a>`;
  if (!d.pages) {
    return {
      nav: [
        ...(d.menu ? [{ href: "#menu", label: d.menuNav || "Menu" }] : []),
        ...(d.rooms ? [{ href: "#rooms", label: "Rooms" }] : []),
        ...(d.feature ? [{ href: "#feature", label: d.feature.nav }] : []),
        { href: "#visit", label: hotel ? "Location" : "Hours and location" }
      ],
      footer: `    <div>
      <p class="brand">${esc(b.name)}</p>
      <p>${esc(b.address)}</p>
    </div>
    <p>${phone}</p>`
    };
  }
  const nav = NAV[d.kind].filter(([p]) => !PART[p] || d.pages[PART[p]]).map(([p, label], i) => ({ href: root + p, label: p === "area/" ? d.pages.area.title : label, current: p === current, key: i === 0 }));
  return {
    nav,
    footer: `    <div>
      <p class="brand">${esc(b.name)}</p>
      <p>${esc(b.address)}<br><a href="${mapLink(`${b.name}, ${b.address}`)}">Get directions</a></p>
      <p>${phone}</p>
    </div>
    ${footerLinks([...nav, ...(d.ordering ? [{ href: esc(d.ordering.url), label: d.ordering.label }] : []), d.booking && !hotel ? { href: esc(d.booking.url), label: d.booking.label } : { href: root + BOOK[d.kind], label: KINDS[d.kind].cta, current: current === BOOK[d.kind] }])}
    ${b.hours ? hoursList(b.hours) : b.checkTimes ? `<p>${b.checkTimes.map(esc).join("<br>")}</p>` : ""}`
  };
}

const dishes = (items) =>
  `<ul>${items.map((i) => `<li><div><strong>${esc(i.name)}</strong>${i.text ? `<span>${esc(i.text)}</span>` : ""}</div><b>${esc(i.price)}</b></li>`).join("")}</ul>`;

const plainMenu = (rows) =>
  `<dl class="courses">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;

const slugify = (s) => s.toLowerCase().replace(/[^a-z]+/g, "-");

export function hospitalityPages(d, { agency }) {
  const P = d.pages;
  const b = d.business;
  const hotel = d.kind === "hotel";
  const book = BOOK[d.kind];
  const cta = d.cta || KINDS[d.kind].cta;
  const bookHref = (root) => (d.booking ? esc(d.booking.url) : root + book);
  const map = mapLink(`${b.name}, ${b.address}`);
  const call = `<a href="tel:${b.phoneHref}">${esc(b.phone)}</a>`;

  const make = (path, p, body) => {
    const root = "../".repeat(path.split("/").length - 1);
    const base = sharedBase(d, root);
    const top = `${path.split("/")[0]}/`;
    const site = hospitalitySite(d, { root, current: top });
    return {
      path,
      html: page(d, { base, root, path, agency }, {
        ...p,
        nav: site.nav.map((n) => (n.current && path !== top ? { ...n, current: false } : n)),
        footer: site.footer,
        cta: { href: d.booking ? bookHref(root) : top === book ? "#book" : root + book, label: cta },
        body: body({ root, base })
      })
    };
  };

  const ask = (root, title) => `<section class="section-ink band">
  <div class="wrap band-row">
    <h2>${esc(title)}</h2>
    <div class="hero-actions">
      <a class="btn btn-invert btn-lg" href="${bookHref(root)}">${esc(cta)}</a>
      <a class="btn btn-ghost btn-lg" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a>
    </div>
  </div>
</section>`;

  // Leaves out the optional pages this business has no content for.
  const some = (part, build) => (P[part] ? [build()] : []);

  if (!hotel) {
    const f = d.feature;
    return [
      make("menu/", {
        title: `Menu | ${b.name}`,
        description: P.menu.description || `The menu at ${b.name} in ${b.city}, with prices.`,
        image: P.menu.photo.image
      }, ({ base, root }) => `<section class="wrap title-row">
  <h1>${esc(P.menu.title)}</h1>
  <p class="lede">${esc(d.menuNote)}</p>
</section>
<nav class="jump jump-stick" aria-label="Menu sections"><div class="wrap">
  ${P.menu.sections.map((s) => `<a href="#${slugify(s.section)}">${esc(s.section)}</a>`).join("\n  ")}
</div></nav>
<div class="wrap card">
  <div class="menu menu-one">
  ${P.menu.sections.map((s) => `<section class="menu-part" id="${slugify(s.section)}"><h2>${esc(s.section)}</h2>${s.note ? `<p>${esc(s.note)}</p>` : ""}${dishes(s.items)}</section>`).join("\n  ")}
  </div>
  <div class="card-photos">
    ${photo(base, P.menu.photo, "(min-width: 900px) 40vw, 100vw")}
    ${(d.photos || []).map((p) => photo(base, p, "(min-width: 900px) 40vw, 100vw")).join("\n    ")}
  </div>
</div>
${ask(root, P.ask)}`),

      ...some("parties", () => make("private-parties/", {
        title: `Private parties | ${b.name}`,
        description: f.text,
        image: f.image,
        script: bookingScript(d)
      }, ({ base }) => `<div class="lead-photo">${carry(d, "party", img(base, f.image, f.alt, { eager: true }))}</div>
<div class="wrap detail-head">
  <div>
    <h1>${esc(f.title)}</h1>
    <p class="lede">${esc(f.text)}</p>
  </div>
  ${facts(P.parties.facts)}
</div>
<section class="section wrap two-col">
  <h2>${esc(P.parties.menuTitle)}</h2>
  ${plainMenu(P.parties.menu)}
</section>
<section class="section section-tint opens">
  <div class="wrap estimate">
    <div>
      <h2>${esc(P.parties.formTitle)}</h2>
      <p>${esc(P.parties.formText)} Or call ${call}.</p>
    </div>
    ${bookingForm(d, { groups: true, submit: "Ask about this date" })}
  </div>
</section>`)),

      ...some("about", () => make("about/", {
        title: `About | ${b.name}`,
        description: P.about.story[0],
        image: P.about.photo.image
      }, ({ base, root }) => `<section class="wrap lead-split">
  <div>
    <h1>${esc(P.about.title)}</h1>
    ${P.about.story.map((x, i) => `<p${i ? "" : ' class="lede"'}>${esc(x)}</p>`).join("\n    ")}
  </div>
  <div class="shot">${img(base, P.about.photo.image, P.about.photo.alt, { sizes: "(min-width: 900px) 50vw, 100vw", eager: true })}</div>
</section>
<section class="wide-photo">
  <div class="shot opens">${img(base, P.about.photo2.image, P.about.photo2.alt)}</div>
  <div class="wrap two-col"><h2>${esc(P.about.barTitle)}</h2><p class="lede">${esc(P.about.barText)}</p></div>
</section>
${ask(root, P.ask)}`)),

      ...some("visit", () => make("visit/", {
        title: `Hours and location | ${b.name}`,
        description: P.visit.description || `Hours, address and directions for ${b.name} in ${b.city}.`
      }, ({ base }) => `<section class="wrap title-row">
  <h1>${esc(P.visit.title)}</h1>
  <p class="lede"><strong>${esc(b.address)}</strong><br>${call}</p>
</section>
<section class="wrap two-col even">
  <div>
    <h2 class="vh">Hours</h2>
    ${hoursList(b.hours)}
    <p class="links"><a class="btn btn-primary" href="${bookHref("../")}">${esc(cta)}</a><a class="text-link" href="${map}">Get directions</a></p>
  </div>
  <div class="shot frame-43">${img(base, d.hero.image, d.hero.alt, { sizes: "(min-width: 900px) 50vw, 100vw", eager: true })}</div>
</section>
<section class="section wrap">
  <h2 class="vh">Getting here</h2>
  ${promises(P.visit.info)}
</section>`)),

      ...(d.booking ? [] : [make("reserve/", {
        title: `Reserve a table | ${b.name}`,
        description: `Ask for a table at ${b.name} in ${b.city}.`,
        script: bookingScript(d)
      }, () => `<section class="wrap estimate form-page" id="book">
  <div>
    <h1>${esc(P.reserve.title)}</h1>
    <p class="lede">${esc(P.reserve.text)}${P.parties ? ' For more than 8 people, see <a href="../private-parties/">private parties</a>.' : ""}</p>
    ${hoursList(b.hours)}
    <p>Or call ${call}.</p>
  </div>
  ${bookingForm(d)}
</section>`)])
    ];
  }

  const rooms = P.rooms.items.map((r, i) => ({ ...d.rooms[i], ...r }));
  const f = d.feature;
  return [
    make("rooms/", {
      title: `Rooms | ${b.name}`,
      description: `${rooms.map((r) => r.name).join(", ")} at ${b.name} in ${b.city}, ${b.state}.`,
      image: rooms[0].image
    }, ({ base }) => `<section class="wrap title-row">
  <h1>${esc(P.rooms.title)}</h1>
  <p class="lede">${esc(P.rooms.lede)}</p>
</section>
<div class="wrap room-table">
  ${rooms.map((r, i) => `<section class="room-row">
    <a href="${r.slug}/" tabindex="-1" aria-hidden="true">${carry(d, r.slug, img(base, r.image, "", { sizes: "(min-width: 900px) 50vw, 100vw", eager: i === 0 }))}</a>
    <div>
      <h2>${esc(r.name)}</h2>
      <p class="rate">${esc(r.rate)}</p>
      ${facts(r.facts.slice(0, 3))}
      <p class="links"><a class="btn btn-primary" href="${r.slug}/">See the ${esc(r.name.toLowerCase())}</a></p>
    </div>
  </section>`).join("\n  ")}
</div>`),

    ...rooms.map((r, i) => {
      const next = rooms[(i + 1) % rooms.length];
      return make(`rooms/${r.slug}/`, {
        title: `${r.name} | ${b.name}`,
        description: r.text,
        image: r.image
      }, ({ base, root }) => `<div class="lead-photo">${carry(d, r.slug, img(base, r.image, r.name, { eager: true }))}</div>
<div class="wrap detail-head">
  <div>
    <p class="back"><a href="${root}rooms/">All rooms</a></p>
    <h1>${esc(r.name)}</h1>
    <p class="lede">${esc(r.text)}</p>
    <p class="rate">${esc(r.rate)}</p>
    <p class="links"><a class="btn btn-primary btn-lg" href="${d.booking ? bookHref(root) : `${root}${book}?room=${encodeURIComponent(r.name)}`}">Check dates for this room</a></p>
  </div>
  ${facts(r.facts)}
</div>
<section class="wrap two-col even room-more">
  ${photo(base, r.photo)}
  <div>
    <h2>Included</h2>
    <ul class="ticks">${r.included.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    <p>${esc(r.more)}</p>
  </div>
</section>
${rooms.length > 1 ? `<a class="next-job" href="${root}rooms/${next.slug}/">
  <span class="wrap"><span>Next room</span><strong>${esc(next.name)}</strong></span>
  ${carry(d, next.slug, img(base, next.image, ""))}
</a>` : ""}`);
    }),

    ...some("breakfast", () => make("breakfast/", {
      title: `Breakfast | ${b.name}`,
      description: f.text,
      image: f.image
    }, ({ base, root }) => `<div class="lead-photo">${carry(d, "breakfast", img(base, f.image, f.alt, { eager: true }))}</div>
<div class="wrap detail-head">
  <div>
    <h1>${esc(f.title)}</h1>
    <p class="lede">${esc(f.text)}</p>
  </div>
  ${facts(P.breakfast.facts)}
</div>
<section class="wrap two-col even room-more">
  ${photo(base, P.breakfast.photo)}
  <div>
    <h2>${esc(P.breakfast.menuTitle)}</h2>
    ${plainMenu(P.breakfast.menu)}
    <p>${esc(P.breakfast.early)}</p>
  </div>
</section>
${ask(root, P.ask)}`)),

    ...some("area", () => make("area/", {
      title: `${P.area.title} | ${b.name}`,
      description: P.area.lede,
      image: P.area.photo.image
    }, ({ base, root }) => `<section class="wrap lead-split">
  <div>
    <h1>${esc(P.area.title)}</h1>
    <p class="lede">${esc(P.area.lede)}</p>
  </div>
  <div class="shot">${img(base, P.area.photo.image, P.area.photo.alt, { sizes: "(min-width: 900px) 50vw, 100vw", eager: true })}</div>
</section>
${P.area.groups.map(([t, places]) => `<section class="wrap two-col places">
  <h2>${esc(t)}</h2>
  <ul class="service-list">${places.map(([n, x]) => `<li><h3>${esc(n)}</h3><p>${esc(x)}</p></li>`).join("")}</ul>
</section>`).join("\n")}
<section class="section section-tint opens">
  <div class="wrap two-col">
    <div>
      <h2>Getting here</h2>
      <p><strong>${esc(b.address)}</strong><br><a class="text-link" href="${map}">Get directions</a></p>
    </div>
    ${promises(P.area.directions)}
  </div>
</section>
${ask(root, P.ask)}`)),

    make("book/", {
      title: `Check dates | ${b.name}`,
      description: P.book.text,
      script: d.booking ? "" : bookingScript(d) + PREFILL
    }, () => `<section class="wrap estimate form-page" id="book">
  <div>
    <h1>${esc(P.book.title)}</h1>
    <p class="lede">${esc(P.book.text)} Or call ${call}.</p>
  </div>
  ${bookingForm(d)}
</section>
<section class="section section-tint opens">
  <div class="wrap two-col">
    <h2>Good to know</h2>
    ${promises(P.book.policies)}
  </div>
</section>`)
  ];
}
