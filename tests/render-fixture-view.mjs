import assert from "node:assert/strict";

export async function openFixture(page, origin, { name, path }, eyes) {
  const url = new URL(path, origin),
    cricket = name === "cricket";
  if (eyes === 1) {
    for (const k of ["pin", "pins", "compare"]) url.searchParams.delete(k);
  }
  await page.goto(url.href);
  let host, canvas;
  if (cricket) {
    host = page.locator(".stage");
    await host.getByRole("button", { name: "3D view", exact: true }).click();
    canvas = host.locator("canvas");
    await canvas.waitFor();
    assert.equal(
      await host.locator(".splitLabels").count(),
      eyes === 2 ? 1 : 0,
    );
  } else {
    const views = page.locator("[data-position-view]");
    host = eyes === 2 ? views.last() : views.first();
    await host
      .getByRole("button", { name: "Open 3D view", exact: true })
      .click();
    canvas = host.locator('canvas[data-rendered-eyes="' + eyes + '"]');
    await canvas.waitFor();
  }
  await canvas.scrollIntoViewIfNeeded();
  return { host, canvas, cricket };
}
