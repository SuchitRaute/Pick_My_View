import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { relay } from "../apps/web/api-relay";
import { checkHosting, relayGuard } from "../apps/api/src/relay";
import { admission } from "../scripts/ingress.mjs";

const site = "https://preview.example";
const env = {
  PICKMYVIEW_MODE: "platform",
  PICKMYVIEW_API_ORIGIN: "https://api.example",
  PICKMYVIEW_SITE_ORIGIN: site,
  PICKMYVIEW_AUTH_ORIGIN: "https://auth.example",
  PICKMYVIEW_RELAY_KEY: randomBytes(32).toString("hex"),
};
const request = (path: string, origin = site, body = "{}") =>
  new Request(site + path, {
    method: "POST",
    body,
    headers: {
      host: "preview.example",
      origin,
      "content-type": "application/json",
      "x-pmv-relay": "spoof",
      "x-forwarded-for": "untrusted",
      "x-pmv-login": "navigate",
      "x-csrf-token": "fixture",
    },
  });

test("the web relay checks method, destination, body and origin before sending", async () => {
  let calls = 0;
  const send = async () => {
    calls++;
    return new Response();
  };
  const path = "/v1/account/login";
  for (const [req, status] of [
    [request(path, "https://other.example"), 403],
    [request(path, site, "x".repeat(3073)), 413],
    [request("/v1/admin/venues"), 404],
    [request("/v1/referrals/simulation-events"), 404],
    [request("/v1/a%2fb"), 404],
  ] as const)
    assert.equal((await relay(req, env, send)).status, status);
  for (const api of ["http://api.example", "https://api.example/foreign", site])
    assert.equal(
      (await relay(request(path), { ...env, PICKMYVIEW_API_ORIGIN: api }, send))
        .status,
      503,
    );
  assert.equal(calls, 0);
});

test("the web relay keeps credentials server-side and only returns the configured sign-in destination", async () => {
  const path = "/v1/account/login";
  const res = await relay(request(path), env, async (url, options) => {
    assert.equal(url, env.PICKMYVIEW_API_ORIGIN + path);
    assert.equal(options?.redirect, "manual");
    const headers = new Headers(options?.headers);
    assert.equal(headers.get("x-pmv-relay"), env.PICKMYVIEW_RELAY_KEY);
    assert.equal(headers.get("x-csrf-token"), "fixture");
    assert.equal(headers.get("x-forwarded-for"), null);
    return new Response(null, {
      status: 204,
      headers: {
        location: env.PICKMYVIEW_AUTH_ORIGIN + "/authorize",
        "x-pmv-relay": "omit",
        "set-cookie": "__Host-pmv-login=sample; Secure; HttpOnly; Path=/",
      },
    });
  });
  assert.equal(res.status, 204);
  assert.equal(res.headers.has("x-pmv-relay"), false);
  assert.equal(res.headers.getSetCookie().length, 1);
  assert.match(res.headers.get("cache-control")!, /no-store/);
  const refused = await relay(
    request(path),
    env,
    async () =>
      new Response(null, {
        status: 204,
        headers: { location: "https://other.example" },
      }),
  );
  assert.equal(refused.status, 502);
  assert.equal(
    (
      await relay(request(path), env, async () => {
        throw Error("private");
      })
    ).status,
    503,
  );
});

test("hosted demo startup and direct access fail closed", () => {
  const options = {
    ...env,
    BOOKING_PROVIDER: "disabled",
    OIDC_CLIENT_ID: "test",
    OIDC_ISSUER: "https://auth.example",
    DATABASE_URL:
      "postgresql://pmv_runtime@db.example/demo?sslmode=verify-full",
  };
  checkHosting(options);
  for (const override of [
    { DATABASE_URL: "postgresql://postgres@db.example/demo" },
    { BOOKING_PROVIDER: "mock" },
    { OLLAMA_MODEL: "test" },
    { PMV_SIMULATION_PROVIDER: "test" },
  ])
    assert.throws(() => checkHosting({ ...options, ...override }));
  const guard = relayGuard(env);
  for (const [path, key, expected] of [
    ["/v1/matches", "bad", 404],
    ["/v1/matches", env.PICKMYVIEW_RELAY_KEY, 200],
    ["/v1/admin/venues", env.PICKMYVIEW_RELAY_KEY, 404],
    ["/health/ready", "bad", 404],
  ] as const) {
    let result = 0;
    const req = { path, headers: { "x-pmv-relay": key }, get: () => key };
    guard(
      req as never,
      {
        status(n: number) {
          result = n;
          return { end() {} };
        },
      } as never,
      () => {
        result = 200;
      },
    );
    assert.equal(result, expected);
    assert.deepEqual(req.headers, {});
  }
});
test("shared admission bounds a client and the combined login and request budgets", () => {
  let time = 0;
  const admit = admission(() => time);
  for (let n = 0; n < 30; n++)
    assert.equal(admit(String(n % 3), "login"), true);
  assert.equal(admit("new", "login"), false);
  time += 60_000;
  for (let n = 0; n < 60; n++) assert.equal(admit("one", "guest"), true);
  assert.equal(admit("one", "guest"), false);
  assert.equal(admit("two", "guest"), true);
  time += 60_000;
  for (let n = 0; n < 6000; n++)
    assert.equal(admit(String(n % 3), "asset"), true);
  assert.equal(admit("new", "asset"), false);
});
