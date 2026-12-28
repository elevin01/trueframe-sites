// The agency's own offer page (site root).
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// One offer page per kind of client. Contractors are the site root; the others live at /<path>/.
export const AUDIENCES = [
  {
    path: "",
    link: "Contractors",
    demoSlug: "kestrel-home-remodeling",
    demoKind: "remodeler",
    title: "Websites for remodelers, roofers and HVAC companies",
    who: "home-improvement contractors",
    headline: "Websites that get contractors more calls.",
    included: [
      ["Up to 8 pages", "Home, services, about, service areas and contact."],
      ["Copy written for you", "From one 30-minute call."],
      ["Estimate form", "Requests go to your inbox."],
      ["Click-to-call on every page"],
      ["Local search basics", "Your service areas on the site and a Google profile check."],
      ["Setup included", "Domain, hosting, SSL and analytics."]
    ],
    faqs: [["What do you need from me?", "One call, your logo and some job photos. Phone photos are fine."]]
  },
  {
    path: "restaurants",
    link: "Restaurants",
    demoSlug: "trattoria-ondina",
    demoKind: "restaurant",
    title: "Websites for restaurants, cafes and bars",
    who: "independent restaurants",
    headline: "A restaurant website with the menu up front.",
    included: [
      ["Up to 8 pages", "Home, menu, private parties, about and contact."],
      ["A menu people can read on a phone", "No PDF to pinch and zoom."],
      ["Your ordering and booking links", "Toast, Resy, OpenTable or DoorDash."],
      ["Hours, directions and click-to-call on every page"],
      ["Local search basics", "Menu and hours set up for Google, plus a profile check."],
      ["Setup included", "Domain, hosting, SSL and analytics."]
    ],
    faqs: [
      ["What do you need from me?", "One call, your current menu and some photos. Phone photos are fine."],
      ["Who updates the menu?", "We do, as part of the care plan. Email us the change."],
      ["Do you charge a fee on orders?", "No. Your ordering service's own fees still apply."]
    ]
  },
  {
    path: "hotels",
    link: "Hotels",
    demoSlug: "alder-post-inn",
    demoKind: "inn",
    title: "Websites for inns, motels and small hotels",
    who: "independent inns, motels and hotels",
    headline: "Give guests a reason to book with you directly.",
    included: [
      ["Up to 8 pages", "Home, rooms, location, about, policies and contact."],
      ["Every room type shown", "Photos, beds and what is included."],
      ["Your booking engine connected", "If you don't have one, we help you pick it."],
      ["Directions and click-to-call on every page"],
      ["Local search basics", "Page titles for your town and a Google profile check."],
      ["Setup included", "Domain, hosting, SSL and analytics."]
    ],
    faqs: [
      ["What do you need from me?", "One call, your room list and some photos. Phone photos are fine."],
      ["Do you charge a commission on bookings?", "No. Your booking engine's own fees still apply."]
    ]
  },
  {
    path: "medical",
    link: "Medical",
    demoSlug: "larch-street-family-medicine",
    demoKind: "family practice",
    title: "Accessible websites for medical and dental practices",
    who: "medical and dental practices",
    headline: "A practice website every patient can use.",
    // Overrides agency.json for this page only. The winter special does not apply here.
    offer: { price: "$6,000", special: null },
    turnaround: "live about four weeks after we have your content",
    priceNote: "Includes an accessibility audit by an outside specialist and the fixes it calls for on the pages we build. Half to start, half at launch.",
    rule: {
      title: "The federal deadline",
      text: "Health care providers that receive federal health funding must meet an accessibility standard called WCAG 2.1 AA.",
      dates: [["15 or more employees", "May 11, 2027"], ["Fewer than 15 employees", "May 10, 2028"]],
      source: ["Read the HHS announcement", "https://www.hhs.gov/press-room/hhs-extends-mobile-and-web-accessibility-deadline.html"]
    },
    callAbout: "30 minutes about your practice and the systems you use.",
    reviewStep: ["Build and audit", "An outside specialist tests the pages while you check a preview."],
    included: [
      ["Up to 10 pages", "Home, services, providers, locations, insurance and patient information."],
      ["Built to WCAG 2.1 AA", "Readable contrast, clear labels, and every page usable with a keyboard."],
      ["An outside audit", "A specialist tests the site by hand, and you keep the written report."],
      ["Patient information as web pages", "Instructions and policies that are now PDFs become pages."],
      ["Your portal and booking linked", "We never collect or store patient information."],
      ["Setup included", "Domain, hosting, SSL and page titles for local search."]
    ],
    faqs: [
      ["Will this make us legally compliant?", "We can't promise that, and we are not lawyers. We build and test your website to the standard. Your patient portal, booking tool and online forms count too, so we give you a list of questions for those companies."],
      ["Does the rule apply to us?", "It covers practices that receive federal health funding, such as Medicaid payments. Ask your attorney or compliance adviser to confirm for your practice."],
      ["Do you use an accessibility widget?", "No. We build the pages correctly instead of adding a tool on top."],
      ["What do you need from us?", "One call, your provider and location details, and any photos you have."]
    ]
  }
];

