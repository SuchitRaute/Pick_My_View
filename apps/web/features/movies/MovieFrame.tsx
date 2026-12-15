"use client";
import { useSyncExternalStore } from "react";
import { Clapperboard, AudioLines, Moon, Sun } from "lucide-react";
let fallback = false;
const key = "pmv.movies.dark";
function snapshot() {
  try {
    return sessionStorage.getItem(key) === "1" || fallback;
  } catch {
    return fallback;
  }
}
function subscribe(fn: () => void) {
  window.addEventListener(key, fn);
  return () => window.removeEventListener(key, fn);
}
export function MovieFrame({
  children,
  entertainment = false,
}: {
  children: React.ReactNode;
  entertainment?: boolean;
}) {
  const dark = useSyncExternalStore(subscribe, snapshot, () => false);
  return (
    <main
      id="content"
      className="movie-domain"
      data-theme={dark ? "cinematic" : "ocean"}
    >
      <div className="wrap">
        <div className="movie-bar">
          <a href={entertainment ? "/entertainment" : "/movies"}>
            {entertainment ? (
              <AudioLines size={21} />
            ) : (
              <Clapperboard size={21} />
            )}{" "}
            {entertainment ? "Entertainment" : "Movies"}
          </a>
          <button
            aria-label="Cinematic Dark"
            aria-pressed={dark}
            onClick={() => {
              fallback = !dark;
              try {
                sessionStorage.setItem(key, dark ? "0" : "1");
              } catch {}
              window.dispatchEvent(new Event(key));
            }}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
        {children}
      </div>
    </main>
  );
}
