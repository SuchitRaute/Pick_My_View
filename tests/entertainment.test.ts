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
import { programme } from "../packages/entertainment/search";
import { readDemo } from "../apps/web/features/platform/demo";
test("programme combines filters within a session and restores only known favorites", () => {
  const q = { city: "Goa", kind: "Standing", date: "2026-12-20", max: "500" };
  assert.deepEqual(
    programme(q).map((p) => p.event.id),
    ["river-radio"],
  );
  assert.equal(programme({ ...q, min: "501" }).length, 0);
  assert.equal(programme({ q: "paper" }).length, 1);
  assert.deepEqual(
    readDemo(
      JSON.stringify({
        member: false,
        saved: ["event-paper-cities", "event-missing"],
      }),
    ).saved,
    ["event-paper-cities"],
  );
});
import {
  recommend,
  resolveSelection,
  sight,
} from "../packages/entertainment/selection";
test("stage score is bounded and symmetric; rejects invalid geometry", () => {
  for (const event of events)
    for (const o of event.sessions[0].options)
      if (o.kind === "Reserved") {
        const v = sight(o, event.stage.width);
        assert.ok(v.score >= 0 && v.score <= 100);
        assert.deepEqual(v, sight(o, event.stage.width));
        assert.equal(
          v.score,
          sight({ ...o, x: -o.x }, event.stage.width).score,
        );
        assert.throws(() => sight({ ...o, depth: NaN }, 12));
      }
});
test("each admission invalidates incompatible quantities, receipts, pins and sessions", () => {
  for (const e of [events[0], events[1], events[5]]) {
    const raw = new URLSearchParams(),
      base = resolveSelection(e, raw),
      o = base.session.options[0];
    raw.set("scope", base.scope);
    raw.set("pick", o.id);
    raw.set("pin", o.id);
    const selected = resolveSelection(e, raw);
    assert.ok(selected.allowed);
    raw.set("receipt", selected.stamp);
    assert.ok(resolveSelection(e, raw).summary);
    if (e.kind !== "Reserved") {
      for (const qty of ["-1", "1.5", "999", "NaN"]) {
        raw.set("qty", qty);
        assert.equal(resolveSelection(e, raw).allowed, false);
      }
      raw.set("qty", "2");
      assert.equal(resolveSelection(e, raw).summary, false);
    }
    raw.set("session", "slot-2");
    assert.equal(resolveSelection(e, raw).chosen.length, 0);
    assert.equal(resolveSelection(e, raw).pin, undefined);
    raw.set("session", "slot-1");
    raw.set("pick", "wrong");
    assert.equal(resolveSelection(e, raw).allowed, false);
  }
});
test("recommendations respect seating blocks, access, stock and changed session budgets", () => {
  for (const e of events) {
    const opts = e.sessions[0].options;
    assert.deepEqual(recommend(opts, "Budget", 1, 2, e.stage.width), []);
    const choice = recommend(opts, "Accessible", 1500, 2, e.stage.width);
    assert.ok(choice[0]?.accessible);
    if (choice[0].kind === "Reserved") {
      assert.equal(choice.length, 2);
      assert.ok(choice[1].kind === "Reserved" && choice[1].companion);
    }
  }
  assert.equal(
    recommend(events[5].sessions[1].options, "Premium", 1500, 2, 12).length,
    0,
  );
});
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Loading from "../apps/web/app/(platform)/entertainment/loading";
import Recovery from "../apps/web/app/(platform)/entertainment/error";
test("live programme provides loading status and safe retry destination", () => {
  assert.match(renderToStaticMarkup(createElement(Loading)), /role="status"/);
  const error = renderToStaticMarkup(
    createElement(Recovery, { reset: () => {} }),
  );
  assert.match(error, /role="alert"/);
  assert.match(error, /Try again/);
  assert.match(error, /href="\/entertainment"/);
});
