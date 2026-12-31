import { reviewProvider } from "./booking.mjs";
import { capturePositions } from "./position-views.mjs";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
export async function voyageJourneys(browser, origin, viewerScripts) {
  const folder = "test-results/voyages";
  await mkdir(folder, { recursive: true });
  for (const [domain, id, name, deck, first, second] of [
    ["cruises", "konkan", "Konkan Tide", "Promenade", "401", "402"],
    ["yachts", "lagoon", "Lagoon Star", "Sun deck", "V1", "V2"],
  ]) {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    try {
      const page = await ctx.newPage(),
        errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const link = (name) => page.getByRole("link", { name, exact: true });
      const shot = (key) =>
        page.screenshot({ path: folder + "/" + domain + "-" + key + ".png" });
      const audit = async () => {
        const a = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        assert.deepEqual(
          a.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          [],
        );
      };
      const sizes = async () => {
        for (const width of [320, 390, 768, 1366]) {
          await page.setViewportSize({ width, height: 850 });
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            "Overflow at " + width + " on " + page.url(),
          );
        }
      };
      const urls = [];
      await page.goto(origin + "/domains/cruises");
      await link("Explore cruises and yachts").click();
      if (domain === "yachts") await link("Yachts").click();
      urls.push(page.url());
      await sizes();
      await audit();
      await shot("discovery");
      await page.setViewportSize({ width: 390, height: 844 });
      await shot("mobile");
      await page.getByLabel("Vessel or port").fill(name);
      await page
        .getByRole("combobox", { name: "Guests", exact: true })
        .selectOption("4");
      await page.getByText("Filters and sorting", { exact: true }).click();
      await page
        .getByRole("combobox", { name: "Vessel type" })
        .selectOption(domain === "cruises" ? "Coastal liner" : "Private yacht");
      await page
        .getByRole("combobox", { name: "Sort by" })
        .selectOption("price");
      await page.getByRole("button", { name: "Search sailings" }).click();
      await page.getByRole("heading", { name: "1 sailing" }).waitFor();
      await page
        .getByRole("button", { name: "Save " + name, exact: true })
        .click();
      await page.goto(origin + "/favorites");
      await page.reload();
      await link(name).click();
      assert.equal(new URL(page.url()).pathname, "/" + domain + "/" + id);
      await page
        .getByRole("combobox", { name: "Guests", exact: true })
        .selectOption("4");
      if (domain === "yachts")
        await page
          .getByRole("combobox", { name: "Package" })
          .selectOption("Hosted dining");
      await page
        .getByLabel("Describe your preferences")
        .fill("quiet family open horizon");
      await page
        .getByRole("button", { name: "Update recommendations" })
        .click();
      await link(deck).focus();
      await page.keyboard.press("Enter");
      await page
        .getByRole("link", { name: new RegExp("^" + first + " ·") })
        .click();
      await link("Pin for comparison " + first).click();
      await page
        .getByRole("link", { name: new RegExp("^" + second + " ·") })
        .click();
      await link("Pin for comparison " + second).click();
      assert.equal(await page.locator(".sea-pair article").count(), 2);
      await sizes();
      await audit();
      await page
        .locator(".sea-deck")
        .screenshot({ path: folder + "/" + domain + "-deck.png" });
      await page
        .locator(".sea-pair")
        .screenshot({ path: folder + "/" + domain + "-compare.png" });
      await capturePositions(page, domain, "section:has(> .sea-pair) canvas");
      await link("Use recommended position").click();
      const pick = new URL(page.url()).searchParams.get("pick");
      assert.ok(pick);
      urls.push(page.url());
      await link("Review simulated handoff").click();
      await reviewProvider(page, domain);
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
      const receipt = page.url();
      urls.push(receipt);
      await page.reload();
      await page
        .getByRole("heading", { name: "Your simulated receipt" })
        .waitFor();
      await audit();
      await shot("receipt");
      const bad = new URL(receipt);
      bad.searchParams.set("guests", "8");
      await page.goto(bad.href);
      await page
        .getByRole("heading", { name: "Review your selection" })
        .waitFor();
      await page.goto(receipt);
      await link("Return to deck").click();
      assert.equal(new URL(page.url()).searchParams.get("pick"), pick);
      for (const url of urls) {
        const cold = await browser.newPage();
        try {
          await cold.goto(url);
          await cold.waitForLoadState("networkidle");
          const scripts = await cold.evaluate(() =>
            performance
              .getEntriesByType("resource")
              .filter((e) => new URL(e.name).pathname.endsWith(".js"))
              .map((e) => [e.name, e.encodedBodySize]),
          );
          const bytes = scripts.reduce((sum, e) => sum + e[1], 0);
          assert.ok(bytes > 0 && bytes <= 225280);
          assert.ok(scripts.every(([src]) => !viewerScripts.includes(src)));
          console.log(
            domain,
            new URL(url).searchParams.get("stage") ?? new URL(url).pathname,
            bytes,
            "encoded JS bytes",
          );
        } finally {
          await cold.close();
        }
      }
      await page.goto(origin + "/" + domain);
      await link("Resume your last selection").click();
      assert.equal(new URL(page.url()).searchParams.get("pick"), pick);
      await page.getByRole("region", { name: "Selected position" }).waitFor();
      await page.goto(origin + "/account/login");
      await page.getByRole("button", { name: "Continue with Google" }).click();
      await page
        .getByRole("button", { name: "Continue as demo member" })
        .click();
      await page.getByRole("heading", { name: "Demo complete" }).waitFor();
      await page.goto(origin + "/" + domain);
      await page.waitForLoadState("networkidle");
      assert.equal(await link("Resume your last selection").count(), 0);
      assert.deepEqual(errors, []);
    } finally {
      await ctx.close();
    }
  }
}
