import { savedRail } from "../../../../packages/railways/titles";
import { savedVoyage } from "../../../../packages/voyages/catalogue";
import { savedAir } from "../../../../packages/airlines/titles";
import { savedBus } from "../../../../packages/buses/titles";
import { savedEvent } from "../../../../packages/entertainment/titles";
import { savedFilm } from "../../../../packages/movies/titles";
import { experience } from "./catalogue";
export type DemoState = {
  member: boolean;
  saved: string[];
  preference: "Any seat" | "Near an aisle" | "Under cover";
};
export const blank: DemoState = {
  member: false,
  saved: [],
  preference: "Any seat",
};
export function readDemo(raw: string | null): DemoState {
  if (!raw || raw.length > 4096) return blank;
  try {
    const value: unknown = JSON.parse(raw);
    if (
      typeof value !== "object" ||
      !value ||
      !("member" in value) ||
      typeof value.member !== "boolean" ||
      !("saved" in value) ||
      !Array.isArray(value.saved)
    )
      return blank;
    const preference = "preference" in value ? value.preference : "";
    return {
      member: value.member,
      saved: [
        ...new Set(
          value.saved.filter(
            (id): id is string =>
              typeof id === "string" &&
              Boolean(
                experience(id) ||
                savedFilm(id) ||
                savedEvent(id) ||
                savedRail(id) ||
                savedBus(id) ||
                savedAir(id) ||
                savedVoyage(id),
              ),
          ),
        ),
      ],
      preference:
        preference === "Near an aisle" || preference === "Under cover"
          ? preference
          : "Any seat",
    };
  } catch {
    return blank;
  }
}
export const sample = {
  email: "guest@example.invalid",
  mobile: "00000 00000",
  password: "Sample-view-24!",
  otp: "246810",
} as const;
export type Method = "email" | "mobile";
export function validateSample(
  method: Method,
  identity: string,
  password: string,
) {
  if (identity !== (method === "email" ? sample.email : sample.mobile))
    return "Choose the sample details to continue.";
  if (method === "email" && password !== sample.password)
    return "Use the supplied sample password.";
  return "";
}
export function verifyCode(code: string) {
  return code === sample.otp;
}