// The photo of a demo. "carry" plus a shared view-transition-name lets it grow into the demo's own opening photo.
const shot = (base, demo, sizes, eager) => {
  const src = (w) => `${base}img/${demo.hero.image}-${w}.jpg`;
  return `<div class="shot carry" style="view-transition-name:shot-${demo.slug}"><img src="${src(1200)}" srcset="${src(640)} 640w, ${src(1200)} 1200w, ${src(1920)} 1920w" sizes="${sizes}" alt="" ${eager ? 'fetchpriority="high" decoding="sync"' : 'loading="lazy"'} width="1200" height="675"></div>`;
};

const article = (word) => (/^[aeiou]/i.test(word) ? "an" : "a");

export function renderAgency(agency, demos, v = AUDIENCES[0]) {
  const a = { ...agency, ...v.offer };
  const turnaround = v.turnaround || "live in about a week";
  const base = v.path ? "../" : "";
  const home = base || "./";
  const demoOf = (o) => demos.find((d) => d.slug === o.demoSlug);
  const demo = demoOf(v);
  const others = AUDIENCES.filter((o) => o !== v);
  const mail = (subject) => `mailto:${a.email}?subject=${encodeURIComponent(subject)}`;
  const reviewStep = v.reviewStep || ["Review", "Check a preview link and ask for changes."];
  const faqs = [["Do I own the website?", "Yes: the domain, content and code."], ...v.faqs];
  const deal = a.special
    ? [`${a.special.price} if you book by ${a.special.deadline}.`, `${a.price} after that. It goes ${turnaround}.`]
    : [`${a.price}, fixed.`, `It goes ${turnaround}.`];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(a.name)} | ${esc(v.title)}</title>
<meta name="description" content="Fixed-price websites for ${esc(v.who)}. ${esc(a.price)}, written for you, built for phones, ${turnaround}.">
<meta property="og:title" content="${esc(a.name)}">
<meta property="og:description" content="Fixed-price websites for ${esc(v.who)}.">
<meta property="og:image" content="${base}img/${demo.hero.image}-1200.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400..700&display=swap">
<link rel="stylesheet" href="${base}foundation.css">
<link rel="stylesheet" href="${base}agency.css">
<script type="speculationrules">{"prerender":[{"where":{"selector_matches":".frame, .top nav a"},"eagerness":"moderate"}]}</script>
</head>
<body>
<header class="top">
  <div class="wrap top-row">
    <a class="logo" href="${home}"><span class="mark" aria-hidden="true"></span>${esc(a.name)}</a>
    <nav aria-label="Websites for">
      ${AUDIENCES.map((o) => `<a href="${o.path ? `${base}${o.path}/` : home}"${o === v ? ' aria-current="page"' : ""}>${esc(o.link)}</a>`).join("\n      ")}
    </nav>
    <a class="btn" href="#mockup">Get a free mockup</a>
  </div>
</header>

