"use client";
import { useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button, IconButton } from "./controls";
export function Breadcrumbs({
  items,
}: {
  items: readonly { label: string; href?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="pm-crumbs">
        {items.map((item, i) => (
          <li key={item.label}>
            {item.href ? (
              <a href={item.href}>{item.label}</a>
            ) : (
              <span aria-current={i === items.length - 1 ? "page" : undefined}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
export function DisclosureMenu({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLDetailsElement>(null);
  return (
    <details
      className="pm-menu"
      ref={root}
      onKeyDown={(e) => {
        if (e.key === "Escape" && root.current) {
          root.current.open = false;
          root.current.querySelector("summary")?.focus();
        }
      }}
    >
      <summary>{label}</summary>
      <nav
        aria-label={label}
        onClick={() => {
          if (root.current) root.current.open = false;
        }}
      >
        {children}
      </nav>
    </details>
  );
}
export function Overlay({
  label,
  title,
  drawer = false,
  children,
}: {
  label: string;
  title: string;
  drawer?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLSpanElement>(null),
    id = useId();
  return (
    <>
      <span ref={trigger}>
        <Button aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
          {label}
        </Button>
      </span>
      <dialog
        ref={ref}
        className={drawer ? "pm-overlay pm-drawer" : "pm-overlay"}
        aria-labelledby={id}
        onClose={() => trigger.current?.querySelector("button")?.focus()}
      >
        <div className="pm-row">
          <h2 id={id}>{title}</h2>
          <IconButton label="Close" onClick={() => ref.current?.close()}>
            <X />
          </IconButton>
        </div>
        {children}
      </dialog>
    </>
  );
}
export function Popover({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <>
      <button type="button" popoverTarget={id}>
        {label}
      </button>
      <div id={id} popover="auto" className="pm-pop">
        {children}
      </div>
    </>
  );
}
export function Tooltip({ label, text }: { label: string; text: string }) {
  const id = useId(),
    [open, setOpen] = useState(false);
  return (
    <span className="pm-tip">
      <Button
        variant="tertiary"
        aria-describedby={id}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        {label}
      </Button>
      <span id={id} role="tooltip" hidden={!open}>
        {text}
      </span>
    </span>
  );
}
