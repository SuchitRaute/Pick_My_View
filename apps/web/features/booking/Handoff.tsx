"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { useDemo } from "../platform/session";
import {
  providers,
  quoteKey,
  offerLifetime,
  type BookingQuote,
  type Provider,
} from "../../../../packages/booking/model";
import {
  canRefer,
  current,
  type Selection,
  type Attribution,
} from "../../../../packages/booking/offers";
import { DeskError, lookup, refer } from "./client";
import "./handoff.css";

type Props = {
  quote: BookingQuote;
  providerScope?: string;
  confirmHref?: string;
  confirmLabel?: string;
  receiptLabel?: string;
};
type Checked = Awaited<ReturnType<typeof lookup>>;
const time = (value: number) =>
  new Intl.DateTimeFormat("en-IN", {
    timeStyle: "medium",
    timeZone: "Asia/Kolkata",
  }).format(value) + " IST";
const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    amount / 100,
  );

export function Handoff(props: Props) {
  const { member } = useDemo();
  const signature = quoteKey(props.quote);
  if (!signature)
    return (
      <p role="alert">Review the party and current prices before continuing.</p>
    );
  const storageKey =
    "pmv.booking.v1." + (member ? "member." : "guest.") + props.quote.domain;
  return (
    <ProviderDesk
      key={storageKey + signature}
      {...props}
      signature={signature}
      storageKey={storageKey}
    />
  );
}

