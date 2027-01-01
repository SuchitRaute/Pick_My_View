import { discoveryJourney } from "./discovery-browser.mjs";
import { ingress as gateway } from "../../scripts/ingress.mjs";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";

// A loopback TLS ingress exercises Secure cookies and the real production pages.
const origin = "https://localhost:15443";
const apiPort = Number(process.env.PICKMYVIEW_TEST_API_PORT || 15441);
const webPort = 15442;
const webRoot = process.env.PMV_TEST_WEB_BUILD || process.cwd();
console.log(
  "Account web build",
  readFileSync(join(webRoot, "apps/web/.next/BUILD_ID"), "utf8").trim(),
);
const web = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "apps/web",
    "-H",
    "127.0.0.1",
    "-p",
    String(webPort),
  ],
  {
    cwd: webRoot,
    env: {
      ...Object.fromEntries(
        Object.entries(process.env).filter(
          ([key]) =>
            !/^(PG|OIDC_|DATABASE_URL|PMV_RUNTIME|PMV_FIXTURE|NODE_EXTRA_CA_CERTS)/.test(
              key,
            ),
        ),
      ),
      PICKMYVIEW_MODE: "platform",
      PICKMYVIEW_SITE_ORIGIN: origin,
      PICKMYVIEW_API_ORIGIN: "http://127.0.0.1:" + apiPort,
      PICKMYVIEW_RELAY_KEY: randomBytes(32).toString("hex"),
    },
    windowsHide: true,
    stdio: "ignore",
  },
);
const events = [];
const ingress = gateway({
  key: readFileSync(process.env.PMV_FIXTURE_TLS_KEY),
  cert: readFileSync(process.env.PMV_FIXTURE_TLS_CERT),
  origin,
  apiPort,
  webPort,
  viaWeb: true,
  observe: (event) => events.push(event),
});
let browser;
try {
  ingress.listen(15443, "127.0.0.1");
  await once(ingress, "listening");
  let ready = false;
  for (let i = 0; i < 80; i++) {
    assert.equal(web.exitCode, null, "Profile web server stopped");
    try {
      ready = (await fetch("http://127.0.0.1:" + webPort + "/profile")).ok;
    } catch {}
    if (ready) break;
    await delay(150);
  }
  assert.ok(ready, "Profile web server ready");
  const nonces = new Set();
  for (const engine of [chromium, firefox, webkit]) {
    browser = await engine.launch(
      engine === chromium ? { channel: "chromium" } : {},
    );
    const context = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await context.newPage();
    for (const screen of ["register", "forgot"]) {
      const entry = await page.goto(origin + "/account/" + screen);
      const policy = entry.headers()["content-security-policy"];
      const nonce =
        /script-src 'self' 'nonce-([\w+/]{24})' 'strict-dynamic'/.exec(
          policy,
        )?.[1];
      assert.ok(nonce && !nonces.has(nonce));
      nonces.add(nonce);
      assert.match(entry.headers()["cache-control"], /no-store/);
      assert.equal(
        await page.evaluate(
          (n) => [...document.scripts].every((s) => s.nonce === n || !!s.src),
          nonce,
        ),
        true,
      );
      // Use parser-inserted markup, not DevTools execution. Apply the actual
      // response policy unchanged to a controlled positive and negative pair.
      const probe = await context.newPage();
      await probe.route(origin + "/policy-fixture", (route) =>
        route.fulfill({
          contentType: "text/html",
          headers: { "content-security-policy": policy },
          body:
            '<!doctype html><script nonce="' +
            nonce +
            '">window.allowed=true</script><script>window.untrustedScriptRan=true</script>',
        }),
      );
      await probe.goto(origin + "/policy-fixture");
      assert.deepEqual(
        await probe.evaluate(() => [
          !!window.allowed,
          !!window.untrustedScriptRan,
        ]),
        [true, false],
      );
      await probe.close();
      const login = page.waitForResponse(
        (r) => r.url() === origin + "/v1/account/login",
      );
      await page.getByRole("button", { name: "Continue to sign in" }).click();
      const response = await login;
      const headers = await response.request().allHeaders();
      assert.equal(headers.origin, origin);
      assert.equal(headers.referer, undefined);
      assert.equal(response.status(), 204);
      assert.equal(response.headers()["referrer-policy"], "no-referrer");
      await page.waitForURL(origin + "/profile");
      const session = (await context.cookies(origin)).find(
        (c) => c.name === "__Host-pmv-session",
      );
      assert.ok(
        session?.httpOnly && session.secure && session.sameSite === "Lax",
      );
      const locale = page.getByRole("combobox", { name: "Language" });
      await locale.waitFor();
      if (screen === "register") {
        await locale.selectOption("hi-IN");
        await page.getByRole("checkbox", { name: "Reduce motion" }).check();
        await page.getByRole("button", { name: "Save preferences" }).click();
        await page.getByText("Preferences saved.", { exact: true }).waitFor();
      } else {
        assert.equal(await locale.inputValue(), "hi-IN");
        assert.ok(
          await page
            .getByRole("checkbox", { name: "Reduce motion" })
            .isChecked(),
        );
      }
      if (screen === "forgot") {
        const erase = page.getByRole("button", { name: "Delete my account" });
        assert.ok(await erase.isDisabled());
        await page.getByRole("checkbox", { name: /cannot be undone/ }).check();
        await erase.click();
        await page
          .getByText("PickMyView account deleted.", { exact: true })
          .waitFor();
      } else {
        await page.getByRole("button", { name: "Sign out" }).click();
      }
      await page
        .getByRole("link", { name: "Sign in", exact: true })
        .last()
        .waitFor();
      assert.equal(
        (await context.request.get(origin + "/v1/account/profile")).status(),
        401,
      );
    }
    console.log(
      engine.name(),
      "register, recovery, deletion, exact Origin and absent Referer passed",
    );
    if (engine === chromium) await discoveryJourney(page, origin, "chromium");
    await browser.close();
  }
  browser = await chromium.launch({ channel: "msedge" });
  const edge = await browser.newContext({ ignoreHTTPSErrors: true });
  await discoveryJourney(await edge.newPage(), origin, "msedge");
  assert.equal(nonces.size, 6);
  assert.ok(events.some((e) => e.kind === "login" && e.status === 204));
  for (const event of events)
    assert.deepEqual(Object.keys(event), ["id", "kind", "status", "ms"]);
} finally {
  await browser?.close();
  ingress.closeAllConnections();
  ingress.close();
  web.kill();
}
