// Inner pages of a multi-page contractor site: services, projects, one page per featured project, about and estimate.
// They exist only when there is a sites/pages/<slug>.json file.
import { esc, img, page } from "./shell.mjs";
import { estimateForm, estimateScript, callBack } from "./contractor.mjs";
import { PREFILL, sharedBase, carry, facts, photo, promises, faqs, footerLinks } from "./parts.mjs";

export function contractorSite(d, { root = "", current = "" }) {
  const b = d.business;
  const phone = `<a href="tel:${b.phoneHref}">${esc(b.phone)}</a>`;
  if (!d.pages) {
    return {
      nav: [
        { href: "#services", label: "Services" },
        { href: "#work", label: "Our work" },
        ...(d.about ? [{ href: "#about", label: "About" }] : []),
        ...(d.areas && d.areas.length ? [{ href: "#areas", label: "Areas" }] : [])
      ],
      footer: `    <div>
      <p class="brand">${esc(b.name)}</p>
      <p>${esc(b.address)}${b.license ? `<br>${esc(b.license)}` : ""}</p>
    </div>
    <div>
      <p>${phone}</p>
      ${b.hours ? `<p>${esc(b.hours)}</p>` : ""}
    </div>`
    };
  }
  const nav = [["services/", "Services"], ["projects/", "Projects"], ["about/", "About"]]
    .map(([p, label]) => ({ href: root + p, label, current: p === current }));
  return {
    nav,
    footer: `    <div>
      <p class="brand">${esc(b.name)}</p>
      <p>${esc(b.address)}${b.license ? `<br>${esc(b.license)}` : ""}</p>
    </div>
    ${footerLinks([...nav, { href: `${root}estimate/`, label: d.ctaShort || "Free estimate", current: current === "estimate/" }])}
    <div>
      <p>${phone}</p>
      ${b.hours ? `<p>${esc(b.hours)}</p>` : ""}
    </div>`
  };
}

// The three featured projects pair a homepage project with its page content.
export const featured = (d) => d.pages.projects.items.map((p, i) => ({ ...d.projects[i], ...p }));

