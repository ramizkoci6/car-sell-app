import Link from "next/link";
import { PLACEHOLDER_AUCTIONS, formatBid } from "@/lib/auctions";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <p className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-foreground">
          CarBid
        </p>
        <p className="text-sm text-muted">Browse · Bid · Watch</p>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-16">
        <section className="animate-rise border-b border-line pb-12 pt-6">
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-accent">
            Live auctions
          </p>
          <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-5xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-6xl">
            CarBid
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            Browse ending-soon cars and place bids. Placeholder grid for the
            browse + bid MVP — auth and live bidding come next.
          </p>
        </section>

        <section className="animate-rise-delay pt-10">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
              Ending soon
            </h2>
            <span className="animate-pulse-soft text-sm text-accent">
              Demo inventory
            </span>
          </div>

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PLACEHOLDER_AUCTIONS.map((auction) => (
              <li key={auction.id}>
                <Link
                  href={`/auctions/${auction.id}`}
                  className="group block overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-surface-hover"
                >
                  <div className="relative aspect-[16/10] bg-[linear-gradient(145deg,#2a3544_0%,#151b23_55%,#1f2a38_100%)]">
                    <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_30%_20%,rgba(232,165,75,0.35),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(120,160,200,0.25),transparent_40%)]" />
                    <div className="absolute bottom-3 left-3 rounded-md bg-black/45 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
                      {auction.endsIn} left
                    </div>
                  </div>
                  <div className="space-y-2 p-4">
                    <h3 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight transition-colors group-hover:text-accent-soft">
                      {auction.year} {auction.make} {auction.model}
                    </h3>
                    <p className="text-sm text-muted">
                      {auction.mileage} · {auction.location}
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
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-line px-6 py-6 text-center text-sm text-muted">
        CarBid scaffold · Next.js App Router · browse + bid MVP
      </footer>
    </div>
  );
}
