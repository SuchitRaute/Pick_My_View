import assert from "node:assert/strict";
import test from "node:test";
import {
  quoteKey,
  restoreReceipt,
  offerLifetime,
  providers,
  type BookingQuote,
} from "../packages/booking/model";
const q: BookingQuote = {
  domain: "Airlines",
  scope: "outbound.return",
  party: 1,
  positions: ["outbound.2A", "return.2A"],
  lines: [
    { label: "Base fare", rupees: 3000 },
    { label: "Seat fees", rupees: 80 },
  ],
  total: 3080,
};
test("booking review binds price, scope, party and segment allocations", () => {
  const key = quoteKey(q);
  assert.ok(key);
  for (const changed of [
    { scope: "other" },
    { party: 2 },
    { positions: ["outbound.2B", "return.2A"] },
    { total: 3090, lines: [{ label: "New fare", rupees: 3090 }] },
  ])
    assert.notEqual(quoteKey({ ...q, ...changed }), key);
});
test("booking review rejects duplicate allocations and unsafe prices", () => {
  for (const changed of [
    { party: 0 },
    { party: 1.5 },
    { positions: [] },
    { positions: ["2A", "2A"] },
    { total: 3000 },
    { total: Infinity },
    { lines: [{ label: "Fare", rupees: -1 }], total: -1 },
  ])
    assert.equal(quoteKey({ ...q, ...changed }), null);
});
test("simulated receipts require the current quote, provider and validity interval", () => {
  const key = quoteKey(q)!;
  const now = 1000000;
  const item = {
    quote: key,
    expires: now + offerLifetime,
    version: 1,
    provider: providers[1],
  };
  const raw = JSON.stringify(item);
  assert.deepEqual(restoreReceipt(raw, key, now), item);
  for (const value of [
    null,
    "null",
    "{",
    JSON.stringify({ ...item, provider: "unknown" }),
    JSON.stringify({ ...item, expires: now + offerLifetime + 1 }),
    JSON.stringify({ ...item, quote: "changed" }),
  ])
    assert.equal(restoreReceipt(value, key, now), null);
  assert.equal(restoreReceipt(raw, key, item.expires), null);
});
