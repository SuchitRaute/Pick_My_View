// Verify the newly built Help pages and the opt-in surface cache on loopback only.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "playwright";

const storage = "D:/DevStorage/PickMyView";
for (const key of [
  "TEMP",
  "TMP",
  "PLAYWRIGHT_BROWSERS_PATH",
  "NODE_COMPILE_CACHE",
]) {
  assert.ok(process.env[key]?.startsWith(storage + "/"));
}
const label = process.argv[2] ?? "phase11-rc4";
assert.ok(["phase11-rc3", "phase11-rc4"].includes(label));
const root = join(storage, "builds", label);
const manifest = JSON.parse(await readFile(join(root, "candidate.json")));
const inventory = JSON.parse(
  await readFile("docs/design/evidence/phase-11/public-files.json"),
);
const origin = "http://127.0.0.1:3198";
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const results = { build: manifest.build, pages: [], policies: [] };

async function verifyPages(browser) {
  for (const width of [320, 1280]) {
    const context = await browser.newContext({
      viewport: { width, height: 800 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    for (const path of [
      "/help",
      "/help/privacy",
      "/help/access",
      "/help/terms",
    ]) {
      const response = await page.goto(origin + path);
      assert.equal(response.status(), 200);
      const headers = response.headers();
      assert.match(headers["cache-control"], /no-store/);
      assert.equal(headers["referrer-policy"], "no-referrer");
      assert.match(headers["content-security-policy"], /'nonce-[^']+'/);
      const operator = page.getByRole("region", {
        name: "Support and privacy",
      });
      await operator.waitFor();
      const text = await operator.innerText();
      assert.match(text, /Suchit Raute/);
      assert.match(text, /independent developer/);
      assert.match(text, /non-commercial demonstration/);
      const link = operator.getByRole("link");
      const value = await link.innerText();
      assert.equal(
        hash(value),
        "cc658adeabb9f571a3c191f166f131b8d5751298657a2b91c73874dff7de40b9",
      );
      assert.equal(await link.getAttribute("href"), "mailto:" + value);
      await link.focus();
      assert.ok(await link.evaluate((el) => document.activeElement === el));
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      );
      const scan = await new AxeBuilder({ page }).analyze();
      assert.deepEqual(
        scan.violations.map((v) => v.id),
        [],
        path,
      );
      results.pages.push({ path, width, violations: scan.violations.length });
    }
    await context.close();
  }
}

// Keep the blocked design route separate from the image the studio actually uses.
async function verifyStudio(browser, env) {
  const api = spawn(process.execPath, ["apps/api/dist/apps/api/src/main.js"], {
    cwd: root,
    env: { ...env, BOOKING_PROVIDER: "mock", OLLAMA_MODEL: "" },
    windowsHide: true,
    stdio: "ignore",
  });
  try {
    let ready = false;
    for (let i = 0; i < 80; i++) {
      assert.equal(api.exitCode, null);
      try {
        const response = await fetch("http://127.0.0.1:4101/v1/matches", {
          redirect: "error",
        });
        await response.body?.cancel();
        if (response.ok) {
          ready = true;
          break;
        }
      } catch {}
      await wait(250);
    }
    assert.ok(ready);
    results.studio = [];
    for (const width of [390, 768, 1366]) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(new URL(r.url()).pathname);
      });
      const photo = page.waitForResponse(origin + "/discovery/stadium.webp");
      const [response, asset] = await Promise.all([
        page.goto(origin + "/studio"),
        photo,
      ]);
      assert.equal(response.status(), 200);
      assert.equal(asset.status(), 200);
      assert.equal(
        hash(await asset.body()),
        inventory["discovery/stadium.webp"],
      );
      await page.waitForLoadState("networkidle");
      assert.match(
        await page.locator(".studio-mast .provenance").innerText(),
        /Manas46951.*CC BY-SA 4\.0/,
      );
      const bytes = await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .filter((r) => new URL(r.name).pathname.endsWith(".js"))
          .reduce((n, r) => n + r.encodedBodySize, 0),
      );
      assert.ok(bytes > 0 && bytes <= 220 * 1024);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      const scan = await new AxeBuilder({ page }).analyze();
      assert.deepEqual(
        scan.violations.map((v) => v.id),
        [],
      );
      assert.deepEqual(errors, []);
      results.studio.push({
        width,
        jsBytes: bytes,
        violations: scan.violations.length,
      });
      await context.close();
    }
  } finally {
    if (api.exitCode === null) {
      const done = once(api, "exit");
      api.kill();
      await done;
    }
  }
}

async function verify(mode) {
  const env = { ...process.env };
  delete env.DATABASE_URL;
  delete env.PICKMYVIEW_PUBLIC_SURFACE_CACHE;
  if (mode !== "default") env.PICKMYVIEW_PUBLIC_SURFACE_CACHE = "1";
  if (mode === "preview") {
    env.VERCEL = "1";
    env.VERCEL_ENV = "preview";
  }
  const server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "apps/web",
      "-H",
      "127.0.0.1",
      "-p",
      "3198",
    ],
    {
      cwd: root,
      env,
      windowsHide: true,
      stdio: ["ignore", "ignore", "inherit"],
    },
  );
  let browser;
  try {
    const build = "/_next/static/" + manifest.build + "/_buildManifest.js";
    for (let i = 0; i < 80; i++) {
      assert.equal(server.exitCode, null);
      try {
        if ((await fetch(origin + build)).ok) break;
      } catch {}
      await wait(250);
    }
    assert.equal(server.exitCode, null);
    assert.equal((await fetch(origin + build)).status, 200);
    const assets = Object.keys(inventory).filter((path) =>
      path.startsWith("surfaces/"),
    );
    assert.equal(assets.length, 2);
    for (const file of assets) {
      const response = await fetch(origin + "/" + file, { redirect: "error" });
      assert.equal(response.status, 200);
      assert.equal(
        hash(Buffer.from(await response.arrayBuffer())),
        inventory[file],
      );
      assert.ok(file.includes(inventory[file].slice(0, 12)));
      const policy = response.headers.get("cache-control");
      assert.equal(
        policy,
        mode === "opt-in"
          ? "private, max-age=3600, immutable"
          : "private, no-store",
      );
      results.policies.push({ mode, file, policy });
    }
    for (const path of [
      "/help",
      "/" + assets[0] + "?variant=1",
      "/discovery/stadium.webp",
      "/surfaces/unreviewed-000000000000.webp",
      "/design-system",
      "/design/stadium-study.jpg",
      "/_next/image?url=%2Fdesign%2Fstadium-study.jpg&w=640&q=75",
    ]) {
      const response = await fetch(origin + path, { redirect: "error" });
      const expected =
        path.includes("design") || path.includes("unreviewed") ? 404 : 200;
      assert.equal(response.status, expected, path);
      assert.doesNotMatch(
        response.headers.get("cache-control") ?? "",
        /immutable/,
        path,
      );
      await response.body?.cancel();
    }
    if (mode === "default") {
      browser = await chromium.launch({ channel: "chromium" });
      await verifyPages(browser);
      if (label === "phase11-rc4") await verifyStudio(browser, env);
    }
  } finally {
    await browser?.close();
    if (server.exitCode === null) {
      const closed = once(server, "exit");
      server.kill();
      await closed;
    }
  }
}
for (const mode of ["default", "preview", "opt-in"]) await verify(mode);
console.log(JSON.stringify(results, null, 2));
