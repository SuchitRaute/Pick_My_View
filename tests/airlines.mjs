import { reviewProvider } from "./booking.mjs";
import { capturePositions } from "./position-views.mjs";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
export async function airlineJourney(browser, origin, viewerScripts) {
  const folder = "test-results/airlines";
  await mkdir(folder, { recursive: true });
  const paths = new Set();
  for (const [scenario, to, cabin, n, stops] of [
    ["domestic", "DEL", "Economy", "1", "direct"],
    ["premium", "DXB", "First", "1", "direct"],
    ["group", "DEL", "Economy", "2", "connecting"],
  ]) {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 900 },
      reducedMotion: "reduce",
    });
    try {
      const page = await context.newPage(),
        errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const link = (name) => page.getByRole("link", { name, exact: true });
      const shot = (name, selector) =>
        page
          .locator(selector)
          .first()
          .screenshot({ path: folder + "/" + name + ".png" });
      const audit = async () => {
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        assert.deepEqual(
          result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          [],
        );
      };
      const fits = async () =>
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "Page overflow " + page.url(),
        );
      await page.goto(origin + "/domains/airlines");
      await link("Explore flights and cabins").click();
      if (scenario === "domestic") {
        paths.add(page.url());
        await audit();
        await page.screenshot({ path: folder + "/discovery-desktop.png" });
        await page.setViewportSize({ width: 390, height: 844 });
        await fits();
        await page.screenshot({ path: folder + "/discovery-mobile.png" });
        await page
          .getByRole("button", { name: "Swap origin and destination" })
          .click();
        assert.equal(
          await page.getByLabel("From", { exact: true }).inputValue(),
          "DEL",
        );
        await page
          .getByRole("button", { name: "Swap origin and destination" })
          .click();
      }
      await page.getByLabel("To", { exact: true }).fill(to);
      await page
        .getByRole("combobox", { name: "Cabin", exact: true })
        .selectOption(cabin);
      await page
        .getByRole("combobox", { name: "Passengers", exact: true })
        .selectOption(n);
      await page.getByText("Filters and sorting", { exact: true }).click();
      await page
        .getByRole("combobox", { name: "Stops", exact: true })
        .selectOption(stops);
      if (scenario === "domestic") await shot("filters", "form details");
      await page.getByRole("button", { name: "Search flights" }).click();
      if (scenario === "domestic") {
        await shot("results", "section[aria-label='Flight results']");
        await page
          .getByRole("button", { name: "Save Mumbai to Delhi", exact: true })
          .click();
        await page.goto(origin + "/favorites");
        await page.reload();
        await link("Mumbai to Delhi").click();
      }
      await link("Explore flight").first().click();
      if (scenario === "premium") {
        paths.add(page.url());
        await audit();
        await shot("itinerary", ".air-panel");
      }
      await link("Explore cabin").click();
      if (scenario === "premium" || scenario === "domestic") {
        await shot(scenario + "-layout", ".fuselage");
        await audit();
      }
      const seats = page.locator(".seat-row .seat");
      await seats.first().focus();
      await page.keyboard.press("Enter");
      await page.getByRole("link", { name: /Pin for comparison/ }).click();
      await seats.nth(1).click();
      await page.getByRole("link", { name: /Pin for comparison/ }).click();
      assert.equal(await page.locator("#compare article").count(), 2);
      if (scenario === "premium") {
        await shot("preview", "#preview");
        await capturePositions(page, "airlines", "#compare canvas");
        await shot("comparison", "#compare");
        await shot(
          "recommendation",
          "section:has(> h2:text-is('Recommended for this segment'))",
        );
      }
      if (scenario === "group") {
        await page
          .getByText("Seat preferences and essential access", { exact: true })
          .click();
        await page.getByLabel("Require near-door position").check();
        await page.getByRole("button", { name: "Update preferences" }).click();
      }
      await link("Use recommended seats").click();
      if (scenario === "group") {
        await page
          .getByRole("navigation", { name: "Flight segments" })
          .getByRole("link")
          .nth(1)
          .click();
        assert.ok(new URL(page.url()).searchParams.get("seat0"));
        await link("Use recommended seats").click();
        await shot("multi-segment", "nav[aria-label='Flight segments']");
      }
      if (scenario === "premium") {
        paths.add(page.url());
        for (const [width, height] of [
          [320, 700],
          [390, 844],
          [844, 390],
          [768, 1024],
          [1366, 900],
        ]) {
          await page.setViewportSize({ width, height });
          await fits();
        }
      }
      await link("Review demo handoff").click();
      await reviewProvider(page, "air-" + scenario);
      const receiptHref = await link("Confirm simulated handoff").getAttribute(
        "href",
      );
      assert.ok(receiptHref);
      const expected = new URL(receiptHref, page.url()).href;
      await link("Confirm simulated handoff").click();
      await page.waitForURL(expected);
      await page
        .getByText(/Simulated handoff complete with Demo referral desk/)
        .waitFor();
      await page.reload();
      await page.getByRole("heading", { name: "Your demo receipt" }).waitFor();
      if (scenario === "group") {
        paths.add(page.url());
        await audit();
        await shot("receipt", "main.air");
        const bad = new URL(page.url());
        bad.searchParams.set("seat0", "3A,3B");
        const receipt = page.url();
        await page.goto(bad.href);
        await page
          .getByRole("heading", { name: "Review your seats again" })
          .waitFor();
        await page.goto(receipt);
      }
      await link("Return to cabin").click();
      assert.ok(new URL(page.url()).searchParams.get("seat0"));
      assert.deepEqual(errors, []);
    } finally {
      await context.close();
    }
  }
  for (const url of paths) {
    const page = await browser.newPage();
    try {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      const scripts = await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .filter((e) => new URL(e.name).pathname.endsWith(".js"))
          .map((e) => [e.name, e.encodedBodySize]),
      );
      const total = scripts.reduce((sum, e) => sum + e[1], 0);
      assert.ok(total > 0 && total <= 225280);
      assert.ok(scripts.every(([src]) => !viewerScripts.includes(src)));
      console.log(new URL(url).pathname, total, "Airline encoded JS bytes");
    } finally {
      await page.close();
    }
  }
}
