"use client";
import { useEffect, useSyncExternalStore } from "react";
import { sailings, type Domain } from "../../../../packages/voyages/catalogue";
const key = (domain: Domain) => "pickmyview.voyage." + domain;
export function RememberVoyage({
  domain,
  href,
}: {
  domain: Domain;
  href: string;
}) {
  useEffect(() => {
    try {
      sessionStorage.setItem(key(domain), href);
    } catch {
      /* The journey URL also restores the selection. */
    }
  }, [domain, href]);
  return null;
}
function read(domain: Domain) {
  try {
    const raw = sessionStorage.getItem(key(domain));
    if (!raw) return null;
    const url = new URL(raw, location.origin);
    if (
      url.origin !== location.origin ||
      !sailings.some(
        (v) =>
          v.domain === domain && url.pathname === "/" + domain + "/" + v.id,
      )
    )
      return null;
    return url.pathname + url.search;
  } catch {
    return null;
  }
}
function subscribe(listener: () => void) {
  window.addEventListener("pageshow", listener);
  return () => window.removeEventListener("pageshow", listener);
}
export function ResumeVoyage({ domain }: { domain: Domain }) {
  const href = useSyncExternalStore(
    subscribe,
    () => read(domain),
    () => null,
  );
  return href ? (
    <p>
      <a href={href}>Resume your last selection</a>
    </p>
  ) : null;
}
