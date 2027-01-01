import { chromium, firefox, webkit } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { createServer } from "node:net";

const [cwd, output] = process.argv.slice(2);
const origin = "http://127.0.0.1:3192";
const build = (
  await readFile(join(cwd, "apps/web/.next/BUILD_ID"), "utf8")
).trim();
const probe = createServer();
probe.listen(3192, "127.0.0.1");
await once(probe, "listening");
await new Promise((resolve) => probe.close(resolve));
const web = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "apps/web",
    "-H",
    "127.0.0.1",
    "-p",
    "3192",
  ],
  { cwd, windowsHide: true, stdio: "ignore" },
);
const results = [];
try {
  for (let i = 0; i < 80; i++) {
    assert.equal(web.exitCode, null);
    try {
      if ((await fetch(origin)).ok) break;
    } catch {
      /* server warming */
    }
    await delay(150);
  }
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch();
    try {
      for (const [width, height, scale] of [
        [1280, 800, 1],
        [390, 844, 2],
        [844, 390, 2],
        [640, 480, 2],
      ]) {
        const context = await browser.newContext({
          viewport: { width, height },
          deviceScaleFactor: scale,
          hasTouch: scale === 2,
          reducedMotion: "reduce",
        });
        const page = await context.newPage();
        page.setDefaultTimeout(10000);
        const errors = [],
          row = {
            engine: engine.name(),
            version: browser.version(),
            width,
            height,
            scale,
            errors,
          };
        results.push(row);
        page.on("pageerror", (e) => errors.push(e.name));
        try {
          const response = await page.goto(origin);
          assert(response.ok());
          const headers = response.headers();
          assert.match(
            headers["content-security-policy"],
            /frame-ancestors 'none'/,
          );
          assert.equal(headers["referrer-policy"], "no-referrer");
          assert.equal(headers["x-content-type-options"], "nosniff");
          const search = page.getByLabel("Search experiences", { exact: true });
          await search.waitFor();
          await page.waitForLoadState("networkidle");
          row.reflow = await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          );
          assert(row.reflow);
          if (scale === 1) {
            const skip = page.getByRole("link", {
              name: "Skip to content",
              exact: true,
            });
            await skip.waitFor({ state: "attached" });
            await page.keyboard.press("Tab");
            row.firstTab = await page.evaluate(() => {
              const el = document.activeElement;
              return {
                tag: el.tagName,
                visible: el.matches(":focus-visible"),
                outline: getComputedStyle(el).outlineWidth,
              };
            });
            assert(
              row.firstTab.visible && parseFloat(row.firstTab.outline) >= 2,
            );
            if (engine === webkit && row.firstTab.tag === "INPUT") {
              // This WebKit port tabs to form controls by default.
              assert(
                await search.evaluate((e) => document.activeElement === e),
              );
              await skip.focus();
              row.skipFocus = "explicit";
            } else row.skipFocus = "tab";
            assert(
              await skip.evaluate(
                (e) =>
                  e === document.activeElement &&
                  e.matches(":focus-visible") &&
                  e.getBoundingClientRect().top >= 0,
              ),
            );
            await page.keyboard.press("Enter");
          }
          await search.fill("wankhede");
          const start = performance.now(),
            button = page.getByRole("button", { name: "Search", exact: true });
          if (scale === 2) await button.tap();
          else await search.press("Enter");
          await page
            .getByRole("heading", { name: "1 experience", exact: true })
            .waitFor();
          row.searchMs = performance.now() - start;
          const link = page.getByRole("link", {
            name: "Explore Matchday at Wankhede",
          });
          const route = performance.now();
          if (scale === 2) await link.tap();
          else await link.press("Enter");
          await page
            .getByRole("heading", { name: "Matchday at Wankhede", exact: true })
            .waitFor();
          row.routeMs = performance.now() - route;
          await page.goBack();
          await page.waitForFunction(
            () =>
              document.querySelector("input")?.value === "wankhede" ||
              [...document.querySelectorAll("input")].some(
                (e) => e.value === "wankhede",
              ),
          );
          assert.equal(await search.inputValue(), "wankhede");
          if (width === 390 || width === 1280) {
            const audit = await new AxeBuilder({ page })
              .withTags([
                "wcag2a",
                "wcag2aa",
                "wcag21a",
                "wcag21aa",
                "wcag22aa",
              ])
              .analyze();
            row.violations = audit.violations.map((v) => v.id);
            assert.deepEqual(row.violations, []);
          }
          assert.deepEqual(errors, []);
          row.pass = true;
        } catch (e) {
          row.pass = false;
          row.failure = e.message.slice(0, 230);
        } finally {
          await context.close();
        }
        console.log(JSON.stringify(row));
        await writeFile(output, JSON.stringify({ build, results }, null, 2));
      }
    } finally {
      await browser.close();
    }
  }
  assert(results.length === 12 && results.every((r) => r.pass));
} finally {
  web.kill();
}
