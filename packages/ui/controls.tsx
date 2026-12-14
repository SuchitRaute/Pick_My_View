"use client";
import {
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Eye, EyeOff, Search } from "lucide-react";
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "tertiary";
  size?: "compact" | "regular";
};
export function Button({
  variant = "secondary",
  size = "regular",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`pm-button pm-${variant} pm-${size} ${className}`}
      {...props}
    />
  );
}
export function IconButton({
  label,
  children,
  ...props
}: ButtonProps & { label: string }) {
  return (
    <Button {...props} aria-label={label} className="pm-icon">
      {children}
    </Button>
  );
}
export function Field({
  label,
  error,
  hint,
  type = "text",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
}) {
  const uid = useId(),
    id = props.id ?? uid;
  const [visible, setVisible] = useState(false);
  return (
    <div className="pm-field">
      <label htmlFor={id}>{label}</label>
      <div className="pm-input">
        {type === "search" && <Search aria-hidden size={18} />}
        <input
          {...props}
          id={id}
          type={type === "password" && visible ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? id + "-note" : undefined}
        />
        {type === "password" && (
          <IconButton
            label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </IconButton>
        )}
      </div>
      {(error || hint) && (
        <small id={id + "-note"} role={error ? "alert" : undefined}>
          {error || hint}
        </small>
      )}
    </div>
  );
}
export function Select({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
export function Choice({
  label,
  kind = "checkbox",
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  kind?: "checkbox" | "radio" | "switch";
}) {
  return (
    <label className="pm-choice">
      <input
        {...props}
        type={kind === "switch" ? "checkbox" : kind}
        role={kind === "switch" ? "switch" : undefined}
      />
      {label}
    </label>
  );
}
export function Slider({
  label,
  value,
  min = 0,
  max = 100,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (n: number) => void;
}) {
  return (
    <label>
      {label} · {value}
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
    </label>
  );
}
export function Filter({
  label,
  selected,
  onChange,
}: {
  label: string;
  selected: boolean;
  onChange: () => void;
}) {
  return (
    <Button size="compact" aria-pressed={selected} onClick={onChange}>
      {label}
    </Button>
  );
}
export function Tabs({
  label,
  items,
}: {
  label: string;
  items: readonly { label: string; panel: ReactNode }[];
}) {
  const [active, setActive] = useState(0),
    id = useId(),
    list = useRef<HTMLDivElement>(null);
  return (
    <div>
      <div ref={list} role="tablist" aria-label={label} className="pm-row">
        {items.map((item, i) => (
          <button
            key={item.label}
            type="button"
            role="tab"
            id={id + i}
            aria-controls={id + "panel" + i}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              const next = (
                {
                  ArrowRight: (i + 1) % items.length,
                  ArrowLeft: (i + items.length - 1) % items.length,
                  Home: 0,
                  End: items.length - 1,
                } as Record<string, number>
              )[e.key];
              if (next === undefined) return;
              e.preventDefault();
              setActive(next);
              list.current?.querySelectorAll("button")[next]?.focus();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, i) => (
        <div
          key={item.label}
          id={id + "panel" + i}
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={id + i}
          hidden={active !== i}
        >
          {item.panel}
        </div>
      ))}
    </div>
  );
}