<main>
<section class="hero wrap">
  <h1>${esc(v.headline)}</h1>
  <div class="hero-grid">
    <div class="offer">
      <div>
        <p class="deal">${esc(deal[0])}</p>
        <p class="soft">${esc(deal[1])}</p>
      </div>
      <a class="btn btn-lg" href="#mockup">Get a free mockup</a>
    </div>
    <a class="frame" href="${base}demo/${demo.slug}/">
      ${shot(base, demo, "(min-width:820px) 66vw, 100vw", true)}
      <span class="frame-label"><strong>Open the demo site</strong><span class="soft">Made for ${article(v.demoKind)} ${esc(v.demoKind)} we invented</span></span>
    </a>
  </div>
</section>

${v.rule ? `<section id="deadline" class="section wrap pair rule">
  <h2>${esc(v.rule.title)}</h2>
  <div>
    <p class="text">${esc(v.rule.text)}</p>
    <a class="link" href="${v.rule.source[1]}">${esc(v.rule.source[0])}</a>
    <dl class="dates">
      ${v.rule.dates.map(([who, date]) => `<div><dt>${esc(who)}</dt><dd>${esc(date)}</dd></div>`).join("\n      ")}
    </dl>
  </div>
</section>

` : ""}<section id="included" class="section wrap pair">
  <h2>What you get</h2>
  <ul class="rows">
    ${v.included.map(([t, d]) => `<li><h3>${esc(t)}</h3>${d ? `<p>${esc(d)}</p>` : ""}</li>`).join("\n    ")}
  </ul>
</section>

<section id="price" class="section dark opens">
  <div class="wrap price">
    <div class="price-lead">
      <h2>${esc(a.special ? a.special.name : "One fixed price")}</h2>
      <p class="amount">${esc(a.special ? a.special.price : a.price)}</p>
    </div>
    <div>
      <p class="terms">${esc(a.special
        ? `For ${a.special.spots} projects booked by ${a.special.deadline}, then ${a.price}. Half to start, half at launch.`
        : v.priceNote || "Half to start, half at launch.")}</p>
      <a class="btn btn-lg btn-invert" href="#mockup">Get a free mockup first</a>
    </div>
    <div class="price-side">
      <h3>Optional care plan, ${esc(a.carePrice)} a month</h3>
      <p class="soft">Hosting, updates, backups and an hour of edits a month. Cancel any time.</p>
    </div>
  </div>
</section>

<section class="section wrap pair">
  <h2>How it works</h2>
  <ol class="steps">
    <li><h3>Free mockup</h3><p>See your new homepage before you pay.</p></li>
    <li><h3>One call</h3><p>${esc(v.callAbout || "30 minutes about your business.")}</p></li>
    <li><h3>${esc(reviewStep[0])}</h3><p>${esc(reviewStep[1])}</p></li>
    <li><h3>Launch</h3><p>We connect your domain and go live.</p></li>
  </ol>
</section>

<section id="faq" class="section wrap pair faq" style="padding-top:0">
  <h2>Questions</h2>
  <div>
  ${faqs.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join("\n  ")}
  </div>
</section>

<section class="section wrap demos-section">
  <h2>We also build for</h2>
  <ul class="demos">
    ${others.map((o) => `<li><a class="frame" href="${o.path ? `${base}${o.path}/` : home}">${shot(base, demoOf(o), "(min-width:820px) 33vw, 100vw")}<span class="frame-label"><strong>${esc(o.link)}</strong></span></a></li>`).join("\n    ")}
  </ul>
</section>

<section id="mockup" class="section cta opens">
  <div class="wrap cta-row">
    <h2>See your new homepage before you pay.</h2>
    <div>
      <p>Send us your business name. We'll send a free mockup within two business days.</p>
      <a class="btn btn-lg btn-invert" href="${mail("Free homepage mockup")}">${esc(a.email)}</a>
    </div>
  </div>
</section>
</main>

<footer class="foot wrap">
  <p>${esc(a.legal || a.name)}</p>
</footer>
</body>
</html>
`;
}
