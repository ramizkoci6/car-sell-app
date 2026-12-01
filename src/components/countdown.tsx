"use client";

import { useEffect, useState } from "react";
import { formatTimeLeft } from "@/lib/format";

export function Countdown({
  endsAt,
  className = "",
  endedLabel = "Auction ended",
}: {
  endsAt: string;
  className?: string;
  endedLabel?: string;
}) {
  const [label, setLabel] = useState(() => formatTimeLeft(endsAt));

  useEffect(() => {
    const tick = () => setLabel(formatTimeLeft(endsAt));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [endsAt]);

  const ended = label === "Ended";

  return (
    <span className={className} suppressHydrationWarning>
      {ended ? endedLabel : label}
    </span>
  );
}
