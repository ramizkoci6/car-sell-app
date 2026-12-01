"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

type Props = {
  makes: string[];
};

export function AuctionFilters({ makes }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  // Local draft state for text fields; selects apply immediately.
  const [draftQ, setDraftQ] = useState(searchParams.get("q") ?? "");
  const [draftYearMin, setDraftYearMin] = useState(
    searchParams.get("yearMin") ?? "",
  );
  const [draftYearMax, setDraftYearMax] = useState(
    searchParams.get("yearMax") ?? "",
  );

  const make = searchParams.get("make") ?? "all";
  const sort = searchParams.get("sort") ?? "ending";
  const urlKey = searchParams.toString();

  // Remount-friendly sync: when URL changes from outside, prefer URL values.
  const [prevUrlKey, setPrevUrlKey] = useState(urlKey);
  if (urlKey !== prevUrlKey) {
    setPrevUrlKey(urlKey);
    setDraftQ(searchParams.get("q") ?? "");
    setDraftYearMin(searchParams.get("yearMin") ?? "");
    setDraftYearMax(searchParams.get("yearMax") ?? "");
  }

  function push(next: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(next)) {
      if (!value || value === "all") params.delete(key);
      else params.set(key, value);
    }
    startTransition(() => {
      const query = params.toString();
      router.push(query ? `/?${query}` : "/");
    });
  }

  return (
    <form
      className="grid gap-3 rounded-2xl border border-line bg-surface/70 p-4 sm:grid-cols-2 lg:grid-cols-6"
      onSubmit={(event) => {
        event.preventDefault();
        push({
          q: draftQ,
          make,
          yearMin: draftYearMin,
          yearMax: draftYearMax,
          sort,
        });
      }}
    >
      <label className="flex flex-col gap-1.5 lg:col-span-2">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Search
        </span>
        <input
          value={draftQ}
          onChange={(event) => setDraftQ(event.target.value)}
          placeholder="Make, model, location…"
          className="rounded-lg border border-line bg-background px-3 py-2 text-sm outline-none ring-accent/40 focus:ring-2"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Make
        </span>
        <select
          value={make}
          onChange={(event) => {
            push({
              q: draftQ,
              make: event.target.value,
              yearMin: draftYearMin,
              yearMax: draftYearMax,
              sort,
            });
          }}
          className="rounded-lg border border-line bg-background px-3 py-2 text-sm outline-none ring-accent/40 focus:ring-2"
        >
          <option value="all">All makes</option>
          {makes.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Year from
        </span>
        <input
          type="number"
          inputMode="numeric"
          value={draftYearMin}
          onChange={(event) => setDraftYearMin(event.target.value)}
          placeholder="1960"
          className="rounded-lg border border-line bg-background px-3 py-2 text-sm outline-none ring-accent/40 focus:ring-2"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Year to
        </span>
        <input
          type="number"
          inputMode="numeric"
          value={draftYearMax}
          onChange={(event) => setDraftYearMax(event.target.value)}
          placeholder="2020"
          className="rounded-lg border border-line bg-background px-3 py-2 text-sm outline-none ring-accent/40 focus:ring-2"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Sort
        </span>
        <select
          value={sort}
          onChange={(event) => {
            push({
              q: draftQ,
              make,
              yearMin: draftYearMin,
              yearMax: draftYearMax,
              sort: event.target.value,
            });
          }}
          className="rounded-lg border border-line bg-background px-3 py-2 text-sm outline-none ring-accent/40 focus:ring-2"
        >
          <option value="ending">Ending soon</option>
          <option value="newest">Newest</option>
          <option value="highest">Highest bid</option>
        </select>
      </label>

      <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-6">
        <button
          type="submit"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-[#1a1208] transition hover:bg-accent-soft"
        >
          {pending ? "Updating…" : "Apply filters"}
        </button>
        <button
          type="button"
          onClick={() => {
            setDraftQ("");
            setDraftYearMin("");
            setDraftYearMax("");
            startTransition(() => router.push("/"));
          }}
          className="rounded-lg border border-line px-4 py-2 text-sm text-muted transition hover:border-accent/40 hover:text-foreground"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
