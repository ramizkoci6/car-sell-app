import { formatBid } from "@/lib/format";
import type { Bid } from "@/lib/types";

export function BidHistory({ bids }: { bids: Bid[] }) {
  if (bids.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-background/40 px-4 py-8 text-center">
        <p className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-tight">
          No bids yet
        </p>
        <p className="mt-2 text-sm text-muted">
          Be the first — place at least the starting bid plus the minimum
          increment.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
      {bids.map((bid, index) => (
        <li
          key={bid.id}
          className="flex items-center justify-between gap-4 bg-background/30 px-4 py-3"
        >
          <div>
            <p className="font-medium text-foreground">
              {bid.bidderName}
              {index === 0 ? (
                <span className="ml-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent">
                  High bid
                </span>
              ) : null}
            </p>
            <p className="text-xs text-muted">
              {new Date(bid.createdAt).toLocaleString("en-GB", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>
          <p className="font-[family-name:var(--font-display)] text-lg font-bold text-accent">
            {formatBid(bid.amount)}
          </p>
        </li>
      ))}
    </ul>
  );
}
