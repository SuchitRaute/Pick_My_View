import type { ReactNode } from "react";
import { Check, Heart, Minus, Plus, RotateCcw } from "lucide-react";
import { Button, IconButton } from "./controls";
export function SectionHeading({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="pm-section-heading">
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}
export const domains = {
  Sports: "sports",
  Movies: "movies",
  Entertainment: "entertainment",
  Railways: "railways",
  Buses: "buses",
  Airlines: "airlines",
  "Cruises and Yachts": "cruises",
} as const;
export function Category({ name }: { name: keyof typeof domains }) {
  return (
    <span
      className="pm-category"
      style={{ borderInlineStartColor: `var(--${domains[name]})` }}
    >
      {name}
    </span>
  );
}
export function Price({
  amountMinor,
  currency = "INR",
  locale = "en-IN",
}: {
  amountMinor: number;
  currency?: string;
  locale?: string;
}) {
  const format = new Intl.NumberFormat(locale, { style: "currency", currency });
  return (
    <span className="pm-number">
      {format.format(
        amountMinor /
          10 ** (format.resolvedOptions().maximumFractionDigits ?? 2),
      )}
    </span>
  );
}
export function MediaFrame({
  children,
  caption,
}: {
  children: ReactNode;
  caption: string;
}) {
  return (
    <figure className="pm-media">
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
export function DiscoveryCard({
  title,
  meta,
  media,
  children,
}: {
  title: string;
  meta: string;
  media?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <article className="pm-card">
      {media}
      <div>
        <h3>{title}</h3>
        <p>{meta}</p>
        {children}
      </div>
    </article>
  );
}
export function Favorite({
  selected,
  onChange,
}: {
  selected: boolean;
  onChange: () => void;
}) {
  return (
    <IconButton label="Favorite" aria-pressed={selected} onClick={onChange}>
      <Heart size={18} fill={selected ? "currentColor" : "none"} />
    </IconButton>
  );
}
export function SeatButton({
  label,
  available,
  selected,
  onSelect,
  children,
}: {
  label: string;
  available: boolean;
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <button
      className="pm-seat"
      type="button"
      aria-label={label + (available ? "" : " · unavailable")}
      disabled={!available}
      aria-pressed={selected}
      onClick={onSelect}
    >
      {children}
      {selected && <Check aria-hidden size={12} />}
    </button>
  );
}
export function Score({ value }: { value: number | null }) {
  return (
    <span className="pm-score">
      {value === null
        ? "Visibility unknown"
        : `Estimated visibility · ${value} / 100`}
    </span>
  );
}
export function Comparison({ children }: { children: ReactNode }) {
  return <div className="comparison">{children}</div>;
}
export function ViewControls({
  map,
  onChange,
}: {
  map: boolean;
  onChange: (map: boolean) => void;
}) {
  return (
    <div role="group" aria-label="Preview mode" className="pm-row">
      <Button aria-pressed={map} onClick={() => onChange(true)}>
        2D map
      </Button>
      <Button aria-pressed={!map} onClick={() => onChange(false)}>
        3D view
      </Button>
    </div>
  );
}
export function CameraControls({
  onZoom,
  onReset,
}: {
  onZoom: (step: number) => void;
  onReset: () => void;
}) {
  return (
    <div role="group" aria-label="Map camera" className="pm-row">
      <IconButton label="Zoom out" onClick={() => onZoom(-1)}>
        <Minus />
      </IconButton>
      <IconButton label="Zoom in" onClick={() => onZoom(1)}>
        <Plus />
      </IconButton>
      <IconButton label="Reset view" onClick={onReset}>
        <RotateCcw />
      </IconButton>
    </div>
  );
}
export function Recommendation({
  reason,
  source,
}: {
  reason: string;
  source: string;
}) {
  return (
    <aside className="pm-recommend">
      <strong>Seat recommendation</strong>
      <p>{reason}</p>
      <small>{source}</small>
    </aside>
  );
}
export function Feedback({
  kind,
  title,
  children,
  retry,
}: {
  kind: "empty" | "error" | "offline" | "unavailable" | "success";
  title: string;
  children?: ReactNode;
  retry?: () => void;
}) {
  return (
    <div className="pm-feedback" role={kind === "error" ? "alert" : "status"}>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {retry && <Button onClick={retry}>Retry</Button>}
    </div>
  );
}
export function Progress({ label, value }: { label: string; value?: number }) {
  return (
    <label>
      {label}
      <progress max={100} value={value} />
    </label>
  );
}
export function Skeleton({ label }: { label: string }) {
  return (
    <div role="status" className="pm-skeleton">
      {label}
    </div>
  );
}
