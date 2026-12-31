import { createHash } from "node:crypto";
import { z } from "zod";
import {
  candidates,
  vocabulary,
  type Result,
} from "../../../../packages/intelligence/model";
import {
  filters,
  type Input,
  type Answer,
} from "../../../../packages/intelligence/request";
import { providers } from "../../../../packages/booking/model";
import { current } from "../../../../packages/booking/offers";
import { review, simulation } from "../booking/adapter";
import { features, version, scoreRows, weakest } from "./features";
import artifact from "./weights.json";
import { retrieve, type Snapshot } from "./retrieve";

const unique = (items: string[]) => new Set(items).size === items.length;
const terms = z
  .array(
    z
      .string()
      .max(40)
      .refine((t) => Object.hasOwn(vocabulary, t)),
  )
  .max(12)
  .refine(unique);
const ids = z.array(z.string().min(1).max(60)).min(1).max(8).refine(unique);
export const schema = z.strictObject({
  version: z.literal(1),
  domain: z.enum([
    "Cricket",
    "Movies",
    "Entertainment",
    "Railways",
    "Buses",
    "Airlines",
    "Cruises",
    "Yachts",
  ]),
  key: z.string().regex(/^[\w-]{1,64}$/),
  scope: z.string().min(1).max(180),
  query: z.record(
    z.string().refine((k) => filters.some((x) => x === k)),
    z.string().max(256),
  ),
  preferences: z.strictObject({
    terms,
    required: terms.optional(),
    adjacent: z.boolean().optional(),
    party: z.number().int().min(1).max(8),
    access: z.boolean(),
    budget: z.number().min(0).max(10000000).multipleOf(0.01).nullable(),
    unit: z.enum(["each", "group", ""]),
    priority: z.enum(["view", "comfort", "value"]).optional(),
  }),
  feedback: z
    .strictObject({ ids, value: z.enum(["helpful", "unhelpful"]) })
    .optional(),
  compare: ids.optional(),
});
const expected =
  "fd0ef77183389453c44a4a1d08701c28cfb5aed76093ce1af1269c9731f9d880";
export function checkedWeights(data: unknown) {
  const model = z
    .strictObject({
      version: z.literal(version),
      features: z.array(z.string()).length(features.length),
      weights: z.array(z.number().min(-10).max(10)).length(features.length),
    })
    .safeParse(data);
  if (
    !model.success ||
    createHash("sha256").update(JSON.stringify(model.data)).digest("hex") !==
      expected
  )
    return null;
  // Do not reward a more expensive option merely for costing more.
  return model.data.weights.map((w, i) =>
    features[i] === "savings" ? Math.max(0, w) : w,
  );
}
const weights = checkedWeights(artifact);

function rank(snapshot: Snapshot, input: Input, params = weights) {
  const p = input.preferences;
  const { results, message } = candidates(snapshot, input);
  const history = input.feedback?.ids ?? input.compare ?? [];
  const examples = snapshot.places.filter(
    (s) => history.includes(s.id) && s.eligible,
  );
  const personalize = examples.length === history.length && examples.length > 0;
  // The training set contains single positions and packages only.
  const useModel =
    params &&
    p.priority &&
    results.length > 1 &&
    results.every((r) => r.members.length === 1 && r.quality !== null);
  const scored = useModel
    ? scoreRows(results, p, params)
    : results.map((row, i) => ({ row, score: -i }));
  const learned = !!useModel && scored.every((s) => Number.isFinite(s.score));
  const ordered = learned ? scored.map((s) => s.row) : results;
  if (personalize) {
    // Prefer similar positions inside a matching preference tier. Never infer access needs.
    const similarity = (r: Result) =>
      Math.max(
        ...examples.map(
          (e) =>
            r.members.reduce(
              (sum, s) =>
                sum +
                (s.id === e.id ? 2 : 0) +
                s.facts.filter(
                  (t) => e.facts.includes(t) && Object.hasOwn(vocabulary, t),
                ).length /
                  Math.max(1, s.facts.length),
              0,
            ) / r.members.length,
        ),
      );
    const sign = input.feedback?.value === "unhelpful" ? -1 : 1;
    const order = new Map(ordered.map((r, i) => [r, i]));
    const fit = new Map(ordered.map((r) => [r, similarity(r)]));
    ordered.sort(
      (a, b) =>
        b.matches.length - a.matches.length ||
        sign * (fit.get(b)! - fit.get(a)!) ||
        order.get(a)! - order.get(b)!,
    );
  }
  return { ordered, message, learned, personalize };
}

export async function recommendLocal(
  input: Input,
  now = Date.now,
  params = weights,
): Promise<Answer | null> {
  const snapshot = retrieve(input.domain, input.key, input.query);
  if (!snapshot || snapshot.scope !== input.scope) return null;
  const asOf = now(),
    expires = asOf + 30000;
  const { ordered, message, learned, personalize } = rank(
    snapshot,
    input,
    params,
  );
  const groups: Answer["groups"] = [];
  let expiresAt = expires;
  for (const row of ordered.slice(0, 3)) {
    const ids = row.members.map((x) => x.id);
    const total = row.total;
    if (
      !Number.isSafeInteger(total) ||
      total < 0 ||
      !ids.every((id) => snapshot.places.some((s) => s.id === id && s.eligible))
    )
      continue;
    // Airline previews are per-segment fee comparisons only. Never quote a trip from one segment.
    if (snapshot.bookingScope) {
      const provider = providers[0];
      const quote = await review(
        {
          version: 1,
          provider,
          domain: input.domain,
          scope: snapshot.bookingScope,
          party: input.preferences.party,
          positions: input.domain === "Railways" ? [ids[0]] : ids,
        },
        simulation(provider, now),
        now,
      );
      const at = now();
      if (
        quote.stock.source !== "simulated" ||
        quote.price.source !== "simulated" ||
        current(quote.stock, at) !== "available" ||
        current(quote.price, at)?.amountMinor !== 100 * total ||
        quote.expiresAt <= at
      )
        continue;
      expiresAt = Math.min(expiresAt, quote.expiresAt);
    }
    groups.push({ ids, total, matches: row.matches, weakest: weakest(row) });
  }
  if (now() >= expiresAt) return null;
  return {
    asOf,
    expiresAt,
    scope: snapshot.scope,
    source: "simulated",
    method: learned ? "learned" : "rules",
    personalized: personalize,
    groups,
    message:
      message ||
      (!groups.length
        ? "No eligible option. Refresh the journey to check prices and availability."
        : ""),
  };
}
