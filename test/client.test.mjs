// Builds a client site of every kind from the demo content and checks what a customer would get.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { buildClient, imagesUsed, loadClient } from "../src/client-build.mjs";
import { checkClient } from "../src/client-check.mjs";

const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const agency = read("agency.json");
const KINDS = { contractor: "kestrel-home-remodeling", restaurant: "trattoria-ondina", hotel: "alder-post-inn", medical: "larch-street-family-medicine" };

// Changes every demo sentence and name, the way real content would, so the check accepts it.
const reword = (v, k) => Array.isArray(v) ? v.map((x) => reword(x, k)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([n, x]) => [n, reword(x, n)]))
  : typeof v === "string" ? v.replace(/Kestrel|Trattoria Ondina|Ondina|Alder Post|Larch Street/g, "Northway").replace(/(\+1\d{3}|\(\d{3}\) )555/, "$1478").replace("ondina_bar", "bar") + (v.length > 40 ? " Yes." : "") : v;

function client(kind, change = () => {}) {
  const root = mkdtempSync(join(tmpdir(), "client-"));
  const dir = join(root, "in");
  mkdirSync(join(dir, "photos"), { recursive: true });
  const demo = read(`sites/${kind === "contractor" ? "kestrel" : KINDS[kind]}.json`);
  const { demo: _, reviewsNote, reviews, ...site } = reword(demo);
  const pages = reword(read(`sites/pages/${KINDS[kind]}.json`));
  if (kind === "contractor") Object.assign(site, { estimateText: "We call back within a day." });
  site.slug = "northway";
  site.business.email = "";
  if (kind === "medical") site.book = { ...site.book, url: "https://portal.test/northway", label: "Book online" };
  site.live = { domain: "northway.test", approved: "2027-01-05" };
  const files = { site, pages };
  change(files);
  writeFileSync(join(dir, "site.json"), JSON.stringify(files.site));
  if (files.pages) writeFileSync(join(dir, "pages.json"), JSON.stringify(files.pages));
  for (const n of imagesUsed(files)) writeFileSync(join(dir, "photos", `${n}.jpg`), "");
  return { dir, out: join(root, "northway") };
}
const htmlFiles = (dir) => readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".html"));
const build = (c, mode) => assert.deepEqual(buildClient("northway", { agency, mode, out: c.out, dir: c.dir }), []);

function checkLinks(out) {
  for (const f of htmlFiles(out)) {
    const html = readFileSync(join(out, f), "utf8");
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${f} repeats an id`);
    const names = [...html.matchAll(/view-transition-name:([\w-]+)/g)].map((m) => m[1]);
    assert.equal(new Set(names).size, names.length, `${f} repeats a view-transition-name, which cancels the transition`);
    for (const [, href] of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
      if (/^(https?:|tel:|mailto:)/.test(href) || href.includes("img/")) continue;
      const [path, hash] = href.split("?")[0].split("#");
      const target = path.startsWith("/") ? join(out, path) : path ? join(out, dirname(f), path) : join(out, f);
      const file = !path || /\.\w+$/.test(path) ? target : join(target, "index.html");
      assert.ok(existsSync(file), `${f} links to ${href}, which does not exist`);
      if (hash && !["top"].includes(hash)) assert.ok(readFileSync(file, "utf8").includes(`id="${hash}"`), `${f} links to ${href}, but there is no such part`);
    }
  }
}

for (const kind of Object.keys(KINDS)) {
  for (const inner of [true, false]) {
    test(`${kind}, ${inner ? "with" : "without"} inner pages: live`, () => {
      const c = client(kind, (f) => { if (!inner) delete f.pages; });
      build(c, "live");
      checkLinks(c.out);
      for (const f of htmlFiles(c.out)) {
        const html = readFileSync(join(c.out, f), "utf8");
        const wrong = html.match(/undefined|\[object|noindex|demo-bar|sample (site|review)|mockup|nothing was sent|Kestrel|Ondina|Alder Post|Larch Street|\/demo\//i);
        assert.equal(wrong && html.slice(wrong.index - 60, wrong.index + 60), null, f);
        if (f !== "404.html") assert.match(html, /<link rel="canonical" href="https:\/\/northway\.test\//, f);
        for (const form of html.match(/<form[^>]*>/g) || []) assert.match(form, /action="\/api\/lead" method="post"/, f);
        if (html.includes("<form")) assert.match(html, /fetch\("\/api\/lead"/, f);
        for (const [, js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(js);
      }
      const map = readFileSync(join(c.out, "sitemap.xml"), "utf8");
      assert.equal(map.match(/<loc>/g).length, htmlFiles(c.out).filter((f) => !["404.html", "privacy/index.html"].includes(f)).length);
      const config = read(`${c.out}.wrangler.json`);
      assert.equal(!!config.send_email, kind !== "medical");
    });
  }
  test(`${kind}: a preview is marked, hidden from search and sends nothing`, () => {
    const c = client(kind);
    build(c, "preview");
    checkLinks(c.out);
    for (const f of htmlFiles(c.out)) {
      const html = readFileSync(join(c.out, f), "utf8");
      assert.match(html, /noindex/, f);
      assert.match(html, /A preview of the new/, f);
      assert.doesNotMatch(html, /\/api\/lead/, f);
    }
  });
}

test("a restaurant with its own booking and ordering services links to them, and party requests still use the form", () => {
  const c = client("restaurant", (f) => {
    f.site.booking = { url: "https://resy.test/northway", label: "Reserve on Resy" };
    f.site.ordering = { url: "https://toast.test/northway", label: "Order online" };
  });
  build(c, "live");
  checkLinks(c.out);
  const home = readFileSync(join(c.out, "index.html"), "utf8");
  assert.match(home, /resy\.test/);
  assert.match(home, /toast\.test/);
  assert.doesNotMatch(home, /<form/);
  assert.ok(!existsSync(join(c.out, "reserve")));
  assert.match(readFileSync(join(c.out, "private-parties/index.html"), "utf8"), /<form/);
});

test("a motel without breakfast or an area page, with a booking engine", () => {
  const c = client("hotel", (f) => {
    delete f.pages.breakfast; delete f.pages.area; delete f.site.feature;
    f.site.rooms.length = 1; f.pages.rooms.items.length = 1;
    f.site.booking = { url: "https://engine.test/northway", label: "See rooms and rates" };
  });
  build(c, "live");
  checkLinks(c.out);
});

test("a contractor with one project and no before photos", () => {
  const c = client("contractor", (f) => {
    f.site.projects.length = 1; f.pages.projects.items.length = 1;
    delete f.pages.projects.items[0].before; delete f.pages.projects.items[0].detail;
    f.pages.services.items.forEach((s) => delete s.project);
  });
  build(c, "live");
  checkLinks(c.out);
});

test("the check refuses demo content, placeholders and missing approval", () => {
  const d = { ...read("sites/kestrel.json"), pages: read("sites/pages/kestrel-home-remodeling.json") };
  const found = checkClient(d, { photos: {}, mode: "live", used: imagesUsed(d) }).join("\n");
  for (const part of ["demo company", "sample review", "555", "live.domain", "live.approved", "own work", "estimateText"]) assert.ok(found.includes(part), part);
});
