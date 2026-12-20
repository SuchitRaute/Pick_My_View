import assert from "node:assert/strict";
import AxeBuilder from "@axe-core/playwright";
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
async function audit(page, name) {
  const report = await new AxeBuilder({ page }).withTags(tags).analyze();
  assert.deepEqual(
    report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    [],
    name,
  );
}
export async function platformJourney(browser, origin) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const heading = (name) => page.getByRole("heading", { name, exact: true });
  const visit = (route) => page.goto(origin + route);
  const shot = async (name) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "test-results/platform-" + name + ".png" });
  };
  await visit("/");
  await page.waitForLoadState("networkidle");
  const metrics = await page.evaluate(() => {
    const resources = performance.getEntriesByType("resource");
    const bytes = (ext) =>
      resources
        .filter((r) => new URL(r.name).pathname.endsWith(ext))
        .reduce((s, r) => s + r.encodedBodySize, 0);
    return {
      jsBytes: bytes(".js"),
      fontBytes: bytes(".woff2"),
      imageBytes: resources
        .filter((r) => r.initiatorType === "img")
        .reduce((s, r) => s + r.encodedBodySize, 0),
      fcpMs: Math.round(
        performance.getEntriesByName("first-contentful-paint")[0]?.startTime ??
          0,
      ),
    };
  });
  console.log("Cold discovery", metrics);
  assert.ok(metrics.jsBytes > 0 && metrics.jsBytes <= 220 * 1024);
  assert.ok(metrics.imageBytes > 0);
  await shot("home");
  await page.screenshot({
    path: "test-results/platform-home-full.png",
    fullPage: true,
  });
  await audit(page, "home");
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(() => document.activeElement.textContent),
    "Skip to content",
  );
  await page.keyboard.press("Enter");
  await button("Save Matchday at Wankhede").click();
  await page.getByLabel("Search experiences", { exact: true }).fill("wankhede");
  await page.getByLabel("City", { exact: true }).selectOption("Mumbai");
  await button("Search").click();
  await heading("1 experience").waitFor();
  await page
    .getByRole("link", { name: "Explore Matchday at Wankhede" })
    .click();
  await heading("Matchday at Wankhede").waitFor();
  await page.goBack();
  assert.equal(
    await page.getByLabel("Search experiences", { exact: true }).inputValue(),
    "wankhede",
  );
  await page
    .getByLabel("Search experiences", { exact: true })
    .fill("nothing found");
  await button("Search").click();
  await heading("No matching experiences").waitFor();
  await audit(page, "empty search");
  for (const slug of [
    "sports",
    "movies",
    "entertainment",
    "railways",
    "buses",
    "airlines",
    "cruises",
  ]) {
    assert.equal((await visit("/domains/" + slug)).status(), 200);
    assert.ok(await page.locator(".experience-card").count());
  }
  assert.equal((await visit("/domains/invalid")).status(), 404);
  await visit("/account/login");
  await shot("login");
  await button("Sign in").click();
  await page.locator("form").getByRole("alert").waitFor();
  await audit(page, "login error");
  await button("Use demo details").click();
  await button("Show password").click();
  assert.equal(
    await page
      .getByLabel("Sample password", { exact: true })
      .getAttribute("type"),
    "text",
  );
  const calls = [];
  const watch = (r) => calls.push(r.method() + " " + r.url());
  page.on("request", watch);
  await button("Sign in").click();
  await heading("Demo complete").waitFor();
  page.off("request", watch);
  assert.deepEqual(calls, [], "Sample sign-in must remain local");
  assert.deepEqual(
    await page.evaluate(() =>
      JSON.parse(sessionStorage.getItem("pickmyview.demo.v1")),
    ),
    { member: true, saved: ["wankhede"], preference: "Any seat" },
  );
  await page.getByRole("link", { name: "Open your profile" }).click();
  await heading("Demo member").waitFor();
  await page.getByLabel("Seat preference").selectOption("Under cover");
  await page.reload();
  assert.equal(
    await page.getByLabel("Seat preference").inputValue(),
    "Under cover",
  );
  await shot("profile");
  await audit(page, "profile");
  await page.getByRole("link", { name: "Saved experiences (1)" }).click();
  await page
    .getByRole("link", { name: "Matchday at Wankhede", exact: true })
    .waitFor();
  await visit("/profile");
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage quota reached", "QuotaExceededError");
    };
  });
  await page.getByLabel("Seat preference").selectOption("Near an aisle");
  await page.getByText("Current preference · Near an aisle").waitFor();
  await button("Sign out and clear demo data").click();
  await heading("Guest profile").waitFor();
  await page.reload();
  await heading("Guest profile").waitFor();
  await visit("/favorites");
  await heading("Your list starts here").waitFor();
  await visit("/account/register");
  await shot("register");
  await audit(page, "registration");
  await button("Use demo details").click();
  await button("Create demo account").click();
  await heading("Verify your code").waitFor();
  await shot("otp");
  await button("Try incorrect code").click();
  await button("Verify code").click();
  await page.locator("form").getByRole("alert").waitFor();
  await audit(page, "OTP error");
  await button("Use demo code").click();
  await button("Verify code").click();
  await heading("Demo complete").waitFor();
  await visit("/account/forgot");
  await button("Use demo details").click();
  await button("Continue to verification").click();
  await button("Use demo code").click();
  await button("Verify code").click();
  await button("Try weak sample").click();
  await button("Reset sample password").click();
  await page.locator("form").getByRole("alert").waitFor();
  await button("Use strong sample").click();
  await button("Reset sample password").click();
  await heading("Demo complete").waitFor();
  await visit("/account/login");
  await button("Mobile +91").click();
  await button("Use demo details").click();
  await button("Continue to verification").click();
  await button("Use demo code").click();
  await button("Verify code").click();
  await heading("Demo complete").waitFor();
  await visit("/account/login");
  await button("Continue with Google").click();
  await button("Continue as demo member").click();
  await heading("Demo complete").waitFor();
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1440, 960],
  ]) {
    await page.setViewportSize({ width, height });
    for (const route of ["/", "/account/register", "/profile", "/discover"]) {
      await visit(route);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route + " overflows at " + width,
      );
    }
  }
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await visit("/profile");
    await button("Sign out and clear demo data").click();
    await heading("Guest profile").waitFor();
    await page.getByRole("link", { name: "Try a demo account" }).click();
    await button("Mobile +91").click();
    await button("Use demo details").click();
    await button("Create demo account").click();
    await button("Use demo code").click();
    await button("Verify code").click();
    await page.getByRole("link", { name: "Open your profile" }).click();
    await heading("Demo member").waitFor();
  }
  await button("Sign out and clear demo data").click();
  await heading("Guest profile").waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await visit("/");
  for (const width of [320, 375, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const memberLink = page.getByRole("link", { name: "Sign in", exact: true });
    assert.ok(
      await memberLink.evaluate((link) => {
        const text = Array.from(link.childNodes).find(
          (node) => node.textContent === "Sign in",
        );
        const range = document.createRange();
        range.selectNodeContents(text);
        return (
          range.getClientRects().length === 1 &&
          document.documentElement.scrollWidth <= innerWidth
        );
      }),
      "Guest header must fit on one line at " + width,
    );
  }
  await shot("mobile-home");
  const menu = page.locator("summary").filter({ hasText: "Navigation menu" });
  await menu.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  assert.ok(
    await menu.evaluate(
      (el) => el === document.activeElement && !el.parentElement.open,
    ),
  );
  await page.keyboard.press("Enter");
  await shot("mobile-nav");
  await audit(page, "mobile menu");
  await page
    .getByRole("navigation", { name: "Navigation menu" })
    .getByRole("link", { name: "Railways" })
    .click();
  await heading("Inside the coach").waitFor();
  await page.getByRole("button", { name: "Search trains" }).waitFor();
  await visit("/account/login");
  await shot("mobile-login");
  await audit(page, "mobile login");
  await visit("/help");
  await page.getByText("Can I book a ticket?", { exact: true }).click();
  await page.getByText(/This prototype uses illustrative seats/).waitFor();
  await visit("/");
  await page.getByRole("link", { name: "Explore the seat studio" }).click();
  await button("Explore match").waitFor();
  await page.locator("a.brand").click();
  await heading("Featured experiences").waitFor();
  assert.deepEqual(errors, []);
  await context.close();
  console.log(
    "Platform routes, account simulations, saved state, responsive layouts, keyboard checks and axe passed.",
  );
}
