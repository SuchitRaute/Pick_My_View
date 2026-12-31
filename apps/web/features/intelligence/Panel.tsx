"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useDemo } from "../platform/session";
import {
  defaults,
  interpret,
  requiredTerms,
  validate,
  vocabulary,
  type Inventory,
  type Preferences,
} from "../../../../packages/intelligence/model";
import { loadAnswer, request, verified } from "./recommendations";
import type { Answer } from "../../../../packages/intelligence/request";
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
  const [account, setAccount] = useState("");
  useEffect(() => {
    const proof = document.cookie
      .split("; ")
      .find((s) => s.startsWith("__Host-pmv-csrf="));
    if (!proof || !crypto.subtle) return;
    const controller = new AbortController();
    void fetch("/v1/account/profile", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (r) => {
        if (!r.ok) return;
        const key = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode("assistant/" + proof),
        );
        if (!controller.signal.aborted)
          setAccount(
            "session." +
              Array.from(new Uint8Array(key).slice(0, 12), (b) =>
                b.toString(16).padStart(2, "0"),
              ).join("") +
              ".",
          );
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return (
    <Controls
      key={account + String(member)}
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
        (account || (member ? "member." : "guest.")) +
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
  const [follow, setFollow] = useState("");
  const [personalize, setPersonalize] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [response, setResponse] = useState<ReturnType<typeof verified> | null>(
    null,
  );
  const active = useRef<AbortController | null>(null);
  const cache = useRef<{ key: string; answer: Answer } | null>(null);
  function clearResults() {
    active.current?.abort();
    active.current = null;
    setResponse(null);
    setApplied(null);
  }
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (!response) return;
    function check() {
      if (response && Date.now() >= response.expiresAt) {
        setResponse(null);
        setApplied(null);
        setStatus("Estimates expired. Apply again to refresh.");
      }
    }
    const timer = setTimeout(
      check,
      Math.max(0, response.expiresAt - Date.now()) + 1,
    );
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [response]);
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
    const next = { ...p, ...update };
    if (next.required)
      next.required = next.required.filter((t) => next.terms.includes(t));
    setP(next);
    clearResults();
    setStatus("");
  }
  function parse(value: string) {
    const parsed = interpret(value, initial.party, i.domain);
    setFollow("");
    setText(value);
    setBlocked(parsed.warnings.length > 0);
    const supportedProfile =
      profileTerm &&
      i.places.some((place) => place.facts.includes(profileTerm));
    const useProfile =
      supportedProfile && !parsed.prefs.terms.length && !parsed.warnings.length;
    setP(useProfile ? { ...parsed.prefs, terms: [profileTerm] } : parsed.prefs);
    clearResults();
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
        clearResults();
        setBlocked(false);
        setPersonalize(false);
        cache.current = null;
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
      if (
        (v.required !== undefined &&
          (!Array.isArray(v.required) ||
            !v.required.every((term: unknown) => v.terms.includes(term)))) ||
        (v.priority !== undefined &&
          !["value", "comfort", "view"].includes(v.priority)) ||
        (v.adjacent !== undefined && typeof v.adjacent !== "boolean")
      )
        throw Error();
      setText("");
      setFollow("");
      setP(v);
      setBlocked(false);
      setReview(true);
      clearResults();
      setStatus("Saved preferences loaded for review.");
    } catch {
      setStatus(
        "Session preferences are unavailable. You can still review and apply preferences.",
      );
    }
  }
  async function apply() {
    clearResults();
    const problem = validate(p, i);
    if (problem) {
      setStatus(problem);
      return;
    }
    const input = request(i, p, feedback, personalize);
    const key = JSON.stringify(input);
    const controller = new AbortController();
    active.current = controller;
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const last = cache.current;
      const hit = last?.key === key && last.answer.expiresAt > Date.now() + 100;
      if (!hit) setStatus("Checking this layout…");
      const answer = hit
        ? last.answer
        : await loadAnswer(input, controller.signal);
      if (active.current !== controller || controller.signal.aborted) return;
      const checked = verified(answer, i, p);
      cache.current = { key, answer };
      setApplied(p);
      setResponse(checked);
      setStatus("Recommendations updated.");
    } catch {
      if (active.current === controller)
        setStatus(
          "Unable to verify this layout. Check the journey and try again.",
        );
    } finally {
      clearTimeout(timer);
    }
  }
  const current = i.places.filter((s) => i.selected?.includes(s.id));
  return (
    <section aria-label="Position assistant preferences">
      <p>
        <strong>{i.title}</strong> · Simulated prices and availability. All
        views and comfort scores are modeled.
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
            placeholder="English, हिन्दी or Hinglish"
            maxLength={320}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              clearResults();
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
          <label>
            Clarify or add a detail
            <input
              value={follow}
              placeholder="e.g. two people, ₹3,000 total"
              maxLength={Math.max(0, 319 - text.length)}
              onChange={(e) => setFollow(e.target.value)}
            />
          </label>
          <button
            type="button"
            disabled={!follow.trim()}
            onClick={() => parse((text + " " + follow).trim())}
          >
            Add detail
          </button>
          <p>
            Edit any detail below to refine your request. Changes apply only
            when you choose Apply preferences.
          </p>
          {blocked && (
            <p>
              Clarify your request above or{" "}
              <button
                type="button"
                onClick={() => {
                  setBlocked(false);
                  setP(initial);
                  setStatus("Choose the requirements manually.");
                }}
              >
                Start with manual choices
              </button>
            </p>
          )}
          <label>
            Ranking priority
            <select
              value={p.priority ?? ""}
              onChange={(e) =>
                edit({
                  priority: (e.target.value ||
                    undefined) as Preferences["priority"],
                })
              }
            >
              <option value="">Balanced</option>
              <option value="view">View</option>
              <option value="comfort">Comfort</option>
              <option value="value">Value for money</option>
            </select>
          </label>
          <p>
            {i.priceLabel}. Categories and required features are strict.
            Availability, price, required access and group size are eligibility
            checks.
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
          <label>
            <input
              type="checkbox"
              checked={!!p.adjacent}
              onChange={(e) => edit({ adjacent: e.target.checked })}
            />
            Require adjacent positions
          </label>
          <label>
            <input
              type="checkbox"
              checked={personalize}
              onChange={(e) => {
                clearResults();
                setPersonalize(e.target.checked);
              }}
            />
            Use feedback or current comparison for this search
          </label>
          <div className="assistant-terms">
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
          </div>
          {p.terms.length > 0 && (
            <>
              <label>
                <input
                  type="checkbox"
                  checked={p.terms.every((t) => requiredTerms(p).includes(t))}
                  onChange={(e) =>
                    edit({ required: e.target.checked ? [...p.terms] : [] })
                  }
                />
                Require all chosen features
              </label>
              <p>Required features · {requiredTerms(p).join(", ") || "None"}</p>
            </>
          )}
          <button
            className="assistant-apply"
            type="button"
            disabled={blocked}
            onClick={() => void apply()}
          >
            Apply preferences
          </button>
          <button disabled={blocked} onClick={() => save("save")}>
            Save session preferences
          </button>
          <button
            onClick={() => {
              setP(initial);
              clearResults();
              setText("");
              setBlocked(false);
              setPersonalize(false);
              cache.current = null;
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
            cache.current = null;
            if (personalize) clearResults();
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
              (response.method === "learned"
                ? "Local learned ranking"
                : "Rule-based ranking")}
            {response.personalized ? " · Adapted to your selection" : ""}
          </p>
          <p>
            Simulated · Checked{" "}
            {new Date(response.asOf).toLocaleTimeString("en-IN")} ·{" "}
            {i.priceLabel}.{" "}
            {i.domain === "Airlines"
              ? "Equipment and assignment can change."
              : i.domain === "Cricket"
                ? "Stand only."
                : i.groupPrice
                  ? "Package or cabin category only."
                  : "No reservation."}
          </p>
          {response.results.length > 0 && (
            <p>
              {applied?.priority === "value"
                ? "Compared estimated cost and modeled score."
                : applied?.priority === "view"
                  ? "Compared modeled visibility and position where recorded."
                  : applied?.priority === "comfort"
                    ? "Compared available comfort features and modeled scores."
                    : "Compared preference matches, modeled score and price."}{" "}
              Missing details are unknown.
            </p>
          )}
          <ol>
            {response.results.map(({ members, total, matches, missing }) => (
              <li key={members[0].id}>
                <strong>{members.map((s) => s.label).join(" + ")}</strong> ·{" "}
                {money.format(total)}
                {applied && applied.party > 1 && (
                  <p>
                    {money.format(total / applied.party)} per person on average
                    {members.length > 1 ? " · Adjacent in the demo layout" : ""}
                  </p>
                )}
                <p>{members.map((s) => s.detail).join(" · ")}</p>
                {members.every((s) => s.quality !== undefined) && (
                  <p>
                    {members.length > 1
                      ? "Lowest group score"
                      : "Modeled score"}{" "}
                    · {Math.min(...members.map((s) => s.quality!))}/100
                  </p>
                )}
                {members.map(
                  (s) =>
                    s.geometry && (
                      <p key={s.id}>
                        {s.label} · {s.geometry.vertical.toFixed(1)}° vertical
                        {s.geometry.span !== undefined
                          ? " · " + s.geometry.span.toFixed(1) + "° span"
                          : ""}
                        {s.geometry.obstruction !== undefined
                          ? " · " +
                            s.geometry.obstruction.toFixed(1) +
                            "% modeled obstruction"
                          : ""}
                      </p>
                    ),
                )}
                {applied?.budget !== null && (
                  <p>Within your reviewed budget.</p>
                )}
                {applied?.access && (
                  <p>Modeled accessible position for every selection.</p>
                )}
                <p>
                  Matched · {matches.join(", ") || "no additional preferences"}.
                  Trade-offs ·{" "}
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
