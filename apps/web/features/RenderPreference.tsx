"use client";
import { useSyncExternalStore } from "react";
import type { RenderMode } from "../../../packages/renderer/performance";
const key = "pmv-render-mode";
let fallback: RenderMode = "auto";
let sessionOnly = false;
function read(): RenderMode {
  if (sessionOnly) return fallback;
  try {
    const value = localStorage.getItem(key);
    return value === "low" || value === "high" ? value : "auto";
  } catch {
    return fallback;
  }
}
function subscribe(update: () => void) {
  window.addEventListener(key, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(key, update);
    window.removeEventListener("storage", update);
  };
}
export function useRenderMode() {
  return useSyncExternalStore(subscribe, read, (): RenderMode => "auto");
}
export function RenderPreference() {
  const mode = useRenderMode();
  return (
    <label>
      Graphics{" "}
      <select
        title="Auto adjusts pixel density. Maximum Performance uses up to one pixel per CSS pixel. Maximum Fidelity uses display pixel density. All three keep the complete scene."
        value={mode}
        onChange={(e) => {
          fallback = e.target.value as RenderMode;
          try {
            localStorage.setItem(key, fallback);
          } catch {
            sessionOnly = true;
          }
          window.dispatchEvent(new Event(key));
        }}
      >
        <option value="auto">Auto</option>
        <option value="low">Maximum Performance</option>
        <option value="high">Maximum Fidelity</option>
      </select>
    </label>
  );
}
