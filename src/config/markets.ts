import { z } from "zod";

/** Everything the search engine may tune per market. The `markets` table can override any field. */
export const engineSettingsSchema = z.object({
  requirements: z.object({
    minPrice: z.number().positive(),
    maxPrice: z.number().positive(),
    minRating: z.number().min(1).max(5),
    maxRating: z.number().min(1).max(5),
    minReviews: z.number().int().nonnegative(),
    /**
     * "strict": a product whose review count is not supplied by the marketplace is rejected.
     * "when_available": the minimum is enforced only when the marketplace supplies the count.
     */
    reviewCountPolicy: z.enum(["strict", "when_available"]),
    maxResults: z.number().int().min(1).max(5),
  }),
  ranking: z.object({
    /** Points available for each signal, listed in order of priority. */
    weights: z.object({
      discount: z.number().nonnegative(),
      price: z.number().nonnegative(),
      value: z.number().nonnegative(),
      rating: z.number().nonnegative(),
      reviews: z.number().nonnegative(),
      promotion: z.number().nonnegative(),
    }),
    /** A manufacturer's list price is weaker evidence than a price really charged before. */
    listPriceConfidence: z.number().min(0).max(1),
    dealMinDiscount: z.number().min(1).max(99),
    anomalyMinDiscount: z.number().min(1).max(99),
    /** Anomaly: price at or below this fraction of the median of comparable results. */
    anomalyMaxMedianRatio: z.number().min(0).max(1),
    /** Without a discount to explain it, a price below this fraction is an accessory, not a bargain. */
    accessoryMaxMedianRatio: z.number().min(0).max(1),
  }),
  limits: z.object({
    amazonPerSecond: z.number().int().positive(),
    amazonPerDay: z.number().int().positive(),
    aiPerDay: z.number().int().positive(),
    searchesPerMinutePerVisitor: z.number().int().positive(),
  }),
  /** Amazon allows offers to be cached for one hour at most. */
  offerCacheSeconds: z.number().int().min(60).max(3600),
  /** Searches that feed the public deals page. */
  dealSearches: z.array(z.object({ keywords: z.string().min(1), searchIndex: z.string().min(1) })).max(8),
});

export type EngineSettings = z.infer<typeof engineSettingsSchema>;

export const defaultSettings: EngineSettings = {
  requirements: {
    minPrice: 2,
    maxPrice: 9000,
    minRating: 4,
    maxRating: 5,
    minReviews: 30,
    reviewCountPolicy: "when_available",
    maxResults: 5,
  },
  ranking: {
    weights: { discount: 40, price: 20, value: 15, rating: 10, reviews: 5, promotion: 10 },
    listPriceConfidence: 0.5,
    dealMinDiscount: 15,
    anomalyMinDiscount: 60,
    anomalyMaxMedianRatio: 0.5,
    accessoryMaxMedianRatio: 0.2,
  },
  limits: { amazonPerSecond: 1, amazonPerDay: 8640, aiPerDay: 5000, searchesPerMinutePerVisitor: 10 },
  offerCacheSeconds: 1800,
  dealSearches: [
    { keywords: "aspirapolvere senza fili", searchIndex: "HomeAndKitchen" },
    { keywords: "cuffie bluetooth cancellazione rumore", searchIndex: "Electronics" },
    { keywords: "trapano avvitatore a batteria", searchIndex: "ToolsAndHomeImprovement" },
    { keywords: "monitor pc", searchIndex: "Computers" },
    { keywords: "controller wireless", searchIndex: "VideoGames" },
    { keywords: "asciugacapelli professionale", searchIndex: "Beauty" },
  ],
};

export interface Market {
  code: string;
  locale: string;
  currency: string;
  /** Which adapter in src/server/marketplaces.ts serves this market. */
  marketplace: "amazon";
  amazon: { host: string; tokenUrl: string; language: string; searchIndexes: readonly [string, ...string[]] };
}

/** To open a country: add it here, set its AMAZON_<CODE>_* variables. Site languages are separate: see src/i18n. */
export const markets = {
  IT: {
    code: "IT",
    locale: "it-IT",
    currency: "EUR",
    marketplace: "amazon",
    amazon: {
      host: "www.amazon.it",
      tokenUrl: "https://api.amazon.co.uk/auth/o2/token",
      language: "it_IT",
      searchIndexes: [
        "All", "Apparel", "Appliances", "Automotive", "Baby", "Beauty", "Books", "Computers",
        "Electronics", "Fashion", "GardenAndOutdoor", "GroceryAndGourmetFood", "Handmade",
        "HealthPersonalCare", "HomeAndKitchen", "Industrial", "Jewelry", "Lighting", "Luggage",
        "MoviesAndTV", "Music", "MusicalInstruments", "OfficeProducts", "PetSupplies", "Shoes",
        "Software", "SportsAndOutdoors", "ToolsAndHomeImprovement", "ToysAndGames", "VideoGames", "Watches",
      ],
    },
  },
} as const satisfies Record<string, Market>;

export type MarketCode = keyof typeof markets;
export const defaultMarket: MarketCode = "IT";
