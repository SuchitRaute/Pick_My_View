import assert from "node:assert/strict";
import test from "node:test";
import {
  airport,
  configuration,
  segments,
  services,
  validDate,
  localTime,
} from "../packages/airlines/model";
test("fictional flights use real instants across midnight and validated cabin configurations", () => {
  assert.equal(airport("  mumbai ")?.code, "BOM");
  assert.equal(airport("Changi")?.code, "SIN");
  assert.equal(validDate("2027-02-30"), false);
  for (const s of services) {
    const legs = segments(s, "2027-01-10");
    for (const [index, leg] of legs.entries()) {
      assert.equal(leg.end - leg.start, leg.minutes * 60000);
      if (index) {
        assert.equal(legs[index - 1].to, leg.from);
        assert.equal(leg.start - legs[index - 1].end, 75 * 60000);
      }
    }
  }
  const [night] = segments(
    services.find((s) => s.id === "CD401")!,
    "2027-01-10",
  );
  assert.match(localTime(night.end, night.destination), /11 Jan/);
  assert.deepEqual(configuration("A380", "Business"), [1, 2, 1]);
  assert.equal(configuration("737", "First"), undefined);
});
import { search } from "../packages/airlines/search";
import { savedAir } from "../packages/airlines/titles";
test("discovery binds dates, cabins, return legs, filters and favorite destinations", () => {
  assert.equal(search({ from: "Mumbai", to: "BOM" }).valid, false);
  assert.equal(search({ passengers: "1.5" }).valid, false);
  assert.equal(
    search({ trip: "round-trip", returnDate: "2027-01-01" }).valid,
    false,
  );
  assert.equal(search({ stops: "connecting" }).results[0].legs.length, 2);
  assert.ok(search({ trip: "round-trip" }).results.every((o) => o.inbound));
  assert.ok(
    search({ sort: "price" }).results[0].perPerson <=
      search({ sort: "price" }).results[1].perPerson,
  );
  assert.equal(search({ price: "1" }).results.length, 0);
  assert.match(savedAir("air-flight-CD401")!.href, /from=BOM&to=DXB/);
  assert.equal(savedAir("air-flight-unknown"), undefined);
});
import { seats, recommend, score, eligible } from "../packages/airlines/cabin";
import { journey } from "../packages/airlines/journey";
test("segment identity, preferences and aircraft revision protect a group selection", () => {
  const o = search({ stops: "connecting" }).results[0];
  const first = journey(o, "Economy", 2, {});
  const best = recommend(first.current, 2, first.prefs);
  const [middle] = recommend(first.current, 1, {
    ...first.prefs,
    interest: "Middle seat",
  });
  assert.ok(middle && !middle.window && !middle.aisle);
  assert.equal(best.length, 2);
  assert.equal(best[0].block, best[1].block);
  const ids = best.map((b) => b.id).join(",");
  const q = { rev: first.rev, seat0: ids, seat1: ids };
  assert.equal(journey(o, "Economy", 2, q).complete, true);
  assert.equal(journey(o, "Business", 2, q).complete, false);
  assert.equal(journey(o, "Economy", 1, q).complete, false);
  assert.equal(
    journey(o, "Economy", 2, { ...q, seat0: "1A,1A" }).complete,
    false,
  );
  assert.equal(
    journey(o, "Economy", 2, { ...q, seat0: "3A,3B" }).complete,
    false,
  );
  assert.equal(
    journey(o, "Economy", 2, {
      ...q,
      segment: "1",
      pins: "1A,1B",
      pinSegment: o.legs[0].id,
    }).pins.length,
    0,
  );
  for (const service of services)
    for (const leg of segments(service, "2027-01-10"))
      for (const c of [
        "Economy",
        "Premium economy",
        "Business",
        "First",
      ] as const) {
        const list = seats(leg, c);
        assert.equal(new Set(list.map((t) => t.id)).size, list.length);
        for (const t of list) {
          assert.ok(score(t).total >= 0 && score(t).total <= 100);
          assert.equal(eligible(t, { ...first.prefs, budget: -1 }), false);
        }
      }
  assert.throws(() => score({ ...best[0], space: NaN }));
  assert.equal(recommend(first.current, 5, first.prefs).length, 0);
  assert.equal(
    recommend(first.current, 2, { ...first.prefs, directAisle: true }).length,
    0,
  );
});
test("a simulated return receipt charges base and cabin once per journey direction", () => {
  const q = {
    from: "BOM",
    to: "DXB",
    cabin: "Business",
    trip: "round-trip",
    passengers: "2",
  };
  const o = search(q).offers[0],
    j = journey(o, "Business", 2, {});
  const seatsByLeg = Object.fromEntries(
    o.legs.map((l, i) => [
      "seat" + i,
      recommend(seats(l, "Business"), 2, j.prefs)
        .map((v) => v.id)
        .join(","),
    ]),
  );
  const full = journey(o, "Business", 2, { ...q, ...seatsByLeg, rev: j.rev });
  assert.equal(full.complete, true);
  assert.equal(full.base, (o.outbound.fare + o.inbound!.fare) * 2);
  assert.equal(full.supplement, 9800 * 2 * 2);
  assert.equal(full.fees, 150);
  assert.equal(full.total, full.base + full.supplement + full.seatFees + 150);
  const restored = Object.fromEntries(
    new URL(
      full.url({ receipt: full.receipt }, "handoff"),
      "https://example.invalid",
    ).searchParams,
  );
  assert.equal(journey(o, "Business", 2, restored).receipt, restored.receipt);
  assert.notEqual(
    journey(o, "Business", 2, { ...restored, seat0: "" }).receipt,
    restored.receipt,
  );
});
