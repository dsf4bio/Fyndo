import "server-only";
import { markets, type EngineSettings, type MarketCode } from "@/config/markets";
import type { MarketplaceQuery, Product } from "../engine/types";
import { ServiceError } from "../errors";
import { log } from "../log";
import { trackCall, withinLimit } from "../store";
import { readProducts } from "./map";

const API_URL = "https://creatorsapi.amazon/catalog/v1";
const MAX_IDS = 10;
const RESOURCES = [
  "images.primary.large",
  "itemInfo.title",
  "itemInfo.byLineInfo",
  "itemInfo.features",
  "offersV2.listings.availability",
  "offersV2.listings.condition",
  "offersV2.listings.dealDetails",
  "offersV2.listings.isBuyBoxWinner",
  "offersV2.listings.merchantInfo",
  "offersV2.listings.price",
  "offersV2.listings.type",
];
const MAX_ATTEMPTS = 3;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Markets where Amazon refuses our account, until when. Asking for every offer took the home page 5 seconds. */
const refused = new Map<MarketCode, number>();
const REFUSAL_MS = 600_000;
const tokens = new Map<MarketCode, { value: Promise<string>; expiresAt: number }>();

function credentials(market: MarketCode) {
  const id = process.env[`AMAZON_${market}_CLIENT_ID`];
  const secret = process.env[`AMAZON_${market}_CLIENT_SECRET`];
  const partnerTag = process.env[`AMAZON_${market}_PARTNER_TAG`];
  if (!id || !secret || !partnerTag) {
    throw new ServiceError("not_configured", `Amazon credentials for ${market} are missing`);
  }
  return { id, secret, partnerTag };
}

export function amazonConfigured(market: MarketCode): boolean {
  return ["CLIENT_ID", "CLIENT_SECRET", "PARTNER_TAG"].every((name) => process.env[`AMAZON_${market}_${name}`]);
}

