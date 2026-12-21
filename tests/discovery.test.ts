import assert from "node:assert/strict";
import test from "node:test";
import { listings } from "../scripts/discovery-fixtures";
import { search } from "../packages/airlines/search";
import { events } from "../packages/entertainment/catalogue";
import { resolveSelection } from "../packages/entertainment/selection";
import { trains, dates } from "../packages/railways/model";
import { sailings } from "../packages/voyages/catalogue";
import { discoveryDomains } from "../packages/contracts/discovery";
test("every discovery link retains its domain and dated session", () => {
  const rows = listings();
  assert.deepEqual(
    new Set(rows.map((r) => r.domain)),
    new Set(discoveryDomains),
  );
  assert.equal(new Set(rows.map((r) => r.href)).size, rows.length);
  for (const row of rows) {
    const url = new URL(row.href, "https://example.test");
    const [, prefix, id, desk] = url.pathname.split("/");
    const q = Object.fromEntries(url.searchParams);
    assert.ok(Number.isFinite(Date.parse(row.starts)));
    if (row.domain === "airlines") {
      const offer = search(q).offers.find((o) => o.key === id);
      assert.equal(offer?.start, Date.parse(row.starts));
    } else if (row.domain === "entertainment") {
      const event = events.find((e) => e.id === id);
      assert.ok(event);
      assert.equal(desk, "tickets");
      assert.equal(
        resolveSelection(event, url.searchParams).session.starts,
        row.starts,
      );
    } else if (row.domain === "railways") {
      assert.ok(trains.some((t) => t.id === id));
      assert.ok(dates.includes(q.date));
      assert.equal(row.starts.slice(0, 10), q.date);
    } else if (row.domain === "cruises") {
      assert.ok(
        sailings.some(
          (s) =>
            s.id === id &&
            s.domain === prefix &&
            s.date === row.starts.slice(0, 10),
        ),
      );
    }
  }
});
