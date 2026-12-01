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

## MVP scope (v1)

### In

1. **Browse auctions** — grid of active / ending-soon cars
2. **Search & filters** — make, year, bid range; sort by ending soon / newest / highest bid
3. **Auction detail** — gallery, specs, countdown, bid history, place bid
4. **Bidding** — authenticated bids with min increment; winner at end
5. **Watchlist** — star listings
6. **Accounts** — email/password (or magic link); buyer default, seller stub later
7. **Seed data** — demo auctions without real inventory
8. **Responsive web** — mobile-first listing + bid flow

### Out (v2+)

- Buy Now / payments
- Dealer tools, VIN decode, inspections
- Messaging / offers outside auction
- Native apps
- Escrow / title / shipping

## This scaffold

Ships delivery step 1 only:

- Next.js App Router + TypeScript + Tailwind + ESLint (pnpm)
- Home: **CarBid** brand + placeholder auction grid
- Stub route: `/auctions/[id]`
- No full bidding or auth yet

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Postgres planned for listings, bids, users (not wired yet)

## How to run

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
pnpm build   # production build
pnpm start   # serve production build
pnpm lint
```

## Product principles

- Auction detail is the hero surface (BaT-style), not a cluttered dashboard.
- Time pressure and bid state must always be obvious.
- Filters stay secondary to browsing.
- Demo must work end-to-end without payment rails.

## Next delivery steps

1. ~~Create GitHub repo + Next.js scaffold~~
2. Domain model + seed auctions
3. Browse + filters UI
4. Detail + bidding API
5. Auth + watchlist
6. Polish + publishable demo
