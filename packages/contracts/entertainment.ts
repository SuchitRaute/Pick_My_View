import { z } from "zod";
const base = {
  id: z.string().regex(/^[a-zA-Z0-9-]+$/),
  label: z.string().min(1),
  price: z.number().int().positive(),
  stock: z.number().int().nonnegative(),
  access: z.string(),
  premium: z.boolean(),
  accessible: z.boolean(),
};
export const admissionOption = z.discriminatedUnion("kind", [
  z
    .object({
      ...base,
      kind: z.literal("Reserved"),
      section: z.string(),
      row: z.string(),
      column: z.number().int().positive(),
      block: z.number().int(),
      x: z.number().finite(),
      depth: z.number().positive(),
      height: z.number().nonnegative(),
      obstruction: z.number().min(0).max(1),
      companion: z.boolean(),
    })
    .strict(),
  z
    .object({
      ...base,
      kind: z.literal("Standing"),
      area: z.string(),
      near: z.number().positive(),
      far: z.number().positive(),
      direction: z.string(),
      limit: z.string(),
    })
    .strict(),
  z
    .object({
      ...base,
      kind: z.literal("Pass"),
      validity: z.string(),
      restriction: z.string(),
    })
    .strict(),
]);
export type Option = z.infer<typeof admissionOption>;
export type Seat = Extract<Option, { kind: "Reserved" }>;
export type Admission = Option["kind"];
export const liveEvent = z
  .object({
    id: z.string(),
    title: z.string(),
    category: z.string(),
    artist: z.string(),
    venue: z.string(),
    city: z.string(),
    setting: z.enum(["Indoor", "Outdoor"]),
    language: z.string(),
    description: z.string(),
    duration: z.string(),
    entry: z.string(),
    amenity: z.string(),
    schedule: z.array(z.string()).min(1),
    kind: z.enum(["Reserved", "Standing", "Pass"]),
    layout: z.string(),
    revision: z.string(),
    stage: z.object({
      orientation: z.enum(["end", "central", "multi"]),
      width: z.number().positive(),
    }),
    sessions: z
      .array(
        z.object({
          id: z.string(),
          starts: z.string().datetime(),
          options: z.array(admissionOption).min(1),
        }),
      )
      .min(1),
  })
  .superRefine((event, ctx) => {
    const ids = new Set<string>();
    for (const s of event.sessions) {
      if (
        ids.has(s.id) ||
        new Set(s.options.map((o) => o.id)).size !== s.options.length ||
        s.options.some(
          (o) =>
            o.kind !== event.kind ||
            (o.kind === "Reserved" && o.stock > 1) ||
            (o.kind === "Standing" && o.far < o.near),
        )
      )
        ctx.addIssue({
          code: "custom",
          message: "Inconsistent admission inventory",
        });
      ids.add(s.id);
    }
  });
export type LiveEvent = z.infer<typeof liveEvent>;
