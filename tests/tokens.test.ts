import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const css = readFileSync("packages/ui/tokens.css", "utf8");
function luminance(token: string) {
  let hex = css.match(
    new RegExp("--" + token + ":\\s*#([a-f0-9]+);", "i"),
  )?.[1];
  assert.ok(hex, token);
  if (hex.length === 3) hex = Array.from(hex, (c) => c + c).join("");
  const channels = [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
test("theme text, action labels and focus indicators satisfy contrast thresholds", () => {
  for (const [a, b, min] of [
    ["slate", "platinum", 4.5],
    ["obsidian", "pearl", 4.5],
    ["cloud", "deep-slate", 4.5],
    ["silver", "midnight", 4.5],
    ["pearl", "electric-blue", 4.5],
    ["glacier", "deep-slate", 3],
    ["electric-blue", "platinum", 3],
  ] as const) {
    const x = luminance(a),
      y = luminance(b);
    assert.ok(
      (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) >= min,
      a + " on " + b,
    );
  }
});
