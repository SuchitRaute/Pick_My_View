// Server-only same-origin relay for a split deployment. Local builds without
// an upstream retain the original loopback rewrite.
const incoming = [
  "accept",
  "content-type",
  "cookie",
  "origin",
  "x-csrf-token",
  "idempotency-key",
  "x-pmv-desk",
  "x-pmv-login",
];
const outgoing = ["content-type", "retry-after", "x-request-id"];
const defaults = {
  "cache-control": "private, no-store",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
};

export async function relay(
  req: Request,
  env: NodeJS.ProcessEnv,
  send = fetch,
) {
  const fail = (status: number) =>
    new Response(null, { status, headers: defaults });
  try {
    const origin = env.PICKMYVIEW_SITE_ORIGIN;
    const api = env.PICKMYVIEW_API_ORIGIN;
    const secret = env.PICKMYVIEW_RELAY_KEY;
    const local =
      origin === "https://localhost:15443" &&
      api === "http://127.0.0.1:15441" &&
      !env.VERCEL;
    if (
      !origin ||
      !api ||
      !secret ||
      !/^[a-f0-9]{64}$/.test(secret) ||
      env.PICKMYVIEW_MODE !== "platform" ||
      !origin.startsWith("https://") ||
      new URL(origin).origin !== origin ||
      new URL(api).origin !== api ||
      (!local && !api.startsWith("https://")) ||
      api === origin
    )
      return fail(503);
    const { pathname, search } = new URL(req.url);
    if (req.headers.get("host") !== new URL(origin).host) return fail(400);
    if (
      !/^\/v1\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(pathname) ||
      /^\/v1\/(?:admin|referrals\/simulation-events)(?:\/|$)/i.test(pathname)
    )
      return fail(404);
    if (!["GET", "POST", "PUT", "DELETE"].includes(req.method))
      return fail(405);
    if (req.method !== "GET" && req.headers.get("origin") !== origin)
      return fail(403);
    if (
      req.headers.has("content-encoding") ||
      Number(req.headers.get("content-length") ?? 0) > 3072
    )
      return fail(413);
    const reader = req.body?.getReader();
    const bytes = new Uint8Array(3072);
    let used = 0;
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (used + value.length > bytes.length) {
          void reader.cancel();
          return fail(413);
        }
        bytes.set(value, used);
        used += value.length;
      }
    }
    const headers = new Headers({ "x-pmv-relay": secret });
    for (const name of incoming) {
      const value = req.headers.get(name);
      if (value) headers.set(name, value);
    }
    const result = await send(api + pathname + search, {
      method: req.method,
      headers,
      body: used ? bytes.slice(0, used) : undefined,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    });
    const safe = new Headers(defaults);
    for (const name of outgoing) {
      const value = result.headers.get(name);
      if (value) safe.set(name, value);
    }
    const location = result.headers.get("location");
    if (location) {
      if (
        pathname === "/v1/account/callback" &&
        location === "/profile" &&
        result.status === 303
      )
        safe.set("location", origin + "/profile");
      else if (
        pathname === "/v1/account/login" &&
        result.status === 204 &&
        !new URL(location).username &&
        !new URL(location).password &&
        new URL(location).origin === env.PICKMYVIEW_AUTH_ORIGIN &&
        location.startsWith("https://")
      )
        safe.set("location", location);
      else return fail(502);
    }
    for (const cookie of result.headers.getSetCookie()) {
      if (/^__Host-pmv-(session|csrf|login)=/.test(cookie))
        safe.append("set-cookie", cookie);
    }
    return new Response(result.body, { status: result.status, headers: safe });
  } catch {
    return fail(503);
  }
}
