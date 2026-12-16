import type { Sailing } from "./catalogue";
export type Position = {
  id: string;
  category: string;
  deck: string;
  capacity: number;
  fee: number;
  facility: string;
  noise: "Quiet" | "Lively";
  view: "Interior" | "Partial horizon" | "Open horizon";
  privacy: "Private" | "Shared";
  accessible: boolean;
  family: boolean;
  available: boolean;
  scene: "room" | "window" | "balcony" | "lounge" | "rail" | "table";
  amenity: string;
};
type Fixture = [
  string,
  string,
  string,
  number,
  number,
  string,
  Position["noise"],
  Position["view"],
  Position["scene"],
  string,
  boolean,
  boolean,
];
const cabins: Fixture[] = [
  [
    "201",
    "Interior cabin",
    "Harbour",
    2,
    800,
    "Guest services",
    "Quiet",
    "Interior",
    "room",
    "Reading lamps",
    true,
    false,
  ],
  [
    "202",
    "Ocean-view cabin",
    "Harbour",
    4,
    1600,
    "Family lounge",
    "Lively",
    "Partial horizon",
    "window",
    "Picture window",
    true,
    true,
  ],
  [
    "203",
    "Interior cabin",
    "Harbour",
    4,
    900,
    "Lift lobby",
    "Lively",
    "Interior",
    "room",
    "Reading lamps",
    false,
    true,
  ],
  [
    "401",
    "Balcony cabin",
    "Promenade",
    4,
    3200,
    "Forward lift",
    "Quiet",
    "Open horizon",
    "balcony",
    "Private balcony",
    true,
    true,
  ],
  [
    "402",
    "Suite",
    "Promenade",
    6,
    5400,
    "Observation lounge",
    "Quiet",
    "Open horizon",
    "balcony",
    "Private balcony",
    true,
    true,
  ],
  [
    "403",
    "Ocean-view cabin",
    "Promenade",
    2,
    1800,
    "Theatre",
    "Lively",
    "Partial horizon",
    "window",
    "Picture window",
    false,
    false,
  ],
];
const areas: Fixture[] = [
  [
    "L1",
    "Indoor lounge",
    "Saloon",
    6,
    450,
    "Boarding door",
    "Quiet",
    "Partial horizon",
    "lounge",
    "Shade",
    true,
    true,
  ],
  [
    "D1",
    "Dining area",
    "Saloon",
    4,
    650,
    "Galley",
    "Lively",
    "Partial horizon",
    "table",
    "Dining table",
    true,
    true,
  ],
  [
    "L2",
    "Indoor lounge",
    "Saloon",
    2,
    300,
    "Galley",
    "Lively",
    "Partial horizon",
    "lounge",
    "Shade",
    false,
    false,
  ],
  [
    "V1",
    "Outdoor bow seats",
    "Sun deck",
    4,
    850,
    "Forward rail",
    "Quiet",
    "Open horizon",
    "rail",
    "Bow seating",
    false,
    true,
  ],
  [
    "V2",
    "Viewing area",
    "Sun deck",
    8,
    1200,
    "Lookout rail",
    "Quiet",
    "Open horizon",
    "rail",
    "Lookout",
    false,
    true,
  ],
  [
    "D2",
    "Outdoor dining",
    "Sun deck",
    6,
    950,
    "Aft terrace",
    "Lively",
    "Open horizon",
    "table",
    "Dining table",
    false,
    true,
  ],
];
export function positions(v: Sailing): Position[] {
  return (v.domain === "cruises" ? cabins : areas).map(
    (
      [
        id,
        category,
        deck,
        capacity,
        fee,
        facility,
        noise,
        view,
        scene,
        amenity,
        accessible,
        family,
      ],
      i,
    ) => ({
      id,
      category,
      deck,
      capacity,
      fee,
      facility,
      noise,
      view,
      scene,
      amenity,
      accessible,
      family,
      privacy:
        v.domain === "cruises" || v.type === "Private yacht"
          ? "Private"
          : "Shared",
      available: i !== (v.id === "strait" || v.id === "lagoon" ? 2 : 5),
    }),
  );
}
export const currency = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
export const departure = (v: Sailing) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(v.date + "T00:00:00Z"));
