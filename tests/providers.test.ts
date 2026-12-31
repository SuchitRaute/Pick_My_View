import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  simulation,
  review,
  approvedDestination,
  boundedRead,
  ProviderFailure,
  localDestination,
} from "../apps/api/src/booking/adapter";
import { selection, catalogue } from "../apps/api/src/booking/catalogue";
import { Desk } from "../apps/api/src/booking/desk";
import { providers } from "../packages/booking/model";
import {
  canRefer,
  eligibleRecommendations,
  current,
  type Selection,
} from "../packages/booking/offers";
import { seats, revision } from "../packages/cricket/model";
import { events } from "../packages/entertainment/catalogue";
import { trains, dates, layout } from "../packages/railways/model";
import { interior } from "../packages/buses/interior";
import { search } from "../packages/airlines/search";
import {
  seats as cabin,
  revision as aircraft,
} from "../packages/airlines/cabin";
import { sailings } from "../packages/voyages/catalogue";
import { options } from "../packages/voyages/journey";

const choice = (
  domain: Selection["domain"],
  scope: string,
  ...positions: string[]
): Selection => ({
  version: 1,
  provider: providers[0],
  party: 1,
  domain,
  scope,
  positions,
});
const movie = choice("Movies", "dock-0-0.auditorium-v1", "B4");
const at = 1000000;
const clock = () => at;
function fixtures() {
  const train = trains[0],
    code = train.offers[0].code;
  const bus = interior("ridge", {})!;
  const air = search({}),
    offer = air.offers[0];
  return [
    choice("Cricket", revision, seats.find((s) => s.available)!.id),
    movie,
    ...events.map((e) => {
      const session = e.sessions[0];
      return choice(
        "Entertainment",
        [e.id, e.kind, e.revision, session.id].join("."),
        session.options.find((o) => o.stock > 0)!.id,
      );
    }),
    choice(
      "Railways",
      [train.id, dates[0], code, "v1"].join("."),
      layout(code)[0].id,
    ),
    choice(
      "Buses",
      ["ridge", bus.t.date, bus.t.pickup, bus.t.drop, bus.revision].join("."),
      bus.places.find((p) => p.available)!.id,
    ),
    choice(
      "Airlines",
      [
        offer.key,
        air.from?.code,
        air.to?.code,
        air.date,
        air.trip,
        air.returnDate,
        air.cabin,
        aircraft(offer, air.cabin!, 1),
      ].join("|"),
      ...offer.legs.map(
        (l) => l.id + "." + cabin(l, air.cabin!).find((s) => s.available)!.id,
      ),
    ),
    ...(["cruises", "yachts"] as const).map((d) => {
      const v = sailings.find((s) => s.domain === d)!;
      return choice(
        d === "yachts" ? "Yachts" : "Cruises",
        [v.id, v.date, "Standard", "v1"].join("|"),
        options(v, { guests: "1" })[0].p.id,
      );
    }),
  ];
}
test("Provider mapping and selection revision are bound across all eight fixtures", async () => {
  const choices = fixtures();
  assert.equal(new Set(choices.map((c) => c.domain)).size, 8);
  for (const c of choices) {
    assert.deepEqual(selection.parse(c), c);
    const listing = catalogue(c);
    assert.ok(listing, c.domain);
    assert.equal(catalogue({ ...c, scope: c.scope + "-old" }), null, c.domain);
    assert.equal(catalogue({ ...c, positions: ["invalid"] }), null, c.domain);
    for (const provider of providers) {
      const q = await review(
        { ...c, provider },
        simulation(provider, clock),
        clock,
      );
      assert.equal(q.price.value?.amountMinor, listing.rupees * 100);
      assert.ok(["representative", "section"].includes(q.mapping));
      assert.equal(q.stock.source, "simulated");
      assert.equal(
        q.stock.expiresAt - at,
        provider === providers[0] ? 120000 : 90000,
      );
      assert.equal(q.price.expiresAt - at, 300000);
      assert.equal(canRefer(q, q.expiresAt), false);
      assert.equal(current(q.price, q.expiresAt)?.currency, "INR");
    }
  }
});
test("Malformed, partial, stale and mismatched snapshots fail closed", async () => {
  const adapter = simulation(movie.provider, clock);
  const q = await review(movie, adapter, clock);
  assert.equal(q.stock.value, "available");
  for (const change of [
    { party: 0 },
    { positions: ["B4", "B4"] },
    { amount: 0 },
    { destination: "https://unsafe.invalid" },
    { provider: "Unknown" },
    { positions: [] },
  ]) {
    assert.equal(selection.safeParse({ ...movie, ...change }).success, false);
  }
  for (const change of [
    { revision: "old" },
    { units: ["Movies/B2"] },
    { scope: "verified" },
    { confidence: "verified" },
    { provenance: "" },
  ]) {
    await assert.rejects(
      review(
        movie,
        { ...adapter, map: (c, l) => ({ ...adapter.map(c, l)!, ...change }) },
        clock,
      ),
      /mapping/,
    );
  }
  const respond = (change: Record<string, unknown>) =>
    review(
      movie,
      {
        ...adapter,
        read: async (...args) => ({
          ...((await adapter.read(...args)) as object),
          ...change,
        }),
      },
      clock,
    );
  for (const invalid of [
    { source: "live" },
    { observedAt: at + 1 },
    { priceUntil: at + 400000 },
    { stock: "many" },
    { mapping: "wrong" },
    { price: { amountMinor: -2, currency: "INR", exponent: 2 } },
  ])
    await assert.rejects(respond(invalid), /invalid/);
  for (const change of [
    { price: null },
    { stock: null },
    { stock: "unknown" },
    { stock: "unavailable" },
    { observedAt: at - 1, priceUntil: at, stockUntil: at + 5 },
  ]) {
    assert.equal(canRefer(await respond(change), at), false);
  }
  const ranked = [{ group: ["B4"] }, { group: ["B4", "B3"] }];
  const lookup = (id: string) => (id === "B4" ? q : undefined);
  assert.deepEqual(eligibleRecommendations(ranked, lookup, 1e8, at), [
    ranked[0],
  ]);
  assert.deepEqual(eligibleRecommendations(ranked, lookup, 0, at), []);
  assert.deepEqual(
    eligibleRecommendations(ranked, lookup, 1e8, q.expiresAt),
    [],
  );
});
test("Recovery binds identity, actual price, updated inventory and earliest expiry", async () => {
  let now = at;
  const adapter = simulation(movie.provider, () => now);
  const desk = new Desk(
    () => adapter,
    () => now,
  );
  const { offer } = await desk.offer("guest", movie);
  const key = randomUUID();
  const confirm = () => desk.confirm("guest", offer.id, key);
  await assert.rejects(desk.confirm("elsewhere", offer.id, key), /Not Found/);
  const [a, b] = await Promise.all([confirm(), confirm()]);
  assert.equal(a.referralId, b.referralId);
  const again = await desk.offer("guest", movie);
  await assert.rejects(desk.confirm("guest", again.offer.id, key), /Conflict/);
  assert.deepEqual(
    await desk.confirm("guest", again.offer.id, randomUUID()),
    a,
  );
  assert.equal((await desk.offer("other", movie, a.referralId)).receipt, null);
  assert.deepEqual((await desk.offer("guest", movie, a.referralId)).receipt, a);
  await assert.rejects(desk.visit("elsewhere", a.referralId), /Not Found/);
  assert.equal(
    (await desk.visit("guest", a.referralId)).destination,
    "/provider-demo?ref=" + a.referralId,
  );
  const original = adapter.discover;
  adapter.discover = (c) => ({ ...original(c)!, rupees: 123456 });
  await assert.rejects(confirm(), /Conflict/);
  await assert.rejects(desk.visit("guest", a.referralId), /Gone/);
  adapter.discover = (c) => ({ ...original(c)!, stock: "unavailable" });
  await assert.rejects(confirm(), /Gone/);
  adapter.discover = original;
  now = a.expiresAt;
  await assert.rejects(confirm(), /Gone/);
  assert.equal((await desk.offer("guest", movie, a.referralId)).receipt, null);
});
test("Bounded transient retries respect rate instructions and cancel hung reads", async () => {
  let calls = 0;
  const healthy = await boundedRead(async () => {
    if (++calls === 1) throw new ProviderFailure("offline");
    return true;
  });
  assert.equal(healthy, true);
  assert.equal(calls, 2);
  let aborted = 0;
  await assert.rejects(
    boundedRead(
      (signal) =>
        new Promise(() => signal.addEventListener("abort", () => aborted++)),
      10,
    ),
    /timeout/,
  );
  assert.equal(aborted, 3);
  calls = 0;
  await assert.rejects(
    boundedRead(async () => {
      calls++;
      throw new ProviderFailure("rate", 60000);
    }),
    /rate/,
  );
  assert.equal(calls, 1);
  await assert.rejects(
    boundedRead(async () => {
      throw new Error("sensitive");
    }),
    /^Error: offline$/,
  );
});
test("Only an active exact HTTPS destination or the local simulator can receive opaque attribution", () => {
  const id = randomUUID(),
    grant = {
      origin: "https://provider.invalid",
      path: "/selection",
      active: true,
      until: at + 1,
      attribute: "ref",
    };
  const target = grant.origin + grant.path;
  assert.equal(
    approvedDestination(target, grant, id, at),
    target + "?ref=" + id,
  );
  for (const url of [
    "http://provider.invalid/selection",
    "https://provider.invalid.evil.invalid/selection",
    "https://user@provider.invalid/selection",
    target + "?next=external",
    target + "/../selection",
    target + "#next",
    "//provider.invalid",
    target + "%2f",
  ])
    assert.equal(approvedDestination(url, grant, id, at), null);
  for (const update of [{ until: at }, { active: false }, { attribute: "../" }])
    assert.equal(
      approvedDestination(target, { ...grant, ...update }, id, at),
      null,
    );
  assert.throws(
    () =>
      localDestination(
        { ...simulation(movie.provider), destination: () => target },
        id,
      ),
    /invalid/,
  );
});

test("Price and stock age independently across sixteen mixed source pairs", () => {
  const states = ["simulated", "live", "cached", "unavailable"] as const;
  for (const price of states)
    for (const stock of states) {
      const observed = (source: (typeof states)[number], life: number) => ({
        source,
        observedAt: at - 50,
        expiresAt: source === "cached" ? at : at + life,
        value: "example",
      });
      const a = observed(price, 50),
        b = observed(stock, 100);
      const visible = (s: (typeof states)[number]) =>
        s === "simulated" || s === "live" ? "example" : null;
      assert.equal(current(a, at), visible(price));
      assert.equal(current(b, at), visible(stock));
      assert.equal(current(a, at + 50), null);
      assert.equal(current(b, at + 50), visible(stock));
      assert.equal(current(b, at + 100), null);
      assert.equal(current({ ...b, observedAt: at + 1 }, at), null);
    }
});
