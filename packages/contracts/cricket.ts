import * as z from "zod/mini";

const id = z.string();
export const catalogue = z.object({
  revision: id,
  items: z.array(z.object({ id })),
});
export const offerPage = z.object({
  revision: id,
  source: z.literal("demo"),
  items: z.array(
    z.object({
      id,
      price: z.number().check(z.nonnegative()),
      available: z.boolean(),
    }),
  ),
});
export const suggestions = z.object({
  revision: id,
  source: z.literal("demo"),
  mode: z.string(),
  preferences: z.object({
    budget: z.int().check(z.minimum(1), z.maximum(100000)),
    party: z.int().check(z.minimum(1), z.maximum(8)),
    shade: z.boolean(),
    access: z.boolean(),
  }),
  items: z
    .array(
      z.object({
        id,
        group: z.array(id).check(z.minLength(1), z.maxLength(8)),
        reason: z.string(),
      }),
    )
    .check(z.maxLength(3)),
});
export const referral = z.object({
  source: z.literal("demo"),
  destination: z.nullable(z.string()),
});
export type Suggestions = z.infer<typeof suggestions>;
