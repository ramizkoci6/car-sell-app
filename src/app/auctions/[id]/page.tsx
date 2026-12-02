import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AuctionUrgency } from "@/components/auction-urgency";
import { BidForm } from "@/components/bid-form";
import { BidHistory } from "@/components/bid-history";
import { Gallery } from "@/components/gallery";
import { SiteHeader } from "@/components/site-header";
import { WatchButton } from "@/components/watch-button";
import { getCurrentUser } from "@/lib/auth";
import {
  formatBid,
  formatMileage,
  getAuction,
  getHighBid,
  listAuctionIds,
  listBids,
  titleFor,
} from "@/lib/auctions";
import { isWatching } from "@/lib/watchlist";

export async function generateStaticParams() {
  const ids = await listAuctionIds();
  return ids.map((id) => ({ id }));
}

export default function AuctionDetailPage({
  params,
}: PageProps<"/auctions/[id]">) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 pb-16 pt-4">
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
  const auction = await getAuction(id);

  if (!auction) {
    notFound();
  }

  const [bids, highBid, user] = await Promise.all([
    listBids(auction.id),
    getHighBid(auction.id),
    getCurrentUser(),
  ]);

  const watching = user
    ? await isWatching(user.id, auction.id)
    : false;

  return (
    <div className="space-y-8">
      <Link
        href="/#auctions"
        className="inline-flex text-sm text-muted transition hover:text-accent-soft"
      >
        ← All auctions
      </Link>

      <Gallery images={auction.images} alt={titleFor(auction)} />

      <div className="animate-rise space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-medium uppercase tracking-[0.16em] text-accent">
              {auction.status === "ended" ? "Ended auction" : "Live auction"}
            </p>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight sm:text-4xl">
              {titleFor(auction)}
            </h1>
            <p className="mt-3 text-muted">
              {formatMileage(auction.mileage)} · {auction.transmission} ·{" "}
              {auction.location}
            </p>
          </div>
          <WatchButton
            auctionId={auction.id}
            initialWatching={watching}
            signedIn={Boolean(user)}
            returnTo={`/auctions/${auction.id}`}
          />
        </div>

        <div className="grid gap-4 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-3">
          <div>
            <p className="text-sm text-muted">Current bid</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-accent">
              {formatBid(auction.currentBid)}
            </p>
          </div>
          <AuctionUrgency endsAt={auction.endsAt} status={auction.status} />
          <div>
            <p className="text-sm text-muted">Starting bid</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold">
              {formatBid(auction.startingBid)}
            </p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <section className="space-y-3">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                The story
              </h2>
              <p className="leading-relaxed text-muted">{auction.description}</p>
            </section>

            <section className="space-y-3">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                Specs
              </h2>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-line bg-background/30 px-3 py-3">
                  <dt className="text-muted">Year</dt>
                  <dd className="mt-1 font-medium">{auction.year}</dd>
                </div>
                <div className="rounded-xl border border-line bg-background/30 px-3 py-3">
                  <dt className="text-muted">Make / model</dt>
                  <dd className="mt-1 font-medium">
                    {auction.make} {auction.model}
                  </dd>
                </div>
                <div className="rounded-xl border border-line bg-background/30 px-3 py-3">
                  <dt className="text-muted">Mileage</dt>
                  <dd className="mt-1 font-medium">
                    {formatMileage(auction.mileage)}
                  </dd>
                </div>
                <div className="rounded-xl border border-line bg-background/30 px-3 py-3">
                  <dt className="text-muted">Transmission</dt>
                  <dd className="mt-1 font-medium">{auction.transmission}</dd>
                </div>
                <div className="col-span-2 rounded-xl border border-line bg-background/30 px-3 py-3">
                  <dt className="text-muted">Location</dt>
                  <dd className="mt-1 font-medium">{auction.location}</dd>
                </div>
              </dl>
            </section>

            <section className="space-y-3">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                Bid history
              </h2>
              <BidHistory bids={bids} />
            </section>
          </div>

          <aside className="lg:sticky lg:top-6 lg:self-start">
            <BidForm
              auction={auction}
              viewerIsHighBidder={
                Boolean(user) &&
                Boolean(highBid) &&
                highBid!.bidderEmail.toLowerCase() === user!.email.toLowerCase()
              }
              hasBids={Boolean(highBid)}
              user={user}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
