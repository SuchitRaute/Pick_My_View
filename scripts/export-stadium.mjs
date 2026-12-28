// Run with node --import tsx scripts/export-stadium.mjs.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import surfaces from "../packages/renderer/stadium-surfaces.json" with { type: "json" };
import { inspectSceneAsset } from "./local-scene-asset.mjs";
import { seats } from "../packages/cricket/model.ts";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { buildStadium } from "../packages/renderer/stadium-model.ts";
import { stadiumAsset } from "../packages/renderer/asset.ts";

// The binary-only exporter needs the browser FileReader event for its two blobs.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const { scene, decks } = buildStadium();
// Lighting is authored for the runtime; export the original mesh study only.
scene.remove(...scene.children.filter((object) => object.isLight));
scene.userData = { ...stadiumAsset };
decks.forEach((deck, i) => {
  deck.name = "Stand " + (i + 1);
});
const bytes = Buffer.from(
  await new GLTFExporter().parseAsync(scene, { binary: true }),
);
const asset = await inspectSceneAsset(bytes);
for (const surface of Object.values(surfaces)) {
  const data = await readFile("apps/web/public" + surface.url);
  if (
    data.length !== surface.bytes ||
    createHash("sha256").update(data).digest("hex") !== surface.sha256
  )
    throw Error("Cricket surface integrity mismatch: " + surface.url);
}
const manifest = {
  layoutRevision: stadiumAsset.revision,
  source: stadiumAsset.source,
  verification: "representative",
  unit: stadiumAsset.unit,
  up: stadiumAsset.up,
  asset,
  surfaces,
  anchors: seats.map(({ id, position }) => ({ id, eye: position })),
};
await mkdir("test-results", { recursive: true });
const base = "test-results/" + stadiumAsset.revision + "-";
await writeFile(base + asset.sha256 + ".glb", bytes);
const descriptor = JSON.stringify(manifest, null, 2) + "\n";
const sceneRevision = createHash("sha256").update(descriptor).digest("hex");
await writeFile(base + sceneRevision + ".manifest.json", descriptor);
console.log(JSON.stringify({ sceneRevision, ...asset }));