async function requestToken(market: MarketCode): Promise<{ token: string; lifetime: number }> {
  const { id, secret } = credentials(market);
  const response = await fetch(markets[market].amazon.tokenUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: id,
      client_secret: secret,
      scope: "creatorsapi::default",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  const body = (await response.json().catch(() => null)) as { access_token?: string; expires_in?: number } | null;
  if (!response.ok || !body?.access_token) {
    throw new ServiceError("unavailable", `Amazon token request failed: ${response.status}`);
  }
  return { token: body.access_token, lifetime: body.expires_in ?? 3600 };
}

/** One token per hour, shared by concurrent requests. */
function getToken(market: MarketCode): Promise<string> {
  const current = tokens.get(market);
  if (current && current.expiresAt > Date.now()) return current.value;
  const entry = { value: Promise.resolve(""), expiresAt: Date.now() + 60_000 };
  entry.value = requestToken(market).then(
    ({ token, lifetime }) => {
      entry.expiresAt = Date.now() + (lifetime - 60) * 1000;
      return token;
    },
    (error) => {
      tokens.delete(market);
      throw error;
    },
  );
  tokens.set(market, entry);
  return entry.value;
}

/** Waits for a free slot in Amazon's per-second quota, then takes it. */
async function takeSlot(market: MarketCode, limits: EngineSettings["limits"]) {
  for (let turn = 0; turn < 6; turn++) {
    if (await withinLimit(`amazon:${market}:second`, limits.amazonPerSecond, 1)) {
      if (await withinLimit(`amazon:${market}:day`, limits.amazonPerDay, 86_400)) return;
      throw new ServiceError("busy", "Amazon daily quota reached");
    }
    await pause(1000 - (Date.now() % 1000) + Math.random() * 150);
  }
  throw new ServiceError("busy", "Amazon queue is full");
}

/** The same search on Amazon's own site, with our tag. Prices there are in cents, and either end may be open. */
export function amazonSearchUrl(
  { keywords, minPrice, maxPrice }: { keywords: string; minPrice: number | null; maxPrice: number | null },
  market: MarketCode,
): string {
  const url = new URL(`https://${markets[market].amazon.host}/s`);
  url.searchParams.set("k", keywords);
  const cents = (amount: number | null) => (amount === null ? "" : Math.round(amount * 100));
  if (minPrice !== null || maxPrice !== null) url.searchParams.set("rh", `p_36:${cents(minPrice)}-${cents(maxPrice)}`);
  url.searchParams.set("tag", credentials(market).partnerTag);
  return url.href;
}

export async function searchAmazon(
  query: MarketplaceQuery,
  market: MarketCode,
  settings: EngineSettings,
): Promise<Product[]> {
  // Amazon accepts whole numbers from 1 to 4. The engine rejects products when this is looser than required.
  const ratingFilter = Math.min(4, Math.floor(query.minRating));
  return request("searchItems", ratingFilter, market, settings, {
    keywords: query.keywords,
    searchIndex: query.searchIndex,
    ...(query.brand && { brand: query.brand }),
    minPrice: Math.round(query.minPrice * 100),
    maxPrice: Math.round(query.maxPrice * 100),
    minReviewsRating: ratingFilter,
    ...(query.minDiscount && { minSavingPercent: query.minDiscount }),
    condition: "New",
    itemCount: 10,
  });
}

/** Current data of known products. Those Amazon no longer sells are missing from the answer. */
export async function lookUpAmazon(ids: string[], market: MarketCode, settings: EngineSettings): Promise<Product[]> {
  const products: Product[] = [];
  for (let start = 0; start < ids.length; start += MAX_IDS) {
    products.push(...(await request("getItems", null, market, settings, {
      itemIds: ids.slice(start, start + MAX_IDS),
      itemIdType: "ASIN",
      condition: "New",
    })));
  }
  return products;
}

async function request(
  operation: "searchItems" | "getItems",
  ratingFilter: number | null,
  market: MarketCode,
  settings: EngineSettings,
  parameters: object,
): Promise<Product[]> {
  if ((refused.get(market) ?? 0) > Date.now()) {
    throw new ServiceError("unavailable", `Amazon ${operation} skipped: account not eligible`);
  }
  const { partnerTag } = credentials(market);
  const { host, language } = markets[market].amazon;
  const body = JSON.stringify({
    partnerTag,
    marketplace: host,
    ...parameters,
    languagesOfPreference: [language],
    currencyOfPreference: markets[market].currency,
    resources: RESOURCES,
  });

  for (let attempt = 1; ; attempt++) {
    await takeSlot(market, settings.limits);
    const started = Date.now();
    let status = "network_error";
    let retryable = true;
    let wait = 500 * 2 ** attempt;
    try {
      const token = await getToken(market);
      const response = await fetch(`${API_URL}/${operation}`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
          "x-marketplace": host,
        },
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      status = String(response.status);
      const payload = (await response.json()) as {
        type?: string;
        reason?: string;
        retryAfterSeconds?: number;
      };
      if (response.ok) return readProducts(payload, { host, currency: markets[market].currency, ratingFilter });
      if (payload.type?.includes("ResourceNotFound")) return [];

      status = [response.status, payload.reason ?? payload.type].filter(Boolean).join(":");
      if (response.status === 401) tokens.delete(market);
      if (payload.reason === "AssociateNotEligible") refused.set(market, Date.now() + REFUSAL_MS);
      retryable = response.status === 401 || response.status === 429 || response.status >= 500;
      if (payload.retryAfterSeconds) wait = payload.retryAfterSeconds * 1000;
    } catch (error) {
      if (error instanceof ServiceError) status = "token_error";
      log("warn", "amazon.failed", { message: String(error) });
    } finally {
      await trackCall({ service: "amazon", operation, market, status, durationMs: Date.now() - started });
    }
    if (!retryable || attempt === MAX_ATTEMPTS || wait > 5000) {
      throw new ServiceError(status.startsWith("429") ? "busy" : "unavailable", `Amazon ${operation} failed: ${status}`);
    }
    await pause(wait);
  }
}
