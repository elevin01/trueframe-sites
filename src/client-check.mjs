// What must be true before a client sees their site (preview) and before the public does (live).
import { readFileSync, readdirSync } from "node:fs";

const DEMO_NAMES = /Kestrel|Ondina|Alder Post|Larch Street/;
const DEMOS = ["kestrel", "trattoria-ondina", "alder-post-inn", "larch-street-family-medicine"];

function* texts(value, at = "") {
  if (typeof value === "string") yield [at, value];
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) yield* texts(v, at ? `${at}.${k}` : k);
}

// Sentences written for the made-up demo companies. Short labels such as "Kitchen" are fine to share.
function demoSentences() {
  const out = new Set();
  const files = [...DEMOS.map((s) => `sites/${s}.json`), ...readdirSync("sites/pages").map((f) => `sites/pages/${f}`)];
  for (const f of files) for (const [, t] of texts(JSON.parse(readFileSync(f, "utf8")))) if (t.length > 40) out.add(t);
  return out;
}

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Photos presented as the business's own work, rooms, food or people. A stand-in there would mislead customers.
function ownPhotos(d) {
  const P = d.pages || {};
  const list = [
    ...(d.projects || []), ...(d.rooms || []), ...(d.photos || []), d.about, d.feature,
    ...((P.projects && P.projects.items) || []).flatMap((j) => [j.before, j.detail]),
    ...((P.rooms && P.rooms.items) || []).map((r) => r.photo),
    P.menu && P.menu.photo, P.about && P.about.photo, P.about && P.about.photo2, P.breakfast && P.breakfast.photo
  ];
  return new Set(list.filter(Boolean).map((x) => x.image).filter(Boolean));
}

export function checkClient(d, { photos, mode, used }) {
  const problems = [];
  const need = (ok, message) => ok || problems.push(message);
  const b = d.business || {};
  const live = mode === "live";
  const demo = demoSentences();
  const todo = new Map();

  for (const [at, t] of texts(d)) {
    if (/\bTODO\b/.test(t)) {
      if (at === "live.approved" && !live) continue;
      if (at === "live.domain" && !live) continue;
      const part = at.split(".").slice(0, /^pages\.\w+\.items/.test(at) ? 4 : 2).join(".");
      todo.set(part, (todo.get(part) || 0) + 1);
    } else if (DEMO_NAMES.test(t)) problems.push(`${at} names a demo company: "${t.slice(0, 50)}"`);
    else if (demo.has(t)) problems.push(`${at} is wording from a demo company: "${t.slice(0, 50)}..."`);
  }
  for (const [part, n] of todo) problems.push(`${part} has ${n} TODO${n > 1 ? "s" : ""} left`);
  need(b.name && b.city && b.state && (b.address || (d.kind === "medical" && (d.locations || []).every((l) => l.address))), "business needs a name, city, state and address");
  need(/^\+1\d{10}$/.test(b.phoneHref || ""), "business.phoneHref must look like +19145551234");
  need((b.phone || "").replace(/\D/g, "").slice(-10) === (b.phoneHref || "").slice(-10), "business.phone and business.phoneHref are different numbers");
  if (!d.kind) need(d.estimateText, "estimateText is missing, so the site would promise a same-day call back");
  for (const [i, r] of (d.reviews || []).entries()) {
    need(r.source, `reviews.${i} needs "source": the link to the real review`);
    need(!/sample/i.test(r.name || ""), `reviews.${i} is a sample review`);
  }
  // Inner pages read the homepage file by position, so the two must list the same things.
  const P = d.pages;
  const same = (part, a, z) => need((a || []).length === (z || []).length, `pages.${part} lists ${(a || []).length} and site.json lists ${(z || []).length}`);
  if (P && !d.kind) {
    same("services.items", P.services.items, d.services);
    need(P.projects.items.length >= 1 && P.projects.items.length <= d.projects.length, "pages.projects.items needs at least one project, and no more than site.json lists");
    for (const s of P.services.items) if (s.project) need(P.projects.items.some((j) => j.slug === s.project), `service "${s.id}" links to a project that does not exist: ${s.project}`);
    need(d.about && d.steps && d.areas, "a site with inner pages needs about, steps and areas in site.json");
  }
  if (P && d.kind === "hotel") same("rooms.items", P.rooms.items, d.rooms);
  if (P && (P.parties || P.breakfast)) need(d.feature, "the parties or breakfast page needs feature in site.json");
  if (P && d.kind === "medical") {
    same("services.items", P.services.items, d.services);
    same("providers.items", P.providers.items, d.providers);
    same("locations.details", P.locations.details, d.locations);
  }
  const t = d.theme || {};
  for (const k of ["ink", "accent", "accentInk", "surface"]) need(/^#[0-9a-f]{6}$/i.test(t[k] || ""), `theme.${k} must be a color such as #1f6b45`);
  if (!problems.some((p) => p.startsWith("theme."))) {
    need(contrast(t.accent, t.accentInk) >= 4.5, "theme.accentInk is hard to read on theme.accent (contrast below 4.5)");
    need(contrast(t.accent, "#ffffff") >= 4.5, "theme.accent is hard to read on white (contrast below 4.5)");
    need(contrast(t.ink, "#ffffff") >= 7, "theme.ink is too light for body text and for white text on top of it");
  }

  const stock = JSON.parse(readFileSync("images.json", "utf8"));
  for (const name of used) need(photos[name] || stock[name], `photo "${name}" is not in the photos folder`);

  if (!live) return problems;

  const L = d.live || {};
  if (L.domain !== "TODO") need(/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(L.domain || "") && !(L.domain || "").startsWith("www."), "live.domain must be the bare domain, such as smithroofing.com");
  need(!/^\+1\d{3}555/.test(b.phoneHref || ""), "business.phone is a made-up 555 number");
  need(!/example\.com/.test(JSON.stringify(d)), "something still uses example.com");
  const own = ownPhotos(d);
  const allowed = new Set(L.stockPhotos || []);
  for (const name of used) {
    if (photos[name] || !stock[name]) continue;
    if (own.has(name)) problems.push(`"${name}" is a placeholder shown as the client's own work or place; use their photo or remove it`);
    else need(allowed.has(name), `"${name}" is a placeholder photo; replace it, or list it in live.stockPhotos if the client agreed`);
  }
  if (d.kind === "medical") need((d.book && d.book.url) || L.phoneOnly, "book.url is missing; add it, or set live.phoneOnly if patients book by phone");
  need(L.approved, "live.approved is missing: the date the client approved the site in writing");
  return problems;
}
