import { eligible, type Profile } from "./comfort";
import type { Interior } from "./interior";
export function quote(s: Interior, profile: Profile) {
  if (s.selected.length !== profile.party) return null;
  const places = s.places.filter((p) => s.selected.includes(p.id));
  if (
    places.length !== profile.party ||
    places.some(
      (p) =>
        !eligible(p, profile) || !Number.isSafeInteger(p.price) || p.price < 0,
    )
  )
    return null;
  const subtotal = places.reduce((total, p) => total + p.price, 0);
  const fees = places.length * 20;
  return { places, subtotal, fees, total: subtotal + fees };
}
