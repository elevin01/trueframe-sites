// Turns a demo into a client's own site. See "Client sites" in README.md.
//   node client.mjs new <slug>       start clients/<slug>/ from sites/<slug>.json
//   node client.mjs check <slug>     list what is missing before launch
//   node client.mjs preview <slug>   build with a preview banner into build/<slug>-preview/
//   node client.mjs live <slug>      build the finished site into build/<slug>/
//                                    (add --trial to try it on a workers.dev address before moving the domain)
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { buildClient, loadClient, imagesUsed } from "./src/client-build.mjs";
import { checkClient } from "./src/client-check.mjs";

const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const [command, slug, flag] = process.argv.slice(2);
const stop = (message) => {
  console.error(message);
  process.exit(1);
};
if (!["new", "check", "preview", "live"].includes(command) || !/^[a-z0-9-]+$/.test(slug || "")) stop("Usage: node client.mjs new|check|preview|live <slug>");

const SAMPLE_PAGES = { contractor: "kestrel-home-remodeling", restaurant: "trattoria-ondina", hotel: "alder-post-inn", medical: "larch-street-family-medicine" };
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// The demo's inner pages with every sentence turned into a TODO that shows the original as an example.
function outline(value, key = "") {
  if (Array.isArray(value)) return value.map((v) => outline(v, key));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, outline(v, k)]));
  if (typeof value !== "string" || ["image", "id", "slug", "homeMenu"].includes(key)) return value;
  return `TODO (example: ${value})`;
}
const fit = (items, names, change) => names.map((n, i) => change(structuredClone(items[i % items.length]), n, i));

function start() {
  const dir = `clients/${slug}`;
  if (existsSync(`${dir}/site.json`)) stop(`${dir} already exists.`);
  const source = readdirSync("sites").filter((f) => f.endsWith(".json")).map((f) => read(`sites/${f}`)).find((s) => s.slug === slug);
  if (!source) stop(`There is no demo with the slug ${slug}. Make sites/${slug}.json first.`);
  if (source.demo) stop(`${slug} is one of our made-up companies.`);

  const { demo, mockup, reviewsNote, ...d } = source;
  d.reviews = [];
  if (!d.kind) d.estimateText = "TODO (how fast they call back, in their words)";
  d.previewCode = randomBytes(4).toString("hex");
  d.live = { domain: "TODO", stockPhotos: [], approved: "TODO" };

  const p = outline(read(`sites/pages/${SAMPLE_PAGES[d.kind || "contractor"]}.json`));
  if (!d.kind) {
    d.steps = d.steps || read("sites/kestrel.json").steps.map((s) => ({ name: s.name, text: "TODO" }));
    d.about = d.about || { title: "TODO", text: "TODO", image: "about" };
    const jobs = d.projects.slice(0, 3).map((j) => slugify(j.title));
    p.services.items = fit(p.services.items, d.services, (x, s) => ({ ...x, id: slugify(s.name), type: (d.projectTypes || []).find((t) => t === s.name) || "TODO (one of projectTypes)", project: undefined }));
    p.projects.items = fit(p.projects.items, jobs, (x, id) => ({ ...x, slug: id, before: { ...x.before, image: `${id}-before` }, detail: { ...x.detail, image: `${id}-detail` } }));
  } else if (d.kind === "hotel") {
    d.rooms = d.rooms || [{ name: "TODO", text: "TODO", rate: "TODO", image: "room-1" }];
    p.rooms.items = fit(p.rooms.items, d.rooms, (x, r, i) => ({ ...x, slug: /TODO/.test(r.name) ? `room-${i + 1}` : slugify(r.name), photo: { ...x.photo, image: `room-${i + 1}-detail` } }));
  } else if (d.kind === "medical") {
    p.services.items = fit(p.services.items, d.services, (x, s) => ({ ...x, id: slugify(s.name) }));
    p.providers.items = fit(p.providers.items, d.providers || [], (x) => x);
    p.locations.details = fit(p.locations.details, d.locations, (x) => x);
  }
  mkdirSync(`${dir}/photos`, { recursive: true });
  writeFileSync(`${dir}/photos/.gitkeep`, "");
  writeFileSync(`${dir}/site.json`, `${JSON.stringify(d, null, 2)}\n`);
  writeFileSync(`${dir}/pages.json`, `${JSON.stringify(p, null, 2)}\n`);
  console.log(`Started ${dir}/. Fill in the TODOs, add photos, then run: node client.mjs check ${slug}`);
}

if (command === "new") start();
else if (!existsSync(`clients/${slug}/site.json`)) stop(`There is no clients/${slug}/site.json. Run: node client.mjs new ${slug}`);
else if (command === "check") {
  const { d, photos } = loadClient(slug);
  const problems = checkClient(d, { photos, mode: "live", used: imagesUsed(d) });
  if (problems.length) stop(`${problems.length} to fix before launch:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  console.log("Ready to launch.");
} else {
  const out = `build/${slug}${command === "preview" ? "-preview" : ""}`;
  const problems = buildClient(slug, { agency: read("agency.json"), mode: command, out, trial: flag === "--trial" });
  if (problems.length) stop(`Not built. ${problems.length} to fix:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  console.log(`Built ${out}/. Now the photos: python scripts/fetch_images.py ${out}/img ${out}.images.json`);
}
