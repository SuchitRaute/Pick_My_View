import { createHash } from "node:crypto";
import { brotliCompressSync } from "node:zlib";
import { validateBytes } from "gltf-validator";

const maxFileBytes = 32 * 1024 * 1024;
const maxJsonBytes = 2 * 1024 * 1024;
const allowedExtensions = new Set([
  "EXT_mesh_gpu_instancing",
  "KHR_materials_unlit",
]);

// Restricted profile for original, mesh-only local exports. Rights and grant
// eligibility are decided separately by the publication service.
export async function inspectSceneAsset(bytes) {
  if (
    !Buffer.isBuffer(bytes) ||
    bytes.length < 28 ||
    bytes.length > maxFileBytes ||
    bytes.toString("ascii", 0, 4) !== "glTF" ||
    bytes.readUInt32LE(4) !== 2 ||
    bytes.readUInt32LE(8) !== bytes.length
  )
    throw Error("Invalid binary glTF header or file budget");
  const length = bytes.readUInt32LE(12);
  const end = 20 + length;
  if (
    length > maxJsonBytes ||
    end + 8 > bytes.length ||
    bytes.toString("ascii", 16, 20) !== "JSON" ||
    bytes.readUInt32LE(end + 4) !== 0x004e4942 ||
    end + 8 + bytes.readUInt32LE(end) !== bytes.length
  )
    throw Error("Invalid scene chunks");
  const doc = JSON.parse(bytes.toString("utf8", 20, end));
  if (
    doc.buffers?.length !== 1 ||
    doc.buffers[0].uri !== undefined ||
    doc.buffers[0].byteLength > bytes.length - end - 8 ||
    doc.images?.length ||
    doc.animations?.length ||
    doc.skins?.length ||
    !doc.meshes?.length ||
    !doc.nodes?.length ||
    doc.nodes.length > 10000 ||
    !doc.accessors?.length ||
    doc.accessors.length > 16000 ||
    doc.accessors.some(
      (a) =>
        !Number.isSafeInteger(a.count) ||
        a.count < 1 ||
        a.count > 2000000 ||
        a.sparse,
    ) ||
    (doc.extensionsUsed ?? []).some((name) => !allowedExtensions.has(name))
  )
    throw Error("Scene exceeds local mesh profile");
  // Each stand contributes instancing accessors which the validator can list
  // as informational unused objects. Keep the report bounded and fail closed
  // if the validator cannot finish reporting issues within that limit.
  const report = await validateBytes(bytes, { format: "glb", maxIssues: 256 });
  if (report.issues.numErrors || report.issues.truncated)
    throw Error(
      `Invalid exported mesh (errors=${report.issues.numErrors}, truncated=${report.issues.truncated}): ` +
        report.issues.messages
          .sort((a, b) => a.severity - b.severity)
          .slice(0, 4)
          .map((m) => m.code)
          .join(", "),
    );
  return {
    sha256: createHash("sha256").update(bytes).digest("hex"),
    byteLength: bytes.length,
    brotliBytes: brotliCompressSync(bytes).length,
    meshes: doc.meshes.length,
    materials: doc.materials?.length ?? 0,
    extensionNames: doc.extensionsUsed ?? [],
    validatorWarnings: report.issues.messages
      .filter((m) => m.severity === 1)
      .map((m) => m.code),
  };
}
