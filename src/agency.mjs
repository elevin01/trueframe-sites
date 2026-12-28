// The agency's own offer page (site root).
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// One offer page per kind of client. Contractors are the site root; the others live at /<path>/.
export const AUDIENCES = [
  {
    path: "",
    link: "Remodelers, roofers and HVAC companies",
    demoSlug: "kestrel-home-remodeling",
    demoKind: "remodeler",
    title: "Websites for remodelers, roofers and HVAC companies",
    who: "home-improvement contractors",
    headline: "Websites that get contractors more calls.",
    forWhom: "For remodelers, roofers and HVAC companies.",
    rush: "launch before the spring rush",
    included: [
      ["Up to 8 pages", "Home, services, about, service areas and contact."],
      ["Copy written for you", "From one 30-minute call."],
      ["Estimate form", "Requests go straight to your inbox."],
      ["Built for phones", "Click-to-call on every page."],
      ["Local search basics", "Service-area pages and Google profile check."],
      ["Setup included", "Domain, hosting, SSL and analytics."]
    ],
    faqs: [["What do you need from me?", "One call, your logo and some job photos. Phone photos are fine."]]
  },
  {
    path: "restaurants",
    link: "Restaurants, cafes and bars",
    demoSlug: "trattoria-ondina",
    demoKind: "restaurant",
    title: "Websites for restaurants, cafes and bars",
    who: "independent restaurants",
    headline: "A restaurant website with the menu up front.",
    forWhom: "For independent restaurants, cafes and bars.",
    rush: "launch before spring",
    included: [
      ["Up to 8 pages", "Home, menu, private parties, about and contact."],
      ["A menu people can read", "Typed onto the page, so nobody has to pinch and zoom a PDF."],
      ["Your ordering and booking links", "Toast, Resy, OpenTable, DoorDash or a phone number."],
      ["Built for phones", "Hours, directions and click-to-call on every page."],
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
    link: "Inns, motels and small hotels",
    demoSlug: "alder-post-inn",
    demoKind: "inn",
    title: "Websites for inns, motels and small hotels",
    who: "independent inns, motels and hotels",
    headline: "Give guests a reason to book with you directly.",
    forWhom: "For independent inns, motels and small hotels.",
    rush: "launch before the summer season",
    included: [
      ["Up to 8 pages", "Home, rooms, location, about, policies and contact."],
      ["Every room type shown", "Photos, beds and what is included."],
      ["Your booking engine connected", "Check-dates buttons on every page. If you don't have one, we help you pick it."],
      ["Built for phones", "Click-to-call and directions on every page."],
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
    link: "Medical and dental practices",
    demoSlug: "larch-street-family-medicine",
    demoKind: "family practice",
    title: "Accessible websites for medical and dental practices",
    who: "medical and dental practices",
    headline: "A practice website every patient can use.",
    forWhom: "For independent medical and dental practices.",
    // Overrides agency.json for this page only. The winter special does not apply here.
    offer: { price: "$6,000", special: null },
    turnaround: "live about four weeks after we have your content",
    priceNote: "This includes an accessibility audit by an outside specialist and the fixes it calls for on the pages we build. Half to start, half at launch.",
    rule: {
      title: "The federal deadline",
      text: "Health care providers that receive federal health funding must bring their websites up to an accessibility standard called WCAG 2.1 AA.",
      dates: [["15 or more employees", "May 11, 2027"], ["Fewer than 15 employees", "May 10, 2028"]],
      source: ["Read the HHS announcement", "https://www.hhs.gov/press-room/hhs-extends-mobile-and-web-accessibility-deadline.html"]
    },
    callAbout: "30 minutes about your practice and the systems you use.",
    reviewStep: ["Build and audit", "Check a preview link while an outside specialist tests the pages. We fix what they find."],
    included: [
      ["Up to 10 pages", "Home, services, providers, locations, insurance and patient information."],
      ["Built to WCAG 2.1 AA", "Readable contrast, clear labels, and every page usable with a keyboard."],
      ["An outside audit", "A specialist tests the site by hand, and you keep the written report."],
      ["Patient information as web pages", "Visit instructions and policies that are now PDFs become pages people can read on a phone."],
      ["Your portal and booking linked", "We link to the systems you already use. We never collect or store patient information."],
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

export function renderAgency(agency, demos, v = AUDIENCES[0]) {
  const a = { ...agency, ...v.offer };
  const turnaround = v.turnaround || "live in about a week";
  const base = v.path ? "../" : "";
  const demo = demos.find((d) => d.slug === v.demoSlug);
  const others = AUDIENCES.filter((o) => o !== v);
  const mail = (subject) => `mailto:${a.email}?subject=${encodeURIComponent(subject)}`;
  const reviewStep = v.reviewStep || ["Review", "Check a preview link and ask for changes."];
  const faqs = [
    ["Do I own the website?", "Yes: the domain, content and code."],
    ...v.faqs,
    ["How do I pay?", "Half to start, half at launch. No long contract."],
    ["What does the care plan cover?", "Hosting, updates, backups and an hour of edits a month. Cancel any time."]
  ];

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
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="${base}agency.css">
</head>
<body>
<header class="top">
  <div class="wrap top-row">
    <a class="logo" href="${base || "./"}"><span class="mark" aria-hidden="true"></span>${esc(a.name)}</a>
    <nav aria-label="Main"><a href="#included">What you get</a><a href="#price">Price</a></nav>
    <a class="btn" href="#mockup">Get a free mockup</a>
  </div>
</header>

<main>
<section class="hero wrap">
<div class="hero-text">
  <h1>${esc(v.headline)}</h1>
  <p class="lede">${esc(v.forWhom)} ${esc(a.price)} fixed, ${esc(turnaround)}.</p>
  ${a.special ? `<p class="special-note"><strong>${esc(a.special.name)}:</strong> ${esc(a.special.price)} if you book by ${esc(a.special.deadline)}.</p>` : ""}
  <div class="actions">
    <a class="btn btn-lg" href="#mockup">Get a free homepage mockup</a>
    <a class="link" href="${base}demo/${demo.slug}/">See a finished demo site</a>
  </div>
</div>
<div class="hero-demo">
  <a class="frame" href="${base}demo/${demo.slug}/">
    <div class="frame-bar"><span></span><span></span><span></span><em>Demo site</em></div>
    <img src="${base}img/${demo.hero.image}-1200.jpg" srcset="${base}img/${demo.hero.image}-640.jpg 640w, ${base}img/${demo.hero.image}-1200.jpg 1200w, ${base}img/${demo.hero.image}-1920.jpg 1920w" sizes="(min-width:1180px) 1100px, 100vw" alt="Homepage of the ${esc(demo.business.name)} demo site" width="1200" height="675">
    <div class="frame-copy"><strong>${esc(demo.business.name)}</strong><span>${esc(demo.hero.headline)}</span></div>
  </a>
  <p class="caption">A demo for a fictional ${esc(v.demoKind)}. Try it on your phone.</p>
</div>
</section>

${v.rule ? `<section id="deadline" class="section wrap rule">
  <div>
    <h2>${esc(v.rule.title)}</h2>
    <p>${esc(v.rule.text)}</p>
    <a class="link" href="${v.rule.source[1]}">${esc(v.rule.source[0])}</a>
  </div>
  <dl>
    ${v.rule.dates.map(([who, date]) => `<div><dt>${esc(who)}</dt><dd>${esc(date)}</dd></div>`).join("\n    ")}
  </dl>
</section>

` : ""}<section id="included" class="section wrap">
  <h2>What you get</h2>
  <dl class="included">
    ${v.included.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("\n    ")}
  </dl>
</section>

<section class="section band">
  <div class="wrap">
    <h2>How it works</h2>
    <ol class="steps">
      <li><h3>Free mockup</h3><p>See your new homepage before you pay.</p></li>
      <li><h3>One call</h3><p>${esc(v.callAbout || "30 minutes about your business.")}</p></li>
      <li><h3>${esc(reviewStep[0])}</h3><p>${esc(reviewStep[1])}</p></li>
      <li><h3>Launch</h3><p>We connect your domain and go live.</p></li>
    </ol>
  </div>
</section>

<section id="price" class="section wrap price">
  <div class="price-main">
    ${a.special ? `<h2>${esc(a.special.name)}</h2>
    <p class="amount">${esc(a.special.price)}</p>
    <p>Book by ${esc(a.special.deadline)} and ${esc(v.rush)}. Limited to ${esc(a.special.spots)} projects. After that the price is ${esc(a.price)}.</p>` : `<h2>One fixed price</h2>
    <p class="amount">${esc(a.price)}</p>
    <p>${esc(v.priceNote || "Half to start, half at launch.")}</p>`}
    <a class="btn btn-lg" href="#mockup">Get a free mockup first</a>
  </div>
  <div class="price-side">
    <h3>Optional care plan, ${esc(a.carePrice)} a month</h3>
    <p>Hosting, updates and monthly edits. Cancel any time.</p>
  </div>
</section>

<section id="faq" class="section wrap faq">
  <h2>Questions</h2>
  <div>
  ${faqs.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join("\n  ")}
  </div>
</section>

<section class="section wrap also">
  <h2>We also build for</h2>
  <ul>
    ${others.map((o) => `<li><a href="${base}${o.path ? `${o.path}/` : base ? "" : "./"}">${esc(o.link)}</a></li>`).join("\n    ")}
  </ul>
</section>

<section id="mockup" class="section cta">
  <div class="wrap">
    <h2>Want to see your own homepage first?</h2>
    <p>Send us your business name. We'll send a free mockup within two business days.</p>
    <a class="btn btn-lg btn-invert" href="${mail("Free homepage mockup")}">Email ${esc(a.email)}</a>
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
