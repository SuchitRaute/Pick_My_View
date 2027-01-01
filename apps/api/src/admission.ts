import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";

// Single-process loopback budgets. Never key limits on forwarded client headers.
export function admission(now = Date.now): RequestHandler {
  let start = now(),
    total = 0,
    login = 0,
    guest = 0;
  return (req, res, next) => {
    const requestId = randomUUID();
    res.set({
      "X-Request-Id": requestId,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Cache-Control": "private, no-store",
    });
    const time = now();
    if (time - start >= 60000) {
      start = time;
      total = login = guest = 0;
    }
    const path = req.path.toLowerCase().replace(/\/$/, "");
    if (
      ++total > 600 ||
      (req.method === "POST" && path === "/v1/account/login" && ++login > 30) ||
      (req.method === "POST" && path === "/v1/account/guest" && ++guest > 120)
    ) {
      res.set("Retry-After", String(Math.ceil((start + 60000 - time) / 1000)));
      res
        .status(429)
        .json({ code: "RATE_LIMITED", detail: "Try again later.", requestId });
      return;
    }
    next();
  };
}
