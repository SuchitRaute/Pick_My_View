export const stations = {
  CSMT: "Mumbai CSMT",
  PUNE: "Pune Junction",
  NDLS: "New Delhi",
  ADI: "Ahmedabad Junction",
  MAS: "Chennai Central",
  SBC: "KSR Bengaluru",
  HWH: "Howrah Junction",
  SC: "Secunderabad Junction",
} as const;
export type Station = keyof typeof stations;
export const services = [
  { id: "ghat", name: "Ghat Morning", from: "CSMT", to: "PUNE" },
  { id: "deccan", name: "Deccan Night", from: "CSMT", to: "PUNE" },
  { id: "sabarmati", name: "Sabarmati Night", from: "NDLS", to: "ADI" },
  { id: "cauvery", name: "Cauvery Morning", from: "SBC", to: "MAS" },
  { id: "delta", name: "Delta Overnight", from: "HWH", to: "SC" },
  { id: "western", name: "Western Daylight", from: "PUNE", to: "CSMT" },
  { id: "ridge", name: "Ridge Panorama", from: "CSMT", to: "PUNE" },
] as const;
export function savedRail(id: string) {
  for (const t of services) {
    if (id === "train-" + t.id)
      return { title: t.name, href: "/railways/" + t.id };
    if (id === "route-" + t.from + "-" + t.to)
      return {
        title: stations[t.from] + " to " + stations[t.to],
        href: "/railways?from=" + t.from + "&to=" + t.to,
      };
  }
}
