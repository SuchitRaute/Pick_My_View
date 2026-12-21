"use client";
import { Assistant } from "../intelligence/Assistant";
import { RenderPreference, useRenderMode } from "../RenderPreference";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  revision,
  columns,
  factorKeys,
  factorNames,
  weights,
  label,
  match,
  rows,
  seatNumber,
  seats,
  stands,
  type Seat,
  type Preferences,
} from "../../../../packages/cricket/model";
const Viewer = dynamic(() => import("./Viewer"), {
  ssr: false,
  loading: () => (
    <div className="loading" role="status">
      Preparing stadium view…
    </div>
  ),
});
import { cricketAdapter } from "./adapter";
import type { Suggestions as ResponseData } from "../../../../packages/contracts/cricket";
import { Facts, money } from "./SeatFacts";
import { StandMap } from "./StandMap";
import { ScanEye, Moon, Sun } from "lucide-react";
import { IconButton } from "../../../../packages/ui/controls";
import {
  Comparison,
  SeatButton,
  ViewControls,
} from "../../../../packages/ui/content";
export default function Studio({
  initialSeat,
  initialPin,
  initialCompare,
  initialPreferences,
}: {
  initialSeat: string;
  initialPin: string;
  initialCompare: boolean;
  initialPreferences: Preferences;
}) {
  const initial = seats.find((s) => s.id === initialSeat && s.available);
  const initialPinned = seats.find((s) => s.id === initialPin && s.available);
  const [fullscreenAvailable, setFullscreenAvailable] = useState(false);
  useEffect(() => {
    setFullscreenAvailable(document.fullscreenEnabled);
  }, []);
  const [overview, setOverview] = useState(false);
  const [reset, setReset] = useState(0);
  const quality = useRenderMode();
  const [fov, setFov] = useState(53);
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(Boolean(initial)),
    [map, setMap] = useState(true),
    [stand, setStand] = useState(initial?.stand ?? 0),
    [row, setRow] = useState(initial?.row ?? 0);
  const [active, select] = useState<Seat | null>(initial ?? null),
    [pin, setPin] = useState<Seat | null>(initialPinned ?? null),
    [compare, setCompare] = useState(
      initialCompare &&
        Boolean(initial && initialPinned && initial.id !== initialPinned.id),
    );
  useEffect(() => {
    const url = new URL(window.location.href);
    for (const key of ["revision", "seat", "pin", "compare"])
      url.searchParams.delete(key);
    if (active || pin) url.searchParams.set("revision", revision);
    if (active) url.searchParams.set("seat", active.id);
    if (pin) url.searchParams.set("pin", pin.id);
    if (compare) url.searchParams.set("compare", "1");
    if (url.href !== window.location.href)
      window.history.replaceState(window.history.state, "", url);
  }, [active, pin, compare]);
  const [notice, setNotice] = useState(""),
    [graphicsError, error3d] = useState(false);
  const [text, request] = useState(""),
    [prefs, setPrefs] = useState<Preferences>(initialPreferences);
  const [suggest, setSuggest] = useState<ResponseData | null>(null),
    [busy, setBusy] = useState(false);
  const [catalog, setCatalog] = useState(false),
    [retry, setRetry] = useState(0);
  const [offers, setOffers] = useState<
    Record<string, { id: string; price: number; available: boolean }>
  >({});
  const [handoff, setHandoff] = useState(false);
  const recoverFocus = useRef(false);
  const action = useRef(0),
    preview = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (map && graphicsError && recoverFocus.current) {
      preview.current
        ?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
        ?.focus();
      recoverFocus.current = false;
    }
  }, [map, graphicsError]);
  useEffect(() => {
    let live = true;
    cricketAdapter
      .hasMatch()
      .then((found) => {
        if (live) {
          setCatalog(found);
          if (!found) setNotice("No practice match is available.");
        }
      })
      .catch(() => {
        if (live)
          setNotice("Match service unavailable. Retry to load the demo.");
      });
    return () => {
      live = false;
    };
  }, [retry]);
  useEffect(() => {
    let live = true;
    setOffers({});
    cricketAdapter
      .offers(stand)
      .then((items) => {
        if (live) setOffers(items);
      })
      .catch(() => {
        if (live) setNotice("Seat offers unavailable. Retry to reload.");
      });
    return () => {
      live = false;
    };
  }, [stand, retry]);
  function pick(s: Seat) {
    action.current++;
    setHandoff(false);
    if (!s.available) {
      setNotice("That demo seat is unavailable.");
      return;
    }
    setOpen(true);
    select(s);
    setOverview(false);
    setStand(s.stand);
    setRow(s.row);
    setCompare(false);
    setNotice("Selected " + label(s));
  }
  function changeStand(n: number) {
    action.current++;
    setHandoff(false);
    setOpen(true);
    setStand(n);
    setOverview(false);
    setRow(0);
    select(null);
    setCompare(false);
    setNotice(stands[n] + " stand");
  }
  const recommendationVersion = useRef(0);
  async function recommend() {
    const version = ++recommendationVersion.current;
    setSuggest(null);
    setBusy(true);
    setNotice("");
    try {
      const data = await cricketAdapter.recommend(text, prefs);
      if (version !== recommendationVersion.current) return;
      setSuggest(data);
      setPrefs(data.preferences);
      setNotice(
        data.items.length
          ? "Suggestions ready. Choose any seat."
          : "No adjacent seats match every filter. Change a preference to try again.",
      );
    } catch {
      if (version !== recommendationVersion.current) return;
      setNotice(
        "Could not rank seats. Check the budget and group size, then try again.",
      );
    } finally {
      if (version === recommendationVersion.current) setBusy(false);
    }
  }
  async function redirect(s: Seat, group?: string[]) {
    const token = ++action.current;
    setHandoff(true);
    try {
      const destination = await cricketAdapter.destination(s.id);
      if (token !== action.current) return;
      if (destination) {
        const url = new URL(destination, window.location.origin);
        url.searchParams.set("revision", revision);
        url.searchParams.set("budget", String(prefs.budget));
        url.searchParams.set("party", String(prefs.party));
        url.searchParams.set("shade", prefs.shade ? "1" : "0");
        url.searchParams.set("access", prefs.access ? "1" : "0");
        const restored = new URL(window.location.href).searchParams.get(
          "group",
        );
        if (group) url.searchParams.set("group", group.join(","));
        else if (restored?.split(",")[0] === s.id)
          url.searchParams.set("group", restored);
        const other = s.id === pin?.id ? active : pin;
        if (other && other.id !== s.id) url.searchParams.set("pin", other.id);
        if (compare) url.searchParams.set("compare", "1");
        window.location.assign(url);
      } else
        setNotice(
          "Booking provider unavailable. Your selection is saved on this page.",
        );
    } catch {
      if (token === action.current)
        setNotice("Handoff unavailable. Please try again.");
    } finally {
      if (token === action.current) setHandoff(false);
    }
  }
  const pair = compare && pin && active?.id !== pin.id ? pin : null;
  const inRow = seats.filter((s) => s.stand === stand && s.row === row);
  return (
    <main className="seat-studio" data-theme={dark ? "cinematic" : "ocean"}>
      <header>
        <a href="/" className="brand">
          <ScanEye aria-hidden="true" /> PickMyView
        </a>
        <div className="pm-row">
          <a href="/cricket">Cricket discovery</a>
          <IconButton
            label="Cinematic Dark"
            aria-pressed={dark}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </IconButton>
        </div>
      </header>
      <section className="mast studio-mast">
        <div>
          <p>Mumbai · Cricket</p>
          <h1>Wankhede Stadium</h1>
          <p>Explore the stands and compare your view of the pitch.</p>
        </div>
        <div className="provenance">
          Original stadium study
          <br />
          <small>Synthetic layout, prices and availability</small>
        </div>
      </section>
      <div className="studio">
        <section className="stage" aria-label="Stadium preview">
          <div className="toolbar">
            <strong>
              {overview && !map
                ? "Stadium overview"
                : pair
                  ? "Seat comparison"
                  : active
                    ? label(active)
                    : open && !map
                      ? stands[stand] + " stand"
                      : "Stadium overview"}
            </strong>
            <ViewControls
              map={map}
              onChange={(next) => {
                if (!next) error3d(false);
                setMap(next);
              }}
            />
          </div>
          <div ref={preview} className="view">
            {map ? (
              <StandMap stand={stand} onStand={changeStand} />
            ) : (
              <Viewer
                section={open && !overview ? stand : null}
                selected={active}
                quality={quality}
                reset={reset}
                fov={fov}
                seat={overview ? null : active}
                pair={pair}
                onSeat={pick}
                onStand={changeStand}
                onFail={() => {
                  recoverFocus.current = Boolean(
                    preview.current?.contains(document.activeElement),
                  );
                  setMap(true);
                  error3d(true);
                }}
              />
            )}
            {pair && !overview && !map && (
              <div className="splitLabels">
                <span>{label(active!)}</span>
                <span>{label(pair)}</span>
              </div>
            )}
          </div>
          {!map && (
            <div className="caption camera-controls">
              <button onClick={() => setOverview(!overview)}>
                {overview ? "Return to selection" : "Stadium overview"}
              </button>
              {!overview && (
                <button onClick={() => setReset((n) => n + 1)}>
                  Skip entry
                </button>
              )}
              <button onClick={() => setReset((n) => n + 1)}>
                Reset camera
              </button>
              {fullscreenAvailable && (
                <button
                  onClick={async () => {
                    try {
                      if (document.fullscreenElement)
                        await document.exitFullscreen();
                      else
                        await preview.current
                          ?.closest("section")
                          ?.requestFullscreen();
                    } catch {
                      setNotice("Fullscreen is unavailable in this window.");
                    }
                  }}
                >
                  Toggle fullscreen
                </button>
              )}
              <RenderPreference />
              <label>
                Lens{" "}
                <select
                  value={fov}
                  onChange={(e) => setFov(Number(e.target.value))}
                >
                  <option value={43}>Narrow</option>
                  <option value={53}>Standard</option>
                  <option value={65}>Wide</option>
                </select>
              </label>
            </div>
          )}
          <div className="caption">
            <span>
              {graphicsError
                ? "Graphics unavailable · stand map"
                : map
                  ? "Choose a stand on the map"
                  : active && !overview
                    ? "Drag to look around at eye level"
                    : "Drag to rotate · scroll or pinch to zoom"}
            </span>
            {active && map && (
              <button onClick={() => changeStand(stand)}>
                Back to overview
              </button>
            )}
          </div>
        </section>
        <aside>
          <p className="kicker">Practice fixture</p>
          <h2>{match.title}</h2>
          <p>
            Choose a stand and row to inspect a seat before the simulated
            booking handoff.
          </p>
          {!open ? (
            <button
              className="primary"
              disabled={!catalog}
              onClick={() => setOpen(true)}
            >
              Explore match
            </button>
          ) : (
            <>
              <div className="fields">
                <label>
                  Stand
                  <select
                    value={stand}
                    onChange={(e) => changeStand(Number(e.target.value))}
                  >
                    {stands.map((n, i) => (
                      <option key={n} value={i}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Row
                  <select
                    value={row}
                    onChange={(e) => {
                      setRow(+e.target.value);
                      select(null);
                      setCompare(false);
                      action.current++;
                      setHandoff(false);
                    }}
                  >
                    {Array.from({ length: rows }, (_, i) => (
                      <option key={i} value={i}>
                        {String.fromCharCode(65 + i)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <h3>Choose a seat</h3>
              <div className="seatgrid">
                {inRow.map((s) => (
                  <SeatButton
                    key={s.id}
                    available={Boolean(offers[s.id]?.available)}
                    label={"Seat " + label(s)}
                    selected={active?.id === s.id}
                    onSelect={() => pick(s)}
                  >
                    {seatNumber(s)}
                  </SeatButton>
                ))}
              </div>
              {active && (
                <>
                  <h3>{label(active)}</h3>
                  <p className="price">
                    {money(active.price)} <small>per demo seat</small>
                  </p>
                  <div className="actions">
                    <button
                      onClick={() => {
                        action.current++;
                        setHandoff(false);
                        setPin(active);
                        setCompare(false);
                        setNotice(
                          "Pinned " + label(active) + ". Choose another seat.",
                        );
                      }}
                    >
                      Pin for comparison
                    </button>
                    {pin && (
                      <button
                        disabled={pin.id === active.id}
                        onClick={() => {
                          action.current++;
                          setHandoff(false);
                          setCompare(true);
                        }}
                      >
                        Compare with {label(pin)}
                      </button>
                    )}
                  </div>
                </>
              )}
            </>
          )}
          {(!catalog || !Object.keys(offers).length) && (
            <button onClick={() => setRetry((n) => n + 1)}>
              Retry match data
            </button>
          )}
        </aside>
      </div>
      <p role="status" className="notice">
        {notice}
      </p>
      {active && (
        <section className="panel" data-theme={pair ? "cinematic" : undefined}>
          <h2>{pair ? "Compare your seats" : "Your seat view"}</h2>
          <Comparison>
            {[active, ...(pair ? [pair] : [])].map((s) => (
              <article key={s.id}>
                <h3>{label(s)}</h3>
                <Facts s={s} />
                <p>
                  {s.view.visiblePercent}% of field samples have a clear line of
                  sight.{" "}
                  {s.shade
                    ? "The fixture models overhead cover."
                    : "This seat is open to the sky."}{" "}
                  {s.view.obstructions.length
                    ? "Some sightlines intersect stadium structure."
                    : ""}
                </p>
                <button
                  className="primary"
                  disabled={handoff}
                  onClick={() => redirect(s)}
                >
                  Continue to mock partner · {label(s)}
                </button>
              </article>
            ))}
          </Comparison>
          {pair && active && (
            <>
              <p>
                {label(active)} compared with {label(pair)} · weighted score
                differences in points:{" "}
                {factorKeys
                  .map(
                    (key) =>
                      factorNames[key] +
                      " " +
                      (
                        (active.view.factors[key] - pair.view.factors[key]) *
                        weights[key]
                      ).toFixed(1),
                  )
                  .join(" · ")}
                .
              </p>
              <button
                onClick={() => {
                  action.current++;
                  setHandoff(false);
                  setPin(active);
                  select(pair);
                  setStand(pair.stand);
                  setRow(pair.row);
                  setOverview(false);
                }}
              >
                Swap perspectives
              </button>
            </>
          )}
          <details>
            <summary>How the estimated score works</summary>
            <p>
              {factorKeys
                .map((key) => factorNames[key] + " " + weights[key] + "%")
                .join(", ")}
              . Each ray tests modelled rails, pillars and roof. Shade and price
              affect recommendations separately. These model estimates have no
              real-seat verification.
            </p>
          </details>
        </section>
      )}
      {open && (
        <section className="panel assistant" data-theme="cinematic">
          <div>
            <p className="kicker">Seat assistant</p>
            <h2>Find seats together</h2>
            <Assistant
              inventory={() => ({
                domain: "Cricket",
                scope: revision,
                title: match.venue,
                priceLabel: "Illustrative seat price",
                selected: [active?.id ?? "", pin?.id ?? ""],
                places: seats.map((s) => ({
                  id: s.id,
                  label: label(s),
                  eligible: s.available,
                  accessible: s.stepFree,
                  price: s.price,
                  group: s.stand + "." + s.row,
                  index: s.number,
                  quality: s.view.score,
                  detail:
                    "Visibility " +
                    s.view.score +
                    "/100 · " +
                    stands[s.stand] +
                    " stand",
                  facts: [
                    ...(s.shade ? ["Shade"] : []),
                    ...(s.view.factors.field === 1 ? ["Clear sightline"] : []),
                  ],
                })),
              })}
              inspect={(id) => {
                const seat = seats.find((s) => s.id === id);
                if (seat) pick(seat);
              }}
            />
            <p>
              Filter the demo by per-person budget, party size and seating
              needs. You can always pick a different seat.
            </p>
          </div>
          <form
            onChange={() => {
              recommendationVersion.current++;
              setSuggest(null);
              setBusy(false);
              setNotice("");
            }}
            onSubmit={(e) => {
              e.preventDefault();
              void recommend();
            }}
          >
            <label>
              Your request
              <input
                value={text}
                maxLength={320}
                placeholder="Shaded seats for a family of 3 under ₹3,000"
                onChange={(e) => request(e.target.value)}
              />
            </label>
            <div className="fields">
              <label>
                Budget per seat (₹)
                <input
                  required
                  type="number"
                  min="1"
                  max="100000"
                  value={prefs.budget}
                  onChange={(e) =>
                    setPrefs({ ...prefs, budget: +e.target.value })
                  }
                />
              </label>
              <label>
                Adjacent seats
                <input
                  required
                  type="number"
                  min="1"
                  max="8"
                  value={prefs.party}
                  onChange={(e) =>
                    setPrefs({ ...prefs, party: +e.target.value })
                  }
                />
              </label>
            </div>
            <div className="checks">
              <label>
                <input
                  type="checkbox"
                  checked={prefs.shade}
                  onChange={(e) =>
                    setPrefs({ ...prefs, shade: e.target.checked })
                  }
                />{" "}
                Covered
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={prefs.access}
                  onChange={(e) =>
                    setPrefs({ ...prefs, access: e.target.checked })
                  }
                />{" "}
                Step-free
              </label>
            </div>
            <button className="primary" disabled={busy}>
              {busy ? "Finding matches…" : "Recommend seats"}
            </button>
          </form>
          {suggest && (
            <div className="suggestions">
              <h3>{suggest.mode}</h3>
              {suggest.items.map((r) => (
                <div key={r.id}>
                  {" "}
                  <button
                    onClick={() => pick(seats.find((s) => s.id === r.id)!)}
                  >
                    {r.reason}
                    <small>
                      {r.group
                        .map((id) => label(seats.find((s) => s.id === id)!))
                        .join(" / ")}
                    </small>
                  </button>
                  {r.group.length > 1 && (
                    <button
                      disabled={handoff}
                      onClick={() =>
                        redirect(
                          seats.find((s) => s.id === r.id)!,
                          r.group,
                        )
                      }
                    >
                      Review these {r.group.length} seats
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      <footer>
        PickMyView · Mumbai stadium study · {stands.length} synthetic stands ·{" "}
        {rows} rows per stand · {columns} seats per row
      </footer>
    </main>
  );
}
