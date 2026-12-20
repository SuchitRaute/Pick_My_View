export type RenderMode = "auto" | "low" | "high";

export function renderScale(mode: RenderMode, native: number, ceiling: number) {
  return mode === "high"
    ? native
    : Math.min(native, mode === "low" ? 1 : ceiling);
}
