import { randomUUID } from "node:crypto";
import {
  ConflictException,
  GoneException,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import {
  canRefer,
  type Selection,
  type Review,
  type Attribution,
} from "../../../../packages/booking/offers";
import { review, simulation, localDestination, type Adapter } from "./adapter";
import type { Provider } from "../../../../packages/booking/model";

type Quote = {
  actor: string;
  choice: Selection;
  offer: Review;
  referral?: Attribution;
};
type Referral = {
  actor: string;
  choice: Selection;
  receipt: Attribution;
  amount: number;
  stock: Review["stock"]["value"];
};

// Single-process simulation only. Expiry or restart always fails closed.
// Published UUID inventory continues to use PostgreSQL transaction locks.
export class Desk {
  private quotes = new Map<string, Quote>();
  private receipts = new Map<string, Referral>();
  private requests = new Map<string, string>();
  constructor(
    private adapter: (id: Provider) => Adapter = simulation,
    private now = Date.now,
  ) {}
  private sweep() {
    const at = this.now();
    for (const [k, quote] of this.quotes)
      if (quote.offer.expiresAt <= at) this.quotes.delete(k);
    for (const [k, record] of this.receipts)
      if (record.receipt.expiresAt <= at) this.receipts.delete(k);
    for (const [k, id] of this.requests)
      if (!this.quotes.has(id)) this.requests.delete(k);
    if (this.quotes.size >= 4096) throw new ServiceUnavailableException();
  }
  private async read(choice: Selection) {
    if ((process.env.BOOKING_PROVIDER ?? "mock") !== "mock")
      throw new GoneException();
    return review(choice, this.adapter(choice.provider), this.now);
  }
  async offer(actor: string, choice: Selection, previous?: string) {
    this.sweep();
    const offer = await this.read(choice);
    const saved = previous ? this.receipts.get(previous) : undefined;
    const receipt =
      saved &&
      saved.actor === actor &&
      JSON.stringify(saved.choice) === JSON.stringify(choice) &&
      saved.receipt.expiresAt > this.now() &&
      canRefer(offer, this.now()) &&
      saved.amount === offer.price.value?.amountMinor &&
      saved.stock === offer.stock.value
        ? saved.receipt
        : null;
    if (this.quotes.size >= 4096) throw new ServiceUnavailableException();
    this.quotes.set(offer.id, {
      actor,
      choice,
      offer,
      referral: receipt ?? undefined,
    });
    return { offer, receipt };
  }
  async confirm(actor: string, id: string, key: string) {
    const quote = this.quotes.get(id);
    if (!quote || actor !== quote.actor) throw new NotFoundException();
    const { choice, offer } = quote;
    const active = await this.read(choice);
    if (!canRefer(offer, this.now()) || !canRefer(active, this.now()))
      throw new GoneException();
    const amount = active.price.value?.amountMinor;
    if (
      amount === undefined ||
      amount !== offer.price.value?.amountMinor ||
      active.stock.value !== offer.stock.value ||
      offer.mapping !== active.mapping
    )
      throw new ConflictException();
    // Check and insert synchronously after the final await.
    const request = actor + "/" + key;
    const existing = this.requests.get(request);
    if (existing && existing !== id) throw new ConflictException();
    if (!existing && this.requests.size >= 8192)
      throw new ServiceUnavailableException();
    // A refreshed quote can follow a lost POST response. Reuse its active
    // attribution only within the same principal and identical selection.
    if (!quote.referral) {
      const fingerprint = JSON.stringify(choice);
      for (const prior of this.receipts.values()) {
        if (
          prior.actor === actor &&
          prior.receipt.expiresAt > this.now() &&
          prior.amount === amount &&
          prior.stock === active.stock.value &&
          JSON.stringify(prior.choice) === fingerprint
        ) {
          quote.referral = prior.receipt;
          break;
        }
      }
    }
    if (quote.referral && quote.referral.expiresAt <= this.now())
      throw new GoneException();
    const referralId = quote.referral?.referralId ?? randomUUID();
    localDestination(this.adapter(choice.provider), referralId);
    if (!quote.referral) {
      const receipt: Attribution = {
        version: 1,
        referralId,
        provider: choice.provider,
        createdAt: this.now(),
        expiresAt: Math.min(active.expiresAt, offer.expiresAt),
        status: "simulated",
        confirmation: "unavailable",
        destination: "/v1/booking/continue/" + referralId,
      };
      this.receipts.set(referralId, {
        actor,
        choice,
        receipt,
        amount,
        stock: active.stock.value,
      });
      quote.referral = receipt;
    }
    this.requests.set(request, id);
    return quote.referral;
  }
  async visit(actor: string, id: string) {
    const record = this.receipts.get(id);
    if (!record || record.actor !== actor) throw new NotFoundException();
    const { choice, receipt } = record;
    const active = await this.read(choice);
    if (
      receipt.expiresAt <= this.now() ||
      !canRefer(active, this.now()) ||
      active.price.value?.amountMinor !== record.amount ||
      active.stock.value !== record.stock
    )
      throw new GoneException();
    return {
      destination: localDestination(this.adapter(choice.provider), id),
      provider: choice.provider,
      domain: choice.domain,
      party: choice.party,
      notice: active.notice,
      amountMinor: record.amount,
      expiresAt: receipt.expiresAt,
      status: "simulated" as const,
    };
  }
}
