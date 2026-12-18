import { test } from "node:test";
import assert from "node:assert/strict";
import {
  catalogue,
  categories,
  category,
  discovery,
  experience,
  filters,
} from "../apps/web/features/platform/catalogue";
import {
  blank,
  readDemo,
  sample,
  validateSample,
  verifyCode,
} from "../apps/web/features/platform/demo";
test("seven isolated catalogues resolve to local, unique detail pages", () => {
  assert.deepEqual(
    categories.map((item) => item.name),
    [
      "Cricket",
      "Movies",
      "Entertainment",
      "Railways",
      "Buses",
      "Airlines",
      "Cruises & Yachts",
    ],
  );
  assert.equal(category("sports")?.name, "Cricket");
  assert.equal(new Set(catalogue.map((e) => e.id)).size, catalogue.length);
  for (const d of categories) {
    const result = discovery(filters({ domain: d.slug }));
    assert.ok(result.length);
    for (const e of result) {
      assert.equal(e.domain, d.slug);
      assert.equal(experience(e.id), e);
      assert.match(e.id, /^[a-z0-9-]+$/);
    }
  }
  assert.equal(category("../studio"), undefined);
});
test("search combines normalized query, city and domain and handles invalid filters", () => {
  assert.deepEqual(
    discovery(
      filters({ q: "  wAnKheDe ", city: "Mumbai", domain: "sports" }),
    ).map((e) => e.id),
    ["wankhede"],
  );
  for (const q of [
    { city: "London" },
    { domain: "unknown" },
    { q: "<script>" },
    { city: "Goa", domain: "sports" },
  ])
    assert.equal(discovery(filters(q)).length, 0);
  assert.equal(filters({ q: "a".repeat(90) }).q.length, 80);
  assert.equal(filters({ q: ["x", "y"] }).q, "");
});
test("tab state accepts only known favorites, preferences and demo membership", () => {
  assert.deepEqual(readDemo("{"), blank);
  assert.deepEqual(readDemo('{"member":"yes","saved":[]}'), blank);
  assert.deepEqual(
    readDemo(
      JSON.stringify({
        member: false,
        saved: ["wankhede", "wankhede", "https://bad.invalid", {}],
        preference: "bad",
        email: sample.email,
      }),
    ),
    { member: false, saved: ["wankhede"], preference: "Any seat" },
  );
});
test("demo account adapter accepts only supplied samples", () => {
  assert.ok(validateSample("email", "", sample.password));
  assert.ok(validateSample("email", sample.email, "wrong"));
  assert.equal(validateSample("email", sample.email, sample.password), "");
  assert.equal(validateSample("mobile", sample.mobile, ""), "");
  assert.ok(validateSample("mobile", "99999 99999", ""));
  assert.ok(verifyCode(sample.otp));
  assert.equal(verifyCode("000000"), false);
});
