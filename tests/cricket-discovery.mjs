import { reviewProvider } from "./booking.mjs";
import assert from "node:assert/strict";
import AxeBuilder from "@axe-core/playwright";
export async function cricketJourney(browser, origin) {
  for (const width of [390, 1366]) {
    const ctx = await browser.newContext({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    try {
      const page = await ctx.newPage();
      page.setDefaultTimeout(8000);
      const button = (name) => page.getByRole("button", { name, exact: true });
      async function capture(stage) {
        await page.evaluate(() => document.fonts.ready);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          stage,
        );
        await page.screenshot({
          path: "test-results/cricket-" + width + "-" + stage + ".png",
          fullPage: true,
        });
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        assert.deepEqual(
          result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          [],
          stage,
        );
      }
      await page.goto(origin + "/");
      await page.locator('a[href="/cricket"]').first().click();
      await page.waitForLoadState("networkidle");
      const bytes = await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .filter((r) => new URL(r.name).pathname.endsWith(".js"))
          .reduce((n, r) => n + r.encodedBodySize, 0),
      );
      console.log("Cold cricket discovery", { width, bytes });
      assert.ok(bytes > 0 && bytes <= 220 * 1024);
      assert.equal(
        await page.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .some((entry) =>
              new URL(entry.name).pathname.startsWith("/surfaces/"),
            ),
        ),
        false,
        "Discovery downloaded immersive surface textures",
      );
      await capture("discovery");
      await page
        .getByRole("combobox", { name: /^City/ })
        .selectOption("Mumbai");
      await button("Apply filters").click();
      assert.equal(
        await page
          .getByRole("link", { name: "Match details", exact: true })
          .count(),
        1,
      );
      await button("Save Matchday at Wankhede").click();
      await page
        .getByRole("link", { name: "Match details", exact: true })
        .click();
      await capture("match");
      await page.getByRole("link", { name: "Explore venue" }).click();
      await capture("venue");
      await page.getByLabel("Stadium section").selectOption("East");
      await button("Show seats").click();
      await capture("section");
      const seat = page.getByRole("link", { name: "A2", exact: true });
      await seat.focus();
      await page.keyboard.press("Enter");
      await button("Pin for comparison").click();
      await button("Seat East · A3").click();
      await button("Compare with East · A2").click();
      await button("Cinematic Dark").click();
      await button("Recommend seats").click();
      await page.locator(".suggestions button").first().waitFor();
      await page.getByRole("spinbutton", { name: /Budget per seat/ }).fill("1");
      assert.equal(await page.locator(".suggestions button").count(), 0);
      await button("Recommend seats").click();
      await page.getByText(/No adjacent seats match/).waitFor();
      await page.reload();
      await page.getByRole("heading", { name: "Compare your seats" }).waitFor();
      await capture("comparison");
      if (width === 1366) {
        let release;
        const barrier = new Promise((ok) => {
          release = ok;
        });
        await page.route(
          "**/v1/handoff/**",
          async (route) => {
            await barrier;
            await route.continue();
          },
          { times: 1 },
        );
        const pending = page.waitForRequest("**/v1/handoff/**");
        await page
          .getByRole("button", { name: /Continue to mock partner/ })
          .first()
          .click();
        await pending;
        await button("Swap perspectives").click();
        const settled = page.waitForLoadState("networkidle");
        release();
        await settled;
        await page.waitForLoadState("networkidle");
        assert.equal(new URL(page.url()).pathname, "/studio");
        await button("Swap perspectives").click();
      }
      await page
        .getByRole("button", { name: /Continue to mock partner/ })
        .first()
        .click();
      await page
        .getByRole("heading", { name: "Partner handoff preview" })
        .waitFor();
      await reviewProvider(page, "cricket", true);
      await capture("handoff");
      await page.goBack();
      await page.getByRole("heading", { name: "Compare your seats" }).waitFor();
      await page.goForward();
      await page
        .getByRole("heading", { name: "Partner handoff preview" })
        .waitFor();
      await page.getByRole("link", { name: "Return to stadium" }).click();
      await page.getByRole("heading", { name: "Compare your seats" }).waitFor();
      assert.equal(
        await button("Seat East · A3").getAttribute("aria-pressed"),
        "true",
      );
      for (const id of ["eden", "narendra"]) {
        await page.goto(origin + "/cricket/" + id + "/venue");
        await page.getByText(/accessible routes await verification/).waitFor();
      }
    } finally {
      await ctx.close();
    }
  }
}
