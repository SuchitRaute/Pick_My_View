import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";

export async function intelligenceJourney(browser, origin) {
  const fixtures = JSON.parse(
    await readFile(new URL("./render-fixtures.json", import.meta.url), "utf8"),
  );
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto(origin + "/discover");
    await page
      .getByRole("button", { name: "Save Matchday at Wankhede" })
      .click();
    const related = page.getByRole("region", {
      name: "Based on your favorites",
    });
    await related.getByRole("link", { name: "Eden Gardens" }).waitFor();
    await page
      .getByRole("button", { name: "Save Matchday at Wankhede" })
      .click();
    assert.equal(await related.count(), 0);
    for (const { name, path } of fixtures) {
      await page.goto(origin + path, { waitUntil: "networkidle" });
      const disclosure = page.locator(".pmv-assistant").first();
      await disclosure.locator("summary").focus();
      await disclosure.locator("summary").first().press("Enter");
      await disclosure
        .getByLabel("What matters to you?")
        .fill("recommend the best view");
      await disclosure
        .getByRole("button", { name: "Interpret preferences" })
        .click();
      await disclosure
        .getByRole("button", { name: "Apply preferences" })
        .click();
      const options = disclosure.getByRole("listitem");
      await options.first().waitFor();
      await disclosure
        .getByRole("button", { name: "Save session preferences" })
        .click();
      await options
        .first()
        .getByLabel(/^Feedback for /)
        .selectOption("helpful");
      await disclosure
        .getByRole("button", { name: "Clear recommendation feedback" })
        .click();
      await disclosure
        .getByRole("button", { name: "Load saved preferences" })
        .click();
      await disclosure
        .getByRole("button", { name: "Apply preferences" })
        .click();
      assert.equal(
        await options
          .first()
          .getByLabel(/^Feedback for /)
          .inputValue(),
        "",
      );
      const metrics = await disclosure.evaluate(async (el) => {
        const button = [...el.querySelectorAll("button")].find(
          (b) => b.textContent === "Apply preferences",
        );
        const reset = [...el.querySelectorAll("button")].find(
          (b) => b.textContent === "Load saved preferences",
        );
        const settled = () =>
          new Promise((resolve) => requestAnimationFrame(() => resolve()));
        const timings = [];
        const initialHeap = performance.memory?.usedJSHeapSize;
        for (let i = 0; i < 20; i++) {
          reset.click();
          await settled();
          const start = performance.now();
          button.click();
          await settled();
          if (!el.querySelector("ol li"))
            throw Error("Missing recommendation after apply");
          timings.push(performance.now() - start);
        }
        timings.sort((a, b) => a - b);
        return {
          samples: timings.length,
          medianMs: timings[10],
          p95Ms: timings[18],
          heapDeltaBytes:
            initialHeap === undefined
              ? null
              : performance.memory.usedJSHeapSize - initialHeap,
        };
      });
      console.log(
        "Preference apply to next frame",
        name,
        JSON.stringify(metrics),
      );
      const violations = (
        await new AxeBuilder({ page }).include(".pmv-assistant").analyze()
      ).violations;
      assert.deepEqual(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
      );
      await disclosure.screenshot({
        path: "test-results/assistant-" + name + ".png",
      });
      const inspect = options
        .first()
        .getByText(/^Inspect /)
        .first();
      const href = await inspect.getAttribute("href");
      await inspect.click();
      if (href) await page.waitForURL(new URL(href, origin).href);
      const view =
        name === "cricket"
          ? page.locator(".stage")
          : page.locator("[data-position-view]").first();
      const open = view.getByRole("button", {
        name: name === "cricket" ? "3D view" : "Open 3D view",
        exact: true,
      });
      if (await open.count()) await open.click();
      await view.locator("canvas").waitFor({ state: "visible" });
      console.log("Assistant preference and inspect journey passed", name);
    }
    for (const code of ["3A", "2A"]) {
      await page.goto(origin + "/railways/deccan/coach?class=" + code, {
        waitUntil: "networkidle",
      });
      const rail = page.locator(".pmv-assistant").first();
      await rail.locator("summary").first().click();
      await rail.getByLabel("What matters to you?").fill("best view");
      await rail.getByRole("button", { name: "Interpret preferences" }).click();
      await rail.getByRole("button", { name: "Apply preferences" }).click();
      await rail.getByText(/^No eligible option/).waitFor();
      assert.equal(await rail.getByRole("listitem").count(), 0);
    }
    await page.goto(origin + "/account/login");
    await page.getByRole("button", { name: "Use demo details" }).click();
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.getByRole("heading", { name: "Demo complete" }).waitFor();
    await page.goto(origin + fixtures[0].path, { waitUntil: "networkidle" });
    const panel = page.locator(".pmv-assistant").first();
    await panel.locator("summary").first().click();
    await panel.getByRole("button", { name: "Load saved preferences" }).click();
    await panel.getByText("No preferences saved for this domain.").waitFor();
    await page.goto(origin + "/profile");
    await page.getByLabel("Seat preference").selectOption("Under cover");
    await page.goto(origin + fixtures[0].path, { waitUntil: "networkidle" });
    await panel.locator("summary").first().click();
    await panel
      .getByLabel("What matters to you?")
      .fill("recommend the best view");
    await panel.getByRole("button", { name: "Interpret preferences" }).click();
    await panel
      .getByRole("button", { name: "Save session preferences" })
      .click();
    await page.reload({ waitUntil: "networkidle" });
    if (!(await panel.evaluate((el) => el.open)))
      await panel.locator("summary").first().click();
    await panel.getByRole("button", { name: "Load saved preferences" }).click();
    assert.equal(
      await panel.getByLabel("Shade", { exact: true }).isChecked(),
      true,
    );
    await page.goto(origin + "/profile");
    await page
      .getByRole("button", { name: "Sign out and clear demo data" })
      .click();
    assert.deepEqual(
      await page.evaluate(() =>
        Object.keys(sessionStorage).filter((k) =>
          k.startsWith("pmv.assistant.v1."),
        ),
      ),
      [],
    );
  } finally {
    await context.close();
  }
}
