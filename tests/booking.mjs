import assert from "node:assert/strict";
import AxeBuilder from "@axe-core/playwright";
export async function reviewProvider(page, domain, inline = false) {
  const desk = page.getByRole("region", { name: "Provider handoff" });
  if (domain === "cricket") {
    await desk.getByText("Booking help", { exact: true }).click();
    await desk.getByText(/Simulated customer support/).waitFor();
    const offerKey = "pmv.booking.v1.guest.Cricket.offer";
    await page.waitForFunction((key) => sessionStorage.getItem(key), offerKey);
    await page.evaluate((key) => {
      const draft = JSON.parse(sessionStorage.getItem(key));
      draft.expires = Date.now() - 1;
      sessionStorage.setItem(key, JSON.stringify(draft));
    }, offerKey);
    await page.reload();
    await desk.getByText(/This demo offer expired/).waitFor();
    await desk.getByRole("button", { name: "Refresh review" }).click();
  }
  await desk.getByLabel("Booking provider").selectOption("Demo referral desk");
  if (domain === "cricket") {
    await page.reload();
    await page.waitForFunction(
      () =>
        document.querySelector(".pmv-provider select")?.value ===
        "Demo referral desk",
    );
  }
  await desk.getByRole("button", { name: "Cancel handoff" }).click();
  await desk.getByText(/Handoff cancelled/).waitFor();
  await desk.getByText("Try an interrupted handoff", { exact: true }).click();
  await desk.getByLabel("Interrupt the next attempt").check();
  const confirm = desk.getByRole(inline ? "button" : "link", {
    name: /Confirm (simulated|demo) handoff/,
  });
  await confirm.click();
  await desk.getByText(/provider interrupted/).waitFor();
  const sample = await desk.evaluate(async (el) => {
    const delta = [];
    const cancel = [...el.querySelectorAll("button")].find(
      (b) => b.textContent === "Cancel handoff",
    );
    for (let i = 0; i < 12; i++) {
      await new Promise(requestAnimationFrame);
      const start = performance.now();
      cancel.click();
      await new Promise(requestAnimationFrame);
      delta.push(performance.now() - start);
    }
    return delta.sort((a, b) => a - b);
  });
  console.log(
    "Booking review update",
    domain,
    "median",
    sample[6],
    "p95",
    sample[11],
  );
  assert.deepEqual(
    (
      await new AxeBuilder({ page }).include(".pmv-provider").analyze()
    ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    [],
  );
  if (inline) {
    await confirm.click();
    await desk
      .getByText(/Simulated handoff complete with Demo referral desk/)
      .waitFor();
    await page.reload();
    await desk
      .getByText(/Simulated handoff complete with Demo referral desk/)
      .waitFor();
  }
  await desk.screenshot({ path: "test-results/booking-" + domain + ".png" });
}
