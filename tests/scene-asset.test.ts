import assert from "node:assert/strict";
import test from "node:test";
import { inspectSceneAsset } from "../scripts/local-scene-asset.mjs";

function triangle(edit?: (doc: Record<string, unknown>) => void) {
  const doc = {
    asset: { version: "2.0" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [{ byteLength: 36 }],
    bufferViews: [{ buffer: 0, byteLength: 36 }],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: 3,
        type: "VEC3",
        min: [0, 0, 0],
        max: [1, 1, 0],
      },
    ],
  };
  edit?.(doc);
  const json = Buffer.from(JSON.stringify(doc));
  const padded = Math.ceil(json.length / 4) * 4;
  const bytes = Buffer.alloc(28 + padded + 36);
  bytes.write("glTF");
  bytes.writeUInt32LE(2, 4);
  bytes.writeUInt32LE(bytes.length, 8);
  bytes.writeUInt32LE(padded, 12);
  bytes.write("JSON", 16);
  bytes.fill(0x20, 20, 20 + padded);
  json.copy(bytes, 20);
  bytes.writeUInt32LE(36, 20 + padded);
  bytes.writeUInt32LE(0x004e4942, 24 + padded);
  bytes.writeFloatLE(1, 28 + padded + 12);
  bytes.writeFloatLE(1, 28 + padded + 28);
  return bytes;
}
test("a local GLB is identified by the complete bytes and checked against its mesh data", async () => {
  const bytes = triangle();
  const first = await inspectSceneAsset(bytes);
  assert.equal(first.meshes, 1);
  assert.equal(first.byteLength, bytes.length);
  assert.deepEqual(await inspectSceneAsset(bytes), first);
  await assert.rejects(inspectSceneAsset(bytes.subarray(0, -4)));
  await assert.rejects(
    inspectSceneAsset(
      triangle((doc) => {
        doc.nodes = [{ mesh: 99 }];
      }),
    ),
  );
  await assert.rejects(
    inspectSceneAsset(
      triangle((doc) => {
        doc.buffers = [{ byteLength: 36, uri: "remote.bin" }];
      }),
    ),
  );
  await assert.rejects(
    inspectSceneAsset(
      triangle((doc) => {
        doc.images = [{ uri: "embedded.png" }];
      }),
    ),
  );
});
