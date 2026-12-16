import assert from "node:assert/strict";
import test from "node:test";
import { sailings, savedVoyage } from "../packages/voyages/catalogue";
import { positions } from "../packages/voyages/inventory";
import {
  discover,
  options,
  itinerary,
  fare,
} from "../packages/voyages/journey";
test("sailing search combines port, dates, category, party size and group total", () => {
  assert.equal(
    discover("cruises", {
      from: "Mumbai",
      to: "Kochi",
      date: "2027-02-14",
      days: "4",
      guests: "4",
      amenity: "Private balcony",
      category: "Balcony cabin",
      budget: "32000",
    })[0]?.price,
    32000,
  );
  for (const q of [
    { budget: "31999" },
    { guests: "0" },
    { date: "2027-02-13" },
    { type: "Private yacht" },
  ])
    assert.equal(
      discover("cruises", {
        from: "Mumbai",
        category: "Balcony cabin",
        guests: "4",
        ...q,
      }).length,
      0,
    );
  assert.equal(discover("yachts", { query: "maafushi" })[0].v.id, "lagoon");
  assert.equal(discover("cruises", { sort: "price" })[0].v.id, "konkan");
  assert.equal(savedVoyage("voyage-lagoon")?.href, "/yachts/lagoon");
  assert.equal(savedVoyage("voyage-other"), undefined);
});
test("group constraints precede preference scoring for every vessel and package", () => {
  for (const v of sailings) {
    const all = positions(v);
    assert.equal(new Set(all.map((p) => p.id)).size, all.length);
    const q = {
      guests: "4",
      preference: "quiet family ocean view wheelchair",
      budget: "100000",
    };
    const ranking = options(v, q);
    assert.ok(ranking.length);
    assert.deepEqual(options(v, q), ranking);
    for (const { p, score, total } of ranking) {
      assert.ok(
        p.available &&
          p.accessible &&
          p.capacity >= 4 &&
          score <= 100 &&
          score >= 40,
      );
      assert.equal(total, fare(v, p, 4, "Standard").total);
    }
    assert.deepEqual(options(v, { guests: "9" }), []);
    assert.deepEqual(options(v, { budget: "-1" }), []);
    assert.deepEqual(options(v, { package: "unknown" }), []);
  }
  const [, , shared, privateVessel] = sailings;
  assert.equal(
    fare(shared, positions(shared)[0], 3, "Hosted dining").total,
    7650,
  );
  assert.equal(
    fare(privateVessel, positions(privateVessel)[0], 3, "Hosted dining").total,
    18250,
  );
});
test("receipt, selection and comparison are scoped to inventory and journey assumptions", () => {
  const v = sailings[0],
    q = { guests: "2" },
    j = itinerary(v, q);
  const state = { ...q, rev: j.rev, pick: "201", pins: "201,202,201" };
  const selected = itinerary(v, state);
  assert.equal(selected.pins.length, 2);
  assert.ok(selected.token);
  assert.ok(itinerary(v, { ...state, receipt: selected.token }).confirmed);
  for (const changed of [
    { guests: "3" },
    { pick: "403" },
    { package: "other" },
    { budget: "1" },
    { preference: "quiet" },
    { receipt: "invalid" },
  ])
    assert.equal(
      itinerary(v, { ...state, receipt: selected.token, ...changed }).confirmed,
      false,
    );
  assert.equal(itinerary(sailings[1], state).selected, undefined);
});
