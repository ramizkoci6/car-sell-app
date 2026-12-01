"use client";

import { useEffect, useState } from "react";
import { Countdown } from "@/components/countdown";
import { getUrgencyLevel, type UrgencyLevel } from "@/lib/format";
import type { AuctionStatus } from "@/lib/types";

export function AuctionUrgency({
  endsAt,
  status,
}: {
  endsAt: string;
  status: AuctionStatus;
}) {
  const [urgency, setUrgency] = useState<UrgencyLevel>(() =>
    getUrgencyLevel(endsAt, status),
  );

  useEffect(() => {
    const update = () => setUrgency(getUrgencyLevel(endsAt, status));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [endsAt, status]);

  const className =
    urgency === "ended"
      ? "text-muted"
      : urgency === "critical"
        ? "text-accent"
        : urgency === "soon"
          ? "text-accent-soft"
          : "text-foreground";

  return (
    <div>
      <p className="text-sm text-muted">
        {urgency === "ended"
          ? "Ended"
          : urgency === "critical"
            ? "Ending soon"
            : urgency === "soon"
              ? "Ends within 6 hours"
              : "Time left"}
      </p>
      <p
        className={`mt-1 font-[family-name:var(--font-display)] text-2xl font-bold ${className} ${
          urgency === "critical" ? "animate-pulse-soft" : ""
        }`}
      >
        <Countdown
          endsAt={endsAt}
          className={className}
          endedLabel="Auction ended"
        />
      </p>
    </div>
  );
}
