import { Suspense } from "react";
import { SignInForm } from "@/components/auth-form";
import { SiteHeader } from "@/components/site-header";

type SignInPageProps = PageProps<"/signin">;

export default function SignInPage({ searchParams }: SignInPageProps) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-16 pt-4">
        <section className="animate-rise space-y-3 border-b border-line pb-8">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-accent">
            Account
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight">
            Sign in
          </h1>
          <p className="text-muted">
            Sign in with the email and password you created to bid and watch
            auctions. Seeded bid-history names are not login accounts.
          </p>
        </section>

        <div className="animate-rise-delay mt-8 rounded-2xl border border-line bg-surface/60 p-5">
          <Suspense
            fallback={
              <div className="h-48 animate-pulse rounded-xl bg-background/40" />
            }
          >
            <SignInWithNext searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

async function SignInWithNext({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = params.next;
  const next = Array.isArray(raw) ? raw[0] : raw;
  const safeNext =
    next &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.includes("\\") &&
    !next.includes("://")
      ? next
      : "/";

  return <SignInForm next={safeNext} />;
}
