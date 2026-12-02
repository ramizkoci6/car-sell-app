import { Suspense } from "react";
import { SignUpForm } from "@/components/auth-form";
import { SiteHeader } from "@/components/site-header";

type SignUpPageProps = PageProps<"/signup">;

export default function SignUpPage({ searchParams }: SignUpPageProps) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-16 pt-4">
        <section className="animate-rise space-y-3 border-b border-line pb-8">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-accent">
            Account
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight">
            Create account
          </h1>
          <p className="text-muted">
            Email and password only — enough to bid and keep a watchlist.
          </p>
        </section>

        <div className="animate-rise-delay mt-8 rounded-2xl border border-line bg-surface/60 p-5">
          <Suspense
            fallback={
              <div className="h-56 animate-pulse rounded-xl bg-background/40" />
            }
          >
            <SignUpWithNext searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

async function SignUpWithNext({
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

  return <SignUpForm next={safeNext} />;
}
