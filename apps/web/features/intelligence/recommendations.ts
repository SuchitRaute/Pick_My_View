import {
  candidates,
  type Inventory,
  type Preferences,
} from "../../../../packages/intelligence/model";
import {
  context,
  type Answer,
  type Feedback,
  type Input,
} from "../../../../packages/intelligence/request";

export function request(
  i: Inventory,
  p: Preferences,
  feedback: string,
  personalize: boolean,
): Input {
  const input: Input = {
    version: 1,
    ...context(i.domain, new URL(window.location.href)),
    scope: i.scope,
    preferences: p,
  };
  if (personalize) {
    const ids = [
      ...new Set(
        (i.selected ?? []).filter((id) =>
          i.places.some((s) => s.eligible && s.id === id),
        ),
      ),
    ].slice(0, 8);
    if (ids.length) input.compare = ids;
    try {
      const f = JSON.parse(feedback) as Feedback & { scope: string };
      if (
        f?.scope === i.scope &&
        ["helpful", "unhelpful"].includes(f.value) &&
        Array.isArray(f.ids) &&
        f.ids.length <= 8 &&
        f.ids.every((id) => i.places.some((s) => s.eligible && s.id === id))
      )
        input.feedback = { ids: f.ids, value: f.value };
    } catch {
      /* Empty or damaged feedback contributes no signal. */
    }
  }
  return input;
}
export function verified(answer: Answer, i: Inventory, p: Preferences) {
  if (
    answer?.scope !== i.scope ||
    answer.source !== "simulated" ||
    !["learned", "rules"].includes(answer.method) ||
    !Number.isSafeInteger(answer.asOf) ||
    !Number.isSafeInteger(answer.expiresAt) ||
    answer.expiresAt <= Date.now() ||
    answer.expiresAt - answer.asOf > 30000 ||
    answer.asOf > Date.now() + 1000 ||
    !Array.isArray(answer.groups) ||
    answer.groups.length > 3
  )
    throw Error();
  const results = answer.groups.map(({ ids, total, matches }) => {
    if (!Array.isArray(ids) || !ids.length || ids.length > 8) throw Error();
    const r = candidates(
      i,
      { version: 1, preferences: p, scope: i.scope },
      ids,
    ).results.find(
      (r) =>
        r.members.length === ids.length &&
        r.members.every((s, k) => s.id === ids[k]),
    );
    if (
      !r ||
      r.total !== total ||
      JSON.stringify(matches) !== JSON.stringify(r.matches)
    )
      throw Error();
    return r;
  });
  return { ...answer, results };
}
export async function loadAnswer(input: Input, signal: AbortSignal) {
  const res = await fetch("/v1/intelligence/recommendations", {
    method: "POST",
    body: JSON.stringify(input),
    headers: { "Content-Type": "application/json" },
    signal,
    cache: "no-store",
  });
  if (!res.ok) throw Error();
  return (await res.json()) as Answer;
}
