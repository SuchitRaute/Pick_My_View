// One manual sample against an operator-verified deployment. No retries or redirects.
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const ensure = (ok) => {
  if (!ok) throw Error("Probe condition failed");
};
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");

export async function samples(root) {
  const raw = await readFile(resolve(root, "candidate.json"));
  const receipt = JSON.parse(raw);
  const baseline = JSON.parse(
    await readFile(
      new URL(
        "../docs/design/evidence/phase-11/validation.json",
        import.meta.url,
      ),
    ),
  );
  const release = JSON.parse(
    await readFile(
      new URL("../docs/design/evidence/phase-11/studio.json", import.meta.url),
    ),
  );
  ensure(receipt.build === release.build && digest(raw) === release.receipt);
  for (const [path, expected] of Object.entries(receipt.outputs)) {
    if (path.startsWith("apps/api/"))
      ensure(digest(await readFile(resolve(root, path))) === expected);
  }
  const require = createRequire(
    resolve(root, "apps/api/dist/apps/api/src/main.js"),
  );
  const { schema } = require("./intelligence/ranking.js");
  const { retrieve } = require("./intelligence/retrieve.js");
  const { context } = require("../../../packages/intelligence/request.js");
  const fixtureData = await readFile(
    new URL("../tests/render-fixtures.json", import.meta.url),
  );
  ensure(
    digest(fixtureData) === baseline.testInputs["tests/render-fixtures.json"],
  );
  const fixtures = JSON.parse(fixtureData);
  return fixtures.map(({ name, path }) => {
    const domain = name[0].toUpperCase() + name.slice(1);
    const ref = context(domain, new URL(path, "http://localhost"));
    const data = retrieve(domain, ref.key, ref.query);
    return schema.parse({
      ...ref,
      version: 1,
      scope: data.scope,
      preferences: {
        party: data.fixedParty ?? 1,
        terms: [],
        unit: "",
        access: false,
        budget: null,
        priority: "view",
      },
    });
  });
}

