// Run with node --import tsx scripts/export-stadium.mjs.
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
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
assert.equal(bytes.toString("ascii", 0, 4), "glTF");
assert.equal(bytes.readUInt32LE(4), 2);
assert.equal(bytes.readUInt32LE(8), bytes.length);
const manifest = JSON.parse(
  bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12)),
);
assert.ok(manifest.meshes.length && manifest.accessors.length);
assert.equal(manifest.buffers.length, 1);
assert.equal(manifest.buffers[0].uri, undefined);
await mkdir("test-results", { recursive: true });
await writeFile("test-results/" + stadiumAsset.revision + ".glb", bytes);
console.log(
  "Self-contained GLB",
  bytes.length,
  "bytes,",
  manifest.meshes.length,
  "meshes",
);
