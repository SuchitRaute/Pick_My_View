"use client";
import { useEffect, useState, useRef } from "react";
import { useDemo } from "../platform/session";
import {
  quoteKey,
  restoreReceipt,
  offerLifetime,
  providers,
  type BookingQuote,
  type Provider,
  type Receipt,
} from "../../../../packages/booking/model";
import "./handoff.css";

type Props = {
  quote: BookingQuote;
  confirmHref?: string;
  confirmLabel?: string;
  receiptLabel?: string;
};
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
  signature,
  storageKey,
  confirmHref,
  confirmLabel = "Confirm simulated handoff",
  receiptLabel = "Simulated receipt",
}: Props & { signature: string; storageKey: string }) {
  const [provider, setProvider] = useState<Provider>(providers[0]);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const [expired, setExpired] = useState(false);
  const [interrupt, setInterrupt] = useState(false);
  const deadline = useRef(0);
  const submitted = useRef(false);
  useEffect(() => {
    const now = Date.now();
    deadline.current = now + offerLifetime;
    try {
      const offerKey = storageKey + ".offer";
      const storedOffer = sessionStorage.getItem(offerKey);
      let draft: {
        quote?: string;
        expires?: number;
        provider?: Provider;
      } | null = null;
      if (storedOffer !== null) {
        try {
          draft = JSON.parse(storedOffer);
        } catch {
          // A damaged draft must go through inventory review again.
          draft = { quote: signature, expires: now };
        }
      }
      if (draft?.quote === signature) {
        deadline.current =
          typeof draft.expires === "number" &&
          Number.isSafeInteger(draft.expires) &&
          draft.expires <= now + offerLifetime
            ? draft.expires
            : now;
        setExpired(deadline.current <= now);
        if (draft.provider && providers.includes(draft.provider))
          setProvider(draft.provider);
      } else {
        sessionStorage.setItem(
          offerKey,
          JSON.stringify({ quote: signature, expires: deadline.current }),
        );
      }
      const raw = sessionStorage.getItem(storageKey);
      const saved = restoreReceipt(raw, signature, now);
      if (saved) {
        setReceipt(saved);
        setProvider(saved.provider);
        deadline.current = saved.expires;
        submitted.current = true;
      } else if (raw) {
        setMessage(
          "The previous receipt no longer matches this offer. Review the current details before confirming.",
        );
      }
    } catch {
      setMessage(
        "Session storage is unavailable. This preview will last until you leave the page.",
      );
    }
    setReady(true);
    const timer = window.setTimeout(() => {
      setExpired(true);
      setReceipt(null);
      submitted.current = false;
    }, deadline.current - now);
    return () => clearTimeout(timer);
  }, [signature, storageKey]);
  function confirm() {
    if (!ready || submitted.current) return;
    if (Date.now() >= deadline.current) {
      setExpired(true);
      return;
    }
    if (interrupt) {
      setInterrupt(false);
      setMessage(
        "The demo provider interrupted the handoff. Your selection is available to retry.",
      );
      return;
    }
    const next: Receipt = {
      version: 1,
      provider,
      quote: signature,
      expires: deadline.current,
    };
    submitted.current = true;
    setReceipt(next);
    setMessage("");
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setMessage(
        "Session storage is unavailable. Keep this page open to see the receipt.",
      );
      return;
    }
    if (confirmHref) window.location.assign(confirmHref);
  }
  return (
    <section className="pmv-provider" aria-label="Provider handoff">
      <h2>{receipt ? receiptLabel : "Choose a demo provider"}</h2>
      {receipt ? (
        <p role="status">
          Simulated handoff complete with {receipt.provider} for {quote.party}{" "}
          {quote.party === 1 ? "person" : "people"}. Estimated total{" "}
          {new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
          }).format(quote.total)}
          .
        </p>
      ) : expired ? (
        <>
          <p role="status">
            This demo offer expired. Refresh the review to check the current
            selection and price.
          </p>
          <button
            onClick={() => {
              try {
                sessionStorage.removeItem(storageKey + ".offer");
              } catch {
                // The refreshed inventory is also available without storage.
              }
              window.location.reload();
            }}
          >
            Refresh review
          </button>
        </>
      ) : (
        <>
          <label>
            Booking provider
            <select
              value={provider}
              disabled={!ready}
              onChange={(e) => {
                const next = e.target.value as Provider;
                setProvider(next);
                try {
                  sessionStorage.setItem(
                    storageKey + ".offer",
                    JSON.stringify({
                      quote: signature,
                      expires: deadline.current,
                      provider: next,
                    }),
                  );
                } catch {
                  setMessage(
                    "Keep this page open to retain your provider choice.",
                  );
                }
              }}
            >
              {providers.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <p>
            Both desks simulate {quote.domain} referrals. In a live handoff, the
            authorized provider would confirm the final price, availability and
            allocation.
          </p>
          <details>
            <summary>Try an interrupted handoff</summary>
            <label>
              <input
                type="checkbox"
                checked={interrupt}
                onChange={(e) => setInterrupt(e.target.checked)}
              />{" "}
              Interrupt the next attempt
            </label>
          </details>
          <div className="pmv-provider-actions">
            {confirmHref ? (
              <a
                href={confirmHref}
                onClick={(e) => {
                  e.preventDefault();
                  confirm();
                }}
              >
                {confirmLabel}
              </a>
            ) : (
              <button disabled={!ready} onClick={confirm}>
                {confirmLabel}
              </button>
            )}
            <button
              onClick={() => {
                setInterrupt(false);
                setMessage(
                  "Handoff cancelled. You can edit the selection or confirm when ready.",
                );
              }}
            >
              Cancel handoff
            </button>
          </div>
        </>
      )}
      <p role="status">{message}</p>
      <details>
        <summary>Booking help</summary>
        <p>
          Simulated customer support from the demo booking desk. Use the return
          link to inspect positions, change preferences or edit the party where
          supported. Retry an interrupted handoff here. This local demonstration
          issues no ticket and takes no payment.
        </p>
      </details>
    </section>
  );
}
