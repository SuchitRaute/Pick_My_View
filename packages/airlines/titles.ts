import { airport, services } from "./model";
export function savedAir(id: string) {
  if (!id.startsWith("air-")) return;
  for (const s of services) {
    const from = s.legs[0].from,
      to = s.legs.at(-1)!.to;
    const route = airport(from)!.city + " to " + airport(to)!.city;
    const query = "?from=" + from + "&to=" + to;
    if (id === "air-flight-" + s.id)
      return { title: s.id + " · " + route, href: "/airlines/" + s.id + query };
    if (id === "air-route-" + from + "-" + to)
      return { title: route, href: "/airlines" + query };
  }
}
