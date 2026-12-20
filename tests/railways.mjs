import { reviewProvider } from "./booking.mjs";
import { capturePositions } from "./position-views.mjs";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";

export async function railwayJourney(browser, origin, viewerScripts) {
  const root = "test-results/railways";
  await mkdir(root, { recursive: true });
  for (const [service, code, from, to, title] of [
    ["ghat", "CC", "Mumbai CSMT", "Pune Junction", "Ghat Morning"],
    ["deccan", "SL", "CSMT", "PUNE", "Deccan Night"],
    ["sabarmati", "1A", "NDLS", "ADI", "Sabarmati Night"],
  ]) {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 850 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const link = (name) => page.getByRole("link", { name, exact: true });
    const shot = (name, selector) =>
      page.locator(selector).screenshot({ path: root + "/" + name + ".png" });
    const audit = async () => {
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      assert.deepEqual(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
      );
    };
    try {
      await page.goto(origin + "/railways");
      if (code === "CC") {
        await audit();
        await shot("discovery-desktop", ".rail-hero");
        await page.setViewportSize({ width: 390, height: 844 });
        await shot("discovery-mobile", ".rail");
      }
      await page.getByLabel("From station").fill(from);
      await page.getByLabel("To station").fill(to);
      await page.getByRole("button", { name: "Search trains" }).click();
      if (code === "CC") await shot("results", "#results");
      await link(title).click();
      if (code === "SL") await shot("timeline", ".rail-timeline");
      await link("Explore " + code).click();
      await shot(service + "-layout", "#layout");
      await page.locator(".rail-place").first().focus();
      await page.keyboard.press("Enter");
      await link("Pin " + code + "-1").click();
      await page.locator(".rail-place").nth(1).click();
      await page
        .getByRole("heading", { name: "Compare accommodation" })
        .waitFor();
      await page.reload();
      await page
        .getByRole("heading", { name: "Compare accommodation" })
        .waitFor();
      if (code === "SL")
        await capturePositions(page, "railways-sleeper", "#preview canvas");
      if (code === "CC") {
        await audit();
        await capturePositions(page, "railways", "#preview canvas");
        await shot("comparison", "#preview");
      }
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (code === "SL") await shot("recommendation", "#preferences");
      await link("Use suggested preference").click();
      await link("Review demo handoff").click();
      await page.reload();
      await page
        .getByRole("heading", { name: "Demo journey summary" })
        .waitFor();
      await reviewProvider(page, "rail-" + code, true);
      if (code === "1A") {
        await audit();
        await shot("summary", ".rail");
      }
      await link("Return to coach").click();
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  }
  for (const path of [
    "/railways",
    "/railways/deccan",
    "/railways/sabarmati/coach",
  ]) {
    const page = await browser.newPage();
    try {
      await page.goto(origin + path);
      await page.waitForLoadState("networkidle");
      const resources = await page.evaluate(() =>
        performance.getEntriesByType("resource").map((r) => r.name),
      );
      assert.ok(!resources.some((url) => viewerScripts.includes(url)));
      const bytes = await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .filter((r) => new URL(r.name).pathname.endsWith(".js"))
          .reduce((sum, r) => sum + r.encodedBodySize, 0),
      );
      assert.ok(bytes > 0 && bytes <= 220 * 1024);
      console.log(path, bytes, "encoded JS bytes");
    } finally {
      await page.close();
    }
  }
}
