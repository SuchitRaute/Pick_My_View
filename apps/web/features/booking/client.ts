import type {
  Attribution,
  Review,
  Selection,
} from "../../../../packages/booking/offers";

export class DeskError extends Error {}
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
function csrf() {
  return document.cookie
    .split("; ")
    .find((c) => c.startsWith("__Host-pmv-csrf="))
    ?.split("=")[1];
}
async function send(
  path: string,
  signal: AbortSignal,
  body?: unknown,
  headers?: Record<string, string>,
) {
  const res = await fetch("/v1/" + path, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.any([signal, AbortSignal.timeout(7500)]),
    headers: {
      "Content-Type": "application/json",
      "X-PMV-Desk": "1",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok)
    throw new DeskError(
      res.status === 429
        ? "Too many checks. Wait before retrying."
        : [409, 410, 404].includes(res.status)
          ? "The price, layout or availability changed. Refresh and review the selection."
          : "The demo provider is unavailable. Your selection is safe to retry.",
    );
  return res;
}
function verified(receipt: Attribution, provider: string) {
  if (
    !uuid.test(receipt.referralId) ||
    receipt.destination !== "/v1/booking/continue/" + receipt.referralId ||
    receipt.provider !== provider ||
    receipt.status !== "simulated" ||
    receipt.confirmation !== "unavailable" ||
    !Number.isSafeInteger(receipt.expiresAt)
  )
    throw Error();
  return receipt;
}
export async function lookup(
  selection: Selection,
  previous: string | undefined,
  signal: AbortSignal,
) {
  const capabilities = await (
    await send("booking/capabilities", signal)
  ).json();
  if (capabilities.version !== 1 || capabilities.source !== "simulated")
    throw Error();
  if (capabilities.platform && !csrf()) await send("account/guest", signal, {});
  const proof = capabilities.platform ? csrf() : undefined;
  const response = await send(
    "booking/offers",
    signal,
    { selection, previous },
    proof ? { "X-CSRF-Token": proof } : undefined,
  );
  const { offer, receipt }: { offer: Review; receipt: Attribution | null } =
    await response.json();
  if (
    offer.version !== 1 ||
    !uuid.test(offer.id) ||
    offer.domain !== selection.domain ||
    offer.provider !== selection.provider ||
    ![offer.asOf, offer.expiresAt].every(Number.isSafeInteger) ||
    ![offer.price, offer.stock].every((f) =>
      ["simulated", "unavailable"].includes(f.source),
    ) ||
    (offer.price.value &&
      (offer.price.value.currency !== "INR" ||
        offer.price.value.exponent !== 2 ||
        !Number.isSafeInteger(offer.price.value.amountMinor)))
  )
    throw Error();
  return {
    offer,
    receipt: receipt ? verified(receipt, selection.provider) : null,
    proof: proof ?? offer.id,
    key: crypto.randomUUID(),
  };
}
export async function refer(
  review: Awaited<ReturnType<typeof lookup>>,
  signal: AbortSignal,
) {
  const res = await send(
    "booking/referrals",
    signal,
    { offerId: review.offer.id },
    { "X-CSRF-Token": review.proof, "Idempotency-Key": review.key },
  );
  return verified(await res.json(), review.offer.provider);
}
