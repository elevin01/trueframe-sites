// The agency's own offer page (site root).
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function renderAgency(a, demos) {
  const demo = demos.find((d) => d.slug === a.demoSlug) || demos[0];
  const mail = (subject) => `mailto:${a.email}?subject=${encodeURIComponent(subject)}`;
  const included = [
    ["Up to 8 pages", "Home, services, about, service areas and contact."],
    ["Copy written for you", "From one 30-minute call."],
    ["Estimate form", "Requests go straight to your inbox."],
    ["Built for phones", "Click-to-call on every page."],
    ["Local search basics", "Service-area pages and Google profile check."],
    ["Setup included", "Domain, hosting, SSL and analytics."]
  ];
  const faqs = [
    ["Do I own the website?", "Yes: the domain, content and code."],
    ["What do you need from me?", "One call, your logo and some job photos. Phone photos are fine."],
    ["How do I pay?", "Half to start, half at launch. No long contract."],
    ["What does the care plan cover?", "Hosting, updates, backups and an hour of edits a month. Cancel any time."]
  ];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(a.name)} | Websites for remodelers, roofers and HVAC companies</title>
<meta name="description" content="Fixed-price websites for home-improvement contractors. ${esc(a.price)}, written for you, built for phones, live in about a week.">
<meta property="og:title" content="${esc(a.name)}">
<meta property="og:description" content="Fixed-price websites for home-improvement contractors.">
<meta property="og:image" content="img/hero-1200.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="agency.css">
</head>
<body>
<header class="top">
  <div class="wrap top-row">
    <a class="logo" href="./"><span class="mark" aria-hidden="true"></span>${esc(a.name)}</a>
    <nav aria-label="Main"><a href="#included">What you get</a><a href="#price">Price</a></nav>
    <a class="btn" href="#mockup">Get a free mockup</a>
  </div>
</header>

<main>
<section class="hero wrap">
<div class="hero-text">
  <h1>Websites that get contractors more calls.</h1>
  <p class="lede">For remodelers, roofers and HVAC companies. ${esc(a.price)} fixed, live in about a week.</p>
  ${a.special ? `<p class="special-note"><strong>${esc(a.special.name)}:</strong> ${esc(a.special.price)} if you book by ${esc(a.special.deadline)}.</p>` : ""}
  <div class="actions">
    <a class="btn btn-lg" href="#mockup">Get a free homepage mockup</a>
    <a class="link" href="demo/${demo.slug}/">See a finished demo site</a>
  </div>
</div>
<div class="hero-demo">
  <a class="frame" href="demo/${demo.slug}/" aria-label="Open the ${esc(demo.business.name)} demo site">
    <div class="frame-bar"><span></span><span></span><span></span><em>Demo site</em></div>
    <img src="img/hero-1200.jpg" srcset="img/hero-640.jpg 640w, img/hero-1200.jpg 1200w, img/hero-1920.jpg 1920w" sizes="(min-width:1180px) 1100px, 100vw" alt="Homepage of the ${esc(demo.business.name)} demo site" width="1200" height="675">
    <div class="frame-copy"><strong>${esc(demo.business.name)}</strong><span>${esc(demo.hero.headline)}</span></div>
  </a>
  <p class="caption">A demo for a fictional remodeler. Try it on your phone.</p>
</div>
</section>

<section id="included" class="section wrap">
  <h2>What you get</h2>
  <dl class="included">
    ${included.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("\n    ")}
  </dl>
</section>

<section class="section band">
  <div class="wrap">
    <h2>How it works</h2>
    <ol class="steps">
      <li><h3>Free mockup</h3><p>See your new homepage before you pay.</p></li>
      <li><h3>One call</h3><p>30 minutes about your business.</p></li>
      <li><h3>Review</h3><p>Check a preview link and ask for changes.</p></li>
      <li><h3>Launch</h3><p>We connect your domain and go live.</p></li>
    </ol>
  </div>
</section>

<section id="price" class="section wrap price">
  <div class="price-main">
    ${a.special ? `<h2>${esc(a.special.name)}</h2>
    <p class="amount">${esc(a.special.price)}</p>
    <p>Book by ${esc(a.special.deadline)} and launch before the spring rush. Limited to ${esc(a.special.spots)} projects. After that the price is ${esc(a.price)}.</p>` : `<h2>One fixed price</h2>
    <p class="amount">${esc(a.price)}</p>
    <p>Half to start, half at launch.</p>`}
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
