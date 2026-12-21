"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type {
  DiscoveryPage,
  DiscoveryItem,
} from "../../../../packages/contracts/discovery";
import { categories, type Query } from "./catalogue";
import "./discovery.css";
const labels = {
  q: "Search",
  domain: "Domain",
  city: "Departure or city",
  destination: "Destination",
  category: "Category",
  tag: "Feature",
  from: "From date",
  to: "Through date",
  min: "Minimum INR",
  max: "Maximum INR",
  minutes: "Maximum minutes",
  period: "Schedule",
  sort: "Order",
};
type Key = keyof typeof labels;
const publicKeys = Object.keys(labels) as Key[];
function publicQuery(raw: URLSearchParams) {
  const p = new URLSearchParams();
  for (const k of publicKeys) {
    const v = raw.get(k);
    if (v) p.set(k, v);
  }
  return p.toString();
}
const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
function summary(row: DiscoveryItem) {
  return (
    row.venue +
    " · " +
    row.city +
    (row.destination ? " → " + row.destination : "")
  );
}
export function DiscoverySearch({ initial }: { initial: Query }) {
  const [query, setQuery] = useState(() =>
    publicQuery(
      new URLSearchParams(
        Object.entries(initial).flatMap(([k, v]) =>
          typeof v === "string" ? [[k, v]] : [],
        ),
      ),
    ),
  );
  const [draft, setDraft] = useState(
    () => new URLSearchParams(query).get("q") ?? "",
  );
  const [cursor, setCursor] = useState(""),
    [attempt, retry] = useState(0),
    [access, setAccess] = useState(false),
    [saved, setSaved] = useState(false);
  const [data, setData] = useState<DiscoveryPage | null>(null),
    [error, setError] = useState(""),
    [pending, setPending] = useState(true),
    [suggestions, suggest] = useState<DiscoveryItem[]>([]);
  const [history, setHistory] = useState<string[]>([]),
    [remember, setRemember] = useState(false),
    [visited, setVisited] = useState<string[]>([]);
  const [saving, setSaving] = useState(""),
    [notice, setNotice] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const params = new URLSearchParams(query);
  function navigate(next: URLSearchParams) {
    const value = publicQuery(next);
    setQuery(value);
    setDraft(next.get("q") ?? "");
    setCursor("");
    setData(null);
    retry((n) => n + 1);
    if (value !== query)
      window.history.pushState(null, "", value ? "?" + value : "/discover");
  }
  useEffect(() => {
    function back() {
      const v = publicQuery(new URLSearchParams(location.search));
      setQuery(v);
      setDraft(new URLSearchParams(v).get("q") ?? "");
      setCursor("");
      setData(null);
      retry((n) => n + 1);
    }
    window.addEventListener("popstate", back);
    window.addEventListener("pageshow", back);
    return () => {
      window.removeEventListener("popstate", back);
      window.removeEventListener("pageshow", back);
    };
  }, []);
  useEffect(() => {
    const abort = new AbortController();
    setPending(true);
    setError("");
    if (!cursor) setData(null);
    async function load() {
      try {
        const body = {
          ...Object.fromEntries(new URLSearchParams(query)),
          ...(cursor ? { cursor } : {}),
          ...(access ? { accessible: "1" } : {}),
          ...(saved ? { saved: "1" } : {}),
        };
        const r = await fetch("/v1/sessions/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          cache: "no-store",
          signal: abort.signal,
        });
        if (!r.ok)
          throw Error(
            r.status === 400
              ? "Check the filters or refresh your results."
              : r.status === 401
                ? "Sign in to see your saved sessions."
                : "Discovery is unavailable. Try again.",
          );
        const page: DiscoveryPage = await r.json();
        if (abort.signal.aborted) return;
        setData((old) =>
          cursor && old
            ? {
                ...page,
                items: [
                  ...old.items,
                  ...page.items.filter(
                    (x) => !old.items.some((y) => y.id === x.id),
                  ),
                ],
              }
            : page,
        );
      } catch (e) {
        if (!abort.signal.aborted) {
          setData(null);
          setError(
            e instanceof Error ? e.message : "Discovery is unavailable.",
          );
        }
      } finally {
        if (!abort.signal.aborted) setPending(false);
      }
    }
    void load();
    return () => abort.abort();
  }, [query, cursor, access, saved, attempt]);
  useEffect(() => {
    suggest([]);
    const term = draft.trim();
    if (term.length < 2 || term === (new URLSearchParams(query).get("q") ?? ""))
      return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const p = new URLSearchParams(query);
        p.set("q", term);
        p.set("limit", "4");
        const r = await fetch("/v1/sessions/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...Object.fromEntries(p),
            ...(access ? { accessible: "1" } : {}),
            ...(saved ? { saved: "1" } : {}),
          }),
          cache: "no-store",
          signal: abort.signal,
        });
        if (r.ok) {
          const v: DiscoveryPage = await r.json();
          if (!abort.signal.aborted) suggest(v.items);
        }
      } catch {
        /* The full form remains usable. */
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [draft, query, access, saved]);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const p = new URLSearchParams();
    for (const k of publicKeys) {
      const v = String(form.get(k) ?? "").trim();
      if (v) p.set(k, v);
    }
    if (remember && draft.trim())
      setHistory((h) =>
        [draft.trim(), ...h.filter((v) => v !== draft.trim())].slice(0, 5),
      );
    navigate(p);
    heading.current?.focus();
  }
  async function favorite(item: DiscoveryItem) {
    setSaving(item.id);
    setNotice("");
    try {
      const csrf =
        document.cookie
          .split("; ")
          .find((v) => v.startsWith("__Host-pmv-csrf="))
          ?.split("=")[1] ?? "";
      const r = await fetch("/v1/account/favorites/" + item.id, {
        method: item.saved ? "DELETE" : "PUT",
        headers: { "X-CSRF-Token": csrf },
      });
      if (!r.ok) throw Error();
      setCursor("");
      retry((n) => n + 1);
      setNotice(item.saved ? "Favorite removed." : "Favorite saved.");
    } catch {
      setNotice("Could not update this favorite. Please retry.");
    } finally {
      setSaving("");
    }
  }
  const setFilter = (k: string, v: string) => {
    const p = new URLSearchParams(query);
    if (v) p.set(k, v);
    else p.delete(k);
    navigate(p);
  };
  const storage = data ? "pmv.discovery.visits." + data.scope : "";
  useEffect(() => {
    try {
      const list = storage
        ? JSON.parse(sessionStorage.getItem(storage) ?? "[]")
        : [];
      setVisited(
        Array.isArray(list)
          ? list.filter((x) => typeof x === "string").slice(0, 8)
          : [],
      );
    } catch {
      setVisited([]);
    }
  }, [storage]);
  function visit(item: DiscoveryItem) {
    try {
      if (remember && storage)
        sessionStorage.setItem(
          storage,
          JSON.stringify(
            [item.id, ...visited.filter((v) => v !== item.id)].slice(0, 8),
          ),
        );
    } catch {
      /* Private browsing. */
    }
  }
  return (
    <section className="discovery-board" aria-label="Session discovery">
      <form onSubmit={submit} key={query}>
        <div className="experience-search">
          <label>
            Search sessions
            <input
              name="q"
              type="search"
              maxLength={100}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Team, venue or route"
            />
          </label>
          <label>
            Domain
            <select name="domain" defaultValue={params.get("domain") ?? ""}>
              <option value="">All experiences</option>
              {categories.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <button className="action">Search</button>
        </div>
        {suggestions.length > 0 && (
          <ul aria-label="Suggested searches" className="discovery-chips">
            {[...new Set(suggestions.map((i) => i.title))].map((v) => (
              <li key={v}>
                <button type="button" onClick={() => setFilter("q", v)}>
                  {v}
                </button>
              </li>
            ))}
          </ul>
        )}
        <details>
          <summary>Filters and sorting</summary>
          <div className="discovery-fields">
            {(
              [
                "city",
                "destination",
                "category",
                "tag",
                "from",
                "to",
                "min",
                "max",
                "minutes",
              ] as const
            ).map((k) => (
              <label key={k}>
                {labels[k]}
                <input
                  name={k}
                  list={
                    k === "category" || k === "tag" ? "choices-" + k : undefined
                  }
                  defaultValue={params.get(k) ?? ""}
                  type={
                    ["from", "to"].includes(k)
                      ? "date"
                      : ["min", "max", "minutes"].includes(k)
                        ? "number"
                        : "text"
                  }
                  min="0"
                  maxLength={100}
                />
              </label>
            ))}
            {(["category", "tag"] as const).map((k) => (
              <datalist id={"choices-" + k} key={k}>
                {Array.from(
                  new Set(
                    data?.items.flatMap((item) =>
                      k === "category" ? [item.category] : item.tags,
                    ),
                  ),
                )
                  .sort()
                  .map((v) => (
                    <option key={v} value={v} />
                  ))}
              </datalist>
            ))}
            <label>
              Schedule
              <select
                name="period"
                defaultValue={params.get("period") ?? "upcoming"}
              >
                <option value="upcoming">Upcoming only</option>
                <option value="archive">Include historical fixtures</option>
              </select>
            </label>
            <label>
              Order
              <select
                name="sort"
                defaultValue={params.get("sort") ?? "relevance"}
              >
                {["relevance", "date", "price", "duration", "recommended"].map(
                  (s) => (
                    <option key={s}>{s}</option>
                  ),
                )}
              </select>
            </label>
          </div>
          <label>
            <input
              type="checkbox"
              checked={access}
              onChange={(e) => {
                setCursor("");
                setAccess(e.target.checked);
              }}
            />{" "}
            Listed accessible feature
          </label>
          {(data?.member || saved) && (
            <label>
              <input
                type="checkbox"
                checked={saved}
                onChange={(e) => {
                  setCursor("");
                  setSaved(e.target.checked);
                }}
              />{" "}
              My favorites only
            </label>
          )}
          <button className="action">Apply filters</button>
        </details>
      </form>
      <ul className="discovery-chips" aria-label="Active filters">
        {Array.from(params).map(([k, v]) => (
          <li key={k}>
            <button
              onClick={() => setFilter(k, "")}
              aria-label={labels[k as Key] + " � " + v + " �, remove filter"}
            >
              {labels[k as Key]} · {v} ×
            </button>
          </li>
        ))}
      </ul>
      {(query || access || saved) && (
        <button
          onClick={() => {
            setAccess(false);
            setSaved(false);
            navigate(new URLSearchParams());
          }}
        >
          Reset all filters
        </button>
      )}
      <details>
        <summary>Recent activity</summary>
        <label>
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => {
              setRemember(e.target.checked);
              if (!e.target.checked) {
                setHistory([]);
                setVisited([]);
                if (storage) sessionStorage.removeItem(storage);
              }
            }}
          />{" "}
          Remember searches and viewed sessions
        </label>
        {history.map((v) => (
          <button key={v} onClick={() => setFilter("q", v)}>
            {v}
          </button>
        ))}
        {data?.items
          .filter((r) => visited.includes(r.id))
          .map((r) => (
            <a key={r.id} href={r.href}>
              {r.title}
            </a>
          ))}
        <button
          onClick={() => {
            setHistory([]);
            setVisited([]);
            if (storage) sessionStorage.removeItem(storage);
          }}
        >
          Clear recent activity
        </button>
      </details>
      <h2 ref={heading} tabIndex={-1} aria-live="polite">
        {pending
          ? "Loading sessions…"
          : error
            ? "Search unavailable"
            : data?.total + " sessions"}
      </h2>
      {error && (
        <div role="alert">
          {error}{" "}
          <button
            onClick={() => {
              setCursor("");
              retry((n) => n + 1);
            }}
          >
            Retry
          </button>
        </div>
      )}
      {data?.total === 0 && (
        <p>
          No matching sessions. Try a broader search or include historical
          fixtures.
        </p>
      )}
      <p role="status">{notice}</p>
      <ul className="discovery-list">
        {data?.items.map((r) => (
          <li key={r.id}>
            <div>
              <small>
                {categories.find((c) => c.slug === r.domain)?.name} ·{" "}
                {r.category}
              </small>
              <h3>
                <a href={r.href} onClick={() => visit(r)}>
                  {r.title}
                </a>
              </h3>
              <p>{summary(r)}</p>
              <p>
                {new Intl.DateTimeFormat("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: r.zone,
                }).format(new Date(r.startsAt))}{" "}
                · {r.zone}
              </p>
              <small>{r.tags.join(" · ")}</small>
              {r.related && <p>Matches a domain in your favorites.</p>}
            </div>
            <div>
              {r.amount !== null && (
                <strong>From {money.format(r.amount)}</strong>
              )}
              <p>Demo listing</p>
              {data.member && (
                <button disabled={!!saving} onClick={() => void favorite(r)}>
                  {r.saved ? "Remove favorite" : "Save favorite"}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {data?.nextCursor && (
        <button disabled={pending} onClick={() => setCursor(data.nextCursor!)}>
          More sessions
        </button>
      )}
    </section>
  );
}
