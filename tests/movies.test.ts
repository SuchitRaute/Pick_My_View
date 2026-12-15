import test from "node:test";
import assert from "node:assert/strict";
import {
  discover,
  films,
  halls,
  screenings,
  shows,
  readFilters,
} from "../packages/movies/catalogue";
import { showContract } from "../packages/contracts/movies";
test("cinema fixture references, dimensions and demonstration shows are internally consistent", () => {
  assert.equal(new Set(shows.map((s) => s.id)).size, shows.length);
  for (const s of shows) {
    const h = halls.find((h) => h.id === s.venue)!;
    assert.ok(h.aisleAfter < h.columns);
    assert.ok(
      films.find((m) => m.id === s.film)?.languages.includes(s.language),
    );
    assert.equal(s.source, "demo");
  }
  assert.equal(
    showContract.safeParse({ ...shows[0], base: -1 }).success,
    false,
  );
});
test("movie filters intersect on the same screening and order by the advertised starting price", () => {
  const found = screenings({
    city: "Mumbai",
    date: "2026-12-18",
    price: "250",
    sort: "price",
  });
  assert.ok(found.length);
  assert.ok(
    found.every(
      (s, i) =>
        s.venue !== "grove" &&
        s.base <= 250 &&
        (!i || found[i - 1].base <= s.base),
    ),
  );
  assert.deepEqual(
    discover({ q: "ORBIT" }).map((m) => m.title),
    ["Orbit of Sand"],
  );
  assert.deepEqual(discover({ city: "Missing" }), []);
  assert.deepEqual(readFilters({ q: ["bad"], sort: "x".repeat(81) }), {});
});
