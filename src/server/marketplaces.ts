import "server-only";
import { createHash } from "node:crypto";
import { markets, type EngineSettings, type MarketCode } from "@/config/markets";
import { amazonConfigured, searchAmazon } from "./amazon/client";
import type { MarketplaceQuery, Product } from "./engine/types";
import { getCached, setCached } from "./store";

/** To add a marketplace: write an adapter with these two functions and name it in config/markets.ts. */
const adapters = {
  amazon: { search: searchAmazon, configured: amazonConfigured },
};

export interface Listing {
  products: Product[];
  fetchedAt: string;
}

const inFlight = new Map<string, Promise<Listing>>();

export function marketplaceConfigured(market: MarketCode): boolean {
  return adapters[markets[market].marketplace].configured(market);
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
