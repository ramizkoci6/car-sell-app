import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 pb-20 pt-10">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-accent">
          404
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight sm:text-5xl">
          Auction not found
        </h1>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">
          That listing may have moved, or the link is incomplete. Head back to
          live auctions and pick another car.
        </p>
        <div className="mt-8">
          <Link
            href="/#auctions"
            className="inline-flex rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-[#1a1208] transition hover:bg-accent-soft"
          >
            Browse auctions
          </Link>
        </div>
      </main>
    </div>
  );
}
