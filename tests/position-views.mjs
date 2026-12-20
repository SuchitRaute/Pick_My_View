import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdir, rename, writeFile } from "node:fs/promises";
export async function capturePositions(source, name, selector) {
  const root = "test-results/position-views";
  await mkdir(root, { recursive: true });
  const viewport = source.viewportSize();
  const ctx = await source
    .context()
    .browser()
    .newContext({
      viewport,
      reducedMotion: "reduce",
      recordVideo: { dir: root, size: { width: 960, height: 640 } },
    });
  const page = await ctx.newPage(),
    video = page.video();
  try {
    await page.goto(source.url());
    const wrapper = page.locator(
      selector.replace(/ canvas$/, " [data-position-view]"),
    );
    await wrapper
      .getByRole("button", { name: "Open 3D view", exact: true })
      .click();
    const canvas = wrapper.locator("canvas[data-rendered-eyes='2']");
    await canvas.waitFor();
    await canvas.scrollIntoViewIfNeeded();
    const mode = wrapper.getByRole("combobox", { name: "Graphics" });
    assert.equal(await mode.inputValue(), "auto");
    for (const value of ["low", "high", "auto"]) {
      await mode.selectOption(value);
      assert.equal(
        await page.evaluate(() => localStorage.getItem("pmv-render-mode")),
        value,
      );
      assert.equal(await canvas.getAttribute("data-rendered-eyes"), "2");
    }
    await canvas.focus();
    const before = await canvas.screenshot({
      path: root + "/" + name + ".png",
    });
    const session = await ctx.newCDPSession(page);
    const accessible = await new AxeBuilder({ page })
      .include("[data-position-view]")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      accessible.violations.map((v) => [
        v.id,
        v.nodes.map((n) => [n.target, n.failureSummary]),
      ]),
      [],
    );
    const heapBefore = await session.send("Runtime.getHeapUsage");
    await wrapper.getByRole("button", { name: "Toggle fullscreen" }).click();
    await page.waitForFunction(() => !!document.fullscreenElement);
    await wrapper.getByRole("button", { name: "Toggle fullscreen" }).click();
    await page.waitForFunction(() => !document.fullscreenElement);
    const intervals = await canvas.evaluate(async (el) => {
      const times = [];
      for (let i = 0; i < 36; i++) {
        const start = performance.now();
        el.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: i < 20 ? "ArrowRight" : "ArrowLeft",
            bubbles: true,
          }),
        );
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
        times.push(performance.now() - start);
        await new Promise((resolve) => setTimeout(resolve, 36));
      }
      return times;
    });
    assert.ok(
      !before.equals(await canvas.screenshot()),
      "Look-around changes the comparison",
    );
    await writeFile(
      root + "/" + name + ".json",
      JSON.stringify(
        {
          path: new URL(source.url()).pathname,
          viewport,
          twoAnimationFrameIntervalsMs: intervals,
          heapBefore,
          heapAfter: await session.send("Runtime.getHeapUsage"),
        },
        null,
        2,
      ),
    );
    await wrapper.getByRole("button", { name: "Reset view" }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    await canvas.screenshot({ path: root + "/" + name + "-mobile.png" });
    await wrapper.getByRole("button", { name: "Exit view" }).click();
    assert.equal(await wrapper.locator("canvas").count(), 0);
  } finally {
    await ctx.close();
  }
  await rename(await video.path(), root + "/" + name + ".webm");
}
