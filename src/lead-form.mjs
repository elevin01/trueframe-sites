// What a form does when someone sends it. Demos and previews send nothing and say so.
// On a live client site it posts to /api/lead, which worker/index.mjs emails to the client.
import { esc } from "./shell.mjs";

export const formAttrs = (d) => (d.live ? ' action="/api/lead" method="post"' : "");

// `company_site` is a trap for bots: people never see it, and the worker drops anything that fills it in.
export const formExtras = (d) => (d.live ? `<div class="vh" aria-hidden="true"><label for="f-company-site">Leave this empty</label><input id="f-company-site" name="company_site" tabindex="-1" autocomplete="off"></div>
      <p class="form-error" id="form-failed" role="alert" hidden>Your request did not go through. Please call <a href="tel:${d.business.phoneHref}">${esc(d.business.phone)}</a>.</p>
      ` : "");

export const sentText = (d, sampleText, liveText) =>
  d.preview ? "This is a preview, so nothing was sent." : d.demo || d.mockup ? sampleText : liveText;

// `done` is the script that swaps the form for the thank-you message. `f` is the form.
export const whenValid = (d, done) => (d.live ? `var button = f.querySelector("button[type=submit]"), failed = document.getElementById("form-failed");
  button.disabled = true;
  failed.hidden = true;
  fetch("/api/lead", { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    ${done.trim()}
  }).catch(function () { button.disabled = false; failed.hidden = false; });` : done);
