"use client";

import { useActionState, useState } from "react";
import { placeBidAction, type BidActionState } from "@/app/actions/bids";
import { formatBid, minNextBid } from "@/lib/format";
import type { Auction } from "@/lib/types";

const initialState: BidActionState = { status: "idle" };

export function BidForm({
  auction,
  highBidderEmail,
}: {
  auction: Auction;
  highBidderEmail?: string;
}) {
  const [state, formAction, pending] = useActionState(
    placeBidAction,
    initialState,
  );
  const required = minNextBid(auction);
  const [amount, setAmount] = useState(String(required));
  const [trackedRequired, setTrackedRequired] = useState(required);
  const [name, setName] = useState("Demo Bidder");
  const [email, setEmail] = useState("demo@carbid.local");

  if (required !== trackedRequired) {
    setTrackedRequired(required);
    setAmount(String(required));
  }

  const ended = auction.status === "ended";
  const youAreHigh =
    Boolean(highBidderEmail) &&
    highBidderEmail!.toLowerCase() === email.trim().toLowerCase();
  const showOutbidBanner =
    !ended &&
    Boolean(highBidderEmail) &&
    !youAreHigh &&
    state.status !== "success";

  return (
    <div className="space-y-4 rounded-2xl border border-line bg-background/35 p-5">
      <div>
        <p className="text-sm text-muted">Current bid</p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold text-accent">
          {formatBid(auction.currentBid)}
        </p>
        <p className="mt-2 text-sm text-muted">
          Min next bid {formatBid(required)} · €{auction.minIncrement} increment
        </p>
      </div>

      {ended ? (
        <p className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-muted">
          Bidding is closed for this auction.
        </p>
      ) : (
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="auctionId" value={auction.id} />

          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
              Your bid (EUR)
            </span>
            <input
              name="amount"
              type="number"
              min={required}
              step={auction.minIncrement}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
              className="w-full rounded-lg border border-line bg-background px-3 py-2 text-sm outline-none ring-accent/40 focus:ring-2"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
              Name
            </span>
            <input
              name="bidderName"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="w-full rounded-lg border border-line bg-background px-3 py-2 text-sm outline-none ring-accent/40 focus:ring-2"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
              Email
            </span>
            <input
              name="bidderEmail"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full rounded-lg border border-line bg-background px-3 py-2 text-sm outline-none ring-accent/40 focus:ring-2"
            />
          </label>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-[#1a1208] transition hover:bg-accent-soft disabled:opacity-60"
          >
            {pending ? "Placing bid…" : "Place bid"}
          </button>
        </form>
      )}

      {state.status === "error" ? (
        <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {state.error}
          {typeof state.minBid === "number"
            ? ` Minimum is ${formatBid(state.minBid)}.`
            : null}
        </p>
      ) : null}

      {state.status === "success" ? (
        <p className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          Bid placed at {formatBid(state.amount)}. You are the high bidder.
        </p>
      ) : null}

      {showOutbidBanner ? (
        <p className="rounded-lg border border-accent/35 bg-accent/10 px-3 py-2 text-sm text-accent-soft">
          You are outbid — raise to at least {formatBid(required)} to take the
          lead.
        </p>
      ) : null}

      {!ended && youAreHigh && state.status !== "success" ? (
        <p className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          You hold the high bid.
        </p>
      ) : null}
    </div>
  );
}
