import {
  liveEvent,
  type Option,
  type Admission,
} from "../contracts/entertainment";
import { billing } from "./titles";
const programmes = [
  {
    category: "Concert",
    artist: "Glass Harbour",
    venue: "Signal Hall",
    city: "Mumbai",
    kind: "Reserved",
    layout: "End-stage concert",
    description:
      "A brass quartet opens into a full electric set under the Signal Hall lighting rig.",
    language: "Hindi",
    duration: "100 min",
    schedule: ["Doors and acoustic set", "Glass Harbour electric set"],
  },
  {
    category: "Music festival",
    artist: "River Radio Collective",
    venue: "River Field",
    city: "Goa",
    kind: "Standing",
    layout: "Outdoor festival field",
    description:
      "Two evenings of live electronic music along a riverside lawn.",
    language: "English",
    duration: "4 hours",
    schedule: ["Field Stage opens", "River Radio sunset set"],
  },
  {
    category: "Theatre",
    artist: "Lantern Players",
    venue: "Lantern Theatre",
    city: "Kolkata",
    kind: "Reserved",
    layout: "Theatre with balcony",
    description:
      "A touring company folds a city from paper as three neighbours tell its story.",
    language: "Bengali",
    duration: "90 min",
    schedule: ["Act one", "Interval", "Act two"],
  },
  {
    category: "Stand-up comedy",
    artist: "Mira Dayal",
    venue: "Pocket Club",
    city: "Bengaluru",
    kind: "Reserved",
    layout: "Intimate comedy room",
    description:
      "An intimate evening of stories about night buses, lost keys and family dinner.",
    language: "English",
    duration: "65 min",
    schedule: ["Opening comic", "Mira Dayal"],
  },
  {
    category: "Cultural performance",
    artist: "Steps Ensemble",
    venue: "Courtyard Lawn",
    city: "Mumbai",
    kind: "Standing",
    layout: "Courtyard stage",
    description:
      "Dancers and percussionists trade rhythms across the courtyard.",
    language: "Marathi",
    duration: "75 min",
    schedule: ["Percussion prelude", "Ensemble performance"],
  },
  {
    category: "Exhibition",
    artist: "Ink Circle",
    venue: "Workshop Arcade",
    city: "Bengaluru",
    kind: "Pass",
    layout: "Timed exhibition",
    description:
      "Explore hand-pulled prints, meet the fictional studio collective and watch a live press demonstration.",
    language: "English",
    duration: "2 hours",
    schedule: ["Gallery entry", "Studio demonstration"],
  },
] as const;
function inventory(kind: Admission, room: number, slot: number): Option[] {
  if (kind === "Reserved")
    return Array.from({ length: room === 3 ? 12 : 32 }, (_, i) => {
      const columns = room === 3 ? 4 : 8,
        col = (i % columns) + 1,
        r = Math.floor(i / columns),
        row = "ABCD"[r],
        section = r === 3 ? "Balcony" : "Stalls",
        accessible = i === 0,
        companion = i === 1;
      return {
        kind,
        id: row + col,
        label: row + col,
        section,
        row,
        column: col,
        block: Number(col > columns / 2),
        x: (col - (columns + 1) / 2) * 1.6,
        depth: 5 + r * 3,
        height: r === 3 ? 4 : r * 0.3,
        obstruction: col === columns ? 0.25 : 0,
        stock: i === 4 + slot ? 0 : 1,
        accessible,
        companion,
        premium: r === 1,
        price: r === 1 ? 900 : 550,
        access: accessible
          ? "Wheelchair space"
          : companion
            ? "Companion seat"
            : r === 1
              ? "Premium seat"
              : "Standard seat",
      };
    });
  if (kind === "Standing")
    return ["Front rail", "Field", "VIP terrace", "Accessible deck"].map(
      (label, i) => ({
        kind,
        id: "zone-" + i,
        label,
        price: [850, 450, 1200, 450][i],
        stock: [4, 8, 2, 3][i] - slot,
        accessible: i === 3,
        premium: i === 2,
        access: [
          "Front-stage area",
          "Main lawn",
          "Terrace entry",
          "Step-free deck",
        ][i],
        area: label,
        near: [3, 12, 10, 14][i],
        far: [10, 35, 20, 19][i],
        direction: i > 1 ? "Side of stage" : "Facing stage",
        limit: "Individual position and sightlines vary with the crowd.",
      }),
    );
  return [
    "Session entry",
    "Single-day pass",
    "Two-day pass",
    "VIP studio pass",
  ].map((label, i) => ({
    kind,
    id: "pass-" + i,
    label,
    price: [180, 300, 500, 700][i],
    stock: [6, 8, 3, 2][i] - slot,
    accessible: true,
    premium: i === 3,
    access: [
      "Timed gallery entry",
      "All galleries for one day",
      "All galleries on both days",
      "Gallery and guided studio visit",
    ][i],
    validity: [
      "Selected session",
      "Selected date",
      "19–20 December",
      "Selected session",
    ][i],
    restriction:
      i === 3 ? "Arrive before the guided visit" : "One guest per pass",
  }));
}
export const events = programmes.map((p, i) =>
  liveEvent.parse({
    ...p,
    id: billing[i][0],
    title: billing[i][1],
    setting: p.kind === "Standing" ? "Outdoor" : "Indoor",
    entry: i === 3 ? "18+ demo event" : "All ages · children with an adult",
    amenity:
      p.kind === "Standing" ? "Step-free viewing deck" : "Step-free entry",
    revision: "layout-1",
    stage: { orientation: "end", width: i === 3 ? 4 : 12 },
    sessions: [0, 1].map((slot) => ({
      id: "slot-" + (slot + 1),
      starts:
        "2026-12-" + (19 + slot) + "T" + (i === 5 ? "05" : "13") + ":00:00Z",
      options: inventory(p.kind, i, slot),
    })),
  }),
);
export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
export const when = (s: string) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(s)) + " IST";
