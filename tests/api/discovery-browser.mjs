import assert from "node:assert/strict";
import AxeBuilder from "@axe-core/playwright";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
export async function discoveryJourney(page, origin, channel) {
  await page.setViewportSize({ width: 390, height: 844 });
  const opened = performance.now();
  await page.goto(origin + "/discover?domain=airlines&period=archive");
  const rows = page.locator(".discovery-list li");
  await rows.first().waitFor();
  const firstNavigationMs = performance.now() - opened;
  assert.equal(
    await page.locator("select[name=domain]").inputValue(),
    "airlines",
  );
  const filterSamples = [];
  for (const destination of ["Delhi", "", "Delhi", "", "Delhi"]) {
    await page.getByText("Filters and sorting", { exact: true }).click();
    await page.locator("input[name=destination]").fill(destination);
    const ready = page.waitForResponse(
      (r) =>
        r.url().endsWith("/sessions/search") &&
        (r.request().postDataJSON().destination ?? "") === destination &&
        !r.request().postDataJSON().limit,
    );
    const start = performance.now();
    await page.getByRole("button", { name: "Apply filters" }).click();
    assert.equal((await ready).status(), 200);
    await rows.first().waitFor();
    filterSamples.push(performance.now() - start);
    if (destination)
      assert.ok(
        (await rows.allTextContents()).every((t) => t.includes(destination)),
      );
  }
  const link = rows.first().getByRole("link");
  await link.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("heading", { name: "Your itinerary" }).waitFor();
  await page.goBack();
  await rows.first().waitFor();
  assert.ok(page.url().includes("destination=Delhi"));
  await page.screenshot({
    path: join(process.env.TEMP, "phase4-discovery-" + channel + ".png"),
  });
  const violations = (await new AxeBuilder({ page }).analyze()).violations;
  assert.deepEqual(
    violations.map((v) => v.id),
    [],
  );
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  const q = page.locator("input[name=q]");
  await q.fill("nothing-fixture");
  await q.press("Enter");
  await page.getByText(/No matching sessions/).waitFor();
  await page.goBack();
  await rows.first().waitFor();

  // Hold an older search while the browser completes a newer one.
  let releaseOld;
  const held = new Promise((resolve) => {
    releaseOld = resolve;
  });
  let markStarted;
  const started = new Promise((resolve) => {
    markStarted = resolve;
  });
  await page.route("**/v1/sessions/search", async (route) => {
    if (
      route.request().postDataJSON().q === "older" &&
      !route.request().postDataJSON().limit
    ) {
      markStarted();
      await held;
      await route
        .fulfill({
          json: {
            items: [],
            total: 0,
            scope: "guest",
            member: false,
            nextCursor: null,
            source: "demo",
            asOf: new Date().toISOString(),
          },
        })
        .catch(() => {});
    } else await route.continue();
  });
  await q.fill("older");
  await q.press("Enter");
  await started;
  await q.fill("Meridian");
  await q.press("Enter");
  try {
    await rows.first().waitFor();
  } finally {
    releaseOld();
  }
  await page.unrouteAll({ behavior: "wait" });
  assert.ok(
    (await rows.allTextContents()).every((t) => t.includes("Meridian")),
  );
  await page.route(
    "**/v1/sessions/search",
    (route) => route.fulfill({ status: 503, body: "" }),
    { times: 1 },
  );
  await q.press("Enter");
  await page.getByRole("alert").filter({ hasText: "unavailable" }).waitFor();
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await rows.first().waitFor();

  await page.goto(origin + "/discover?domain=movies&period=archive");
  await rows.first().waitFor();
  const discoveryDepth = await page.evaluate(() => history.length);
  await rows.first().getByRole("link").click();
  await page.locator(".chair-scroll button:enabled").first().click();
  await page
    .getByRole("button", { name: "Open 3D view", exact: true })
    .first()
    .click();
  await page
    .locator("[data-position-view] canvas")
    .first()
    .waitFor({ state: "attached" });
  const steps = await page.evaluate(
    (start) => history.length - start,
    discoveryDepth,
  );
  assert.ok(steps >= 1);
  await Promise.all([
    page.waitForURL(
      (url) =>
        url.pathname === "/discover" &&
        url.searchParams.get("domain") === "movies",
    ),
    page.evaluate((count) => history.go(-count), steps),
  ]);
  await rows.first().waitFor();
  assert.ok(page.url().includes("domain=movies"));
  const samples = [];
  for (let i = 0; i < 6; i++) {
    const start = performance.now();
    const completed = page.waitForResponse(
      (r) =>
        r.url().endsWith("/sessions/search") &&
        r.request().postDataJSON().limit === "4",
    );
    await q.fill(i % 2 === 0 ? "Harb" : "Lantern");
    assert.equal((await completed).status(), 200);
    await page.getByRole("list", { name: "Suggested searches" }).waitFor();
    samples.push(performance.now() - start);
  }
  await page
    .getByRole("list", { name: "Suggested searches" })
    .getByRole("button")
    .first()
    .click();
  await rows.first().waitFor();
  await page.setViewportSize({ width: 1366, height: 850 });
  await page.getByText("Filters and sorting", { exact: true }).click();
  assert.equal((await new AxeBuilder({ page }).analyze()).violations.length, 0);
  await page.screenshot({
    path: join(process.env.TEMP, "phase4-desktop-" + channel + ".png"),
  });
  samples.sort((a, b) => a - b);
  const navigationSamples = { cold: [], warm: [] };
  const browser = page.context().browser();
  for (let i = 0; i < 5; i++) {
    const empty = await browser.newContext({
      ignoreHTTPSErrors: true,
      viewport: { width: 1366, height: 850 },
    });
    try {
      const tab = await empty.newPage();
      for (const kind of ["cold", "warm"]) {
        const start = performance.now();
        await tab.goto(origin + "/discover?q=wankhede&period=archive");
        await tab.locator(".discovery-list a").first().waitFor();
        navigationSamples[kind].push(performance.now() - start);
        await tab.goto("about:blank");
      }
    } finally {
      await empty.close();
    }
  }
  await writeFile(
    join(process.env.TEMP, "phase4-ui-" + channel + ".json"),
    JSON.stringify(
      {
        firstNavigationMs,
        navigationSamples,
        filterSamples,
        suggestionMedianMs: (samples[2] + samples[3]) / 2,
        suggestionP95Ms: samples.at(-1),
        samples,
      },
      null,
      2,
    ),
  );
}
