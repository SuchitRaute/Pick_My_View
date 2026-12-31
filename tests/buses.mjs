import { reviewProvider } from "./booking.mjs";
import { capturePositions } from "./position-views.mjs";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
export async function busJourney(browser, origin, viewerScripts) {
  const root = "test-results/buses";
  let receiptPath;
  await mkdir(root, { recursive: true });
  for (const [service, title, destination] of [
    ["ridge", "Ridge Dayliner", "Pune"],
    ["moon", "Moon Coast", "Goa"],
    ["coral", "Coral Meridian", "Pune"],
  ]) {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 880 },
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
    const fits = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "Overflow on " + page.url(),
      );
    try {
      await page.goto(origin);
      await page.locator('a[href="/buses"]:visible').first().click();
      if (service === "ridge") {
        await audit();
        await shot("discovery-desktop", ".bus-hero");
        await page.setViewportSize({ width: 390, height: 844 });
        await shot("discovery-mobile", ".bus-hero");
      }
      await page.getByLabel("To city").fill(destination);
      await page.getByRole("button", { name: "Search buses" }).click();
      if (service === "ridge") {
        await page.getByText("Filters and sorting").click();
        await shot("filters", ".bus-form details");
        await shot("results", "#results");
      }
      if (service === "ridge") {
        await page
          .getByRole("button", { name: "Save " + title, exact: true })
          .click();
        await page.goto(origin + "/favorites");
        await page.reload();
      }
      await link(title).click();
      if (service === "moon")
        await shot("timeline", "section.bus-panel >> nth=0");
      await page.getByRole("button", { name: "Explore interior" }).click();
      if (service === "moon") await link("Deck 1 · Upper berths").click();
      await shot(service + "-layout", "#layout");
      const places = page.locator(".bus-grid a");
      await places.first().focus();
      await page.keyboard.press("Enter");
      await page.waitForURL((url) => url.searchParams.has("view"));
      const id = new URL(page.url()).searchParams.get("view");
      await link("Pin " + id).click();
      await places.nth(1).click();
      await page.getByRole("heading", { name: "Compare places" }).waitFor();
      await page.reload();
      await page.getByRole("heading", { name: "Compare places" }).waitFor();
      if (service === "ridge")
        await capturePositions(page, "buses-seated", "#comparison canvas");
      if (service === "moon") {
        await capturePositions(page, "buses", "#comparison canvas");
        await shot("comparison", "#comparison");
        await shot("suggestion", "#advisor");
      }
      for (const [width, height] of [
        [320, 700],
        [390, 844],
        [844, 390],
        [768, 1024],
        [1366, 880],
      ]) {
        await page.setViewportSize({ width, height });
        await fits();
        if (width === 844 && service === "moon")
          await shot("landscape", "#layout");
      }
      if (service === "ridge") await audit();
      if (service === "coral") {
        await page.getByLabel("Travelers").selectOption("2");
        await page.getByLabel("Essential access").selectOption("Step-free");
        await page.getByRole("button", { name: "Update preferences" }).click();
      }
      await link("Use recommendation").click();
      await page.getByRole("link", { name: /Review demo handoff/ }).click();
      await reviewProvider(page, "bus-" + service);
      const receiptHref = await link("Confirm demo handoff").getAttribute(
        "href",
      );
      assert.ok(receiptHref);
      const expected = new URL(receiptHref, page.url()).href;
      await link("Confirm demo handoff").click();
      await page.waitForURL(expected);
      await page
        .getByText(/Simulated handoff complete with Demo referral desk/)
        .waitFor();
      await page.reload();
      await page.getByRole("heading", { name: "Demo receipt" }).waitFor();
      if (service === "coral") {
        await audit();
        await shot("receipt", ".bus-panel");
        receiptPath = new URL(page.url()).pathname + new URL(page.url()).search;
      }
      await link("Return to interior").click();
      assert.ok(new URL(page.url()).searchParams.get("chosen"));
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  }
  for (const path of [
    "/buses",
    "/buses/moon",
    "/buses/ridge/interior",
    receiptPath,
  ]) {
    const page = await browser.newPage();
    try {
      await page.goto(origin + path);
      await page.waitForLoadState("networkidle");
      const scripts = await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .filter((r) => new URL(r.name).pathname.endsWith(".js"))
          .map((r) => [r.name, r.encodedBodySize]),
      );
      const bytes = scripts.reduce((sum, r) => sum + r[1], 0);
      assert.ok(bytes > 0 && bytes <= 225280);
      assert.ok(scripts.every(([url]) => !viewerScripts.includes(url)));
      console.log(new URL(origin + path).pathname, bytes, "encoded JS bytes");
    } finally {
      await page.close();
    }
  }
}
