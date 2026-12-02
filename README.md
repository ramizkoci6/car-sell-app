# CarBid

Consumer car marketplace MVP focused on one loop: **browse live auctions and place bids**.

Repo: [`ramizkoci6/car-sell-app`](https://github.com/ramizkoci6/car-sell-app)

## Inspiration

| Product | What we borrow |
|---|---|
| **Bring a Trailer** | Auction-first detail: countdown, bid history, current bid, story-led listing |
| **Cars.com / Autotrader** | Search + filters, clean listing cards with hero photo + key specs |
| **eBay Motors** | Clear bid increments, outbid state, ending-soon urgency |
| **Facebook Marketplace** | Low-friction browse; save/watch for later |

## What’s in this app

- **SQLite data layer** (`data/carbid.sqlite`, auto-created) with `User`, `Auction`, `Bid`, and `Watch`
- **14 seeded demo auctions** (mix of ending-soon + active) with Unsplash photos
- **Brand-first home** — full-bleed hero, live board with search / make / year filters, sort (ending soon / newest / highest bid)
- **Auction detail** `/auctions/[id]` — gallery, specs, urgency countdown, bid history, place-bid form, watch star
- **Accounts** — email + password sign up / sign in / sign out (httpOnly session cookie, scrypt password hash)
- **Bidding** — requires sign-in; €50 minimum increment; rejects low bids; updates current bid; outbid messaging
- **Watchlist** — star/unstar from auction detail; **Watching** page lists saved auctions with current bid + time left
- **Bidding API** — `POST /api/auctions/[id]/bids` (session cookie required)

Currency is **EUR** throughout.

## Stack

- Next.js (App Router) + TypeScript + Tailwind (pnpm)
- SQLite via `better-sqlite3` (no Docker / Postgres required for local demo)

## How to run

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

The SQLite file is created and seeded automatically on first request if the auctions table is empty. Existing DBs are never wiped just because auctions ended — use `pnpm db:seed` for an intentional refresh. Existing DBs also migrate in place (`password_hash` / `role` on `users`, plus `watches`).

```bash
pnpm db:seed   # force re-seed with fresh end times (persona users have no login password)
pnpm build     # production build
pnpm start     # serve production build
pnpm lint
```

### Environment

| Variable | Required | Purpose |
|---|---|---|
| `CARBID_SESSION_SECRET` | Required in production / publish | Signs session cookies. Production fails closed if unset. Local/dev uses an ephemeral in-memory secret when unset (not a fixed default). |
| `CARBID_DB_PATH` | Optional | Absolute or cwd-relative path to the SQLite file (default `data/carbid.sqlite`). Use when the app cwd is not writable. |

## Demo tips

### Browse + bid

1. Open home — hero + live board; several auctions should show **ending soon** (amber countdown / seconds under 1h).
2. Open **Ferrari 308** or **Porsche 911** for a short countdown + rich bid history.
3. **Sign up** (nav → **Sign up**) with your own email/password (min 10 chars, letter + number). Seed personas in bid history are not login accounts.
4. Place a bid at the suggested minimum (or higher).
5. Sign out, create a second account, and bid again to see **outbid** state.
6. Try a bid below the minimum — API and form both reject it.
7. Filters: search `Porsche`, make `BMW`, year `1980`–`1995`, sort **Highest bid**.

### Auth + watchlist

1. **Sign up** at `/signup` with a new email/password (min 10 chars, letter + number). Seeded persona emails cannot be claimed or signed into.
2. On an auction detail page, click **Watch** — the button turns into **Watching**.
3. Open **Watching** in the nav — starred auctions appear with current bid + time left.
4. Click **Watching** again on the detail page to unstar; the Watching list updates.
5. Sign out — bidding and watch toggles require sign-in again.

Seeded bid-history personas (not sign-in accounts): Alex Rivera, Mira Chen, Jonas Keller, Sofia Rossi, Demo Bidder.

### Bid API example

Sign in via the browser first (so the session cookie is set), or use curl with a cookie jar after posting the sign-in form. Body only needs the amount:

```bash
curl -s -X POST http://localhost:3000/api/auctions/porsche-911-carrera/bids \
  -H 'content-type: application/json' \
  -H "cookie: carbid_session=<your-session-cookie>" \
  -d '{"amount":69000}'
```

Unauthenticated requests return `401`.

## Cursor publish-app notes

This demo is meant to be publishable with Cursor **publish-app**. Before publishing:

1. **Native module** — `better-sqlite3` must compile for the publish runtime (Node native addon). Prefer a Node host that can build/install native deps; pure edge/serverless without native FS may not work.
2. **Writable SQLite path** — the app prefers `data/carbid.sqlite` under the process cwd, then automatically falls back to `/tmp/carbid.sqlite` (and `os.tmpdir()`) when the project tree is not writable. Override with `CARBID_DB_PATH` if needed. Note: `/tmp` storage is ephemeral — seed reloads only when the DB file is gone or empty, not when auctions merely end.
3. **Session secret** — set `CARBID_SESSION_SECRET` to a long random string (required for publish/production; the app throws if it is missing). Bind it via Cursor app secrets if available; do not commit a production secret.
4. **No other secrets required** — Unsplash image URLs are public; create your own account to bid (no shared demo password ships in source).
5. **Outbound images** — listing photos load from `images.unsplash.com` (already allowlisted in `next.config.ts`).
6. **Rate limits** — auth and bidding use a server-minted httpOnly cookie identity (not client IP headers). Counters are in-process; for multi-instance production, add edge rate limiting in front of the app.

Publish from the repo root after `pnpm build` succeeds locally.

## Product principles

- Auction detail is the hero surface (BaT-style), not a cluttered dashboard.
- Time pressure and bid state must always be obvious.
- Filters stay secondary to browsing.
- Demo must work end-to-end without payment rails.

## Delivery status

1. ~~Create GitHub repo + Next.js scaffold~~
2. ~~Domain model + seed auctions~~
3. ~~Browse + filters UI~~
4. ~~Detail + bidding API~~
5. ~~Auth + watchlist~~
6. ~~Polish + publishable demo~~
