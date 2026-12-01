"use client";

import { useEffect, useState } from "react";
import { Countdown } from "@/components/countdown";
import { getUrgencyLevel, type UrgencyLevel } from "@/lib/format";
import type { AuctionStatus } from "@/lib/types";

export function EndingBadge({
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

  if (urgency === "ended") {
    return (
      <div className="inline-flex rounded-md bg-black/55 px-2.5 py-1 text-xs font-medium text-muted backdrop-blur-sm">
        Ended
      </div>
    );
  }

  if (urgency === "critical") {
    return (
      <div className="animate-urgency inline-flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-1 text-xs font-semibold text-[#1a1208]">
        <span className="uppercase tracking-[0.08em]">Ending soon</span>
        <span aria-hidden>·</span>
        <Countdown endsAt={endsAt} />
      </div>
    );
  }

  if (urgency === "soon") {
    return (
      <div className="animate-pulse-soft inline-flex items-center gap-1.5 rounded-md bg-accent/90 px-2.5 py-1 text-xs font-semibold text-[#1a1208] backdrop-blur-sm">
        <span className="uppercase tracking-[0.08em]">Soon</span>
        <span aria-hidden>·</span>
        <Countdown endsAt={endsAt} /> left
      </div>
    );
  }

  return (
    <div className="inline-flex rounded-md bg-black/45 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
      <Countdown endsAt={endsAt} /> left
    </div>
  );
}
