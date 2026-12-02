import type { Auction, Bid, User } from "@/lib/types";

// Keep seed-data free of Node-only imports so format helpers can share constants.

export const MIN_INCREMENT = 50;
export const CURRENCY = "EUR" as const;

type SeedAuction = Omit<
  Auction,
  "currentBid" | "endsAt" | "status" | "createdAt" | "minIncrement"
> & {
  /** Hours from seed time until auction ends */
  endsInHours: number;
  /** Seed bids as offsets below the final current bid */
  seedBids?: Array<{
    userId: string;
    amount: number;
    hoursAgo: number;
  }>;
};

/**
 * Seed persona users (bid history names/emails). They are not sign-in accounts —
 * password hashes are never set from a shared/hardcoded secret.
 */
export const DEMO_USERS: User[] = [
  { id: "user-alex", name: "Alex Rivera", email: "alex@demo.carbid" },
  { id: "user-mira", name: "Mira Chen", email: "mira@demo.carbid" },
  { id: "user-jonas", name: "Jonas Keller", email: "jonas@demo.carbid" },
  { id: "user-sofia", name: "Sofia Rossi", email: "sofia@demo.carbid" },
  { id: "user-demo", name: "Demo Bidder", email: "demo@carbid.local" },
];

/**
 * 14 demo auctions. Relative end times keep ending-soon / active mix fresh on seed.
 * Images: Unsplash car photography (stable photo IDs).
 */
