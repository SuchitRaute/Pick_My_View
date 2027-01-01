import { timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";

// Binding outside loopback is a separate, explicit deployment mode.
export function relayGuard(env: NodeJS.ProcessEnv): RequestHandler {
  const key = env.PICKMYVIEW_RELAY_KEY;
  if (!key || !/^[a-f0-9]{64}$/.test(key))
    throw new Error("Missing relay credential");
  const expected = Buffer.from(key);
  return (req, res, next) => {
    const actual = Buffer.from(req.get("x-pmv-relay") ?? "");
    delete req.headers["x-pmv-relay"];
    if (
      actual.length !== expected.length ||
      !timingSafeEqual(actual, expected) ||
      (!req.path.startsWith("/v1/") &&
        !["/health/live", "/health/ready"].includes(req.path)) ||
      /^\/v1\/(?:admin|referrals\/simulation-events)(?:\/|$)/i.test(req.path)
    ) {
      res.status(404).end();
      return;
    }
    next();
  };
}

export function checkHosting(env: NodeJS.ProcessEnv) {
  const db = new URL(env.DATABASE_URL ?? "");
  const site = new URL(env.PICKMYVIEW_SITE_ORIGIN ?? "");
  if (
    env.PICKMYVIEW_MODE !== "platform" ||
    env.BOOKING_PROVIDER !== "disabled" ||
    env.PMV_SIMULATION_CALLBACK_SECRET ||
    env.PMV_SIMULATION_PROVIDER ||
    env.OLLAMA_MODEL ||
    site.protocol !== "https:" ||
    site.origin !== env.PICKMYVIEW_SITE_ORIGIN ||
    !env.OIDC_ISSUER?.startsWith("https://") ||
    !env.OIDC_CLIENT_ID ||
    db.protocol !== "postgresql:" ||
    db.username.split(".")[0] !== "pmv_runtime" ||
    db.searchParams.getAll("sslmode").join(",") !== "verify-full" ||
    env.NODE_TLS_REJECT_UNAUTHORIZED === "0"
  )
    throw new Error("Invalid hosted demonstration configuration");
}
