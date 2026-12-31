"use client";
import "./position-view.css";
import dynamic from "next/dynamic";
import { RenderPreference, useRenderMode } from "./RenderPreference";
import { useEffect, useRef, useState } from "react";
import {
  loadEnvironment,
  type PositionRequest,
} from "../../../packages/renderer/position-request";
import { headTurn } from "../../../packages/renderer/head-look";
import type { sightlines } from "../../../packages/renderer/sightline";
import type { mountEnvironment } from "../../../packages/renderer/environment-view";

const Immersion = dynamic(() => import("./Immersion"), { ssr: false });

export function PositionView({ model }: { model: PositionRequest }) {
  const mode = useRenderMode();
  const [inspect, setInspect] = useState(false);
  const [analysis, setAnalysis] = useState<{
    request: PositionRequest;
    rows: ReturnType<typeof sightlines> | null;
  } | null>(null);
  useEffect(() => {
    if (!inspect) return;
    let current = true;
    Promise.all([
      loadEnvironment(model),
      import("../../../packages/renderer/sightline"),
    ])
      .then(([scene, { sightlines }]) => {
        if (current) setAnalysis({ request: model, rows: sightlines(scene) });
      })
      .catch(() => {
        if (current) setAnalysis({ request: model, rows: null });
      });
    return () => {
      current = false;
    };
  }, [inspect, model]);
  const latestMode = useRef(mode);
  const canvas = useRef<HTMLCanvasElement>(null),
    host = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof mountEnvironment> | null>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    latestMode.current = mode;
    engine.current?.setMode(mode);
  }, [mode]);
  useEffect(() => {
    const target = canvas.current;
    if (!target || !open) return;
    const lost = () => setFailed(true);
    target.addEventListener("webglcontextlost", lost);
    return () => {
      target.removeEventListener("webglcontextlost", lost);
      engine.current?.dispose();
      engine.current = null;
    };
  }, [open, failed]);
  useEffect(() => {
    const target = canvas.current;
    if (!target || !open || failed) return;
    let active = true;
    Promise.all([
      import("../../../packages/renderer/environment-view"),
      loadEnvironment(model),
    ])
      .then(([{ mountEnvironment }, scene]) => {
        if (!active || engine.current?.moveTo(scene)) return;
        engine.current?.dispose();
        engine.current = mountEnvironment(target, scene, latestMode.current);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [model, open, failed]);
  return (
    <div
      ref={host}
      className="position-view"
      data-position-view
      style={{ background: "#10171d", color: "white", padding: "0.6rem" }}
    >
      <p aria-live="polite">{model.labels.join(" / ")} · Prototype geometry</p>
      {open && !failed && (
        <div className="position-stage">
          <canvas
            ref={canvas}
            tabIndex={0}
            aria-label="Position view. Drag or use arrow keys to look around."
            style={{
              display: "block",
              width: "100%",
              height:
                model.labels.length > 1
                  ? "min(62vh, 540px)"
                  : "min(45vh, 420px)",
              touchAction: "none",
            }}
            onKeyDown={(e) => {
              if (e.altKey || e.ctrlKey || e.metaKey) return;
              const turn = headTurn(e.key);
              if (turn) {
                e.preventDefault();
                engine.current?.rotate(turn[0], turn[1]);
              }
            }}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              const p = pointer.current;
              if (!p || p.id !== e.pointerId) return;
              engine.current?.drag(e.clientX - p.x, e.clientY - p.y);
              p.x = e.clientX;
              p.y = e.clientY;
            }}
            onLostPointerCapture={(e) => {
              if (pointer.current?.id === e.pointerId) pointer.current = null;
            }}
          />
          <Immersion
            key={model.labels.join("/")}
            view={engine}
            labels={model.labels}
            ambience={
              model.kind === "cinema"
                ? "Screen glow"
                : model.kind === "event"
                  ? "Stage light sweep"
                  : model.kind === "vessel"
                    ? "Ocean swell and daylight"
                    : model.args[0] === "aircraft"
                      ? "Sunlight above the clouds"
                      : "Passing light by the windows"
            }
          />
          <div aria-hidden="true" className="position-labels">
            {model.labels.map((label) => (
              <span key={label}>
                <b>{label}</b>
              </span>
            ))}
          </div>
        </div>
      )}
      {failed && (
        <p role="status">3D unavailable. Position details follow below.</p>
      )}
      {open && !failed && (
        <>
          <RenderPreference />{" "}
          <button onClick={() => engine.current?.reset()}>Skip entry</button>{" "}
          <button onClick={() => engine.current?.reset()}>Reset view</button>{" "}
          <button
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void host.current?.requestFullscreen?.().catch(() => {});
            }}
          >
            Toggle fullscreen
          </button>{" "}
        </>
      )}
      <button
        onClick={() => {
          if (document.fullscreenElement === host.current)
            void document.exitFullscreen();
          setFailed(false);
          setOpen(!open);
        }}
      >
        {open ? "Exit view" : "Open 3D view"}
      </button>
      <details onToggle={(e) => setInspect(e.currentTarget.open)}>
        <summary>Compare modeled sightlines</summary>
        {inspect &&
          (analysis?.request !== model ? (
            <p>Calculating sightlines…</p>
          ) : analysis.rows === null ? (
            <p>Sightline estimates unavailable.</p>
          ) : (
            <>
              <p>
                Estimated from the default eye position and opaque object
                bounds. Actual visibility and legroom require measurements.
              </p>
              <ul>
                {analysis.rows.map((row) => (
                  <li key={row.label}>
                    {row.label} ·{" "}
                    {row.metres === null
                      ? "No modeled obstacle on the first 100 m of the horizontal sightline"
                      : `${row.metres.toFixed(1)} m to the first modeled obstacle straight ahead`}
                    {row.screenSamples !== null &&
                      ` · ${row.screenSamples}/5 screen sightlines clear (centre and corners)`}
                  </li>
                ))}
              </ul>
            </>
          ))}
      </details>
    </div>
  );
}
