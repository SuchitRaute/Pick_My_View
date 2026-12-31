"use client";
import { useEffect, useState } from "react";
import { providers } from "../../../../packages/booking/model";

export default function ProviderPreview() {
  const [detail, set] = useState("Checking the simulated referral…");
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("ref");
    const unavailable =
      "This referral is unavailable or has expired. Return to the original tab to review your selection.";
    if (!id || !/^[a-f0-9-]{36}$/.test(id)) {
      set(unavailable);
      return;
    }
    const controller = new AbortController();
    let timer = 0;
    fetch("/v1/booking/receipt/" + id, {
      signal: controller.signal,
      cache: "no-store",
      redirect: "error",
    })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const value = await res.json();
        if (controller.signal.aborted) return;
        if (
          value.status !== "simulated" ||
          !providers.includes(value.provider) ||
          !Number.isSafeInteger(value.amountMinor) ||
          !Number.isSafeInteger(value.expiresAt)
        )
          throw Error();
        const amount = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
        }).format(value.amountMinor / 100);
        set(
          value.provider +
            " · " +
            value.domain +
            " · Estimated total " +
            amount +
            ". " +
            value.notice,
        );
        timer = window.setTimeout(
          () => set(unavailable),
          Math.max(0, value.expiresAt - Date.now()),
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) set(unavailable);
      });
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, []);
  return (
    <main className="receipt">
      <h1>Simulated provider visit</h1>
      <p role="status">{detail}</p>
      <p>
        No booking was made. No money was collected. The provider would confirm
        availability, final price and assignment.
      </p>
      <p>Close this tab to return to your selection and comparisons.</p>
      <a href="/">Explore PickMyView</a>
    </main>
  );
}
