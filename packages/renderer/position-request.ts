import type { cinema } from "./cinema";
import type { eventRoom } from "./event-room";
import type { cabinRoom } from "./cabin-room";
import type { vesselRoom } from "./vessel-room";

export function cinemaRequest(...args: Parameters<typeof cinema>) {
  return { kind: "cinema" as const, args, labels: args[1].map((p) => p.id) };
}
export function eventRequest(...args: Parameters<typeof eventRoom>) {
  return { kind: "event" as const, args, labels: args[1].map((p) => p.label) };
}
export function cabinRequest(...args: Parameters<typeof cabinRoom>) {
  return { kind: "cabin" as const, args, labels: args[2] };
}
export function vesselRequest(...args: Parameters<typeof vesselRoom>) {
  return {
    kind: "vessel" as const,
    args,
    labels: args[1].map((p) => p.category + " " + p.id),
  };
}
export type PositionRequest = ReturnType<
  | typeof cinemaRequest
  | typeof eventRequest
  | typeof cabinRequest
  | typeof vesselRequest
>;
export async function loadEnvironment(request: PositionRequest) {
  switch (request.kind) {
    case "cinema":
      return (await import("./cinema")).cinema(...request.args);
    case "event":
      return (await import("./event-room")).eventRoom(...request.args);
    case "cabin":
      return (await import("./cabin-room")).cabinRoom(...request.args);
    case "vessel":
      return (await import("./vessel-room")).vesselRoom(...request.args);
  }
}