function ProviderDesk({
  quote,
  providerScope,
  signature,
  storageKey,
  confirmHref,
  confirmLabel = "Confirm simulated handoff",
  receiptLabel = "Simulated receipt",
}: Props & { signature: string; storageKey: string }) {
  const [provider, setProvider] = useState<Provider>(providers[0]);
  const [checked, setChecked] = useState<Checked | null>(null);
  const [message, say] = useState("");
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const [interrupt, setInterrupt] = useState(false);
  const [attempt, retry] = useState(0);
  const [ready, setReady] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const deadline = useRef(0);
  const previous = useRef<string | undefined>(undefined);
  const clock = useRef(0);
  const selection = JSON.stringify({
    version: 1,
    domain: quote.domain,
    provider,
    party: quote.party,
    scope: providerScope ?? quote.scope,
    positions: quote.positions,
  } satisfies Selection);
  const draft = storageKey + ".offer";
  const remember = useCallback(
    (next: Provider, expires: number, receipt?: Attribution) => {
      try {
        sessionStorage.setItem(
          draft,
          JSON.stringify({
            quote: signature,
            provider: next,
            expires,
            referral: receipt?.referralId,
          }),
        );
      } catch {
        say("Keep this page open. Session storage is unavailable.");
      }
    },
    [draft, signature],
  );
  useEffect(() => {
    const now = Date.now();
    deadline.current = now + offerLifetime;
    try {
      const stored = sessionStorage.getItem(draft);
      if (stored) {
        const saved = JSON.parse(stored);
        if (saved?.quote === signature) {
          deadline.current =
            Number.isSafeInteger(saved.expires) &&
            saved.expires <= now + offerLifetime
              ? saved.expires
              : 0;
          if (providers.includes(saved.provider)) setProvider(saved.provider);
          if (
            typeof saved.referral === "string" &&
            /^[a-f0-9-]{36}$/.test(saved.referral)
          )
            previous.current = saved.referral;
        }
      }
    } catch {
      deadline.current = 0;
    }
    setExpired(deadline.current <= now);
    setReady(true);
  }, [draft, signature]);
  useEffect(() => {
    if (!ready || expired) return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer = 0;
    const started = performance.now();
    function refresh() {
      if (!document.hidden && !pending.current) {
        setChecked(null);
        retry((n) => n + 1);
      }
    }
    window.addEventListener("online", refresh, { signal });
    window.addEventListener("pageshow", refresh, { signal });
    document.addEventListener("visibilitychange", refresh, { signal });
    lookup(JSON.parse(selection), previous.current, signal)
      .then((data) => {
        if (signal.aborted) return;
        const { offer, receipt } = data;
        clock.current = started - offer.asOf;
        const duration = Math.min(
          deadline.current - Date.now(),
          Math.min(receipt?.expiresAt ?? Infinity, offer.expiresAt) -
            offer.asOf -
            (performance.now() - started),
        );
        if (duration <= 0) {
          setExpired(true);
          return;
        }
        deadline.current = Date.now() + Math.floor(duration);
        if (previous.current && !receipt)
          say(
            "The previous receipt no longer matches. Check this offer before confirming.",
          );
        else say("");
        previous.current = receipt?.referralId;
        remember(offer.provider, deadline.current, receipt ?? undefined);
        setChecked(data);
        timer = window.setTimeout(() => {
          setExpired(true);
          setChecked(null);
          pending.current?.abort();
          pending.current = null;
          setBusy(false);
        }, duration);
      })
      .catch((error) => {
        if (!signal.aborted) say(failure(error));
      });
    return () => {
      controller.abort();
      clearTimeout(timer);
      pending.current?.abort();
      pending.current = null;
    };
  }, [selection, ready, expired, attempt, remember]);
  function failure(error: unknown) {
    return error instanceof DeskError
      ? error.message
      : "Unable to check the demo provider. Your selection is safe to retry.";
  }
  const offer = checked?.offer,
    receipt = checked?.receipt;
  const now = offer?.asOf ?? 0;
  const price = offer && current(offer.price, now);
  const stock = offer && current(offer.stock, now);
  const eligible =
    !!offer && canRefer(offer, now) && price?.amountMinor === quote.total * 100;
  function reset(next: Provider) {
    if (pending.current) return;
    previous.current = undefined;
    deadline.current = Date.now() + offerLifetime;
    setProvider(next);
    setExpired(false);
    setChecked(null);
    say("");
    remember(next, deadline.current);
    retry((n) => n + 1);
  }
  async function confirm() {
    if (!checked || !eligible || pending.current || receipt) return;
    if (
      Date.now() >= deadline.current ||
      !canRefer(checked.offer, performance.now() - clock.current)
    ) {
      setExpired(true);
      setChecked(null);
      return;
    }
    if (interrupt) {
      setInterrupt(false);
      say(
        "The demo provider interrupted the handoff. Your selection is available to retry.",
      );
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    say("");
    try {
      const saved = await refer(checked, controller.signal);
      if (controller.signal.aborted) return;
      previous.current = saved.referralId;
      setChecked({ ...checked, receipt: saved });
      remember(provider, deadline.current, saved);
      if (confirmHref && sessionStorage.getItem(draft))
        window.location.assign(confirmHref);
    } catch (error) {
      if (!controller.signal.aborted) {
        if (error instanceof DeskError) setChecked(null);
        say(failure(error));
      }
    } finally {
      if (!controller.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }
  return (
    <section className="pmv-provider" aria-label="Provider handoff">
      <h2>{receipt ? receiptLabel : "Choose a demo provider"}</h2>
      {receipt ? (
        <>
          <p role="status">
            Simulated handoff complete with {receipt.provider} for {quote.party}{" "}
            {quote.party === 1 ? "person" : "people"}. Estimated total{" "}
            {money(quote.total * 100)}.
          </p>
          <p>
            No reservation, payment or confirmed conversion. Your selection
            stays here.
          </p>
          <a
            href={receipt.destination}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit simulated desk in a new tab
          </a>
        </>
      ) : expired ? (
        <>
          <p role="status">
            This demo offer expired. Refresh the review to check the current
            selection and price.
          </p>
          <button onClick={() => reset(provider)}>Refresh review</button>
        </>
      ) : (
        <>
          <label>
            Booking provider
            <select
              value={provider}
              disabled={!ready || busy}
              onChange={(e) => reset(e.target.value as Provider)}
            >
              {providers.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          {offer ? (
            <div className="pmv-quote">
              <strong>
                Simulated · {stock ?? "unknown"}
                {price
                  ? " · " + money(price.amountMinor)
                  : " · Price unavailable"}
              </strong>
              <span>
                Checked {time(offer.asOf)} · Expires {time(offer.expiresAt)}
              </span>
              <span>
                {offer.mapping === "section"
                  ? "Category level"
                  : "Representative layout"}{" "}
                · {offer.notice}
              </span>
              <span>
                {offer.destinationLabel} · Estimate includes the listed charges
                only. Taxes and final fees may vary.
              </span>
              {!eligible && (
                <p role="alert">
                  Price or stock could not be verified for this selection.
                  Review the availability before continuing.
                </p>
              )}
            </div>
          ) : !message ? (
            <p role="status">Checking the demo provider…</p>
          ) : null}
          <button disabled={busy} onClick={() => reset(provider)}>
            Refresh availability and price
          </button>
          <p>
            The provider controls final prices, seat assignments, payment,
            tickets, cancellations and refunds. No seat is held.
          </p>
          <details>
            <summary>Try an interrupted handoff</summary>
            <label>
              <input
                type="checkbox"
                checked={interrupt}
                disabled={busy}
                onChange={(e) => setInterrupt(e.target.checked)}
              />{" "}
              Interrupt the next attempt
            </label>
          </details>
          <div className="pmv-provider-actions">
            {confirmHref ? (
              <a
                href={confirmHref}
                aria-disabled={!eligible || busy}
                onClick={(e) => {
                  e.preventDefault();
                  void confirm();
                }}
              >
                {confirmLabel}
              </a>
            ) : (
              <button disabled={!eligible || busy} onClick={confirm}>
                {confirmLabel}
              </button>
            )}
            <button
              disabled={busy}
              onClick={() => {
                setInterrupt(false);
                say(
                  "Handoff cancelled. You can edit the selection or confirm when ready.",
                );
              }}
            >
              Cancel handoff
            </button>
          </div>
        </>
      )}
      <p role="status">{busy ? "Checking the latest offer…" : message}</p>
      <details>
        <summary>Booking help</summary>
        <p>
          Simulated customer support from the demo booking desk. Use the return
          link to inspect positions and comparisons. Retry an interrupted
          handoff here. This demonstration issues no ticket and takes no
          payment.
        </p>
      </details>
    </section>
  );
}
