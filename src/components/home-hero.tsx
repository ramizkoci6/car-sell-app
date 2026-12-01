import Image from "next/image";
import Link from "next/link";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2400&q=80";

export function HomeHero() {
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden border-b border-line">
      <Image
        src={HERO_IMAGE}
        alt=""
        fill
        priority
        sizes="100vw"
        className="animate-hero-pan object-cover"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(105deg,rgba(10,14,18,0.92)_8%,rgba(10,14,18,0.72)_42%,rgba(10,14,18,0.35)_70%,rgba(10,14,18,0.55)_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(216,140,58,0.18),transparent_55%)]"
      />

      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col justify-end px-6 pb-16 pt-28 sm:pb-24">
        <p className="animate-rise mb-4 text-sm font-medium uppercase tracking-[0.22em] text-accent">
          Live car auctions
        </p>
        <h1 className="animate-rise font-[family-name:var(--font-display)] text-6xl font-extrabold leading-[0.95] tracking-tight text-foreground sm:text-7xl md:text-8xl">
          CarBid
        </h1>
        <p className="animate-rise-delay mt-5 max-w-md text-lg leading-relaxed text-foreground/85 sm:text-xl">
          Browse ending-soon classics and place bids before the clock runs out.
        </p>
        <div className="animate-rise-late mt-8 flex flex-wrap items-center gap-3">
          <a
            href="#auctions"
            className="inline-flex rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-[#1a1208] transition hover:bg-accent-soft"
          >
            Browse auctions
          </a>
          <Link
            href="/signin"
            className="inline-flex rounded-lg border border-line/80 bg-background/25 px-5 py-3 text-sm font-medium text-foreground backdrop-blur-sm transition hover:border-accent/45 hover:text-accent-soft"
          >
            Sign in to bid
          </Link>
        </div>
      </div>
    </section>
  );
}
