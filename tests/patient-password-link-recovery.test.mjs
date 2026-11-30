import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { stripTypeScriptTypes } from "node:module";

const source = stripTypeScriptTypes(readFileSync("supabase/functions/patient-portal-auth/index.ts", "utf8"));
const id = "11111111-1111-4111-8111-111111111111";
const email = "synthetic@example.invalid";

function setup({ statuses = [200], patients = [{ id, email }], limited = false, mailStatus = 201 } = {}) {
  const calls = [];
  let handler;
  const env = { SUPABASE_URL: "https://synthetic.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "test-service",
    SUPABASE_ANON_KEY: "test-anon", BREVO_API_KEY: "test-brevo" };
  runInNewContext(source, {
    Deno: { env: { get: key => env[key] }, serve: fn => { handler = fn; } },
    Request, Response, TextEncoder, crypto, btoa, console: { error() {} },
    fetch: async (url, init = {}) => {
      const body = init.body ? JSON.parse(init.body) : undefined;
      calls.push({ url: String(url), body });
      if (String(url).includes("/clinical_patients?")) return Response.json(patients);
      if (String(url).includes("/rpc/issue_patient_portal_login_code")) return Response.json(limited ? null : id);
      if (String(url).endsWith("/admin/generate_link")) {
        const status = statuses.shift() ?? 500;
        return Response.json(status === 200 ? { properties: { hashed_token: "a".repeat(64) } } : { error: "failure" }, { status });
      }
      if (String(url).endsWith("/smtp/email")) return Response.json({}, { status: mailStatus });
      throw new Error("Unexpected request: " + url);
    },
  });
  return { calls, request: (purpose = "reset", key = "test-service") => handler(new Request("https://synthetic.supabase.co/functions/v1/patient-portal-auth", {
    method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ action: "password-link", email, purpose }),
  })) };
}

test("recovery before first access sends an invitation instead of silently dropping the email", async () => {
  const { calls, request } = setup({ statuses: [404, 200] });
  assert.equal((await request()).status, 200);
  const auth = calls.filter(call => call.url.endsWith("/admin/generate_link"));
  assert.deepEqual(auth.map(call => call.body.type), ["recovery", "invite"]);
  assert.ok(auth.every(call => call.body.email === `patient-${id}@auth.carolinasanchezgirona.com`));
  const messages = calls.filter(call => call.url.endsWith("/smtp/email"));
  assert.equal(messages.length, 1);
  assert.equal(messages[0].body.to[0].email, email);
  assert.match(messages[0].body.textContent, /tipo=invite/);
});

test("existing accounts requesting first access still receive recovery", async () => {
  const { calls, request } = setup({ statuses: [422, 200] });
  assert.equal((await request("setup")).status, 200);
  assert.deepEqual(calls.filter(call => call.url.endsWith("/admin/generate_link")).map(call => call.body.type), ["invite", "recovery"]);
  assert.match(calls.find(call => call.url.endsWith("/smtp/email")).body.textContent, /tipo=recovery/);
});

test("upstream failure is retryable and never claims an email was sent", async () => {
  for (const statuses of [[500], [404, 500]]) {
    const { calls, request } = setup({ statuses });
    const response = await request();
    assert.equal(response.status, 503);
    assert.match((await response.json()).error, /Vuelve a solicitar/);
    assert.equal(calls.filter(call => call.url.endsWith("/smtp/email")).length, 0);
  }
  assert.equal((await setup({ mailStatus: 500 }).request()).status, 503);
});

test("unknown, duplicate, throttled and unauthorised callers cannot provision or email", async () => {
  for (const options of [{ patients: [] }, { patients: [{ id, email }, { id, email }] }, { limited: true }]) {
    const { calls, request } = setup(options);
    assert.equal((await request()).status, 200);
    assert.equal(calls.filter(call => /generate_link|smtp\/email/.test(call.url)).length, 0);
  }
  const { calls, request } = setup();
  assert.equal((await request("reset", "wrong")).status, 401);
  assert.equal(calls.length, 0);
});
