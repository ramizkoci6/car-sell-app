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

## What’s in this PR / app

- **SQLite data layer** (`data/carbid.sqlite`, auto-created) with `User`, `Auction`, and `Bid`
- **14 seeded demo auctions** (mix of ending-soon + active) with Unsplash photos
- **Home browse** — photo cards, search, make / year filters, sort (ending soon / newest / highest bid)
- **Auction detail** `/auctions/[id]` — gallery, specs, live countdown, bid history, place-bid form
- **Bidding** — €50 minimum increment; rejects low bids; updates current bid; outbid messaging
- **Lightweight identity** — name + email on each bid (full accounts later)
- **Bidding API** — `POST /api/auctions/[id]/bids`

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

The SQLite file is created and seeded automatically on first request if missing (or if every auction has already ended).

```bash
pnpm db:seed   # force re-seed with fresh end times
pnpm build     # production build
pnpm start     # serve production build
pnpm lint
```

## Demo tips

1. Open home — several auctions should show **ending soon** (amber countdown).
2. Open **Ferrari 308** or **Porsche 911** for a short countdown + rich bid history.
3. Place a bid as `Demo Bidder` / `demo@carbid.local` at the suggested minimum (or higher).
4. Open the same auction in another profile (or change email) and bid again to see **outbid** state.
5. Try a bid below the minimum — API and form both reject it.
6. Filters: search `Porsche`, make `BMW`, year `1980`–`1995`, sort **Highest bid**.

### Bid API example

```bash
curl -s -X POST http://localhost:3000/api/auctions/porsche-911-carrera/bids \
  -H 'content-type: application/json' \
  -d '{"amount":69000,"bidderName":"Demo Bidder","bidderEmail":"demo@carbid.local"}'
```

## Product principles

- Auction detail is the hero surface (BaT-style), not a cluttered dashboard.
- Time pressure and bid state must always be obvious.
- Filters stay secondary to browsing.
- Demo must work end-to-end without payment rails.

## Next delivery steps

1. ~~Create GitHub repo + Next.js scaffold~~
2. ~~Domain model + seed auctions~~
3. ~~Browse + filters UI~~
4. ~~Detail + bidding API~~
5. Auth + watchlist
6. Polish + publishable demo
