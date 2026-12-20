"use client";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import type { Inventory } from "../../../../packages/intelligence/model";
const Panel = dynamic(() => import("./Panel"), {
  loading: () => <p role="status">Opening assistant…</p>,
});
export function Assistant({
  inventory,
  inspect,
}: {
  inventory: Inventory | (() => Inventory);
  inspect?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const attach = useCallback((node: HTMLDetailsElement | null) => {
    if (node) setOpen(node.open);
  }, []);
  const context = open
    ? typeof inventory === "function"
      ? inventory()
      : inventory
    : null;
  return (
    <details
      ref={attach}
      className="pmv-assistant"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>Position assistant</summary>
      {context && (
        <Panel key={context.scope} inventory={context} inspect={inspect} />
      )}
    </details>
  );
}
