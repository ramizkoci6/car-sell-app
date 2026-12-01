import Link from "next/link";
import { Suspense } from "react";
import { signOutAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";

function NavSkeleton() {
  return (
    <div className="flex items-center gap-4 text-sm text-muted">
      <span className="h-4 w-14 animate-pulse rounded bg-surface" />
      <span className="h-4 w-16 animate-pulse rounded bg-surface" />
      <span className="h-4 w-14 animate-pulse rounded bg-surface" />
    </div>
  );
}

async function SiteNav() {
  const user = await getCurrentUser();

  return (
    <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm text-muted">
      <Link href="/" className="transition-colors hover:text-foreground">
        Auctions
      </Link>
      <Link
        href="/watching"
        className="transition-colors hover:text-foreground"
      >
        Watching
      </Link>
      {user ? (
        <>
          <span className="hidden text-foreground/80 sm:inline">
            {user.name}
          </span>
          <form action={signOutAction}>
            <button
              type="submit"
              className="transition-colors hover:text-foreground"
            >
              Sign out
            </button>
          </form>
        </>
      ) : (
        <Link
          href="/signin"
          className="rounded-lg border border-line px-3 py-1.5 text-foreground transition-colors hover:border-accent/50 hover:text-accent-soft"
        >
          Sign in
        </Link>
      )}
    </nav>
  );
}

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-6">
      <Link
        href="/"
        className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-foreground transition-colors hover:text-accent"
      >
        CarBid
      </Link>
      <Suspense fallback={<NavSkeleton />}>
        <SiteNav />
      </Suspense>
    </header>
  );
}
