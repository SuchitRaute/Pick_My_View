import { randomUUID } from "node:crypto";
import { request } from "node:http";
import { createServer } from "node:https";
import { performance } from "node:perf_hooks";

const windowMs = 60_000;

// One authority before any worker selection. Never identify callers by forwarded headers.
export function admission(now = Date.now) {
  let start = now();
  const totals = new Map();
  const clients = new Map();
  return (address, kind) => {
    const time = now();
    if (time - start >= windowMs) {
      start = time;
      totals.clear();
      clients.clear();
    }
    function take(counts, key, limit) {
      const next = (counts.get(key) ?? 0) + 1;
      counts.set(key, next);
      return next <= limit;
    }
    if (!take(totals, "all", 6000)) return false;
    if (!clients.has(address)) clients.set(address, new Map());
    const client = clients.get(address);
    if (!take(client, "all", 3000)) return false;
    if (kind === "page" || kind === "asset") return true;
    if (!take(totals, "api", 1200) || !take(client, "api", 600)) return false;
    if (kind === "login")
      return take(totals, kind, 30) && take(client, kind, 10);
    if (kind === "guest")
      return take(totals, kind, 120) && take(client, kind, 60);
    return true;
  };
}

function route(rawPath) {
  const path = rawPath.toLowerCase().replace(/\/$/, "");
  if (!path.startsWith("/v1/"))
    return path.startsWith("/_next/") ? "asset" : "page";
  if (path === "/v1/account/login") return "login";
  if (path === "/v1/account/guest") return "guest";
  if (path.includes("recommend")) return "recommendation";
  if (/^\/v1\/(referrals|booking|handoff)/.test(path)) return "handoff";
  return "api";
}

const forward = new Set([
  "accept",
  "accept-language",
  "accept-encoding",
  "content-type",
  "content-length",
  "cookie",
  "origin",
  "x-csrf-token",
  "idempotency-key",
  "x-pmv-login",
  "x-pmv-desk",
  "if-none-match",
  "if-modified-since",
  "range",
  "user-agent",
  "rsc",
  "next-router-state-tree",
  "next-router-prefetch",
  "next-url",
  "sec-fetch-site",
]);

export function ingress({
  key,
  cert,
  origin,
  webPort,
  apiPort,
  viaWeb = false,
  observe = () => {},
}) {
  const host = new URL(origin).host;
  if (
    !/^https:\/\/localhost:\d+$/.test(origin) ||
    new URL(origin).origin !== origin ||
    ![webPort, apiPort].every(
      (p) => Number.isInteger(p) && p >= 1024 && p <= 65535,
    ) ||
    new Set([webPort, apiPort, Number(new URL(origin).port)]).size !== 3
  ) {
    throw new Error("Use separate staging loopback ports");
  }
  const admit = admission();
  let active = 0;
  const server = createServer(
    {
      key,
      cert,
      minVersion: "TLSv1.2",
      maxHeaderSize: 16384,
      requestTimeout: 15000,
      headersTimeout: 10000,
      keepAliveTimeout: 5000,
    },
    (req, res) => {
      const began = performance.now();
      const path = req.url.split("?")[0];
      const kind = route(path);
      const id = randomUUID();
      const api = kind !== "page" && kind !== "asset";
      res.setHeader("x-request-id", id);
      res.setHeader("referrer-policy", "no-referrer");
      res.setHeader("x-content-type-options", "nosniff");
      res.setHeader("cache-control", "private, no-store");
      res.setHeader(
        "content-security-policy",
        "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
      );
      res.once("finish", () =>
        observe({
          id,
          kind,
          status: res.statusCode,
          ms: Math.round(performance.now() - began),
        }),
      );
      function deny(status) {
        if (res.headersSent) return res.destroy();
        res.writeHead(status, { connection: "close" });
        res.end();
      }
      if (
        req.headers.host !== host ||
        !path.startsWith("/") ||
        /[\\#]|\/\/|%2f|%5c|%2e|%25|\/{1}\.{1,2}(\/|$)/i.test(path) ||
        (/^\/v1(?:\/|$)/i.test(path) &&
          (!api ||
            path.includes("%") ||
            (path !== path.toLowerCase() && /^\/v1\/account/i.test(path))))
      )
        return deny(400);
      if (/^\/(?:health|v1\/admin)(?:\/|$)|\/simulation-events\/?$/i.test(path))
        return deny(404);
      if (!admit(req.socket.remoteAddress, kind)) {
        res.setHeader("retry-after", "60");
        return deny(429);
      }
      const write = !["GET", "HEAD"].includes(req.method);
      if (write && (!api || !["POST", "PUT", "DELETE"].includes(req.method)))
        return deny(405);
      if (write && req.headers.origin !== origin) return deny(403);
      if (
        req.headers["transfer-encoding"] ||
        req.headers["content-encoding"] ||
        Number(req.headers["content-length"] ?? 0) > (write ? 3072 : 0)
      )
        return deny(413);
      if (active >= 48) return deny(503);
      active++;
      const headers = Object.fromEntries(
        Object.entries(req.headers).filter(([k]) => forward.has(k)),
      );
      headers.host = host;
      headers["x-forwarded-proto"] = "https";
      const upstream = request(
        {
          hostname: "127.0.0.1",
          port: api && !viaWeb ? apiPort : webPort,
          method: req.method,
          path: req.url,
          headers,
        },
        (reply) => {
          const result = { ...reply.headers };
          for (const name of [
            "connection",
            "keep-alive",
            "transfer-encoding",
            "x-request-id",
            "x-powered-by",
          ])
            delete result[name];
          if (api) result["cache-control"] = "private, no-store";
          if (result["content-type"]?.includes("text/html"))
            result["cache-control"] = "private, no-store";
          if (
            !api &&
            result["content-type"]?.includes("text/html") &&
            !result["content-security-policy"]?.includes(
              "script-src 'self' 'nonce-",
            )
          ) {
            reply.resume();
            return deny(503);
          }
          res.writeHead(reply.statusCode, result);
          reply.on("error", () => res.destroy());
          reply.pipe(res);
        },
      );
      upstream.setTimeout(12000, () => upstream.destroy());
      upstream.on("error", () => deny(503));
      res.once("close", () => {
        active--;
        upstream.destroy();
      });
      req.pipe(upstream);
    },
  );
  server.maxConnections = 128;
  return server;
}
