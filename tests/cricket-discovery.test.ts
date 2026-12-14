import { test } from "node:test";
import assert from "node:assert/strict";
import { matches } from "../apps/web/features/cricket/discovery";
test("cricket filters intersect date, venue, team and synthetic seat-price range", () => {
  assert.deepEqual(
    matches({
      q: "harbour",
      city: "Mumbai",
      venue: "wankhede",
      date: "2027-01-09",
      min: "1400",
      max: "1400",
    }).map((f) => f.id),
    ["wankhede"],
  );
  for (const q of [
    { date: "invalid" },
    { min: "5000" },
    { min: "3", max: "2" },
    { max: "abc" },
    { venue: "eden", city: "Mumbai" },
  ])
    assert.equal(matches(q).length, 0);
  assert.equal(matches({ sort: "price" })[0].id, "eden");
});
