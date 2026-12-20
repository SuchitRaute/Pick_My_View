import { intelligenceJourney } from "./intelligence.mjs";
import { entertainmentJourney } from "./entertainment.mjs";
import { voyageJourneys } from "./voyages.mjs";
import { airlineJourney } from "./airlines.mjs";
import { busJourney } from "./buses.mjs";
import { railwayJourney } from "./railways.mjs";
import { moviesJourney } from "./movies.mjs";
import { immersiveJourney } from "./immersive.mjs";
import { cricketJourney } from "./cricket-discovery.mjs";
import { platformJourney } from "./platform.mjs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const origin = "http://127.0.0.1:3100";
const children = [];
let browser;
function start(args) {
  const child = spawn(process.execPath, args, {
    stdio: "inherit",
    windowsHide: true,
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: "1",
      BOOKING_PROVIDER: "mock",
      OLLAMA_MODEL: "",
    },
  });
  children.push(child);
}
// Refuse to test against an unrelated listener.
async function checkPort(port) {
  const { createServer } = await import("node:net");
  const probe = createServer();
  await new Promise((resolve, reject) =>
    probe.once("error", reject).listen(port, "127.0.0.1", resolve),
  );
  await new Promise((resolve) => probe.close(resolve));
}
try {
  await checkPort(3100);
  await checkPort(Number(process.env.PICKMYVIEW_API_PORT ?? 4101));
  start(["apps/api/dist/apps/api/src/main.js"]);
  start([
    "node_modules/next/dist/bin/next",
    "start",
    "apps/web",
    "-H",
    "127.0.0.1",
    "-p",
    "3100",
  ]);
  let ready = false;
  for (let attempt = 0; attempt < 80; attempt++) {
    if (children.some((child) => child.exitCode !== null))
      throw new Error("Server exited during startup");
    try {
      ready =
        (
          await fetch(
            "http://127.0.0.1:" +
              (process.env.PICKMYVIEW_API_PORT ?? 4101) +
              "/v1/matches",
          )
        ).ok && (await fetch(origin + "/v1/matches")).ok;
    } catch {
      ready = false;
    }
    if (ready) break;
    await wait(250);
  }
  assert.ok(ready, "Demo services must start");
  browser = await chromium.launch({
    channel: process.env.PMV_BROWSER_CHANNEL || undefined,
  });
  await mkdir("test-results", { recursive: true });
  await intelligenceJourney(browser, origin);
  await immersiveJourney(browser, origin);
  await cricketJourney(browser, origin);
  await platformJourney(browser, origin);
  for (const width of [390, 768, 1366]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(origin + "/studio");
    await page.waitForLoadState("networkidle");
    const bytes = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .filter((r) => new URL(r.name).pathname.endsWith(".js"))
        .reduce((sum, r) => sum + r.encodedBodySize, 0),
    );
    const timing = await page.evaluate(() => ({
      fcpMs: Math.round(
        performance.getEntriesByName("first-contentful-paint")[0]?.startTime ??
          0,
      ),
      fontBytes: performance
        .getEntriesByType("resource")
        .filter((r) => new URL(r.name).pathname.endsWith(".woff2"))
        .reduce((n, r) => n + r.encodedBodySize, 0),
    }));
    console.log("Cold studio", { width, jsBytes: bytes, ...timing });
    assert.ok(
      bytes > 0 && bytes <= 220 * 1024,
      "Cold studio exceeds JS budget",
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Horizontal overflow",
    );
    await page.getByRole("button", { name: "Explore match" }).focus();
    await page.keyboard.press("Enter");
    const seats = page
      .getByRole("button", { name: /^Seat / })
      .and(page.locator(":enabled"));
    await seats.first().click();
    await page.getByRole("button", { name: "Pin for comparison" }).click();
    await seats.nth(1).click();
    await page.getByRole("button", { name: /Compare with/ }).click();
    await page.getByRole("heading", { name: "Compare your seats" }).waitFor();
    const theme = page.getByRole("button", { name: "Cinematic Dark" });
    const pairBefore = await page.locator(".comparison").innerText();
    const selectedBefore = await page
      .locator(".seatgrid [aria-pressed=true]")
      .getAttribute("aria-label");
    const scripts = () =>
      page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .filter((r) => new URL(r.name).pathname.endsWith(".js"))
          .map((r) => r.name),
      );
    const before = await scripts();
    await theme.focus();
    await page.keyboard.press("Space");
    assert.equal(
      await page.locator("main").getAttribute("data-theme"),
      "cinematic",
    );
    assert.ok(await theme.evaluate((el) => el === document.activeElement));
    assert.equal(await page.locator(".comparison").innerText(), pairBefore);
    assert.equal(
      await page
        .locator(".seatgrid [aria-pressed=true]")
        .getAttribute("aria-label"),
      selectedBefore,
    );
    assert.equal(
      await page
        .getByRole("button", { name: "2D map" })
        .getAttribute("aria-pressed"),
      "true",
    );
    await page.waitForLoadState("networkidle");
    assert.deepEqual(await scripts(), before);
    if (width === 1366) {
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: "test-results/studio-cinematic.png" });
    }
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      audit.violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
      [],
    );
    await theme.click();
    if (width === 1366) {
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: "test-results/studio-ocean.png" });
    }
    const oceanAudit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      oceanAudit.violations.map((v) => [v.id, v.nodes.map((n) => n.html)]),
      [],
    );
    await page.screenshot({
      path: "test-results/studio-" + width + ".png",
      fullPage: true,
    });
    await page
      .getByRole("button", { name: /Continue to mock partner/ })
      .first()
      .click();
    await page
      .getByRole("heading", { name: "Partner handoff preview" })
      .waitFor();
    assert.deepEqual(errors, []);
    await context.close();
  }
  const page = await browser.newPage({ viewport: { width: 320, height: 568 } });
  assert.equal((await page.goto(origin + "/design-system")).status(), 404);
  await page.route("**/v1/matches", (r) =>
    r.fulfill({ status: 503, body: "unavailable" }),
  );
  await page.goto(origin + "/studio");
  await page.getByText(/Match service unavailable/).waitFor();
  await page.unroute("**/v1/matches");
  await page.getByRole("button", { name: "Retry match data" }).click();
  await page.getByRole("button", { name: "Explore match" }).click();
  await page
    .getByRole("button", { name: /^Seat / })
    .and(page.locator(":enabled"))
    .first()
    .click();
  const standTargets = await page
    .locator(".map button")
    .evaluateAll((buttons) =>
      buttons.map((button) => {
        const r = button.getBoundingClientRect();
        const map = button.parentElement.getBoundingClientRect();
        return (
          r.width >= 24 &&
          r.height >= 24 &&
          r.left >= map.left &&
          r.right <= map.right &&
          r.top >= map.top &&
          r.bottom <= map.bottom
        );
      }),
    );
  assert.equal(standTargets.length, 8);
  assert.ok(
    standTargets.every(Boolean),
    "Every stand target fits the small mobile map",
  );
  const chosen = page.locator(".seatgrid [aria-pressed=true]");
  const chosenName = await chosen.getAttribute("aria-label");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "gpu", {
      value: undefined,
      configurable: true,
    });
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      if (kind.startsWith("webgl")) return null;
      return original.call(this, kind, ...args);
    };
  });
  const loadedScripts = () =>
    page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .map((entry) => entry.name)
        .filter((url) => new URL(url).pathname.endsWith(".js")),
    );
  const mapScripts = new Set(await loadedScripts());
  await page.getByRole("button", { name: "3D view" }).click();
  await page.getByText("Graphics unavailable · stand map").waitFor();
  assert.equal(await chosen.getAttribute("aria-label"), chosenName);
  const viewerScripts = (await loadedScripts()).filter(
    (url) => !mapScripts.has(url),
  );
  assert.ok(
    viewerScripts.length,
    "Activating the viewer should load additional code",
  );
  await page.goto(origin);
  await page.waitForLoadState("networkidle");
  assert.ok(
    (await loadedScripts()).every((url) => !viewerScripts.includes(url)),
    "Discovery must not request the viewer scripts",
  );
  await moviesJourney(browser, origin, viewerScripts);
  await airlineJourney(browser, origin, viewerScripts);
  await voyageJourneys(browser, origin, viewerScripts);
  await busJourney(browser, origin, viewerScripts);
  await railwayJourney(browser, origin, viewerScripts);
  await entertainmentJourney(browser, origin, viewerScripts);
  console.log(
    "Responsive, keyboard, comparison, handoff, accessibility and retry checks passed",
  );
} finally {
  await browser?.close();
  for (const child of children) child.kill();
}
