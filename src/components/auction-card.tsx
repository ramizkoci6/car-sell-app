import Image from "next/image";
import Link from "next/link";
import { EndingBadge } from "@/components/ending-badge";
import { formatBid, formatMileage, titleFor } from "@/lib/format";
import type { Auction } from "@/lib/types";

export function AuctionCard({ auction }: { auction: Auction }) {
  return (
    <li>
      <Link
        href={`/auctions/${auction.id}`}
        className="group block overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-surface-hover"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[#1a222c]">
          <Image
            src={auction.images[0]}
            alt={titleFor(auction)}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-3 pt-10">
            <EndingBadge endsAt={auction.endsAt} status={auction.status} />
          </div>
        </div>
        <div className="space-y-2 p-4">
          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight transition-colors group-hover:text-accent-soft">
            {titleFor(auction)}
          </h3>
          <p className="text-sm text-muted">
            {formatMileage(auction.mileage)} · {auction.location}
          </p>
          <p className="text-sm">
            <span className="text-muted">Current bid </span>
            <span className="font-semibold text-accent">
              {formatBid(auction.currentBid)}
            </span>
          </p>
        </div>
      </Link>
    </li>
  );
}
