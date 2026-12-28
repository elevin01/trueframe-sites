// Builds the site into dist/: offer pages at the root, /restaurants/, /hotels/ and /medical/, one demo per sites/*.json under demo/<slug>/.
// A site with a sites/pages/<slug>.json file also gets inner pages, such as demo/<slug>/services/.
// Images are produced separately by scripts/fetch_images.py into dist/img/.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, existsSync } from "node:fs";
import { renderContractor } from "./src/contractor.mjs";
import { renderHospitality } from "./src/hospitality.mjs";
import { renderMedical } from "./src/medical.mjs";
import { contractorPages } from "./src/pages-contractor.mjs";
import { hospitalityPages } from "./src/pages-hospitality.mjs";
import { medicalPages } from "./src/pages-medical.mjs";
import { renderAgency, AUDIENCES } from "./src/agency.mjs";

const agency = JSON.parse(readFileSync("agency.json", "utf8"));
const sites = readdirSync("sites").filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(`sites/${f}`, "utf8")));

const RENDERERS = { restaurant: renderHospitality, hotel: renderHospitality, medical: renderMedical };
const INNER = { restaurant: hospitalityPages, hotel: hospitalityPages, medical: medicalPages };

mkdirSync("dist", { recursive: true });
for (const f of readdirSync("static")) copyFileSync(`static/${f}`, `dist/${f}`);
writeFileSync("dist/.nojekyll", "");

for (const s of sites) {
  const dir = `dist/demo/${s.slug}`;
  const extra = `sites/pages/${s.slug}.json`;
  if (existsSync(extra)) s.pages = JSON.parse(readFileSync(extra, "utf8"));
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, (RENDERERS[s.kind] || renderContractor)(s, { base: "../../", agency }));
  const inner = s.pages ? (INNER[s.kind] || contractorPages)(s, { agency }) : [];
  for (const p of inner) {
    mkdirSync(`${dir}/${p.path}`, { recursive: true });
    writeFileSync(`${dir}/${p.path}index.html`, p.html);
  }
  console.log(`built demo/${s.slug}/${inner.length ? ` and ${inner.length} inner pages` : ""}`);
}
for (const v of AUDIENCES) {
  const dir = v.path ? `dist/${v.path}` : "dist";
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, renderAgency(agency, sites, v));
  console.log(`built ${v.path ? `${v.path}/` : ""}index.html`);
}
