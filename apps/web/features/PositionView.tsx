"use client";
import "./position-view.css";
import { RenderPreference, useRenderMode } from "./RenderPreference";
import { useEffect, useRef, useState } from "react";
import {
  loadEnvironment,
  type PositionRequest,
} from "../../../packages/renderer/position-request";
import type { mountEnvironment } from "../../../packages/renderer/environment-view";

export function PositionView({ model }: { model: PositionRequest }) {
  const mode = useRenderMode();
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
              const turns: Record<string, [number, number]> = {
                ArrowLeft: [0.12, 0],
                ArrowRight: [-0.12, 0],
                ArrowUp: [0, 0.12],
                ArrowDown: [0, -0.12],
              };
              if (turns[e.key]) {
                e.preventDefault();
                engine.current?.rotate(...turns[e.key]);
              }
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              const p = pointer.current;
              if (!p || p.id !== e.pointerId) return;
              engine.current?.rotate(
                (e.clientX - p.x) * 0.006,
                (e.clientY - p.y) * 0.006,
              );
              p.x = e.clientX;
              p.y = e.clientY;
            }}
            onLostPointerCapture={() => {
              pointer.current = null;
            }}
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
    </div>
  );
}
