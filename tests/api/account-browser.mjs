import { discoveryJourney } from "./discovery-browser.mjs";
import https from "node:https";
import http from "node:http";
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
    env: { ...process.env, PICKMYVIEW_MODE: "platform" },
    windowsHide: true,
    stdio: "ignore",
  },
);
const ingress = https.createServer(
  {
    key: readFileSync(process.env.PMV_FIXTURE_TLS_KEY),
    cert: readFileSync(process.env.PMV_FIXTURE_TLS_CERT),
  },
  (req, res) => {
    const upstream = http.request(
      {
        hostname: "127.0.0.1",
        port: req.url.startsWith("/v1/") ? apiPort : webPort,
        path: req.url,
        method: req.method,
        headers: req.headers,
      },
      (reply) => {
        res.writeHead(reply.statusCode, reply.headers);
        reply.pipe(res);
      },
    );
    upstream.on("error", () => {
      res.writeHead(503);
      res.end();
    });
    req.pipe(upstream);
  },
);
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
  for (const engine of [chromium, firefox, webkit]) {
    browser = await engine.launch(
      engine === chromium ? { channel: "chromium" } : {},
    );
    const context = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await context.newPage();
    for (const screen of ["register", "forgot"]) {
      await page.goto(origin + "/account/" + screen);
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
      await page.getByRole("button", { name: "Sign out" }).click();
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
      "register, recovery, exact Origin and absent Referer passed",
    );
    if (engine === chromium) await discoveryJourney(page, origin, "chromium");
    await browser.close();
  }
  browser = await chromium.launch({ channel: "msedge" });
  const edge = await browser.newContext({ ignoreHTTPSErrors: true });
  await discoveryJourney(await edge.newPage(), origin, "msedge");
} finally {
  await browser?.close();
  ingress.closeAllConnections();
  ingress.close();
  web.kill();
}
