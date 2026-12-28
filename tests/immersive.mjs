import assert from "node:assert/strict";
import AxeBuilder from "@axe-core/playwright";
export async function immersiveJourney(browser, origin) {
  for (const width of [1366, 390]) {
    const ctx = await browser.newContext({
      viewport: { width, height: 850 },
      reducedMotion: "reduce",
      hasTouch: width === 390,
      ...(width === 1366 && process.env.PMV_RECORD_CRICKET
        ? {
            recordVideo: {
              dir: process.env.PMV_RECORD_CRICKET,
              size: { width: 800, height: 500 },
            },
          }
        : {}),
    });
    try {
      const page = await ctx.newPage();
      const button = (name) => page.getByRole("button", { name, exact: true });
      const stage = page.locator(".stage");
      const capture = async (name) => {
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        await stage.screenshot({
          path: "test-results/immersive-" + name + ".png",
        });
      };
      await page.goto(origin + "/studio?graphicsTrace=1&backend=webgl");
      await page.waitForLoadState("networkidle");
      const js = () =>
        page.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .filter((r) => new URL(r.name).pathname.endsWith(".js"))
            .reduce((sum, r) => sum + r.encodedBodySize, 0),
        );
      const initial = await js();
      assert.ok(initial > 0 && initial <= 220 * 1024);
      assert.equal(
        await page.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .some((entry) =>
              new URL(entry.name).pathname.startsWith("/surfaces/"),
            ),
        ),
        false,
      );
      const missingSurfaces = new Set();
      if (width === 390)
        await page.route("**/surfaces/*.webp", async (route) => {
          missingSurfaces.add(new URL(route.request().url()).pathname);
          await route.abort();
        });
      await button("3D view").click();
      const canvas = stage.locator("canvas[data-trace]");
      await canvas.waitFor({ timeout: 90000 });
      if (width === 390) {
        await stage
          .getByRole("status")
          .filter({ hasText: "Some stadium textures are unavailable" })
          .waitFor();
        assert.equal(missingSurfaces.size, 2);
        await page.unroute("**/surfaces/*.webp");
      }
      console.log(
        "Graphics bench",
        width,
        initial,
        (await js()) - initial,
        await canvas.getAttribute("data-trace"),
      );
      if (width === 1366) await capture("overview");
      await button("Explore match").click();
      await page.getByRole("combobox", { name: /^Stand/ }).selectOption("2");
      if (width === 1366) await capture("section");
      await button("Seat East · A2").click();
      await stage.locator("canvas").focus();
      await page.keyboard.press("ArrowRight");
      await button("Reset camera").click();
      if (width === 1366) await capture("eye");
      await button("Pin for comparison").click();
      await button("Seat East · A3").click();
      await button("Compare with East · A2").click();
      await button("Swap perspectives").click();
      await page.getByLabel("Lens").selectOption("65");
      await page
        .getByRole("combobox", { name: /^Graphics/ })
        .selectOption("low");
      await button("Reset camera").click();
      const labels = stage.locator(".splitLabels");
      const pair = await labels.innerText();
      assert.match(pair, /A2/);
      assert.match(pair, /A3/);
      await capture(width === 390 ? "mobile" : "comparison");
      const audit = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      assert.deepEqual(
        audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
      );
      await canvas.focus();
      await canvas.evaluate((el) => {
        const ext = el.getContext("webgl2")?.getExtension("WEBGL_lose_context");
        if (!ext) throw Error("Context-loss extension unavailable");
        ext.loseContext();
      });
      await page.getByText("Graphics unavailable · stand map").waitFor();
      assert.equal(
        await page
          .locator(".map [aria-pressed=true]")
          .evaluate((el) => el === document.activeElement),
        true,
      );
      if (width === 1366) await capture("fallback");
      await button("3D view").click();
      await stage.locator("canvas").waitFor();
      assert.equal(await labels.innerText(), pair);
      await button("Recommend seats").click();
      await page.locator(".suggestions button").first().waitFor();
      await page
        .getByRole("button", { name: /Continue to mock partner/ })
        .first()
        .click();
      await page.getByRole("link", { name: /Return to stadium/ }).click();
      await page.getByRole("heading", { name: "Compare your seats" }).waitFor();
    } finally {
      await ctx.close();
    }
  }
}
