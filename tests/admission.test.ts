import test from "node:test";
import assert from "node:assert/strict";
import type { Request, Response } from "express";
import { admission } from "../apps/api/src/admission";

test("admit before parsing, isolate login and guest quotas and recover at the next window", () => {
  let now = 0;
  const check = admission(() => now);
  const seen = new Set<string>();
  const send = (path: string, method = "POST") => {
    let status = 0;
    const res = {
      set(key: string | Record<string, string>, value?: string) {
        if (typeof key === "string") {
          assert.equal(key, "Retry-After");
          assert.equal(value, String(Math.ceil((60000 - now) / 1000)));
        } else {
          const id = key["X-Request-Id"];
          assert(!seen.has(id));
          seen.add(id);
          assert.match(key["Cache-Control"], /no-store/);
        }
        return this;
      },
      status(code: number) {
        status = code;
        return this;
      },
      json(result: { code: string; requestId: string }) {
        assert(seen.has(result.requestId));
        assert.equal(result.code, "RATE_LIMITED");
      },
    };
    check({ path, method } as Request, res as unknown as Response, () => {
      status = 200;
    });
    return status;
  };
  for (let i = 0; i < 30; i++) assert.equal(send("/v1/account/login"), 200);
  now = 59500;
  assert.equal(send("/V1/Account/Login/"), 429);
  for (let i = 0; i < 120; i++) assert.equal(send("/v1/account/guest"), 200);
  assert.equal(send("/v1/account/guest"), 429);
  for (let i = 0; i < 448; i++) assert.equal(send("/v1/matches", "GET"), 200);
  assert.equal(send("/v1/matches", "GET"), 429);
  now = 60000;
  assert.equal(send("/v1/account/login"), 200);
  assert.equal(send("/v1/account/guest"), 200);
});
