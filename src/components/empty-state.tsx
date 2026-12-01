import Link from "next/link";
import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-dashed border-line bg-surface/40 px-6 py-14 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(216,140,58,0.12),transparent_55%)]"
      />
      <div className="relative mx-auto max-w-md space-y-3">
        <h3 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-muted">{description}</p>
        {action ? <div className="pt-3">{action}</div> : null}
      </div>
    </div>
  );
}

export function EmptyBrowseState() {
  return (
    <EmptyState
      title="No auctions match"
      description="Try clearing search or filters — ending-soon listings are waiting on the full board."
      action={
        <Link
          href="/"
          className="inline-flex rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-[#1a1208] transition hover:bg-accent-soft"
        >
          Reset filters
        </Link>
      }
    />
  );
}

export function EmptyWatchingState({ signedIn }: { signedIn: boolean }) {
  if (!signedIn) {
    return (
      <EmptyState
        title="Sign in to watch"
        description="Save auctions you care about and jump back when the countdown gets tight."
        action={
          <Link
            href="/signin?next=/watching"
            className="inline-flex rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-[#1a1208] transition hover:bg-accent-soft"
          >
            Sign in
          </Link>
        }
      />
    );
  }

  return (
    <EmptyState
      title="Nothing on your watchlist"
      description="Open a listing and tap Watch to keep tabs on current bid and time left."
      action={
        <Link
          href="/#auctions"
          className="inline-flex text-sm font-medium text-accent-soft transition hover:text-accent"
        >
          Browse auctions →
        </Link>
      }
    />
  );
}
