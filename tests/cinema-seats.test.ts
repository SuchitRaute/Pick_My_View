import assert from "node:assert/strict";
import test from "node:test";
import { shows, hallFor } from "../packages/movies/catalogue";
import {
  layout,
  perspective,
  recommend,
  toggleSeat,
  readSelection,
  encodeSelection,
  emptySelection,
  scope,
} from "../packages/movies/seating";
const show = shows[0],
  seats = layout(hallFor(show), show);
test("all auditorium scores and common-lens projections are finite, symmetric and reproducible", () => {
  for (const s of shows) {
    for (const a of layout(hallFor(s), s)) {
      const v = perspective(a);
      assert.ok(v.score >= 0 && v.score <= 100);
      assert.equal(v.score, perspective({ ...a, x: -a.x }).score);
      assert.deepEqual(v, perspective(a));
    }
  }
  const back = seats.at(-1)!;
  assert.ok(
    perspective(back).screen.width < perspective(seats[0]).screen.width,
  );
  assert.throws(() => perspective({ ...back, x: NaN }));
  assert.throws(() => perspective({ ...back, depth: 0 }));
  assert.equal(perspective({ ...back, x: 0 }).horizontal, 0);
});
test("show-specific selection, pin and mock receipt survive navigation only with valid available seats", () => {
  let state = toggleSeat(emptySelection, seats[1]);
  state = toggleSeat(state, seats[2]);
  state = { ...state, pin: seats[1].id, summary: true };
  const q = new URLSearchParams();
  encodeSelection(q, show, state);
  assert.deepEqual(readSelection(q.toString(), show, seats), state);
  assert.deepEqual(
    readSelection(q.toString(), shows[1], seats),
    emptySelection,
  );
  assert.deepEqual(
    readSelection(q.toString(), { ...show, revision: "new" }, seats),
    emptySelection,
  );
  assert.equal(toggleSeat(state, seats[1]).summary, false);
  assert.deepEqual(toggleSeat(state, seats[1]).chosen, [seats[2].id]);
  assert.deepEqual(
    toggleSeat(
      state,
      seats.find((s) => !s.available)!,
    ),
    state,
  );
  q.set("seats", state.chosen.join(",") + ",bogus");
  assert.equal(readSelection(q.toString(), show, seats).summary, false);
  assert.deepEqual(
    readSelection("screening=" + scope(show) + "&seats=B3", show, seats).chosen,
    [],
  );
});
test("recommendations immediately reflect budgets, accessibility, availability, party size and aisle boundaries", () => {
  const g = recommend(seats, "Best view", 3, 600, "Any");
  assert.equal(g.length, 3);
  assert.ok(
    g.every(
      (s, i) =>
        s.available &&
        s.row === g[0].row &&
        s.block === g[0].block &&
        s.column === g[0].column + i,
    ),
  );
  assert.deepEqual(recommend(seats, "Best view", 3, 1, "Any"), []);
  assert.deepEqual(recommend(seats, "Best view", 0, 600, "Any"), []);
  assert.deepEqual(
    recommend(seats, "Accessible group", 2, 500, "Front").map((s) => s.kind),
    ["Wheelchair space", "Companion"],
  );
  assert.ok(
    recommend(seats, "Recliners", 1, 600, "Back").every(
      (s) => s.kind === "Recliner",
    ),
  );
  assert.deepEqual(
    recommend(
      seats.map((s) => ({ ...s, available: false })),
      "Best view",
      2,
      500,
      "Any",
    ),
    [],
  );
});
