import "server-only";
import { createHash } from "node:crypto";
import { markets, type EngineSettings, type MarketCode } from "@/config/markets";
import { amazonConfigured, amazonSearchUrl, lookUpAmazon, searchAmazon } from "./amazon/client";
import type { MarketplaceQuery, Product } from "./engine/types";
import { getCached, setCached } from "./store";

/** To add a marketplace: write an adapter with these functions and name it in config/markets.ts. */
const adapters = {
  amazon: { search: searchAmazon, lookUp: lookUpAmazon, searchUrl: amazonSearchUrl, configured: amazonConfigured },
};

export interface Listing {
  products: Product[];
  fetchedAt: string;
}

const inFlight = new Map<string, Promise<Listing>>();

export function marketplaceConfigured(market: MarketCode): boolean {
  return adapters[markets[market].marketplace].configured(market);
}

/** Address of a search on the store's own site. */
export function storeSearchUrl(query: Parameters<typeof amazonSearchUrl>[0], market: MarketCode): string {
  return adapters[markets[market].marketplace].searchUrl(query, market);
}

/** Searches the market's store, reusing an answer for as long as the settings allow. */
export async function searchMarketplace(
  query: MarketplaceQuery,
  market: MarketCode,
  settings: EngineSettings,
): Promise<Listing> {
  const fingerprint = createHash("sha256").update(JSON.stringify(query)).digest("hex");
  const key = `products:v1:${market}:${fingerprint}`;

  const running = inFlight.get(key);
  if (running) return running;

  const task = (async () => {
    const cached = await getCached<Listing>(key);
    if (cached) return cached;
    const products = await adapters[markets[market].marketplace].search(query, market, settings);
    const listing = { products, fetchedAt: new Date().toISOString() };
    await setCached(key, listing, settings.offerCacheSeconds);
    return listing;
  })();
  inFlight.set(key, task);
  try {
    return await task;
  } finally {
    inFlight.delete(key);
  }
}

/** Reads known products, asking the store only for those not read recently. Keeps the order of the codes. */
export async function lookUpMarketplace(ids: string[], market: MarketCode, settings: EngineSettings): Promise<Listing> {
  const key = (id: string) => `product:v1:${market}:${id}`;
  // A product the store no longer sells is remembered as null, so that it is not asked for every time.
  type Entry = { product: Product | null; fetchedAt: string };
  const entries = new Map<string, Entry>();
  await Promise.all(ids.map(async (id) => {
    const cached = await getCached<Entry>(key(id));
    if (cached) entries.set(id, cached);
  }));
  const missing = ids.filter((id) => !entries.has(id));
  if (missing.length) {
    const products = await adapters[markets[market].marketplace].lookUp(missing, market, settings);
    const fetchedAt = new Date().toISOString();
    await Promise.all(missing.map((id) => {
      const entry = { product: products.find((product) => product.id === id) ?? null, fetchedAt };
      entries.set(id, entry);
      return setCached(key(id), entry, settings.offerCacheSeconds);
    }));
  }
  return {
    products: ids.flatMap((id) => entries.get(id)?.product ?? []),
    fetchedAt: [...entries.values()].map((entry) => entry.fetchedAt).sort()[0]!,
  };
}
