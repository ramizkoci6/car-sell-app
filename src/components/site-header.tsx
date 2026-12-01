import Link from "next/link";

export function SiteHeader({
  right = "Browse · Bid",
}: {
  right?: React.ReactNode;
}) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
      <Link
        href="/"
        className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-foreground transition-colors hover:text-accent"
      >
        CarBid
      </Link>
      <div className="text-sm text-muted">{right}</div>
    </header>
  );
}
