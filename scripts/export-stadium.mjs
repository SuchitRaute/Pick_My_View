// Run with node --import tsx scripts/export-stadium.mjs.
import { mkdir, writeFile } from "node:fs/promises";
import { inspectSceneAsset } from "./local-scene-asset.mjs";
import { seats } from "../packages/cricket/model.ts";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { buildStadium } from "../packages/renderer/stadium.ts";
import { stadiumAsset } from "../packages/renderer/asset.ts";

// The binary-only exporter needs the browser FileReader event for its two blobs.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const { scene, seatMesh, backs, decks } = buildStadium();
// Lighting is authored for the runtime; export the original mesh study only.
scene.remove(...scene.children.filter((object) => object.isLight));
scene.userData = { ...stadiumAsset };
seatMesh.name = "Seat pans";
backs.name = "Seat backs";
decks.forEach((deck, i) => {
  deck.name = "Stand " + (i + 1);
});
const bytes = Buffer.from(
  await new GLTFExporter().parseAsync(scene, { binary: true }),
);
const asset = await inspectSceneAsset(bytes);
const manifest = {
  layoutRevision: stadiumAsset.revision,
  source: stadiumAsset.source,
  verification: "representative",
  unit: stadiumAsset.unit,
  up: stadiumAsset.up,
  asset,
  anchors: seats.map(({ id, position }) => ({ id, eye: position })),
};
await mkdir("test-results", { recursive: true });
const base = "test-results/" + stadiumAsset.revision;
await writeFile(base + ".glb", bytes);
await writeFile(
  base + ".manifest.json",
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log(JSON.stringify(asset));
