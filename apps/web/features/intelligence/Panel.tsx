"use client";
import Link from "next/link";
import { useState } from "react";
import { useDemo } from "../platform/session";
import {
  defaults,
  interpret,
  recommend,
  validate,
  vocabulary,
  type Inventory,
  type Preferences,
} from "../../../../packages/intelligence/model";
import "./assistant.css";
const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const questions: Record<Inventory["domain"], string> = {
  Cricket: "Find a shaded seat under ₹3,000 each",
  Movies: "Recommend seats with the best screen viewing angle",
  Entertainment: "Find seats close to the stage",
  Buses: "Find a window sleeper berth",
  Railways: "Find a lower berth",
  Airlines: "Recommend extra legroom",
  Cruises: "Find an ocean-view cabin",
  Yachts: "Find a quiet viewing area",
};
export default function Panel(props: {
  inventory: Inventory;
  inspect?: (id: string) => void;
}) {
  const { member, preference } = useDemo();
  return (
    <Controls
      key={String(member)}
      profileTerm={
        preference === "Under cover"
          ? "Shade"
          : preference === "Near an aisle"
            ? "Aisle"
            : null
      }
      {...props}
      profileKey={
        "pmv.assistant.v1." +
        (member ? "member." : "guest.") +
        props.inventory.domain
      }
    />
  );
}
function Controls({
  inventory: i,
  inspect,
  profileKey,
  profileTerm,
}: {
  inventory: Inventory;
  inspect?: (id: string) => void;
  profileKey: string;
  profileTerm: string | null;
}) {
  const initial = { ...defaults, party: i.fixedParty ?? 1 };
  const [text, setText] = useState(""),
    [p, setP] = useState<Preferences>(initial),
    [status, setStatus] = useState(""),
    [applied, setApplied] = useState<Preferences | null>(null),
    [review, setReview] = useState(false);
  const [feedback, setFeedback] = useState(() => {
    try {
      const raw = sessionStorage.getItem(profileKey + ".feedback");
      return raw && raw.length <= 2048 ? raw : "";
    } catch {
      return "";
    }
  });
  function feedbackRecord(ids: string[], value: string) {
    return JSON.stringify({ scope: i.scope, ids, value });
  }
  const terms = Object.keys(vocabulary).filter(
    (t) => i.places.some((s) => s.facts.includes(t)) || p.terms.includes(t),
  );
  function edit(update: Partial<Preferences>) {
    setP({ ...p, ...update });
    setApplied(null);
    setStatus("");
  }
  function parse(value: string) {
    const parsed = interpret(value, initial.party);
    setText(value);
    const supportedProfile =
      profileTerm &&
      i.places.some((place) => place.facts.includes(profileTerm));
    const useProfile =
      supportedProfile && !parsed.prefs.terms.length && !parsed.warnings.length;
    setP(useProfile ? { ...parsed.prefs, terms: [profileTerm] } : parsed.prefs);
    setApplied(null);
    setReview(true);
    setStatus(
      parsed.warnings.join(" ") ||
        (useProfile
          ? "Included your profile preference: " +
            profileTerm +
            ". Review before applying."
          : "Review the interpretation before applying."),
    );
  }
  function save(action: "save" | "load" | "remove") {
    try {
      if (action === "remove") {
        sessionStorage.removeItem(profileKey);
        setP(initial);
        setApplied(null);
        setStatus("Saved preferences removed.");
        return;
      }
      if (action === "save") {
        const problem = validate(p, i);
        if (problem) {
          setStatus(problem);
          return;
        }
        sessionStorage.setItem(profileKey, JSON.stringify(p));
        setStatus("Preferences saved in this browser session.");
        return;
      }
      const raw = sessionStorage.getItem(profileKey);
      if (!raw) {
        setStatus("No preferences saved for this domain.");
        return;
      }
      if (raw.length > 4096) throw Error();
      const v = JSON.parse(raw);
      if (
        !v ||
        !Array.isArray(v.terms) ||
        v.terms.length > Object.keys(vocabulary).length ||
        !v.terms.every(
          (x: unknown) => typeof x === "string" && Object.hasOwn(vocabulary, x),
        ) ||
        typeof v.access !== "boolean" ||
        !["", "group", "each"].includes(v.unit) ||
        !Number.isInteger(v.party) ||
        v.party < 1 ||
        v.party > 8 ||
        !(v.budget === null || Number.isFinite(v.budget))
      )
        throw Error();
      setP(v);
      setReview(true);
      setApplied(null);
      setStatus("Saved preferences loaded for review.");
    } catch {
      setStatus(
        "Session preferences are unavailable. You can still review and apply preferences.",
      );
    }
  }
  const response = applied
    ? recommend(i, { version: 1, scope: i.scope, preferences: applied })
    : null;
  const current = i.places.filter((s) => i.selected?.includes(s.id));
  return (
    <section aria-label="Position assistant preferences">
      <p>
        <strong>{i.title}</strong> · Rule-based prototype using illustrative
        inventory.
      </p>
      {current.length > 0 && (
        <details>
          <summary>Compare current positions</summary>
          {current.map((s) => (
            <p key={s.id}>
              {s.label} · {money.format(s.price)} · {s.detail} ·{" "}
              {s.facts.join(", ") || "No preference facts recorded."}{" "}
              {applied && (
                <span>
                  {s.eligible ? "Available." : "Unavailable."}{" "}
                  {applied.access &&
                    (s.accessible === true
                      ? "Modeled accessible position."
                      : "Required access unverified.")}{" "}
                  {applied.terms.length > 0 &&
                    "Matches " +
                      applied.terms.filter((term) => s.facts.includes(term))
                        .length +
                      " of " +
                      applied.terms.length +
                      " requested features."}
                </span>
              )}
            </p>
          ))}
        </details>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          parse(text);
        }}
      >
        <label>
          What matters to you?
          <input
            maxLength={320}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setApplied(null);
              setReview(false);
            }}
          />
        </label>
        <button type="submit">Interpret preferences</button>
      </form>
      <button type="button" onClick={() => parse(questions[i.domain])}>
        {questions[i.domain]}
      </button>
      <button type="button" onClick={() => save("load")}>
        Load saved preferences
      </button>
      {review && (
        <fieldset>
          <legend>Review preferences</legend>
          <p>
            {i.priceLabel}. Features are preferences. Availability, price,
            required access and group size are eligibility checks.
          </p>
          <label>
            Group size
            <input
              type="number"
              min="1"
              max="8"
              value={p.party || ""}
              onChange={(e) => edit({ party: Number(e.target.value) })}
            />
          </label>
          <label>
            Maximum amount in rupees
            <input
              type="number"
              min="0"
              value={p.budget ?? ""}
              onChange={(e) =>
                edit({
                  budget: e.target.value === "" ? null : Number(e.target.value),
                })
              }
            />
          </label>
          <label>
            Budget applies to
            <select
              value={p.unit}
              onChange={(e) =>
                edit({ unit: e.target.value as Preferences["unit"] })
              }
            >
              <option value="">Choose budget basis</option>
              <option value="each">Each traveler</option>
              <option value="group">Whole group</option>
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={p.access}
              onChange={(e) => edit({ access: e.target.checked })}
            />
            Require modeled accessible position
          </label>
          {terms.map((t) => (
            <label key={t}>
              <input
                type="checkbox"
                checked={p.terms.includes(t)}
                onChange={(e) =>
                  edit({
                    terms: e.target.checked
                      ? [...p.terms, t]
                      : p.terms.filter((x) => x !== t),
                  })
                }
              />
              {t}
            </label>
          ))}
          <button
            onClick={() => {
              const msg = validate(p, i);
              setStatus(msg || "Recommendations updated.");
              setApplied(msg ? null : p);
            }}
          >
            Apply preferences
          </button>
          <button onClick={() => save("save")}>Save session preferences</button>
          <button
            onClick={() => {
              setP(initial);
              setApplied(null);
              setText("");
              setStatus("Preferences reset.");
            }}
          >
            Reset
          </button>
        </fieldset>
      )}
      <button onClick={() => save("remove")}>Remove saved preferences</button>
      <button
        onClick={() => {
          try {
            sessionStorage.removeItem(profileKey + ".feedback");
            setFeedback("");
            setStatus("Feedback cleared for this domain.");
          } catch {
            setStatus("Feedback storage unavailable.");
          }
        }}
      >
        Clear recommendation feedback
      </button>
      <p role="status">{status}</p>
      {response && (
        <div>
          <h3>Recommended positions</h3>
          <p>
            {response.message ||
              "Ranked by matched preferences, then the domain score where available, then price. Prices are illustrative."}
          </p>
          <ol>
            {response.results.map(({ members, total, matches, missing }) => (
              <li key={members[0].id}>
                <strong>{members.map((s) => s.label).join(" + ")}</strong> ·{" "}
                {money.format(total)}
                <p>{members.map((s) => s.detail).join(" · ")}</p>
                <p>
                  Matched: {matches.join(", ") || "no additional preferences"}.
                  Trade-offs:{" "}
                  {missing.join(", ") || "all requested features matched"}.
                </p>
                {members.map((s) =>
                  inspect ? (
                    <button key={s.id} onClick={() => inspect(s.id)}>
                      Inspect {s.label}
                    </button>
                  ) : s.href?.startsWith("/") && !s.href.startsWith("//") ? (
                    <Link key={s.id} prefetch={false} href={s.href}>
                      Inspect {s.label}
                    </Link>
                  ) : null,
                )}
                <label>
                  Feedback for {members.map((s) => s.label).join(" + ")}
                  <select
                    value={
                      ["helpful", "unhelpful"].find(
                        (value) =>
                          feedback ===
                          feedbackRecord(
                            members.map((s) => s.id),
                            value,
                          ),
                      ) ?? ""
                    }
                    onChange={(event) => {
                      const value = event.target.value;
                      try {
                        if (value)
                          sessionStorage.setItem(
                            profileKey + ".feedback",
                            JSON.stringify({
                              scope: i.scope,
                              ids: members.map((s) => s.id),
                              value,
                            }),
                          );
                        else
                          sessionStorage.removeItem(profileKey + ".feedback");
                        setFeedback(
                          value
                            ? feedbackRecord(
                                members.map((s) => s.id),
                                value,
                              )
                            : "",
                        );
                        setStatus(
                          value
                            ? "Feedback saved for this recommendation in this session."
                            : "Feedback cleared for this domain.",
                        );
                      } catch {
                        setStatus("Feedback storage unavailable.");
                      }
                    }}
                  >
                    <option value="">Choose feedback</option>
                    <option value="helpful">Helpful</option>
                    <option value="unhelpful">Unhelpful</option>
                  </select>
                </label>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
