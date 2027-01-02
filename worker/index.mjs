// Runs on each live client site. Emails a form request to the client; everything else on the site is a plain file.
// LEAD_TO is a secret (one address, or several separated by commas). Each address must be verified in Cloudflare.
const FIELDS = {
  name: "Name", phone: "Phone", zip: "ZIP code", type: "Project", arrive: "Arrive", depart: "Depart", date: "Date",
  time: "Time", guests: "Guests", room: "Room", message: "Details"
};
const MAX_BYTES = 20_000;

const oneLine = (s, max) => s.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);

function reply(request, status, message) {
  if ((request.headers.get("accept") || "").includes("application/json")) return Response.json({ ok: status === 200, message }, { status });
  // Reached only when the browser has JavaScript turned off.
  return new Response(`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${message}</title><body style="font:1.2rem/1.5 system-ui;margin:3rem auto;max-width:32rem;padding:0 1rem"><h1>${message}</h1><p><a href="/">Back to the website</a></p>`,
    { status, headers: { "content-type": "text/html; charset=utf-8" } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/lead") return new Response("Not found", { status: 404 });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { allow: "POST" } });

    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) return reply(request, 403, "This form can only be sent from the website.");
    if (Number(request.headers.get("content-length") || 0) > MAX_BYTES) return reply(request, 413, "That message is too long.");

    let form;
    try {
      form = await request.formData();
    } catch {
      return reply(request, 400, "We could not read that form.");
    }
    const value = (k) => (typeof form.get(k) === "string" ? form.get(k) : "");
    // A bot filled in the hidden field. Tell it that all is well and send nothing.
    if (value("company_site")) return reply(request, 200, "Thanks, we have your request.");

    const name = oneLine(value("name"), 100);
    const digits = value("phone").replace(/\D/g, "");
    if (!name || digits.length < 10 || digits.length > 15) return reply(request, 400, "Please add your name and a phone number.");

    const lines = Object.entries(FIELDS)
      .map(([k, label]) => [label, k === "message" ? value(k).replace(/\r\n?/g, "\n").trim().slice(0, 4000) : oneLine(value(k), 200)])
      .filter(([, v]) => v)
      .map(([label, v]) => `${label}: ${v}`);
    try {
      const to = (env.LEAD_TO || "").split(",").map((s) => s.trim()).filter(Boolean);
      if (!to.length) throw new Error("LEAD_TO is not set");
      await env.EMAIL.send({
        to,
        from: { email: env.LEAD_FROM, name: `${env.SITE_NAME} website` },
        subject: `Website request from ${name}`,
        text: `${lines.join("\n")}\n\nSent from the form on ${url.hostname}. To answer, call the number above.`
      });
    } catch (e) {
      // The page then shows the phone number, so the customer still has a way through. No personal details in the log.
      console.error("lead not sent", e.code || e.message);
      return reply(request, 502, "Your request did not go through. Please call us instead.");
    }
    return reply(request, 200, "Thanks, we have your request.");
  }
};
