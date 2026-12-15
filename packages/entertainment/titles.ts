export const billing = [
  ["afterlight", "Afterlight Assembly"],
  ["river-radio", "River Radio Weekend"],
  ["paper-cities", "Paper Cities"],
  ["back-room", "The Back Room"],
  ["monsoon-steps", "Monsoon Steps"],
  ["print-room", "The Print Room"],
] as const;
export function savedEvent(id: string) {
  const event = billing.find(([slug]) => id === "event-" + slug);
  return event && { title: event[1], href: "/entertainment/" + event[0] };
}
