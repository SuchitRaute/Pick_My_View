import { reviewProvider } from "./booking.mjs";
import { capturePositions } from "./position-views.mjs";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
export async function moviesJourney(browser, origin, viewerScripts = []) {
  const ctx = await browser.newContext({
    viewport: { width: 1366, height: 850 },
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const button = (name) => page.getByRole("button", { name, exact: true }),
    link = (name) => page.getByRole("link", { name, exact: true });
  const section = (name) => page.locator(name);
  const dir = "test-results/movies";
  await mkdir(dir, { recursive: true });
  const shot = async (name, locator) => {
    if (locator) await locator.screenshot({ path: dir + "/" + name + ".png" });
    else
      await page.screenshot({
        path: dir + "/" + name + ".png",
        fullPage: name.startsWith("discovery-"),
      });
  };
  const fit = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Page overflows " + page.url(),
    );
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
  try {
    await page.goto(origin);
    await page
      .locator(".domain-nav")
      .getByRole("link", { name: "Movies", exact: true })
      .click();
    await page.getByRole("heading", { name: "Movie programme" }).waitFor();
    await shot("discovery-desktop");
    await audit("discovery");
    for (const width of [320, 375, 390, 768, 1024, 1366]) {
      await page.setViewportSize({ width, height: 850 });
      await fit();
      if (width === 390) await shot("discovery-mobile");
    }
    await page.getByLabel("Movie search").fill("unlisted film");
    await button("Search movies").click();
    await page.getByRole("heading", { name: "No films match" }).waitFor();
    await link("Reset movie filters").click();
    await link("Explore film").click();
    await button("Save Harbour After Dark").click();
    const savedFilm = page.getByRole("button", {
      name: "Save Harbour After Dark",
      pressed: true,
    });
    await savedFilm.waitFor();
    await page.reload();
    await savedFilm.waitFor();
    await shot("film-details", section(".movie-detail"));
    await link("Favorites").click();
    await link("Harbour After Dark").click();
    await page.getByLabel("City", { exact: true }).selectOption("Mumbai");
    await page
      .getByRole("button", { name: "Find showtimes", exact: true })
      .click();
    await section("#showtimes").scrollIntoViewIfNeeded();
    await page.locator("#showtimes h2").evaluate((el) => el.scrollIntoView());
    await shot("showtimes");
    await audit("showtimes");
    await link("Choose seats").first().click();
    await page.getByRole("heading", { name: "Choose your seats" }).waitFor();
    await shot("auditorium", section(".chair-layout"));
    const seat = (id) =>
      page.getByRole("button", { name: new RegExp("^" + id + ",") });
    await seat("B4").focus();
    await page.keyboard.press("Space");
    assert.equal(await seat("B4").getAttribute("aria-pressed"), "true");
    await button("Pin B4 for comparison").click();
    await seat("D5").click();
    await capturePositions(page, "movies", "#seat-view canvas");
    await shot("comparison", section("#seat-view"));
    await button("Cinematic Dark").click();
    await audit("dark comparison");
    await page.reload();
    await page.getByRole("heading", { name: "Compare seat views" }).waitFor();
    await page
      .getByRole("button", { name: "Cinematic Dark", pressed: true })
      .waitFor();
    await button("Cinematic Dark").click();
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
      await fit();
      assert.equal(await section(".chair-view").count(), 2);
    }
    await page.setViewportSize({ width: 1024, height: 800 });
    await page
      .getByLabel("Preference", { exact: true })
      .selectOption("Accessible group");
    await page.getByLabel("Party size").selectOption("2");
    await page.getByLabel("Budget per seat").fill("1");
    assert.equal(await button("Use recommended selection").count(), 0);
    await page.getByLabel("Budget per seat").fill("500");
    await shot("recommendation", section("#recommendations"));
    await button("Use recommended selection").click();
    assert.equal(await seat("A1").getAttribute("aria-pressed"), "true");
    assert.equal(await seat("B4").getAttribute("aria-pressed"), "false");
    await button("Review demo handoff").click();
    await page.getByRole("heading", { name: "Demo booking summary" }).waitFor();
    await reviewProvider(page, "movies", true);
    await shot("booking-summary", section(".chair-receipt"));
    await audit("summary");
    await page.reload();
    await button("Return to selection").click();
    await seat("A2").click();
    assert.equal(await seat("A2").getAttribute("aria-pressed"), "false");
    await page.goBack();
    assert.equal(await seat("A2").getAttribute("aria-pressed"), "true");
    await page.goForward();
    assert.equal(await seat("A2").getAttribute("aria-pressed"), "false");
    await link("← Change cinema or showtime").click();
    await link("Choose seats").nth(1).click();
    assert.equal(await button("Review demo handoff").isDisabled(), true);
    await page.goto(origin + "/movies/shows/unknown");
    await link("Return to movie programme").click();
    await page.getByRole("heading", { name: "Movie programme" }).waitFor();
    const metrics = {};
    for (const path of [
      "/movies",
      "/movies/harbour-after-dark",
      "/movies/shows/dock-0-0",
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
      "Movies routes, accessibility, state and recovery passed. Encoded JS bytes",
      JSON.stringify(metrics),
    );
  } finally {
    await ctx.close();
  }
}
