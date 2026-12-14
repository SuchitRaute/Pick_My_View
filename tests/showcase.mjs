import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const browser = await chromium.launch({
  channel: process.env.PMV_BROWSER_CHANNEL || undefined,
});
try {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const port = Number(process.env.PMV_SHOWCASE_PORT ?? 3100);
  await page.goto(`http://127.0.0.1:${port}/design-system`);
  await page
    .getByRole("heading", { name: "Design system", exact: true })
    .waitFor();
  await page.evaluate(() => document.fonts.ready);
  const jump = page.getByText("Jump to section", { exact: true });
  await jump.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("link", { name: "Identity" }).waitFor();
  await page.keyboard.press("Escape");
  assert.ok(await jump.evaluate((el) => el === document.activeElement));
  const tip = page.getByRole("button", { name: "About visibility" });
  await tip.focus();
  await page.getByRole("tooltip").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("tooltip").waitFor({ state: "hidden" });
  await mkdir("test-results", { recursive: true });
  const theme = page.getByRole("button", { name: "Cinematic Dark" });
  const selection = page.getByRole("button", { name: "North A3" });
  await selection.click();
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Overflow at ${width}x${height}`,
    );
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const palette of ["ocean", "cinematic"]) {
    if (palette === "cinematic") {
      await theme.focus();
      await page.waitForFunction(
        () => document.activeElement?.textContent === "Cinematic Dark",
      );
      const layout = () =>
        page
          .locator("main, main > header, main > section, main > header button")
          .evaluateAll((nodes) =>
            nodes.map((el) => [
              el.offsetLeft,
              el.offsetTop,
              el.offsetWidth,
              el.offsetHeight,
            ]),
          );
      const before = await layout();
      await page.keyboard.press("Space");
      assert.deepEqual(await layout(), before);
      assert.ok(
        await theme.evaluate((el) => el === document.activeElement),
        await page.evaluate(() =>
          document.activeElement?.outerHTML.slice(0, 400),
        ),
      );
    }
    assert.equal(await selection.getAttribute("aria-pressed"), "true");
    assert.equal(
      await page.locator("main").getAttribute("data-theme"),
      palette,
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `test-results/showcase-${palette}.png` });
    await page
      .locator("#selection")
      .screenshot({ path: `test-results/controls-${palette}.png` });
    const tab = page.getByRole("tab", { name: "Preferences" });
    await tab.focus();
    await page.keyboard.press("End");
    await page.getByRole("button", { name: "Check email format" }).click();
    await page.getByText("Enter a valid email address.").waitFor();
    await page.getByRole("button", { name: "Show password" }).click();
    assert.equal(
      await page
        .getByLabel("Sample password", { exact: true })
        .getAttribute("type"),
      "text",
    );
    await page.getByRole("button", { name: "Hide password" }).click();
    const audit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      [],
    );
    await tab.click();
    for (const [opener, title] of [
      ["Open dialog", "Selection summary"],
      ["Open drawer", "Viewing preferences"],
    ]) {
      const trigger = page.getByRole("button", { name: opener });
      await trigger.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog", { name: title });
      await dialog.waitFor();
      assert.ok(
        await dialog.evaluate((el) => el.contains(document.activeElement)),
      );
      for (let step = 0; step < 3; step++) {
        await page.keyboard.press("Tab");
        assert.ok(
          await dialog.evaluate(
            (el) =>
              el.contains(document.activeElement) ||
              document.activeElement === document.body,
          ),
        );
      }
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      assert.ok(await trigger.evaluate((el) => el === document.activeElement));
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Open dialog" }).click();
  assert.equal(
    await page
      .getByRole("dialog")
      .evaluate((el) => getComputedStyle(el).animationDuration),
    "0s",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Preview notification" }).click();
  await page.getByText("Preferences saved in this preview").waitFor();
  await page.getByRole("button", { name: "Dismiss" }).click();
  assert.deepEqual(errors, []);
  console.log(
    "Showcase passed both palettes, seven viewport sizes, keyboard tabs and overlays, validation, axe and reduced motion.",
  );
} finally {
  await browser.close();
}
