import { test } from "node:test";
import assert from "node:assert/strict";
import { buses, cabin, moment } from "../packages/buses/model";
test("bus fixtures have unique position anchors, valid decks and overnight dates", () => {
  for (const b of buses) {
    const ps = cabin(b);
    assert.equal(new Set(ps.map((p) => p.id)).size, ps.length);
    assert.equal(
      new Set(ps.map((p) => JSON.stringify(p.anchor))).size,
      ps.length,
    );
    assert.ok(ps.every((p) => p.price > 0 && p.deck >= 1));
    if (b.layout === "Double-decker")
      assert.ok(ps.some((p) => p.deck === 2) && ps.every((p) => !p.level));
  }
  assert.match(moment("2026-12-19", 1800), /20 Dec/);
  assert.throws(() => moment("bad", 0));
});
import { search } from "../packages/buses/search";
test("bus search validates dates, filters actual positions and orders matching fares", () => {
  assert.equal(search({ from: "Delhi", to: "Delhi" }).valid, false);
  assert.equal(search({ date: "invalid" }).valid, false);
  assert.equal(
    search({ climate: "Non-AC", sort: "Price" }).results[0].b.id,
    "mesa",
  );
  assert.equal(
    search({ access: "Accessible position", kind: "Sleeper" }).results.length,
    0,
  );
  assert.equal(search({ budget: "1" }).results.length, 0);
});
import { trip } from "../packages/buses/trip";
test("pickup and drop belong to this service and affect local timetable", () => {
  assert.equal(trip("moon", { pickup: "Delhi Central" }), null);
  const t = trip("moon", { pickup: "Mumbai East", drop: "Goa South" })!;
  assert.equal(t.depart, t.bus.depart + 15);
  assert.match(moment(t.date, t.arrive), /20 Dec/);
});
import { interior } from "../packages/buses/interior";
test("changing service revision clears selected positions and comparisons", () => {
  const s = interior("moon", {})!,
    id = s.places[0].id;
  const q = { revision: s.revision, chosen: id, view: id, pin: id };
  assert.deepEqual(interior("moon", q)?.selected, [id]);
  assert.deepEqual(
    interior("moon", { ...q, date: "2026-12-20" })?.selected,
    [],
  );
  assert.deepEqual(
    interior("moon", { ...q, chosen: id + "," + id })?.selected,
    [],
  );
  assert.equal(interior("moon", { deck: "2" }), null);
});

import { comfort, preferences, recommend } from "../packages/buses/comfort";
test("comfort is bounded with missing amenities and rejects invalid weights", () => {
  for (const p of buses.flatMap(cabin)) {
    const score = comfort(p, []).score;
    assert.ok(Number.isInteger(score) && score >= 0 && score <= 100);
  }
  const p = cabin(buses[0])[0];
  for (const space of [-1, NaN, Infinity])
    assert.throws(() =>
      comfort(p, [], { space, rest: 1, privacy: 1, light: 1 }),
    );
  assert.throws(() =>
    comfort(p, [], { space: 0, rest: 0, privacy: 0, light: 0 }),
  );
});
test("group recommendations respect adjacency, essential access and total per-person cost", () => {
  const s = interior("ridge", {})!;
  const profile = preferences({ party: "2", essential: "Step-free" })!;
  const pair = recommend(s.places, [], profile);
  assert.equal(pair.length, 2);
  assert.ok(
    pair.every((p) => p.available && p.accessible && p.side === pair[0].side),
  );
  assert.deepEqual(
    recommend(s.places, [], { ...profile, limit: pair[0].price }),
    [],
  );
  assert.equal(preferences({ party: "5" }), null);
});

import { quote } from "../packages/buses/fare";
test("quote requires the exact eligible party and recalculates each berth occupant", () => {
  const s = interior("cedar", {})!;
  const pair = s.places.filter(
    (p) => p.row === 1 && p.kind === "Double berth" && !p.level,
  );
  const q = { chosen: pair.map((p) => p.id).join(","), revision: s.revision };
  const profile = preferences({ party: "2" })!;
  const chosen = interior("cedar", q)!;
  assert.equal(quote(chosen, profile)?.total, pair[0].price * 2 + 40);
  assert.equal(quote(chosen, { ...profile, party: 1 }), null);
  assert.equal(quote(chosen, { ...profile, essential: "Step-free" }), null);
  assert.equal(
    quote(interior("cedar", { ...q, date: "2026-12-21" })!, profile),
    null,
  );
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Loading from "../apps/web/app/(platform)/buses/loading";
import Recovery from "../apps/web/app/(platform)/buses/error";
import Missing from "../apps/web/app/(platform)/buses/not-found";
test("Bus boundaries announce loading and offer retry and local recovery", () => {
  assert.match(renderToStaticMarkup(createElement(Loading)), /role="status"/);
  const error = renderToStaticMarkup(
    createElement(Recovery, { reset: () => {} }),
  );
  assert.match(error, /Try again/);
  for (const html of [error, renderToStaticMarkup(createElement(Missing))])
    assert.match(html, /href="\/buses"/);
});

test("search duration and result stops follow the selected boarding and drop", () => {
  const q = {
    boarding: "Mumbai East",
    dropping: "Pune Junction",
    minutes: "200",
  };
  const result = search(q).results.find((r) => r.b.id === "ridge");
  assert.ok(result);
  assert.equal(result.journey.arrive - result.journey.depart, 200);
  assert.equal(result?.journey.pickup, q.boarding);
  assert.equal(search({ ...q, dropping: "Pune South" }).results.length, 0);
});
