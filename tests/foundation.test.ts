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
