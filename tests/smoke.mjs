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
      ready = (await fetch(origin + "/v1/matches")).ok;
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
  for (const width of [390, 768, 1366]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(origin);
    await page.waitForLoadState("networkidle");
    const bytes = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .filter((r) => new URL(r.name).pathname.endsWith(".js"))
        .reduce((sum, r) => sum + r.encodedBodySize, 0),
    );
    console.log("Cold studio JS encoded bytes", width, bytes);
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
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      audit.violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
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
  const page = await browser.newPage();
  await page.route("**/v1/matches", (r) =>
    r.fulfill({ status: 503, body: "unavailable" }),
  );
  await page.goto(origin);
  await page.getByText(/Match service unavailable/).waitFor();
  await page.unroute("**/v1/matches");
  await page.getByRole("button", { name: "Retry match data" }).click();
  await page.getByRole("button", { name: "Explore match" }).click();
  console.log(
    "Responsive, keyboard, comparison, handoff, accessibility and retry checks passed",
  );
} finally {
  await browser?.close();
  for (const child of children) child.kill();
}
