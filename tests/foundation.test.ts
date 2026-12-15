import { test } from "node:test";
import assert from "node:assert/strict";
import { createCricketAdapter } from "../apps/web/features/cricket/adapter";
import { revision, match, seats } from "../packages/cricket/model";
const demo = (body: unknown, status = 200) =>
  createCricketAdapter(async () => Response.json(body, { status }));
test("catalogue distinguishes a match, empty response, stale revision and network failure", async () => {
  assert.equal(await demo({ revision, items: [match] }).hasMatch(), true);
  assert.equal(await demo({ revision, items: [] }).hasMatch(), false);
  await assert.rejects(demo({ revision: "old", items: [] }).hasMatch());
  await assert.rejects(demo({ items: null }).hasMatch());
  await assert.rejects(demo({}, 503).hasMatch());
});
test("offers are revision-bound and handoff is restricted to the selected local seat", async () => {
  const seat = seats[0];
  await assert.rejects(
    demo({
      revision,
      source: "demo",
      items: [{ id: "foreign", price: 1, available: true }],
    }).offers(0),
  );
  assert.equal(
    await demo({
      source: "demo",
      destination: "https://example.org",
    }).destination(seat.id),
    null,
  );
  const destination = "/booking-demo?seat=" + encodeURIComponent(seat.id);
  assert.equal(
    await demo({ source: "demo", destination }).destination(seat.id),
    destination,
  );
});

test("recommendations bind a contiguous affordable party to the same revision", async () => {
  const preferences = { budget: 3000, party: 2, shade: false, access: false };
  const item = {
    id: "2-0-2",
    group: ["2-0-2", "2-0-3"],
    reason: "Synthetic pair",
  };
  const response = {
    source: "demo",
    mode: "demo",
    revision,
    preferences,
    items: [item],
  };
  const read = (body: unknown) => demo(body).recommend("", preferences);
  assert.deepEqual((await read(response)).items, [item]);
  for (const group of [
    ["2-0-3", "2-0-4"],
    ["2-0-2", "2-0-2"],
    ["2-0-2", "2-0-4"],
    ["2-0-2"],
  ]) {
    await assert.rejects(read({ ...response, items: [{ ...item, group }] }));
  }
  await assert.rejects(read({ ...response, revision: "older" }));
  await assert.rejects(
    read({ ...response, preferences: { ...preferences, budget: 1 } }),
  );
});
