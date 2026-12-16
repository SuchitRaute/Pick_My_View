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
