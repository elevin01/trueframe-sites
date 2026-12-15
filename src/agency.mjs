// The agency's own offer page (site root).
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function renderAgency(a, demos) {
  const demo = demos.find((d) => d.slug === a.demoSlug) || demos[0];
  const mail = (subject) => `mailto:${a.email}?subject=${encodeURIComponent(subject)}`;
  const included = [
    ["Up to 8 pages", "Home, one page for each service you want more of, about, service areas and contact."],
    ["Copy written for you", "We write every page from one 30-minute call about your business. You correct it, you don't write it."],
    ["Estimate requests to your phone", "A short estimate form on every page. Each request lands in your inbox, with text alerts if you want them."],
    ["Built for phones first", "Click-to-call in the header and a call bar at the bottom of every page on mobile, where most homeowners find you."],
    ["Local search basics", "Page titles, service-area pages, business schema and a check of your Google Business Profile."],
    ["Fast pages", "Your job photos resized and compressed, no page builder bloat, so the site loads quickly on a phone signal."],
    ["Setup handled", "Domain connection, hosting, SSL and simple visitor analytics."],
    ["30 days of changes", "Anything you want adjusted in the first month after launch is included."]
  ];
  const faqs = [
    ["Do I own the website?", "Yes. The domain, the content and the code are yours. If you leave the care plan, we hand everything over."],
    ["I already have a website. Do I lose it?", "No. We rebuild it and keep your important page addresses working with redirects, so you don't lose what Google already knows about you."],
    ["What do you need from me?", "One 30-minute call, your logo if you have one, and photos of jobs you're proud of. Phone photos are fine."],
    ["How do I pay?", "Half to start and half when the site goes live. No retainer and no long contract."],
    ["What does the care plan cover?", "Hosting, security updates, backups, up to an hour of edits each month and a short monthly report on calls and estimate requests from the site. It's optional and you can cancel any month."],
    ["Do you only work with one trade?", "We work with remodelers, roofers, HVAC, plumbing and other home-improvement contractors in the US."]
  ];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(a.name)} | Websites for remodelers, roofers and HVAC companies</title>
<meta name="description" content="Fixed-price websites for home-improvement contractors. ${esc(a.price)}, written for you, built for phones, live in about three weeks.">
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
    <nav aria-label="Main"><a href="#included">What you get</a><a href="#price">Price</a><a href="#faq">Questions</a></nav>
    <a class="btn" href="#mockup">Get a free mockup</a>
  </div>
</header>

<main>
<section class="hero wrap">
  <h1>Websites for remodelers, roofers and HVAC companies that get homeowners to call.</h1>
  <p class="lede">One fixed price of ${esc(a.price)}. A fast, mobile-first site written for your trade and your towns, live in about three weeks, and it takes about an hour of your time.</p>
  <div class="actions">
    <a class="btn btn-lg" href="#mockup">Get a free homepage mockup</a>
    <a class="link" href="demo/${demo.slug}/">See a finished demo site</a>
  </div>
</section>

<section class="wrap showcase">
  <a class="frame" href="demo/${demo.slug}/" aria-label="Open the ${esc(demo.business.name)} demo site">
    <div class="frame-bar"><span></span><span></span><span></span><em>Demo site</em></div>
    <img src="img/hero-1200.jpg" srcset="img/hero-640.jpg 640w, img/hero-1200.jpg 1200w, img/hero-1920.jpg 1920w" sizes="(min-width:1180px) 1100px, 100vw" alt="Homepage of the ${esc(demo.business.name)} demo site" width="1200" height="675">
    <div class="frame-copy"><strong>${esc(demo.business.name)}</strong><span>${esc(demo.hero.headline)}</span></div>
  </a>
  <p class="caption">${esc(demo.business.name)} is a fictional ${esc(demo.business.city)} remodeler we built to show the finished product. Open it on your phone too.</p>
</section>

<section id="included" class="section wrap">
  <h2>What you get for ${esc(a.price)}</h2>
  <dl class="included">
    ${included.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("\n    ")}
  </dl>
</section>

<section class="section band">
  <div class="wrap">
    <h2>How it works</h2>
    <ol class="steps">
      <li><h3>Free homepage mockup</h3><p>Before you pay anything, we build a mockup of your new homepage from your current site, photos and reviews.</p></li>
      <li><h3>One 30-minute call</h3><p>If you like it, we talk through your services, towns and the jobs you want more of. Then we write the site.</p></li>
      <li><h3>Review a preview link</h3><p>You get a private link to the full site on your phone. Tell us what to change in plain words.</p></li>
      <li><h3>Launch</h3><p>We connect your domain, set up the estimate form and check everything on real phones.</p></li>
    </ol>
  </div>
</section>

<section id="price" class="section wrap price">
  <div class="price-main">
    <h2>One price, agreed up front</h2>
    <p class="amount">${esc(a.price)}</p>
    <p>Half to start, half at launch. Everything in the list above is included, and there are no hourly charges.</p>
    <a class="btn btn-lg" href="#mockup">Get a free mockup first</a>
  </div>
  <div class="price-side">
    <h3>Optional care plan, ${esc(a.carePrice)} a month</h3>
    <p>Hosting, security updates, backups, up to an hour of edits each month and a short monthly report on calls and estimate requests from the site. Cancel any month and keep the site.</p>
  </div>
</section>

<section id="faq" class="section wrap faq">
  <h2>Questions contractors ask</h2>
  ${faqs.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join("\n  ")}
</section>

<section id="mockup" class="section cta">
  <div class="wrap">
    <h2>Want to see your own homepage first?</h2>
    <p>Send your business name and current website, or just your Google listing. We'll send back a mockup of your new homepage within two business days, free.</p>
    <a class="btn btn-lg btn-invert" href="${mail("Free homepage mockup")}">Email ${esc(a.email)}</a>
  </div>
</section>
</main>

<footer class="foot wrap">
  <p>${esc(a.name)}. Websites for home-improvement contractors in the US.</p>
</footer>
</body>
</html>
`;
}
