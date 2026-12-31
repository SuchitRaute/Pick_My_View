import type {
  Preferences,
  Result,
} from "../../../../packages/intelligence/model";
export const features = [
  "preferenceFit",
  "quality",
  "weakest",
  "visibility",
  "comfort",
  "savings",
  "valueSavings",
  "evidence",
] as const;
export const version = "layout-choice-v1";
export function weakest(r: Result) {
  return r.quality === null
    ? null
    : Math.min(...r.members.map((m) => m.quality!));
}
export function vectors(rows: Result[], p: Preferences) {
  const prices = rows.map((r) => r.total),
    high = Math.max(...prices),
    low = Math.min(...prices);
  return rows.map((r) => {
    const worst = weakest(r),
      quality = (r.quality ?? 0) / 100;
    const savings = high > low ? (high - r.total) / (high - low) : 0;
    const visibility = Math.min(
      ...r.members.map((s) => {
        const g = s.geometry;
        if (g)
          return g.obstruction !== undefined
            ? 1 - g.obstruction / 100
            : Math.max(0, 1 - Math.abs(g.horizontal) / 60);
        if (
          s.facts.includes("Open horizon") ||
          s.facts.includes("Aligned window")
        )
          return 1;
        if (s.facts.includes("Ocean view") || s.facts.includes("Window"))
          return 0.5;
        return 0;
      }),
    );
    const comfort = Math.min(
      ...r.members.map((s) =>
        Number(
          ["Quiet", "Lower", "Extra legroom", "Recliner", "Privacy"].some((f) =>
            s.facts.includes(f),
          ),
        ),
      ),
    );
    return [
      r.matches.length / Math.max(1, p.terms.length),
      quality,
      (worst ?? 0) / 100,
      p.priority === "view" ? visibility : 0,
      p.priority === "comfort" ? comfort : 0,
      savings,
      p.priority === "value" ? savings : 0,
      Number(worst !== null),
    ];
  });
}
export function dot(a: number[], b: number[]) {
  return a.reduce((sum, x, i) => sum + x * b[i], 0);
}
export function scoreRows(rows: Result[], p: Preferences, weights: number[]) {
  const x = vectors(rows, p);
  return rows
    .map((row, i) => ({ row, score: dot(x[i], weights) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.row.members[0].id.localeCompare(b.row.members[0].id),
    );
}
