import { Suspense } from "react";
import { AuctionCard } from "@/components/auction-card";
import { AuctionFilters } from "@/components/auction-filters";
import { SiteHeader } from "@/components/site-header";
import { listAuctions, listMakes } from "@/lib/auctions";
import type { AuctionFilters as Filters } from "@/lib/types";

type HomeProps = PageProps<"/">;

function parseFilters(
  searchParams: Record<string, string | string[] | undefined>,
): Filters {
  const read = (key: string) => {
    const value = searchParams[key];
    return Array.isArray(value) ? value[0] : value;
  };

  const yearMinRaw = read("yearMin");
  const yearMaxRaw = read("yearMax");
  const sortRaw = read("sort");

  return {
    q: read("q") || undefined,
    make: read("make") || undefined,
    yearMin: yearMinRaw ? Number(yearMinRaw) : undefined,
    yearMax: yearMaxRaw ? Number(yearMaxRaw) : undefined,
    sort:
      sortRaw === "newest" || sortRaw === "highest" || sortRaw === "ending"
        ? sortRaw
        : "ending",
  };
}

export default function Home({ searchParams }: HomeProps) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-16">
        <section className="animate-rise border-b border-line pb-10 pt-4">
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-accent">
            Live auctions
          </p>
          <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-5xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-6xl">
            CarBid
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            Browse ending-soon classics and place bids in euros. Clean listing
            cards, a live countdown, and a €50 minimum increment.
          </p>
        </section>

        <section className="animate-rise-delay space-y-8 pt-8">
          <Suspense
            fallback={
              <div className="h-40 animate-pulse rounded-2xl border border-line bg-surface/50" />
            }
          >
            <FiltersAndGrid searchParams={searchParams} />
          </Suspense>
        </section>
      </main>

      <footer className="border-t border-line px-6 py-6 text-center text-sm text-muted">
        CarBid · browse, bid, watch · SQLite demo seed
      </footer>
    </div>
  );
}

async function FiltersAndGrid({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = parseFilters(params);
  const [auctions, makes] = await Promise.all([
    listAuctions(filters),
    listMakes(),
  ]);

  return (
    <>
      <AuctionFilters makes={makes} />

      <div className="flex items-end justify-between gap-4">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
          {filters.sort === "highest"
            ? "Highest bids"
            : filters.sort === "newest"
              ? "Newest listings"
              : "Ending soon"}
        </h2>
        <span className="text-sm text-muted">
          {auctions.length} auction{auctions.length === 1 ? "" : "s"}
        </span>
      </div>

      {auctions.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface px-5 py-10 text-center text-muted">
          No auctions match those filters. Reset and try again.
        </p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {auctions.map((auction) => (
            <AuctionCard key={auction.id} auction={auction} />
          ))}
        </ul>
      )}
    </>
  );
}
