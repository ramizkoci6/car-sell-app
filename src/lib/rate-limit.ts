import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";

type Bucket = { count: number; resetAt: number };

declare global {
  var __carbidRateLimit: Map<string, Bucket> | undefined;
}

const RL_COOKIE = "carbid_rl";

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

/**
 * Trustworthy client identity for rate limits: prefer a server-minted httpOnly
 * cookie (not spoofable IP headers). Cookie write failures must never break auth.
 * Counters are in-process — for multi-instance hosts, prefer edge rate limiting.
 */
export async function clientIdentity(userId?: string | null): Promise<string> {
  let token: string | undefined;

  try {
    const jar = await cookies();
    const existing = jar.get(RL_COOKIE)?.value;
    if (existing && /^[a-f0-9]{32}$/i.test(existing)) {
      token = existing;
    } else {
      token = randomBytes(16).toString("hex");
      try {
        jar.set(RL_COOKIE, token, {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 60 * 60 * 24 * 30,
        });
      } catch {
        // Setting cookies can fail in some runtimes; keep a request-local id.
      }
    }
  } catch {
    token = randomBytes(16).toString("hex");
  }

  return userId ? `${token}:u:${userId}` : token!;
}

export async function limitClient(
  prefix: string,
  limit: number,
  windowMs: number,
  userId?: string | null,
): Promise<RateLimitResult> {
  const identity = await clientIdentity(userId);
  return rateLimit(`${prefix}:${identity}`, limit, windowMs);
}
