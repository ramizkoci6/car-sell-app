import { formatBid } from "@/lib/format";
import type { Bid } from "@/lib/types";

export function BidHistory({ bids }: { bids: Bid[] }) {
  if (bids.length === 0) {
    return (
      <p className="rounded-xl border border-line bg-background/40 px-4 py-6 text-sm text-muted">
        No bids yet — be the first.
      </p>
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
