import { reviewProvider } from "./booking.mjs";
import { capturePositions } from "./position-views.mjs";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
export async function entertainmentJourney(browser, origin, viewerScripts) {
  const context = await browser.newContext({
      viewport: { width: 1366, height: 850 },
      reducedMotion: "reduce",
    }),
    page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const dir = "test-results/entertainment";
  await mkdir(dir, { recursive: true });
  const button = (name) => page.getByRole("button", { name, exact: true }),
    link = (name) => page.getByRole("link", { name, exact: true }),
    option = (id) =>
      page.getByRole("button", { name: new RegExp("^" + id + "(?:,| )") });
  const shot = async (name, sel) => {
    await page.locator(sel).screenshot({ path: dir + "/" + name + ".png" });
  };
  const fit = async () => {
    for (const [width, height] of [
      [320, 720],
      [375, 810],
      [390, 844],
      [768, 900],
      [1024, 768],
      [1366, 850],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow " + width + " " + page.url(),
      );
    }
    await page.setViewportSize({ width: 1366, height: 850 });
  };
  const audit = async (name) => {
    const a = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      a.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      [],
      name,
    );
  };
  const enter = async () => {
    await page.goto(origin);
    await page
      .locator(".domain-nav")
      .getByRole("link", { name: "Entertainment", exact: true })
      .click();
  };
  try {
    await enter();
    await fit();
    await audit("discovery");
    await shot("discovery-desktop", "#content");
    await page.setViewportSize({ width: 390, height: 844 });
    await shot("discovery-mobile", "#content");
    await page.setViewportSize({ width: 1366, height: 850 });
    await page.getByLabel("Search events").fill("missing band");
    await button("Find events").click();
    await link("Reset event filters").click();
    for (const [id, title, first, second] of [
      ["afterlight", "Afterlight Assembly", "A1", "A2"],
      ["river-radio", "River Radio Weekend", "Front rail", "Field"],
      ["print-room", "The Print Room", "Session entry", "Single-day pass"],
    ]) {
      await enter();
      await link(title).click();
      if (id === "afterlight") {
        await button("Save " + title).click();
        await page.reload();
        await page
          .getByRole("button", { name: "Save " + title, pressed: true })
          .waitFor();
        await link("Favorites").click();
        await link(title).click();
        await shot("event-details", "#content");
        await audit("details");
      }
      await link("Choose tickets").click();
      if (id === "print-room")
        await page
          .getByLabel("Session", { exact: true })
          .selectOption("slot-2");
      if (id === "afterlight") {
        await page
          .getByLabel("Section", { exact: true })
          .selectOption("Balcony");
        await option("D1").waitFor();
        await page
          .getByLabel("Section", { exact: true })
          .selectOption("Stalls");
      }
      await option(first).press("Space");
      await option(first).and(page.locator('[aria-pressed="true"]')).waitFor();
      await shot(id + "-layout", "section.live-panel:has(.live-map)");
      await button("Pin " + first).click();
      await option(second).click();
      await page.reload();
      await page
        .getByRole("heading", { name: "Compare ticket options" })
        .waitFor();
      await button("Cinematic Dark").click();
      await fit();
      await audit(id + " comparison");
      if (id === "river-radio")
        await capturePositions(
          page,
          "entertainment-standing",
          "section:has(.live-compare) canvas",
        );
      if (id === "afterlight")
        await capturePositions(
          page,
          "entertainment",
          "section:has(.live-compare) canvas",
        );
      if (id === "afterlight") await shot("seat-comparison", ".live-compare");
      await button("Cinematic Dark").click();
      await page.getByLabel("Budget per ticket").fill("1");
      assert.equal(await button("Use recommendation").count(), 0);
      await page.getByLabel("Budget per ticket").fill("1500");
      if (id === "afterlight") {
        await page.getByLabel("Preference").selectOption("Accessible");
        await page.getByLabel("Party size").selectOption("2");
        await shot(
          "recommendation",
          "section.live-panel:has(h2:text-is('Ticket recommendations'))",
        );
        await button("Use recommendation").click();
      } else await page.getByLabel("Ticket quantity").selectOption("2");
      await button("Review demo handoff").click();
      await page
        .getByRole("heading", { name: "Demo ticket summary" })
        .waitFor();
      await page.reload();
      await button("Return to selection").waitFor();
      await reviewProvider(page, id, true);
      if (id === "print-room") {
        await shot("booking-summary", ".live-receipt");
        await audit("receipt");
      }
      await button("Return to selection").click();
      await page.goBack();
      await button("Return to selection").waitFor();
      await page.goForward();
      await button("Review demo handoff").waitFor();
      await page
        .getByLabel("Session", { exact: true })
        .selectOption(id === "print-room" ? "slot-1" : "slot-2");
      assert.ok(await button("Review demo handoff").isDisabled());
    }
    await page.goto(origin + "/entertainment/missing/tickets");
    await link("Return to live events").click();
    const metrics = {};
    for (const path of [
      "/entertainment",
      "/entertainment/afterlight",
      "/entertainment/afterlight/tickets",
      "/entertainment/river-radio/tickets",
      "/entertainment/print-room/tickets",
    ]) {
      const cold = await browser.newContext();
      try {
        const p = await cold.newPage();
        await p.goto(origin + path);
        await p.waitForLoadState("networkidle");
        const js = await p.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .filter((r) => new URL(r.name).pathname.endsWith(".js"))
            .map((r) => ({ url: r.name, bytes: r.encodedBodySize })),
        );
        assert.ok(js.every((r) => !viewerScripts.includes(r.url)));
        metrics[path] = js.reduce((n, r) => n + r.bytes, 0);
        assert.ok(metrics[path] > 0 && metrics[path] <= 220 * 1024);
      } finally {
        await cold.close();
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "Entertainment journeys, axe, keyboard, reload, history and responsive checks passed. Encoded JS bytes",
      JSON.stringify(metrics),
    );
  } finally {
    await context.close();
  }
}