export function contractorPages(d, { agency }) {
  const P = d.pages;
  const b = d.business;
  const jobs = featured(d);

  const make = (path, p, body) => {
    const root = "../".repeat(path.split("/").length - 1);
    const base = sharedBase(d, root);
    const top = `${path.split("/")[0]}/`;
    const site = contractorSite(d, { root, current: top });
    return {
      path,
      html: page(d, { base, root, path, agency }, {
        ...p,
        nav: site.nav.map((n) => (n.current && path !== top ? { ...n, current: false } : n)),
        footer: site.footer,
        cta: { href: top === "estimate/" ? "#estimate" : `${root}estimate/`, label: d.ctaShort || "Free estimate" },
        body: body({ root, base })
      })
    };
  };

  const ask = (root, title) => `<section class="section-ink band">
  <div class="wrap band-row">
    <h2>${esc(title)}</h2>
    <div class="hero-actions">
      <a class="btn btn-primary btn-lg" href="${root}estimate/">${esc(d.cta || "Get a free estimate")}</a>
      <a class="btn btn-ghost btn-lg" href="tel:${b.phoneHref}">Call ${esc(b.phone)}</a>
    </div>
  </div>
</section>`;

  const services = make("services/", {
    title: `Services | ${b.name}`,
    description: P.services.description || `${d.services.map((s) => s.name).join(", ")} in ${b.city}, ${b.state}.`,
    image: d.services[0].image
  }, ({ root, base }) => `<section class="wrap title-row">
  <h1>${esc(P.services.title)}</h1>
  <p class="lede">${esc(P.services.lede)}</p>
</section>
<nav class="wrap jump" aria-label="Services on this page">
  ${P.services.items.map((s, i) => `<a href="#${s.id}">${esc(d.services[i].name)}</a>`).join("\n  ")}
</nav>
<div class="wrap offers">
  ${P.services.items.map((s, i) => {
    const job = jobs.find((j) => j.slug === s.project);
    const frame = img(base, d.services[i].image, d.services[i].name, { sizes: "(min-width: 900px) 50vw, 100vw", eager: i === 0 });
    return `<section class="offer" id="${s.id}">
    ${job ? carry(d, job.slug, frame) : `<div class="shot">${frame}</div>`}
    <div>
      <h2>${esc(d.services[i].name)}</h2>
      <p>${esc(s.text)}</p>
      <ul class="ticks">${s.included.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <p><strong>${esc(s.time)}</strong></p>
      <p class="links"><a class="btn btn-primary" href="${root}estimate/?type=${encodeURIComponent(s.type)}">Get an estimate<span class="vh"> for ${esc(d.services[i].name.toLowerCase())}</span></a>${job ? `<a class="text-link" href="${root}projects/${job.slug}/">See a finished one in ${esc(job.where)}</a>` : ""}</p>
    </div>
  </section>`;
  }).join("\n  ")}
</div>`);

  const projects = make("projects/", {
    title: `Projects | ${b.name}`,
    description: P.projects.lede,
    image: jobs[0].image
  }, ({ base, root }) => `<section class="wrap title-row">
  <h1>${esc(P.projects.title)}</h1>
  <p class="lede">${esc(P.projects.lede)}</p>
</section>
<ul class="wrap jobs">
  ${jobs.map((j, i) => `<li><a href="${j.slug}/">
    ${carry(d, j.slug, img(base, j.image, "", { sizes: i ? "(min-width: 900px) 50vw, 100vw" : "100vw", eager: i === 0 }))}
    <h2>${esc(j.title)}</h2><span>${esc(j.where)}</span>
  </a></li>`).join("\n  ")}
</ul>
${d.projects.length > jobs.length ? `<section class="wrap more-jobs">
  <h2>More of our work</h2>
  <div class="pair">
  ${d.projects.slice(jobs.length).map((p) => photo(base, { image: p.image, alt: p.title, caption: `${p.title}, ${p.where}` })).join("\n  ")}
  </div>
</section>` : ""}
${ask(root, "Tell us about your house.")}`);

  const details = jobs.map((j, i) => {
    const next = jobs[(i + 1) % jobs.length];
    return make(`projects/${j.slug}/`, {
      title: `${j.title} | ${b.name}`,
      description: `${j.wanted} ${j.where}, ${b.state}.`,
      image: j.image
    }, ({ base, root }) => `<article>
<div class="lead-photo">${carry(d, j.slug, img(base, j.image, j.title, { eager: true }))}</div>
<div class="wrap detail-head">
  <div>
    <p class="back"><a href="${root}projects/">All projects</a></p>
    <h1>${esc(j.title)}</h1>
  </div>
  ${facts(j.facts)}
</div>
<div class="wrap story">
  <section><h2>What they wanted</h2><p>${esc(j.wanted)}</p></section>
  <section><h2>What we did</h2><p>${esc(j.did)}</p></section>
</div>
${j.before && j.detail ? `<div class="wrap pair pair-uneven">
  ${photo(base, j.before)}
  ${photo(base, j.detail)}
</div>` : ""}
</article>
${jobs.length > 1 ? `<a class="next-job" href="${root}projects/${next.slug}/">
  <span class="wrap"><span>Next project</span><strong>${esc(next.title)}</strong></span>
  ${carry(d, next.slug, img(base, next.image, ""))}
</a>` : ""}`);
  });

  const about = make("about/", {
    title: `About | ${b.name}`,
    description: d.about.text,
    image: d.about.image
  }, ({ base, root }) => `<section class="wrap lead-split">
  <div>
    <h1>${esc(d.about.title)}</h1>
    <p class="lede">${esc(d.about.text)}</p>
  </div>
  <div class="shot">${img(base, d.about.image, d.about.alt || `${b.short} crew at work`, { sizes: "(min-width: 900px) 50vw, 100vw", eager: true })}</div>
</section>
<section class="section wrap two-col">
  <h2>What you can count on</h2>
  ${promises(P.about.promises)}
</section>
<section class="section section-tint opens">
  <div class="wrap">
    <h2>${esc(P.about.stepsTitle)}</h2>
    <ol class="run">${d.steps.map((s) => `<li><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p></li>`).join("")}</ol>
  </div>
</section>
<section class="section wrap two-col" id="areas">
  <h2>Where we work</h2>
  <ul class="area-list">${d.areas.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
</section>
${ask(root, "Tell us about your house.")}`);

  const estimate = make("estimate/", {
    title: `${d.ctaShort || "Free estimate"} | ${b.name}`,
    description: d.hero.sub,
    script: estimateScript(d) + PREFILL
  }, () => `<section class="wrap estimate form-page" id="estimate">
  <div>
    <h1>${esc(P.estimate.title)}</h1>
    <p class="lede">${esc(callBack(d))} Or call <a href="tel:${b.phoneHref}">${esc(b.phone)}</a>.</p>
    <h2 class="next-title small-title">What happens next</h2>
    <ol class="next">${d.steps.slice(1).map((s) => `<li>${esc(s.name)}</li>`).join("")}</ol>
  </div>
  ${estimateForm(d)}
</section>
<section class="section section-tint opens">
  <div class="wrap two-col">
    <h2>Before you ask</h2>
    ${faqs(P.estimate.faqs)}
  </div>
</section>`);

  return [services, projects, ...details, about, estimate];
}