export async function probe(env, inputs, send = fetch, mode = "preview") {
  const api = env.PICKMYVIEW_API_ORIGIN;
  const site = env.PICKMYVIEW_SITE_ORIGIN;
  const key = env.PICKMYVIEW_RELAY_KEY;
  // Required for previews. Never forward it to the API.
  const preview = env.VERCEL_AUTOMATION_BYPASS_SECRET;
  const rows = [];
  let stage = "configuration";
  try {
    ensure(
      /^https:\/\/[a-z0-9-]+\.onrender\.com$/.test(api) &&
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(site) &&
        /^[a-f0-9]{64}$/.test(key) &&
        env.NODE_TLS_REJECT_UNAUTHORIZED !== "0",
    );
    ensure(
      (mode === "public" && preview === undefined) ||
        (mode === "preview" &&
          typeof preview === "string" &&
          /^[A-Za-z0-9_-]{16,256}$/.test(preview) &&
          preview !== key),
    );
    ensure(
      inputs.length === 8 && new Set(inputs.map((x) => x.domain)).size === 8,
    );
    async function check(
      label,
      target,
      path,
      expected,
      inspect,
      body,
      assetHash,
    ) {
      stage = label;
      const headers = {};
      if (target === api && expected === 200) headers["x-pmv-relay"] = key;
      if (target === site && preview)
        headers["x-vercel-protection-bypass"] = preview;
      if (body) {
        headers.origin = site;
        headers["content-type"] = "application/json";
      }
      const start = performance.now();
      const result = await send(target + path, {
        method: body ? "POST" : "GET",
        body: body && JSON.stringify(body),
        headers,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(label === "direct" ? 85000 : 10000),
      });
      const row = { check: label, status: result.status, ms: 0 };
      rows.push(row);
      try {
        ensure(
          result.status === expected &&
            !result.redirected &&
            !result.headers.has("x-pmv-relay") &&
            !result.headers.has("x-vercel-protection-bypass"),
        );
        for (const value of result.headers.values())
          ensure(
            !value.includes(key) && (!preview || !value.includes(preview)),
          );
        if (expected === 200) {
          const policy = result.headers.get("cache-control") ?? "";
          if (!assetHash) ensure(/(?:^|,\s*)no-store(?:,|$)/i.test(policy));
          ensure(result.headers.get("referrer-policy") === "no-referrer");
          const bytes = [];
          let size = 0;
          for await (const chunk of result.body) {
            size += chunk.length;
            ensure(size <= 2000000);
            bytes.push(chunk);
          }
          const data = Buffer.concat(bytes);
          if (assetHash) {
            ensure(
              result.headers.get("content-type")?.startsWith("image/webp") &&
                digest(data) === assetHash &&
                policy
                  .toLowerCase()
                  .split(",")
                  .map((v) => v.trim())
                  .sort()
                  .join(",") === "no-store,private",
            );
            row.bytes = size;
            row.cache = "private, no-store";
            return;
          }
          const text = data.toString("utf8");
          ensure(!text.includes(key) && (!preview || !text.includes(preview)));
          inspect(text, result.headers);
        } else await result.body?.cancel();
      } finally {
        row.ms = Math.round(performance.now() - start);
      }
    }
    const inventory = JSON.parse(
      await readFile(
        new URL(
          "../docs/design/evidence/phase-11/public-files.json",
          import.meta.url,
        ),
      ),
    );
    const files = Object.keys(inventory);
    ensure(
      files.length === 14 &&
        files.every((file) =>
          /^(discovery|licenses|movies|surfaces)\/[a-z0-9-]+\.(webp|txt)$/.test(
            file,
          ),
        ),
    );
    if (preview) {
      for (const [label, path] of [
        ["preview-page", "/help/privacy"],
        ["preview-studio", "/studio"],
        ["preview-api", "/v1/sessions"],
        ...files.map((file) => ["preview-" + file, "/" + file]),
      ]) {
        stage = label;
        const start = performance.now();
        const response = await send(site + path, {
          method: "GET",
          headers: {},
          cache: "no-store",
          redirect: "manual",
          signal: AbortSignal.timeout(10000),
        });
        await response.body?.cancel();
        rows.push({
          check: label,
          status: response.status,
          ms: Math.round(performance.now() - start),
        });
        ensure(
          !response.redirected &&
            ([401, 403].includes(response.status) ||
              ([302, 303, 307].includes(response.status) &&
                new URL(response.headers.get("location")).origin ===
                  "https://vercel.com")),
        );
      }
    }
    await check("direct", api, "/v1/matches", 404);
    for (const name of ["live", "ready"]) {
      const path = "/health/" + name;
      await check(name + "-private", api, path, 404);
      await check(name, api, path, 200, (text) =>
        ensure(JSON.parse(text).ok === true),
      );
    }
    const nonces = new Set();
    for (const page of ["help", "privacy", "terms", "access"]) {
      const path = page === "help" ? "/help" : "/help/" + page;
      await check(page, site, path, 200, (text, h) => {
        const scripts = h
          .get("content-security-policy")
          ?.split(";")
          .map((x) => x.trim())
          .find((x) => x.startsWith("script-src "));
        const nonce = scripts?.match(/'nonce-([a-zA-Z0-9+/=]+)'/)?.[1];
        ensure(
          text.includes('id="operator"') &&
            text.includes("Suchit Raute") &&
            text.includes("non-commercial demonstration") &&
            digest(text.match(/href="mailto:([^"]+)"/)?.[1] ?? "") ===
              "cc658adeabb9f571a3c191f166f131b8d5751298657a2b91c73874dff7de40b9" &&
            nonce &&
            !nonces.has(nonce) &&
            !scripts.includes("'unsafe-inline'") &&
            scripts.includes("'strict-dynamic'") &&
            text.includes('nonce="' + nonce + '"') &&
            h.get("x-frame-options") === "DENY" &&
            h.get("x-content-type-options") === "nosniff",
        );
        nonces.add(nonce);
      });
    }
    await check("admin", site, "/v1/admin/venues", 404);
    await check("callback", site, "/v1/referrals/simulation-events", 404);
    await check("design-route", site, "/design-system", 404);
    await check("design-image", site, "/design/stadium-study.jpg", 404);
    await check(
      "design-optimizer",
      site,
      "/_next/image?url=%2Fdesign%2Fstadium-study.jpg&w=640&q=75",
      404,
    );
    await check("matches", site, "/v1/matches", 200, (text) =>
      ensure(JSON.parse(text).items?.length > 0),
    );
    await check("catalogue", site, "/v1/sessions", 200, (text) => {
      const response = JSON.parse(text);
      ensure(
        response.source === "demo" &&
          response.member === false &&
          Array.isArray(response.items) &&
          response.items.length > 0,
      );
    });
    stage = "assets";
    const photo = "discovery/stadium.webp";
    ensure(/^[a-f0-9]{64}$/.test(inventory[photo]));
    await check(
      "stadium",
      site,
      "/" + photo,
      200,
      null,
      undefined,
      inventory[photo],
    );
    for (const file of [
      "daylight-f316869a4f00.webp",
      "mown-grass-ef01fdb66a86.webp",
    ]) {
      const path = "/surfaces/" + file;
      const expected = digest(
        await readFile(new URL("../apps/web/public" + path, import.meta.url)),
      );
      ensure(
        inventory[path.slice(1)] === expected &&
          file.includes(expected.slice(0, 12)),
      );
      await check(file, site, path, 200, null, undefined, expected);
    }
    for (const [i, input] of inputs.entries()) {
      await check(
        "recommendation-" + (i + 1),
        site,
        "/v1/intelligence/recommendations",
        200,
        (text) => {
          const result = JSON.parse(text);
          ensure(
            result.source === "simulated" &&
              result.scope === input.scope &&
              Array.isArray(result.groups) &&
              result.groups.length > 0 &&
              ["learned", "rules"].includes(result.method),
          );
          rows.at(-1).method = result.method;
        },
        input,
      );
    }
    const learned = rows.filter((row) => row.method === "learned").length;
    if (learned !== inputs.length)
      return { ok: false, failed: "model", learned, rows };
    return { ok: true, learned, rows };
  } catch {
    // Network, TLS, parsing and assertion errors can contain private data.
    return { ok: false, failed: stage, rows };
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const [, , root, flag, ...extra] = process.argv;
    ensure(!extra.length && (flag === undefined || flag === "--public"));
    const result = await probe(
      process.env,
      await samples(root),
      fetch,
      flag ? "public" : "preview",
    );
    console.log(JSON.stringify(result));
    if (!result.ok) process.exitCode = 1;
  } catch {
    console.error("Unable to prepare the verified sample inputs.");
    process.exitCode = 1;
  }
}
