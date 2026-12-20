"use client";
import { useSyncExternalStore } from "react";
import { blank, readDemo, type DemoState } from "./demo";
const key = "pickmyview.demo.v1";
let memory: string | null = null;
let pendingWrite = false;
function snapshot() {
  if (pendingWrite) return memory;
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
let lastRaw: string | null = null;
let lastState = blank;
function decode(raw: string | null) {
  if (lastRaw !== raw) {
    lastState = readDemo(raw);
    lastRaw = raw;
  }
  return lastState;
}
export function currentMember() {
  return decode(snapshot()).member;
}
export function useDemo() {
  return decode(useSyncExternalStore(subscribe, snapshot, () => null));
}
export function changeDemo(update: (s: DemoState) => DemoState) {
  memory = JSON.stringify(update(decode(snapshot())));
  try {
    sessionStorage.setItem(key, memory);
    pendingWrite = false;
  } catch {
    pendingWrite = true;
  }
  window.dispatchEvent(new Event("pmv-demo"));
}
