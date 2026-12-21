/** A product as any marketplace adapter must describe it. Unknown facts are null, never guessed. */
export interface Product {
  id: string;
  title: string;
  brand: string | null;
  url: string;
  image: { url: string; width: number; height: number } | null;
  features: string[];
  price: number;
  currency: string;
  /** "was": price charged before. "lowest": recent lowest price. "list": manufacturer's list price. */
  reference: { amount: number; basis: "was" | "lowest" | "list" } | null;
  declaredDiscount: number | null;
  rating: number | null;
  reviewCount: number | null;
  /** Minimum rating the marketplace itself applied to the search that returned this product. */
  ratingFilter: number | null;
  inStock: boolean;
  promotion: { lightning: boolean; endsAt: string | null; primeOnly: boolean } | null;
  seller: string | null;
}

export interface MarketplaceQuery {
  keywords: string;
  searchIndex: string;
  brand: string | null;
  minPrice: number;
  maxPrice: number;
  minRating: number;
  minDiscount: number | null;
}

export interface Rejections {
  irrelevant: number;
  requirements: number;
  reviewsUnknown: number;
  price: number;
  unavailable: number;
  duplicate: number;
}

export type Reason =
  | { code: "unusual_price" }
  | { code: "discount"; percent: number; basis: "was" | "lowest" | "list" }
  | { code: "promotion" }
  | { code: "below_median"; percent: number; compared: number }
  | { code: "matches"; labels: string[] }
  | { code: "well_rated"; rating: number; reviews: number }
  | { code: "relevant" };

export interface Pick extends Omit<Product, "declaredDiscount" | "ratingFilter" | "inStock"> {
  /** Verified against the two prices, rounded down. */
  discount: number | null;
  kind: "deal" | "flash" | "unusual_price" | null;
  reasons: Reason[];
}
