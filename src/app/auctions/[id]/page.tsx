import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  PLACEHOLDER_AUCTIONS,
  formatBid,
  getAuction,
} from "@/lib/auctions";

export function generateStaticParams() {
  return PLACEHOLDER_AUCTIONS.map((auction) => ({ id: auction.id }));
}

export default function AuctionDetailPage({
  params,
}: PageProps<"/auctions/[id]">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-6">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-foreground transition-colors hover:text-accent"
        >
          CarBid
        </Link>
        <Link href="/" className="text-sm text-muted hover:text-foreground">
          ← All auctions
        </Link>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 pb-16">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-line bg-surface p-8 text-muted">
              Loading auction…
            </div>
          }
        >
          <AuctionDetail params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function AuctionDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auction = getAuction(id);

  if (!auction) {
    notFound();
  }

  return (
    <div className="animate-rise overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="relative aspect-[21/9] bg-[linear-gradient(145deg,#2a3544_0%,#151b23_55%,#1f2a38_100%)]">
        <div className="absolute inset-0 opacity-45 [background-image:radial-gradient(circle_at_25%_30%,rgba(232,165,75,0.35),transparent_45%),radial-gradient(circle_at_75%_70%,rgba(120,160,200,0.25),transparent_40%)]" />
        <div className="absolute bottom-4 left-4 rounded-md bg-black/45 px-3 py-1.5 text-sm font-medium backdrop-blur-sm">
          Ends in {auction.endsIn}
        </div>
      </div>

      <div className="space-y-6 p-6 sm:p-8">
        <div>
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.16em] text-accent">
            Auction stub
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight sm:text-4xl">
            {auction.year} {auction.make} {auction.model}
          </h1>
          <p className="mt-3 text-muted">
            {auction.mileage} · {auction.location}
          </p>
        </div>

        <div className="grid gap-4 border-y border-line py-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted">Current bid</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold text-accent">
              {formatBid(auction.currentBid)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted">Place bid</p>
            <p className="mt-1 text-foreground">
              Coming soon — authenticated bidding is out of scope for this
              scaffold.
            </p>
          </div>
        </div>

        <p className="leading-relaxed text-muted">
          Detail page stub for route{" "}
          <code className="rounded bg-black/30 px-1.5 py-0.5 text-sm text-accent-soft">
            /auctions/{auction.id}
          </code>
          . Gallery, bid history, and live countdown land in later delivery
          steps.
        </p>
      </div>
    </div>
  );
}
