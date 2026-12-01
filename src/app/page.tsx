import { Suspense } from "react";
import { AuctionCard } from "@/components/auction-card";
import { AuctionFilters } from "@/components/auction-filters";
import { EmptyBrowseState } from "@/components/empty-state";
import { HomeHero } from "@/components/home-hero";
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
    <div className="relative flex flex-1 flex-col">
      <SiteHeader overlay />
      <HomeHero />

      <main
        id="auctions"
        className="mx-auto w-full max-w-6xl flex-1 scroll-mt-8 px-6 pb-16 pt-10"
      >
        <section className="animate-rise space-y-8">
          <div className="max-w-2xl">
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl">
              Ending soon
            </h2>
            <p className="mt-3 text-muted">
              Search and filter the live board — urgency badges mark auctions
              under six hours.
            </p>
          </div>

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

  const heading =
    filters.sort === "highest"
      ? "Highest bids"
      : filters.sort === "newest"
        ? "Newest listings"
        : "Live board";

  return (
    <>
      <AuctionFilters makes={makes} />

      <div className="flex items-end justify-between gap-4">
        <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
          {heading}
        </h3>
        <span className="text-sm text-muted">
          {auctions.length} auction{auctions.length === 1 ? "" : "s"}
        </span>
      </div>

      {auctions.length === 0 ? (
        <EmptyBrowseState />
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
