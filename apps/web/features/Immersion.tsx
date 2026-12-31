"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import {
  phoneLook,
  relativeTurn,
  type ImmersiveView,
} from "../../../packages/renderer/immersion";
import "./immersion.css";

type Props = {
  view: RefObject<ImmersiveView | null>;
  labels: string[];
  ambience: string;
};
type Sensor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<PermissionState>;
};

export default function Immersion({ view, labels, ambience }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [message, say] = useState("");
  const [motion, setMotion] = useState(false);
  const [effect, setEffect] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [index, choose] = useState(0);
  const [vr, setVR] = useState(false);
  const attempt = useRef<AbortController | null>(null);
  const headsetReset = useRef<(() => void) | undefined>(undefined);
  const sensors = useRef<AbortController | null>(null);
  const previous = useRef<ReturnType<typeof phoneLook> | null>(null);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    function changed() {
      setReduced(preference.matches);
      if (preference.matches) view.current?.environment(false);
    }
    changed();
    preference.addEventListener("change", changed);
    const currentView = view;
    return () => {
      preference.removeEventListener("change", changed);
      sensors.current?.abort();
      attempt.current?.abort();
      currentView.current?.environment(false);
    };
  }, [view]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const check = async () => {
      try {
        const ok =
          window.isSecureContext &&
          !!navigator.xr &&
          (await navigator.xr.isSessionSupported("immersive-vr"));
        if (active) setSupported(ok);
      } catch {
        if (active) setSupported(false);
      }
    };
    void check();
    navigator.xr?.addEventListener("devicechange", check);
    function outside(e: PointerEvent) {
      if (!vr && !panel.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => {
      active = false;
      navigator.xr?.removeEventListener("devicechange", check);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open, vr]);

  function stopMotion() {
    sensors.current?.abort();
    sensors.current = null;
    previous.current = null;
    setMotion(false);
  }
  async function toggleMotion() {
    if (sensors.current) {
      stopMotion();
      say("Phone motion off.");
      return;
    }
    const sensor = window.DeviceOrientationEvent as Sensor | undefined;
    if (!window.isSecureContext || !sensor) {
      say("Motion unavailable. Drag or use the arrow keys.");
      return;
    }
    const controller = new AbortController();
    sensors.current = controller;
    const { signal } = controller;
    setMotion(true);
    try {
      if (
        sensor.requestPermission &&
        (await sensor.requestPermission()) !== "granted"
      )
        throw Error();
    } catch {
      if (!signal.aborted) {
        stopMotion();
        say("Motion permission denied. Drag to look around or try again.");
      }
      return;
    }
    if (signal.aborted) return;
    let timer = 0;
    function read(e: DeviceOrientationEvent) {
      if (
        document.hidden ||
        e.alpha === null ||
        e.beta === null ||
        e.gamma === null ||
        ![e.alpha, e.beta, e.gamma].every(Number.isFinite)
      )
        return;
      window.clearTimeout(timer);
      const next = phoneLook(e.alpha, e.beta, e.gamma);
      const last = previous.current;
      if (last) {
        const yaw = relativeTurn(next.yaw, last.yaw);
        const pitch = next.pitch - last.pitch;
        // Ignore stationary sensor noise. Keep the previous sample until
        // small deliberate movements accumulate to a visible change.
        if (Math.abs(yaw) < 0.001 && Math.abs(pitch) < 0.001) return;
        view.current?.rotate(yaw, pitch);
      } else say("Motion on. Turn your phone to look around.");
      previous.current = next;
    }
    function calibrate() {
      previous.current = null;
      window.removeEventListener("deviceorientation", read);
      window.clearTimeout(timer);
      if (document.hidden) return;
      say("Hold the phone upright to centre the view.");
      window.addEventListener("deviceorientation", read, { signal });
      timer = window.setTimeout(() => {
        stopMotion();
        say("No motion data. Drag to look around or try again.");
      }, 3500);
    }
    signal.addEventListener("abort", () => window.clearTimeout(timer), {
      once: true,
    });
    screen.orientation?.addEventListener("change", calibrate, { signal });
    document.addEventListener("visibilitychange", calibrate, { signal });
    calibrate();
  }
  function reset() {
    if (vr) {
      headsetReset.current?.();
      return;
    }
    previous.current = null;
    view.current?.reset();
    say("View centred.");
  }
  async function enter() {
    if (attempt.current || !view.current || !navigator.xr || !supported) return;
    stopMotion();
    view.current.environment(false);
    const controller = new AbortController();
    attempt.current = controller;
    setVR(true);
    say("Starting VR…");
    function finish(error?: string) {
      if (attempt.current !== controller) return;
      attempt.current = null;
      headsetReset.current = undefined;
      setVR(false);
      say(error ?? "VR ended. Your seats are still selected.");
    }
    let session: XRSession | undefined;
    try {
      session = await navigator.xr.requestSession("immersive-vr", {
        requiredFeatures: ["local"],
      });
      let ended = false;
      session.addEventListener(
        "end",
        () => {
          ended = true;
        },
        { once: true },
      );
      if (controller.signal.aborted) {
        await session.end();
        finish();
        return;
      }
      const cancelStart = () => {
        void session?.end().catch(() => {});
      };
      controller.signal.addEventListener("abort", cancelStart, { once: true });
      const { presentSeat } =
        await import("../../../packages/renderer/headset");
      controller.signal.removeEventListener("abort", cancelStart);
      if (ended || controller.signal.aborted || !view.current) {
        if (!ended && !controller.signal.aborted) await session.end();
        finish();
        return;
      }
      const recenter = await presentSeat(
        session,
        view.current.headset(index),
        controller.signal,
        finish,
      );
      if (recenter && !controller.signal.aborted && !ended) {
        headsetReset.current = recenter;
        say("Select to recenter. Squeeze or use the headset menu to exit.");
      }
    } catch {
      if (session) await session.end().catch(() => {});
      finish("VR unavailable. Try again or use the 360° view.");
    }
  }
  return (
    <div
      className="look-around"
      ref={panel}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          if (vr) attempt.current?.abort();
          else setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        type="button"
        ref={toggle}
        className="look-toggle"
        aria-expanded={open}
        aria-label="360° viewing controls"
        onClick={() => setOpen(!open)}
      >
        360°{motion ? " · Motion" : vr ? " · VR" : ""}
      </button>
      {open && (
        <div className="look-panel" role="group" aria-label="Look around">
          <strong>Look around</strong>
          <div className="turns">
            <button
              type="button"
              disabled={vr}
              aria-label="Turn left 90 degrees"
              onClick={() => view.current?.rotate(Math.PI / 2, 0)}
            >
              ↶ 90°
            </button>
            <button type="button" onClick={reset}>
              Recenter
            </button>
            <button
              type="button"
              disabled={vr}
              aria-label="Turn right 90 degrees"
              onClick={() => view.current?.rotate(-Math.PI / 2, 0)}
            >
              90° ↷
            </button>
          </div>
          <button
            type="button"
            disabled={vr}
            aria-pressed={motion}
            onClick={toggleMotion}
          >
            {motion ? "Stop phone motion" : "Use phone motion"}
          </button>
          <button
            type="button"
            disabled={reduced || vr}
            aria-pressed={effect}
            onClick={() => {
              if (!view.current) return;
              view.current.environment(!effect, () => setEffect(false));
              setEffect(!effect);
              say("");
            }}
          >
            {effect ? "Stop ambience" : "Play 4D-style ambience"}
          </button>
          <small>
            {reduced
              ? "Ambience paused for reduced motion."
              : ambience + " · 8 seconds"}
          </small>
          {supported && labels.length > 1 && (
            <label>
              VR seat{" "}
              <select
                disabled={vr}
                value={index}
                onChange={(e) => choose(Number(e.target.value))}
              >
                {labels.map((label, i) => (
                  <option key={label} value={i}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          )}
          {vr ? (
            <button type="button" onClick={() => attempt.current?.abort()}>
              Exit VR
            </button>
          ) : supported ? (
            <>
              <button type="button" onClick={enter}>
                Enter VR
              </button>
              <small>
                Stay seated. Select to recenter. Squeeze or use the headset menu
                to exit.
              </small>
            </>
          ) : (
            <small>
              {supported === null
                ? "Checking VR…"
                : "VR needs a supported headset and secure connection."}
            </small>
          )}
          <div role="status">{message}</div>
        </div>
      )}
    </div>
  );
}
