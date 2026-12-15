import { buses, dates, field, type Query } from "./model";
export function trip(id: string, q: Query) {
  const bus = buses.find((b) => b.id === id);
  if (!bus) return null;
  const date = field(q, "date", dates[0]);
  if (!dates.some((d) => d === date)) return null;
  const pickup = field(q, "pickup", field(q, "boarding") || bus.boarding[0]),
    drop = field(q, "drop", field(q, "dropping") || bus.dropping[0]);
  const start = bus.boarding.indexOf(pickup),
    end = bus.dropping.indexOf(drop);
  if (start < 0 || end < 0) return null;
  return {
    bus,
    date,
    pickup,
    drop,
    depart: bus.depart + start * 15,
    arrive: bus.depart + bus.duration + end * 15,
  };
}
export type Trip = NonNullable<ReturnType<typeof trip>>;