export const SEED_AUCTIONS: SeedAuction[] = [
  {
    id: "porsche-911-carrera",
    year: 1991,
    make: "Porsche",
    model: "911 Carrera 2",
    mileage: 98400,
    transmission: "5-speed manual",
    location: "Munich, DE",
    description:
      "Air-cooled Carrera 2 in Guards Red over black. Matching numbers, recent IMS-free rebuild history documented, and a sharp driver with honest patina. Comes with books, tools, and a clean DE title path.",
    images: [
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 52000,
    endsInHours: 2.25,
    seedBids: [
      { userId: "user-alex", amount: 54500, hoursAgo: 18 },
      { userId: "user-mira", amount: 62000, hoursAgo: 8 },
      { userId: "user-jonas", amount: 68500, hoursAgo: 1.5 },
    ],
  },
  {
    id: "bmw-e30-m3",
    year: 1989,
    make: "BMW",
    model: "M3 E30",
    mileage: 112000,
    transmission: "5-speed manual",
    location: "Milan, IT",
    description:
      "Henna Red E30 M3 with S14 character intact. Sort-1 ownership story, period-correct Recaros, and a chassis that still feels alive on a mountain road. European-spec headlights and original toolkit included.",
    images: [
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 58000,
    endsInHours: 4.5,
    seedBids: [
      { userId: "user-sofia", amount: 61000, hoursAgo: 30 },
      { userId: "user-alex", amount: 69000, hoursAgo: 12 },
      { userId: "user-mira", amount: 74200, hoursAgo: 3 },
    ],
  },
  {
    id: "mercedes-190e",
    year: 1992,
    make: "Mercedes-Benz",
    model: "190E 2.5-16",
    mileage: 141200,
    transmission: "5-speed manual",
    location: "Zurich, CH",
    description:
      "Cosworth-era 190E with the right stance and a sorted Cosworth 2.5. Fresh fluids, recent clutch, and a cabin that still smells like W201 seriousness. Ready for weekend canyon work.",
    images: [
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 24000,
    endsInHours: 8,
    seedBids: [
      { userId: "user-jonas", amount: 25500, hoursAgo: 40 },
      { userId: "user-sofia", amount: 31800, hoursAgo: 6 },
    ],
  },
  {
    id: "alfa-spider",
    year: 1974,
    make: "Alfa Romeo",
    model: "Spider Veloce",
    mileage: 76800,
    transmission: "5-speed manual",
    location: "Nice, FR",
    description:
      "Riviera-ready Spider with a recent soft top, sorted carburetion, and warm Italian chrome. Not concours — a car meant to be driven with the top down along the coast.",
    images: [
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 16000,
    endsInHours: 18,
    seedBids: [
      { userId: "user-mira", amount: 17800, hoursAgo: 20 },
      { userId: "user-alex", amount: 22400, hoursAgo: 5 },
    ],
  },
  {
    id: "jaguar-e-type",
    year: 1967,
    make: "Jaguar",
    model: "E-Type Series 1.5",
    mileage: 54100,
    transmission: "4-speed manual",
    location: "London, UK",
    description:
      "Opalescent Silver Blue Series 1.5 roadster with covered-light presence and a refreshed interior. Strong oil pressure, quiet rear end, and a long list of invoices from a Jaguar specialist.",
    images: [
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 95000,
    endsInHours: 28,
    seedBids: [
      { userId: "user-jonas", amount: 102000, hoursAgo: 48 },
      { userId: "user-sofia", amount: 119000, hoursAgo: 10 },
    ],
  },
  {
    id: "lancia-delta",
    year: 1993,
    make: "Lancia",
    model: "Delta HF Integrale",
    mileage: 87600,
    transmission: "5-speed manual",
    location: "Turin, IT",
    description:
      "Evoluzione-era Integrale energy in a well-kept road car. Turbo spool, box flares, and Recaro seats — the rally legend you can actually register and use.",
    images: [
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 72000,
    endsInHours: 36,
    seedBids: [
      { userId: "user-alex", amount: 78000, hoursAgo: 55 },
      { userId: "user-mira", amount: 89100, hoursAgo: 14 },
    ],
  },
  {
    id: "ferrari-308",
    year: 1982,
    make: "Ferrari",
    model: "308 GTSi",
    mileage: 42300,
    transmission: "5-speed manual",
    location: "Maranello, IT",
    description:
      "Rosso Corsa 308 with the open-gate shift and Pininfarina proportions that defined an era. Recent major service, correct wheels, and a clean Italian provenance file.",
    images: [
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 78000,
    endsInHours: 1.1,
    seedBids: [
      { userId: "user-sofia", amount: 82000, hoursAgo: 22 },
      { userId: "user-jonas", amount: 91000, hoursAgo: 4 },
      { userId: "user-alex", amount: 96500, hoursAgo: 0.8 },
    ],
  },
  {
    id: "toyota-supra",
    year: 1994,
    make: "Toyota",
    model: "Supra Twin Turbo",
    mileage: 67800,
    transmission: "6-speed manual",
    location: "Osaka, JP",
    description:
      "JDM Supra TT with a stock-appearing bay, documented boost history, and a chassis that still feels tight. Iconic 90s silhouette without the usual mystery mods.",
    images: [
      "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 64000,
    endsInHours: 12,
    seedBids: [
      { userId: "user-mira", amount: 70000, hoursAgo: 16 },
      { userId: "user-jonas", amount: 78500, hoursAgo: 2 },
    ],
  },
  {
    id: "ford-mustang",
    year: 1967,
    make: "Ford",
    model: "Mustang Fastback",
    mileage: 81200,
    transmission: "4-speed manual",
    location: "Austin, US",
    description:
      "S-code Fastback vibes with a refreshed interior and a healthy small-block. Period stripes, correct badging, and a car that photographs like a movie still.",
    images: [
      "https://images.unsplash.com/photo-1485291571150-772bcfc10da5?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 38000,
    endsInHours: 52,
    seedBids: [
      { userId: "user-alex", amount: 41000, hoursAgo: 60 },
      { userId: "user-sofia", amount: 47200, hoursAgo: 20 },
    ],
  },
  {
    id: "audi-rs2",
    year: 1995,
    make: "Audi",
    model: "RS2 Avant",
    mileage: 134500,
    transmission: "6-speed manual",
    location: "Stuttgart, DE",
    description:
      "Porsche-tuned RS2 Avant — the original sleeper wagon. Nogaro Blue, Recaros, and that unmistakable five-cylinder howl. Rare, usable, and still special.",
    images: [
      "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 55000,
    endsInHours: 6.5,
    seedBids: [
      { userId: "user-jonas", amount: 59000, hoursAgo: 28 },
      { userId: "user-mira", amount: 66500, hoursAgo: 7 },
    ],
  },
  {
    id: "mazda-mx5",
    year: 1990,
    make: "Mazda",
    model: "MX-5 Miata",
    mileage: 102400,
    transmission: "5-speed manual",
    location: "Barcelona, ES",
    description:
      "Classic NA Miata with a soft top, limited slip, and a tidy engine bay. Lightweight joy for twisty roads — the affordable classic that still delivers grins.",
    images: [
      "https://images.unsplash.com/photo-1609521263047-f8f205293f24?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 8500,
    endsInHours: 22,
    seedBids: [
      { userId: "user-sofia", amount: 9200, hoursAgo: 15 },
      { userId: "user-alex", amount: 11400, hoursAgo: 3 },
    ],
  },
  {
    id: "land-rover-defender",
    year: 1986,
    make: "Land Rover",
    model: "Defender 90",
    mileage: 156000,
    transmission: "5-speed manual",
    location: "Edinburgh, UK",
    description:
      "Short-wheelbase Defender with a galvanized chassis story, recent paint, and camping-ready simplicity. Trail-capable and city-legal — a weekend escape hatch.",
    images: [
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 28000,
    endsInHours: 44,
    seedBids: [
      { userId: "user-jonas", amount: 30500, hoursAgo: 36 },
      { userId: "user-mira", amount: 35200, hoursAgo: 9 },
    ],
  },
  {
    id: "nissan-skyline",
    year: 1999,
    make: "Nissan",
    model: "Skyline GT-R R34",
    mileage: 58900,
    transmission: "6-speed manual",
    location: "Tokyo, JP",
    description:
      "Bayside Blue icon with ATTESA attitude. Stock appearance, strong compression numbers, and a build sheet that collectors want to see. Not a trailer queen — a properly sorted GT-R.",
    images: [
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 110000,
    endsInHours: 3.75,
    seedBids: [
      { userId: "user-alex", amount: 118000, hoursAgo: 24 },
      { userId: "user-sofia", amount: 129500, hoursAgo: 5 },
      { userId: "user-jonas", amount: 136000, hoursAgo: 1 },
    ],
  },
  {
    id: "volkswagen-bus",
    year: 1972,
    make: "Volkswagen",
    model: "Type 2 Bus",
    mileage: 94800,
    transmission: "4-speed manual",
    location: "Lisbon, PT",
    description:
      "Bay-window Type 2 with a recent interior refresh and a reliable Type 4 conversion. Surf-rack ready, slow in the best way, and endlessly photogenic.",
    images: [
      "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1527786356703-4b100091cd2c?auto=format&fit=crop&w=1600&q=80",
    ],
    startingBid: 22000,
    endsInHours: 70,
    seedBids: [
      { userId: "user-mira", amount: 24500, hoursAgo: 50 },
      { userId: "user-sofia", amount: 28900, hoursAgo: 11 },
    ],
  },
];

export function buildSeedRows(now = Date.now()): {
  auctions: Auction[];
  bids: Bid[];
  users: User[];
} {
  const users = DEMO_USERS;
  const auctions: Auction[] = [];
  const bids: Bid[] = [];

  for (const seed of SEED_AUCTIONS) {
    const createdAt = new Date(now - 72 * 60 * 60 * 1000).toISOString();
    const endsAt = new Date(now + seed.endsInHours * 60 * 60 * 1000).toISOString();
    const seedBids = seed.seedBids ?? [];
    const currentBid =
      seedBids.length > 0
        ? Math.max(...seedBids.map((b) => b.amount))
        : seed.startingBid;

    auctions.push({
      id: seed.id,
      year: seed.year,
      make: seed.make,
      model: seed.model,
      mileage: seed.mileage,
      transmission: seed.transmission,
      location: seed.location,
      description: seed.description,
      images: seed.images,
      startingBid: seed.startingBid,
      currentBid,
      minIncrement: MIN_INCREMENT,
      endsAt,
      status: endsAt > new Date(now).toISOString() ? "active" : "ended",
      createdAt,
    });

    for (const [index, bid] of seedBids.entries()) {
      const user = users.find((u) => u.id === bid.userId) ?? users[0];
      bids.push({
        id: `bid-${seed.id}-${index + 1}`,
        auctionId: seed.id,
        bidderName: user.name,
        bidderEmail: user.email,
        amount: bid.amount,
        createdAt: new Date(now - bid.hoursAgo * 60 * 60 * 1000).toISOString(),
      });
    }
  }

  return { auctions, bids, users };
}
