// Small pieces shared by the inner pages of every kind of site. Styles are in static/pages.css.
import { esc, img } from "./shell.mjs";

// Path from an inner page to the shared files. Demos share them two folders up; a client site has its own copy.
export const sharedBase = (d, root) => (d.client ? root : `${root}../../`);

// A photo that travels between pages: the same `id` on two pages gives it the same view-transition-name.
export const carry = (d, id, frame) => `<div class="shot carry" style="view-transition-name:shot-${d.slug}-${id}">${frame}</div>`;

export const facts = (rows) =>
  `<dl class="facts">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;

export const photo = (base, p, sizes = "(min-width: 900px) 50vw, 100vw") =>
  `<figure class="photo"><div class="shot">${img(base, p.image, p.alt, { sizes })}</div>${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ""}</figure>`;

export const promises = (rows, level = 3) =>
  `<div class="promises">${rows.map(([t, x]) => `<div><h${level}>${esc(t)}</h${level}><p>${esc(x)}</p></div>`).join("")}</div>`;

export const faqs = (rows) =>
  `<div class="faqs">${rows.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`;

export const footerLinks = (links) =>
  `<nav aria-label="Footer"><ul class="foot-links">${links.map((n) => `<li><a href="${n.href}"${n.current ? ' aria-current="page"' : ""}>${esc(n.label)}</a></li>`).join("")}</ul></nav>`;

// Links such as estimate/?type=Kitchen choose that option in the form.
export const PREFILL = `new URLSearchParams(location.search).forEach(function (value, name) {
  var field = document.querySelector("form select[name='" + CSS.escape(name) + "']");
  if (field && Array.prototype.some.call(field.options, function (o) { return o.value === value; })) field.value = value;
});
`;
