"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { placeBidAction, type BidActionState } from "@/app/actions/bids";
import { formatBid, minNextBid } from "@/lib/format";
import type { Auction, AuthUser } from "@/lib/types";

const initialState: BidActionState = { status: "idle" };

export function BidForm({
  auction,
  viewerIsHighBidder,
  hasBids,
  user,
}: {
  auction: Auction;
  /** Computed on the server — never pass bidder emails to the client. */
  viewerIsHighBidder: boolean;
  hasBids: boolean;
  user: AuthUser | null;
}) {
  const [state, formAction, pending] = useActionState(
    placeBidAction,
    initialState,
  );
  const required = minNextBid(auction);
  const [amount, setAmount] = useState(String(required));
  const [trackedRequired, setTrackedRequired] = useState(required);

  if (required !== trackedRequired) {
    setTrackedRequired(required);
    setAmount(String(required));
  }

  const ended = auction.status === "ended";
  const youAreHigh = Boolean(user) && viewerIsHighBidder;
  const showOutbidBanner =
    !ended &&
    Boolean(user) &&
    hasBids &&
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
        <div className="space-y-2 rounded-xl border border-line bg-surface px-4 py-3">
          <p className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-tight">
            Bidding closed
          </p>
          <p className="text-sm text-muted">
            {hasBids
              ? "This auction has ended. The high bidder wins."
              : "This auction ended with no bids."}
          </p>
        </div>
      ) : !user ? (
        <div className="space-y-3 rounded-xl border border-line bg-surface px-4 py-4">
          <p className="text-sm text-muted">
            Sign in to place a bid on this auction.
          </p>
          <Link
            href={`/signin?next=${encodeURIComponent(`/auctions/${auction.id}`)}`}
            className="inline-flex w-full items-center justify-center rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-[#1a1208] transition hover:bg-accent-soft"
          >
            Sign in to bid
          </Link>
        </div>
      ) : (
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="auctionId" value={auction.id} />

          <p className="text-sm text-muted">
            Bidding as{" "}
            <span className="font-medium text-foreground">{user.name}</span>
          </p>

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
        <div
          role="alert"
          className="rounded-xl border border-danger/35 bg-danger/10 px-4 py-3 text-sm text-red-100"
        >
          <p className="font-semibold tracking-tight">Bid rejected</p>
          <p className="mt-1 text-red-100/90">
            {state.error}
            {typeof state.minBid === "number"
              ? ` Minimum is ${formatBid(state.minBid)}.`
              : null}
          </p>
        </div>
      ) : null}

      {state.status === "success" ? (
        <div
          role="status"
          className="rounded-xl border border-success/35 bg-success/10 px-4 py-3 text-sm text-emerald-100"
        >
          <p className="font-semibold tracking-tight">You&apos;re high bidder</p>
          <p className="mt-1 text-emerald-100/90">
            Bid placed at {formatBid(state.amount)}. Watch the countdown — you
            can be outbid until the end.
          </p>
        </div>
      ) : null}

      {showOutbidBanner ? (
        <div
          role="status"
          className="animate-urgency rounded-xl border border-accent/50 bg-accent/15 px-4 py-3 text-sm text-accent-soft"
        >
          <p className="font-semibold tracking-tight text-accent">Outbid</p>
          <p className="mt-1">
            Someone else leads. Raise to at least {formatBid(required)} to take
            the lead again.
          </p>
        </div>
      ) : null}

      {!ended && youAreHigh && state.status !== "success" ? (
        <div
          role="status"
          className="rounded-xl border border-success/35 bg-success/10 px-4 py-3 text-sm text-emerald-100"
        >
          <p className="font-semibold tracking-tight">You hold the high bid</p>
          <p className="mt-1 text-emerald-100/90">
            Stay signed in and watch the clock — another bid can still pass you.
          </p>
        </div>
      ) : null}
    </div>
  );
}
