import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";

// Keep the source photograph in the machine-local asset cache. Its acquisition
// and redistribution terms are recorded in docs/three-d/ASSET_PIPELINE.md.
const source = await readFile(process.argv[2]);
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
if (
  hash(source) !==
  "e61c9123f1393c1c1501ab3acfa4906a7eadc6e632337d7d2740323fde5cea1d"
)
  throw Error("Unexpected sky source");
const output = "apps/web/public/surfaces";
await mkdir(output, { recursive: true });
async function save(label, bytes) {
  const id = hash(bytes);
  const name = label + "-" + id.slice(0, 12) + ".webp";
  await writeFile(output + "/" + name, bytes);
  console.log(name, id, bytes.length);
}
await save(
  "daylight",
  await sharp(source).resize(2048, 1024).webp({ quality: 86 }).toBuffer(),
);

// A seamless, neutral albedo tile. Turf colour and cut direction belong to
// the field mesh, so the same blade detail works on either mowing stripe.
const size = 256,
  tile = Buffer.alloc(size * size * 3);
let seed = 73127;
function noise() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
for (let p = 0; p < tile.length; p += 3) {
  const v = 180 + noise() * 40;
  tile.fill(v, p, p + 3);
}
for (let i = 0; i < 20000; i++) {
  const x = Math.floor(noise() * size),
    y = Math.floor(noise() * size);
  const length = 2 + Math.floor(noise() * 5),
    lean = noise() - 0.5;
  const v = 160 + noise() * 85;
  for (let d = 0; d < length; d++) {
    const at =
      3 *
      (((y + d) % size) * size + ((size + x + Math.round(lean * d)) % size));
    tile.fill(Math.min(255, v + 2 * d), at, at + 3);
  }
}
await save(
  "mown-grass",
  await sharp(tile, { raw: { width: size, height: size, channels: 3 } })
    .webp({ quality: 91 })
    .toBuffer(),
);
