export type AuctionStatus = "active" | "ended";

export type UserRole = "buyer" | "seller";

export type Auction = {
  id: string;
  year: number;
  make: string;
  model: string;
  mileage: number;
  transmission: string;
  location: string;
  description: string;
  images: string[];
  startingBid: number;
  currentBid: number;
  minIncrement: number;
  endsAt: string;
  status: AuctionStatus;
  createdAt: string;
};

export type Bid = {
  id: string;
  auctionId: string;
  bidderName: string;
  bidderEmail: string;
  amount: number;
  createdAt: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
};

export type AuthUser = User & {
  role: UserRole;
};

export type AuctionFilters = {
  q?: string;
  make?: string;
  yearMin?: number;
  yearMax?: number;
  sort?: "ending" | "newest" | "highest";
};

export type PlaceBidInput = {
  auctionId: string;
  amount: number;
  bidderName: string;
  bidderEmail: string;
};

export type PlaceBidResult =
  | {
      ok: true;
      auction: Auction;
      bid: Bid;
      outbid: boolean;
    }
  | {
      ok: false;
      error: string;
      minBid?: number;
      currentBid?: number;
    };
