"use client";
import { useEffect, useState } from "react";

export function PublishedVisit({ id }: { id: string }) {
  const [valid, show] = useState<boolean | null>(null);
  useEffect(() => {
    const abort = new AbortController();
    let timer = 0;
    async function check() {
      if (!/^[a-f0-9-]{36}$/.test(id)) throw Error();
      const res = await fetch("/v1/referrals/" + id, {
        cache: "no-store",
        redirect: "error",
        signal: abort.signal,
      });
      if (!res.ok) throw Error();
      const data = await res.json();
      const remaining = Date.parse(data.expiresAt) - Date.now();
      if (
        data.source !== "demo" ||
        data.referralId !== id ||
        data.status !== "simulated" ||
        !(remaining > 0)
      )
        throw Error();
      if (!abort.signal.aborted) {
        show(true);
        timer = window.setTimeout(
          () => show(false),
          Math.min(remaining, 2147483647),
        );
      }
    }
    void check().catch(() => {
      if (!abort.signal.aborted) show(false);
    });
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, [id]);
  return (
    <main className="receipt">
      <h1>Simulated provider visit</h1>
      <p role="status">
        {valid === null
          ? "Checking this referral…"
          : valid
            ? "Your simulated handoff was recorded. No ticket, reservation or payment was created."
            : "This referral is unavailable. Return to your selection and refresh the offer."}
      </p>
      <a href="/">Explore PickMyView</a>
    </main>
  );
}
