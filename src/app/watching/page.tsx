import { Suspense } from "react";
import { AuctionCard } from "@/components/auction-card";
import { EmptyWatchingState } from "@/components/empty-state";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { listWatchedAuctions } from "@/lib/watchlist";

export default function WatchingPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-16 pt-4">
        <section className="animate-rise border-b border-line pb-10">
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-accent">
            Saved auctions
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight sm:text-5xl">
            Watching
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
            Auctions you starred, with current bid and time left.
          </p>
        </section>

        <section className="animate-rise-delay pt-8">
          <Suspense
            fallback={
              <div className="h-40 animate-pulse rounded-2xl border border-line bg-surface/50" />
            }
          >
            <WatchingGrid />
          </Suspense>
        </section>
      </main>
    </div>
  );
}

async function WatchingGrid() {
  const user = await getCurrentUser();

  if (!user) {
    return <EmptyWatchingState signedIn={false} />;
  }

  const auctions = await listWatchedAuctions(user.id);

  if (auctions.length === 0) {
    return <EmptyWatchingState signedIn />;
  }

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
          Your watchlist
        </h2>
        <span className="text-sm text-muted">
          {auctions.length} watched
        </span>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {auctions.map((auction) => (
          <AuctionCard key={auction.id} auction={auction} />
        ))}
      </ul>
    </>
  );
}
