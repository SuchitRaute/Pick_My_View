"use client";
import { useSyncExternalStore } from "react";
import { Heart, UserRound } from "lucide-react";
import { blank, readDemo, type DemoState } from "./demo";
import { savedRail } from "../../../../packages/railways/titles";
import { savedVoyage } from "../../../../packages/voyages/catalogue";
import { savedAir } from "../../../../packages/airlines/titles";
import { savedBus } from "../../../../packages/buses/titles";
import { savedEvent } from "../../../../packages/entertainment/titles";
import { savedFilm } from "../../../../packages/movies/titles";
import { experience } from "./catalogue";
const key = "pickmyview.demo.v1";
let memory: string | null = null;
function snapshot() {
  try {
    return sessionStorage.getItem(key) ?? memory;
  } catch {
    return memory;
  }
}
function subscribe(fn: () => void) {
  window.addEventListener("pmv-demo", fn);
  return () => window.removeEventListener("pmv-demo", fn);
}
export function useDemo() {
  return readDemo(useSyncExternalStore(subscribe, snapshot, () => null));
}
export function changeDemo(update: (s: DemoState) => DemoState) {
  memory = JSON.stringify(update(readDemo(snapshot())));
  try {
    sessionStorage.setItem(key, memory);
  } catch {}
  window.dispatchEvent(new Event("pmv-demo"));
}
function clearDemoSession() {
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (
        key.startsWith("pmv.assistant.v1.") ||
        key.startsWith("pmv.booking.v1.")
      )
        sessionStorage.removeItem(key);
    }
  } catch {
    // Restricted storage already falls back to an in-memory demo state.
  }
  changeDemo(() => ({ ...blank, saved: [] }));
}
export function MemberLink() {
  const { member } = useDemo();
  return (
    <a className="member-link" href={member ? "/profile" : "/account/login"}>
      <UserRound size={17} />
      {member ? "Profile" : "Sign in"}
    </a>
  );
}
export function Save({ id }: { id: string }) {
  const state = useDemo();
  const selected = state.saved.includes(id);
  return (
    <button
      type="button"
      className="save-exp"
      aria-label={
        "Save " +
        (experience(id)?.title ??
          savedFilm(id)?.title ??
          savedEvent(id)?.title ??
          savedRail(id)?.title ??
          savedBus(id)?.title ??
          savedAir(id)?.title ??
          savedVoyage(id)?.title)
      }
      aria-pressed={selected}
      onClick={() =>
        changeDemo((s) => ({
          ...s,
          saved: s.saved.includes(id)
            ? s.saved.filter((x) => x !== id)
            : [...s.saved, id],
        }))
      }
    >
      <Heart size={17} fill={selected ? "currentColor" : "none"} />
    </button>
  );
}
export function Saved() {
  const { saved } = useDemo();
  return (
    <div className="saved-list">
      {saved.length ? (
        saved
          .flatMap<{ id: string; title: string; city: string; href: string }>(
            (id) => {
              const rail = savedRail(id);
              const voyage = savedVoyage(id);
              if (voyage)
                return [{ id, ...voyage, city: "Cruises and Yachts" }];
              const flight = savedAir(id);
              if (flight) return [{ id, ...flight, city: "Airlines" }];
              const bus = savedBus(id);
              if (bus) return [{ id, ...bus, city: "Buses" }];
              if (rail) return [{ id, ...rail, city: "Railways" }];
              const event = savedEvent(id);
              if (event) return [{ id, ...event, city: "Entertainment" }];
              const film = savedFilm(id);
              const item = experience(id);
              return film
                ? [{ id, title: film.title, city: "Movie", href: film.href }]
                : item
                  ? [{ ...item, href: "/experiences/" + id }]
                  : [];
            },
          )
          .map((item) => (
            <article key={item.id}>
              <div>
                <small>{item.city}</small>
                <a href={item.href}>{item.title}</a>
              </div>
              <Save id={item.id} />
            </article>
          ))
      ) : (
        <div className="empty-panel">
          <Heart />
          <h2>Your list starts here</h2>
          <p>Use the heart on an experience to save it in this tab.</p>
          <a className="action" href="/discover">
            Explore experiences
          </a>
        </div>
      )}
    </div>
  );
}
export function Profile() {
  const s = useDemo();
  return (
    <div className="account-panels">
      <section>
        <UserRound />
        <h2>{s.member ? "Demo member" : "Guest profile"}</h2>
        <p>
          {s.member
            ? "Your sample account is active in this tab."
            : "Explore and save experiences as a guest. Your picks carry over when you try a demo account."}
        </p>
        {s.member ? (
          <button onClick={clearDemoSession}>
            Sign out and clear demo data
          </button>
        ) : (
          <a className="action" href="/account/register">
            Try a demo account
          </a>
        )}
      </section>
      <section>
        <h2>Account settings</h2>
        <label>
          Seat preference
          <select
            value={s.preference}
            onChange={(e) => {
              const preference = e.target.value;
              if (
                preference === "Any seat" ||
                preference === "Near an aisle" ||
                preference === "Under cover"
              )
                changeDemo((v) => ({ ...v, preference }));
            }}
          >
            {["Any seat", "Near an aisle", "Under cover"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <p role="status">Current preference · {s.preference}</p>
        <a href="/favorites">Saved experiences ({s.saved.length})</a>
      </section>
      <section>
        <h2>Booking history</h2>
        <p>
          No bookings. Exploring a seat or opening the simulated partner handoff
          creates no reservation.
        </p>
      </section>
    </div>
  );
}
