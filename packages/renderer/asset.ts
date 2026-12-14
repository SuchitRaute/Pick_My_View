import { z } from "zod";
import { revision } from "../cricket/model";

// The runtime has no user-supplied asset URL. The revision binds the mesh and seat list.
export const stadiumAssetSchema = z.strictObject({
  revision: z.literal(revision),
  source: z.literal("original synthetic geometry"),
  unit: z.literal("metre"),
  up: z.literal("Y"),
  format: z.literal("procedural"),
});
export const stadiumAsset = stadiumAssetSchema.parse({
  revision,
  source: "original synthetic geometry",
  unit: "metre",
  up: "Y",
  format: "procedural",
});
