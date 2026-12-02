import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { placeBid } from "@/lib/bids";
import { formatBid } from "@/lib/format";
import { limitClient } from "@/lib/rate-limit";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Sign in to place a bid." },
      { status: 401 },
    );
  }

  const limited = await limitClient("bids:api", 30, 60_000, user.id);
  if (!limited.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many bid attempts. Try again in ${limited.retryAfterSec}s.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSec) },
      },
    );
  }

  const { id } = await context.params;

  let body: {
    amount?: number;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Expected JSON body." },
      { status: 400 },
    );
  }

  const result = await placeBid({
    auctionId: id,
    amount: Number(body.amount),
    bidderName: user.name,
    bidderEmail: user.email,
  });

  if (!result.ok) {
    const status = result.error === "Auction not found." ? 404 : 400;
    return NextResponse.json(
      {
        ok: false,
        error: result.error,
        minBid: result.minBid,
        currentBid: result.currentBid,
        minBidFormatted:
          typeof result.minBid === "number"
            ? formatBid(result.minBid)
            : undefined,
      },
      { status },
    );
  }

  return NextResponse.json({
    ok: true,
    outbid: result.outbid,
    bid: result.bid,
    auction: {
      id: result.auction.id,
      currentBid: result.auction.currentBid,
      currentBidFormatted: formatBid(result.auction.currentBid),
      endsAt: result.auction.endsAt,
      status: result.auction.status,
    },
  });
}
