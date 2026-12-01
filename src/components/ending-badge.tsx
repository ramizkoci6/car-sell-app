"use client";

import { useEffect, useState } from "react";
import { Countdown } from "@/components/countdown";
import type { AuctionStatus } from "@/lib/types";

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

export function EndingBadge({
  endsAt,
  status,
}: {
  endsAt: string;
  status: AuctionStatus;
}) {
  const [endingSoon, setEndingSoon] = useState(false);

  useEffect(() => {
    const update = () => {
      setEndingSoon(
        status === "active" && Date.parse(endsAt) - Date.now() < SIX_HOURS_MS,
      );
    };
    update();
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, [endsAt, status]);

  if (status === "ended") {
    return (
      <div className="inline-flex rounded-md bg-black/50 px-2.5 py-1 text-xs font-medium text-muted backdrop-blur-sm">
        Ended
      </div>
    );
  }

  return (
    <div
      className={`inline-flex rounded-md px-2.5 py-1 text-xs font-medium backdrop-blur-sm ${
        endingSoon
          ? "animate-pulse-soft bg-accent/90 text-[#1a1208]"
          : "bg-black/45 text-foreground"
      }`}
    >
      <Countdown endsAt={endsAt} /> left
    </div>
  );
}
