import { test } from "node:test";
import assert from "node:assert/strict";
import { events } from "../packages/entertainment/catalogue";
import {
  liveEvent,
  admissionOption,
} from "../packages/contracts/entertainment";
test("fixture sessions isolate reserved inventory, zones and passes", () => {
  assert.equal(events.length, 6);
  assert.equal(new Set(events.map((e) => e.kind)).size, 3);
  const e = events[0],
    s = e.sessions[0],
    seat = s.options[0];
  assert.equal(liveEvent.safeParse({ ...e, kind: "Pass" }).success, false);
  assert.equal(
    admissionOption.safeParse({ ...seat, price: -1 }).success,
    false,
  );
  assert.equal(
    admissionOption.safeParse({ ...seat, validity: "any" }).success,
    false,
  );
  assert.equal(liveEvent.safeParse({ ...e, sessions: [s, s] }).success, false);
});
