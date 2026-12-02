import { headers } from "next/headers";

type Bucket = { count: number; resetAt: number };

declare global {
  var __carbidRateLimit: Map<string, Bucket> | undefined;
}

function store(): Map<string, Bucket> {
  if (!global.__carbidRateLimit) {
    global.__carbidRateLimit = new Map();
  }
  return global.__carbidRateLimit;
}

export type RateLimitResult =
  | { ok: true }
  | { ok: false; retryAfterSec: number };

/** Simple in-memory fixed window limiter (per process). */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const buckets = store();
  const entry = buckets.get(key);

  if (!entry || entry.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }

  if (entry.count >= limit) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  entry.count += 1;
  return { ok: true };
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || h.get("cf-connecting-ip") || "unknown";
}

export async function limitClient(
  prefix: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const ip = await clientIp();
  return rateLimit(`${prefix}:${ip}`, limit, windowMs);
}
