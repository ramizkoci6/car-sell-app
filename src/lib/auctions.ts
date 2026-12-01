export type Auction = {
  id: string;
  year: number;
  make: string;
  model: string;
  currentBid: number;
  endsIn: string;
  location: string;
  mileage: string;
};

export const PLACEHOLDER_AUCTIONS: Auction[] = [
  {
    id: "porsche-911-carrera",
    year: 1991,
    make: "Porsche",
    model: "911 Carrera 2",
    currentBid: 68500,
    endsIn: "2h 14m",
    location: "Munich, DE",
    mileage: "98,400 mi",
  },
  {
    id: "bmw-e30-m3",
    year: 1989,
    make: "BMW",
    model: "M3 E30",
    currentBid: 74200,
    endsIn: "5h 02m",
    location: "Milan, IT",
    mileage: "112,000 mi",
  },
  {
    id: "mercedes-190e",
    year: 1992,
    make: "Mercedes-Benz",
    model: "190E 2.5-16",
    currentBid: 31800,
    endsIn: "1d 3h",
    location: "Zurich, CH",
    mileage: "141,200 mi",
  },
  {
    id: "alfa-spider",
    year: 1974,
    make: "Alfa Romeo",
    model: "Spider Veloce",
    currentBid: 22400,
    endsIn: "1d 9h",
    location: "Nice, FR",
    mileage: "76,800 mi",
  },
  {
    id: "jaguar-e-type",
    year: 1967,
    make: "Jaguar",
    model: "E-Type Series 1.5",
    currentBid: 119000,
    endsIn: "2d 1h",
    location: "London, UK",
    mileage: "54,100 mi",
  },
  {
    id: "lancia-delta",
    year: 1993,
    make: "Lancia",
    model: "Delta HF Integrale",
    currentBid: 89100,
    endsIn: "3d 6h",
    location: "Turin, IT",
    mileage: "87,600 mi",
  },
];

export function formatBid(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getAuction(id: string): Auction | undefined {
  return PLACEHOLDER_AUCTIONS.find((auction) => auction.id === id);
}
