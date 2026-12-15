export const routes = [
  ["ridge", "Ridge Dayliner", "Mumbai", "Pune"],
  ["mesa", "Mesa Citylink", "Mumbai", "Pune"],
  ["saffron", "Saffron Recliner", "Mumbai", "Pune"],
  ["moon", "Moon Coast", "Mumbai", "Goa"],
  ["cedar", "Cedar Overnight", "Pune", "Bengaluru"],
  ["coral", "Coral Meridian", "Mumbai", "Pune"],
  ["twin", "Twin Horizon", "Delhi", "Jaipur"],
  ["bay", "Bay Runner", "Bengaluru", "Chennai"],
  ["lake", "Lake Express", "Hyderabad", "Bengaluru"],
  ["west", "Western Arc", "Ahmedabad", "Mumbai"],
] as const;
export const cities = [
  ...new Set(routes.flatMap(([, , from, to]) => [from, to])),
];
export function savedBus(id: string) {
  for (const [key, title, from, to] of routes) {
    if (id === "bus-" + key) return { title, href: "/buses/" + key };
    if (id === "bus-route-" + from + "-" + to)
      return {
        title: from + " to " + to,
        href: "/buses?" + new URLSearchParams({ from, to }),
      };
  }
}
