"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  toggleWatchAction,
  type WatchActionState,
} from "@/app/actions/watch";

const initialState: WatchActionState = { status: "idle" };

export function WatchButton({
  auctionId,
  initialWatching,
  signedIn,
  returnTo,
}: {
  auctionId: string;
  initialWatching: boolean;
  signedIn: boolean;
  returnTo: string;
}) {
  const [state, formAction, pending] = useActionState(
    toggleWatchAction,
    initialState,
  );

  const watching =
    state.status === "success" ? state.watching : initialWatching;

  if (!signedIn) {
    return (
      <Link
        href={`/signin?next=${encodeURIComponent(returnTo)}`}
        className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-muted transition hover:border-accent/40 hover:text-accent-soft"
      >
        <StarIcon filled={false} />
        Watch
      </Link>
    );
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="auctionId" value={auctionId} />
      <button
        type="submit"
        disabled={pending}
        aria-pressed={watching}
        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition disabled:opacity-60 ${
          watching
            ? "border-accent/45 bg-accent/10 text-accent-soft"
            : "border-line text-muted hover:border-accent/40 hover:text-accent-soft"
        }`}
      >
        <StarIcon filled={watching} />
        {pending ? "Saving…" : watching ? "Watching" : "Watch"}
      </button>
      {state.status === "error" ? (
        <p className="mt-2 text-xs text-red-200">{state.error}</p>
      ) : null}
    </form>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3.6l2.4 4.86 5.36.78-3.88 3.78.92 5.34L12 15.9l-4.8 2.46.92-5.34-3.88-3.78 5.36-.78L12 3.6z"
      />
    </svg>
  );
}
