import assert from "node:assert/strict";
import { chromium } from "playwright";

// Run against the local production studio with both services started.
const browser = await chromium.launch({
  channel: process.env.PMV_BROWSER_CHANNEL || undefined,
});
try {
  for (const width of [1366, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      reducedMotion: "reduce",
    });
    try {
      await page.goto(
        "http://127.0.0.1:" +
          Number(process.env.PMV_AUDIT_PORT ?? 3100) +
          "/studio?graphicsTrace=sustained&backend=webgl",
      );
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
      await page.getByRole("button", { name: "3D view", exact: true }).click();
      const canvas = page.locator("canvas[data-trace]");
      await canvas.waitFor({ timeout: 90000 });
      const metrics = await canvas.evaluate((el) => {
        const gl = el.getContext("webgl2");
        const ext = gl?.getExtension("WEBGL_debug_renderer_info");
        return {
          ...JSON.parse(el.dataset.trace),
          device: ext
            ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
            : "Unavailable",
        };
      });
      assert.ok(metrics.measuredMs >= 30000);
      console.log(
        JSON.stringify({
          width,
          browser: browser.version(),
          initial,
          lazy: (await js()) - initial,
          ...metrics,
        }),
      );
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
