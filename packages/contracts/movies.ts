import * as z from "zod/mini";
const key = z.string().check(z.regex(/^[a-z][a-z0-9-]{0,63}$/));
const label = z.string().check(z.minLength(1), z.maxLength(240));
const quantity = (low: number, high: number) =>
  z.int().check(z.minimum(low), z.maximum(high));
export const formats = ["2D", "3D", "IMAX", "4DX", "Dolby Cinema"] as const;
export const filmContract = z.object({
  id: key,
  title: label,
  genre: label,
  languages: z.array(label).check(z.minLength(1)),
  minutes: quantity(1, 300),
  certificate: label,
  release: z.iso.date(),
  synopsis: label,
  director: label,
  cast: label,
  upcoming: z.boolean(),
});
export const hallContract = z.object({
  id: key,
  city: label,
  cinema: label,
  hall: label,
  area: label,
  amenities: z.array(label),
  rows: quantity(4, 20),
  columns: quantity(6, 20),
  aisleAfter: quantity(2, 18),
  screenWidth: quantity(6, 25),
});
export const showContract = z.object({
  id: key,
  film: key,
  venue: key,
  starts: z.iso.datetime({ offset: true }),
  language: label,
  format: z.enum(formats),
  base: quantity(1, 10000),
  unavailable: z.array(z.string().check(z.regex(/^[A-T]([1-9]|1[0-9]|20)$/))),
  revision: key,
  source: z.literal("demo"),
});
export type Film = z.infer<typeof filmContract>;
export type Hall = z.infer<typeof hallContract>;
export type Show = z.infer<typeof showContract>;
