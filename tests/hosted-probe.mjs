import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { probe } from "../scripts/probe-hosted.mjs";

const api = "https://fixture.onrender.com";
const site = "https://fixture.vercel.app";
const key = randomBytes(32).toString("hex");
const env = {
  PICKMYVIEW_API_ORIGIN: api,
  PICKMYVIEW_SITE_ORIGIN: site,
  PICKMYVIEW_RELAY_KEY: key,
};
const inputs = Array.from({ length: 8 }, (_, i) => ({
  domain: String(i),
  scope: "fixture-" + i,
}));

function mock({
  duplicate = false,
  source = "simulated",
  ready = true,
  corrupt = false,
} = {}) {
  let n = 0;
  return async (url, opts) => {
    const { origin, pathname } = new URL(url);
    assert.equal(opts.redirect, "error");
    assert.equal(opts.cache, "no-store");
    const headers = {
      "referrer-policy": "no-referrer",
      "cache-control": "private, no-store",
    };
    const denied = () => new Response(null, { status: 404 });
    if (origin === api) {
      assert.equal(opts.method, "GET");
      if (!opts.headers["x-pmv-relay"]) return denied();
      assert.equal(opts.headers["x-pmv-relay"], key);
      assert.match(pathname, /^\/health\/(live|ready)$/);
      return Response.json(
        { ok: ready || pathname.endsWith("/live") },
        { headers },
      );
    }
    assert.equal(origin, site);
    assert.ok(!JSON.stringify(opts).includes(key));
    if (pathname.startsWith("/help/")) {
      const nonce = duplicate ? "abc" : String(++n);
      return new Response('<script nonce="' + nonce + '"></script>', {
        headers: {
          ...headers,
          "content-security-policy":
            "script-src 'nonce-" + nonce + "' 'strict-dynamic'",
          "x-frame-options": "DENY",
          "x-content-type-options": "nosniff",
        },
      });
    }
    if (pathname === "/v1/matches")
      return Response.json({ items: [{}] }, { headers });
    if (pathname === "/v1/sessions")
      return Response.json(
        { items: [{}], source: "demo", member: false },
        { headers },
      );
    if (pathname.startsWith("/surfaces/")) {
      const bytes = await readFile(
        new URL("../apps/web/public" + pathname, import.meta.url),
      );
      return new Response(corrupt ? bytes.subarray(1) : bytes, {
        headers: {
          ...headers,
          "content-type": "image/webp",
          "cache-control": "public, immutable, max-age=31536000",
        },
      });
    }
    if (pathname === "/v1/intelligence/recommendations") {
      assert.equal(opts.method, "POST");
      assert.equal(opts.headers.origin, site);
      return Response.json(
        {
          scope: JSON.parse(opts.body).scope,
          source,
          method: "learned",
          groups: [{}],
        },
        { headers },
      );
    }
    return denied();
  };
}
test("host sample uses two private health requests and eight scoped simulations", async () => {
  const result = await probe(env, inputs, mock());
  assert.equal(result.ok, true);
  assert.equal(result.rows.length, 24);
  assert.equal(result.rows.filter((x) => x.immutable).length, 2);
  assert.equal(result.rows.filter((x) => x.method === "learned").length, 8);
  assert.ok(!JSON.stringify(result).includes(key));
});
test("invalid targets or TLS fail before sending", async () => {
  let sent = false;
  for (const changes of [
    { PICKMYVIEW_API_ORIGIN: api + ".example" },
    { PICKMYVIEW_SITE_ORIGIN: site + "/" },
    { NODE_TLS_REJECT_UNAUTHORIZED: "0" },
  ]) {
    const result = await probe({ ...env, ...changes }, inputs, () => {
      sent = true;
    });
    assert.equal(result.failed, "configuration");
  }
  assert.equal(sent, false);
});
test("host sample rejects stale nonces, a missing catalogue and a live response", async () => {
  for (const [settings, label] of [
    [{ duplicate: true }, "terms"],
    [{ ready: false }, "ready"],
    [{ source: "live" }, "recommendation-1"],
  ]) {
    assert.equal((await probe(env, inputs, mock(settings))).failed, label);
  }
});
test("redirects and private error details do not escape the probe", async () => {
  for (const send of [
    () => Response.redirect(site),
    () => {
      throw Error(key + api);
    },
  ]) {
    const result = await probe(env, inputs, send);
    assert.equal(result.failed, "direct");
    assert.ok(!JSON.stringify(result).includes(key));
    assert.ok(!JSON.stringify(result).includes(api));
  }
});
test("asset byte changes stop the sample before recommendations", async () => {
  const result = await probe(env, inputs, mock({ corrupt: true }));
  assert.equal(result.failed, "daylight-f316869a4f00.webp");
});
test("the study must be absent even when the design page is blocked", async () => {
  const send = mock();
  const result = await probe(env, inputs, (url, opts) =>
    url.endsWith("/design/stadium-study.jpg")
      ? new Response("study")
      : send(url, opts),
  );
  assert.equal(result.failed, "design-image");
  assert.ok(!result.rows.some((row) => row.method));
});
test("a preview credential is scoped to the web host and redacted on failure", async () => {
  const secret = randomBytes(24).toString("hex");
  const preview = { ...env, VERCEL_AUTOMATION_BYPASS_SECRET: secret };
  const send = mock();
  const inspect = async (url, opts) => {
    if (opts.redirect === "manual") {
      assert.equal(new URL(url).origin, site);
      assert.deepEqual(opts.headers, {});
      return new Response(null, { status: 401 });
    }
    assert.equal(
      opts.headers["x-vercel-protection-bypass"],
      new URL(url).origin === site ? secret : undefined,
    );
    return send(url, opts);
  };
  const result = await probe(preview, inputs, inspect);
  assert.equal(result.learned, 8);
  assert.equal(result.rows.length, 27);
  for (const response of [
    new Response("public"),
    Response.redirect("https://other.example"),
  ]) {
    assert.equal(
      (await probe(preview, inputs, async () => response)).failed,
      "preview-page",
    );
  }
  const reflected = await probe(preview, inputs, async (url, opts) => {
    const result = await inspect(url, opts);
    if (url.startsWith(site) && result.ok) result.headers.set("x-echo", secret);
    return result;
  });
  assert.equal(reflected.failed, "privacy");
  assert.ok(!JSON.stringify(reflected).includes(secret));
  assert.equal(
    (
      await probe(
        { ...env, VERCEL_AUTOMATION_BYPASS_SECRET: key },
        inputs,
        inspect,
      )
    ).failed,
    "configuration",
  );
});
