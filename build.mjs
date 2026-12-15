// Builds the site into dist/: agency page at the root, one demo per sites/*.json under demo/<slug>/.
// Images are produced separately by scripts/fetch_images.py into dist/img/.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from "node:fs";
import { renderContractor } from "./src/contractor.mjs";
import { renderAgency } from "./src/agency.mjs";

const agency = JSON.parse(readFileSync("agency.json", "utf8"));
const sites = readdirSync("sites").filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(`sites/${f}`, "utf8")));

mkdirSync("dist", { recursive: true });
for (const f of readdirSync("static")) copyFileSync(`static/${f}`, `dist/${f}`);
writeFileSync("dist/.nojekyll", "");

for (const s of sites) {
  const dir = `dist/demo/${s.slug}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/index.html`, renderContractor(s, { base: "../../", agency }));
  console.log(`built demo/${s.slug}/`);
}
writeFileSync("dist/index.html", renderAgency(agency, sites));
console.log("built index.html");
