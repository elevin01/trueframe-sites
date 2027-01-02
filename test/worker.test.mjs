import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.mjs";

const good = { name: "Pat Lee", phone: "(914) 478-0142", zip: "10591", type: "Roof", message: "Leak\nby the chimney" };
function send(fields, { env = {}, headers = {} } = {}) {
  const sent = [];
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  const request = new Request("https://northway.test/api/lead", { method: "POST", body, headers: { accept: "application/json", ...headers } });
  return worker.fetch(request, { LEAD_TO: "owner@northway.test", LEAD_FROM: "website@trueframe.test", SITE_NAME: "Northway", EMAIL: { send: async (m) => sent.push(m) }, ...env })
    .then((response) => ({ response, sent }));
}

test("emails a request to every address", async () => {
  const { response, sent } = await send(good, { env: { LEAD_TO: "a@x.test, b@x.test" } });
  assert.equal(response.status, 200);
  assert.deepEqual(sent[0].to, ["a@x.test", "b@x.test"]);
  assert.match(sent[0].text, /Phone: \(914\) 478-0142[\s\S]*Details: Leak\nby the chimney/);
});
test("a bot that fills in the hidden field sends nothing", async () => {
  const { response, sent } = await send({ ...good, company_site: "spam" });
  assert.equal(response.status, 200);
  assert.equal(sent.length, 0);
});
test("refuses a missing phone number, and requests from other websites", async () => {
  assert.equal((await send({ ...good, phone: "12" })).response.status, 400);
  assert.equal((await send(good, { headers: { origin: "https://elsewhere.test" } })).response.status, 403);
});
test("a line break in the name cannot reach the subject", async () => {
  const { sent } = await send({ ...good, name: "Pat\r\nBcc: x@y.test" });
  assert.doesNotMatch(sent[0].subject, /[\r\n]/);
});
test("says so when the email could not be sent, or has nowhere to go", async (t) => {
  t.mock.method(console, "error", () => {});
  assert.equal((await send(good, { env: { EMAIL: { send: async () => { throw new Error("down"); } } } })).response.status, 502);
  assert.equal((await send(good, { env: { LEAD_TO: "" } })).response.status, 502);
});
test("shows a page when JavaScript is off", async () => {
  const { response } = await send(good, { headers: { accept: "text/html" } });
  assert.match(await response.text(), /Thanks, we have your request/);
});
