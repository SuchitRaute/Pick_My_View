import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import { relay } from "./api-relay";
import { category } from "./features/platform/catalogue";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/v1/")) {
    if (
      process.env.PICKMYVIEW_API_ORIGIN ||
      process.env.VERCEL ||
      process.env.PICKMYVIEW_HOSTED === "demo"
    )
      return relay(request, process.env);
    return NextResponse.next();
  }
  if (process.env.NODE_ENV !== "production") return NextResponse.next();
  const nonce = randomBytes(18).toString("base64");
  const policy = [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "script-src 'self' 'nonce-" + nonce + "' 'strict-dynamic'",
    "script-src-attr 'none'",
    "style-src 'self' 'nonce-" + nonce + "'",
    // React uses style attributes for live layout and renderer dimensions.
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "worker-src 'self' blob:",
    "connect-src 'self'",
  ].join("; ");
  // A streamed notFound() can no longer change the response status.
  const path = request.nextUrl.pathname;
  const domain = /^\/domains\/([^/]+)\/?$/.exec(path);
  if (
    (domain && !category(domain[1])) ||
    /^\/design-system(?:\/|$)/.test(path)
  ) {
    return new NextResponse(
      '<!doctype html><html lang="en-IN"><title>Page unavailable · PickMyView</title><main><h1>Page unavailable</h1><a href="/">Return to PickMyView</a></main></html>',
      {
        status: 404,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Content-Security-Policy": policy,
          "Cache-Control": "private, no-store",
          "Referrer-Policy": "no-referrer",
        },
      },
    );
  }
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static/|_next/image|favicon.ico).*)"],
};
