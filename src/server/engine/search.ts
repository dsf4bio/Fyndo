import "server-only";
import type { EngineSettings, MarketCode } from "@/config/markets";
import type { Lang } from "@/i18n/config";
import type { SearchEvent, SearchFilters } from "@/lib/search-events";
import { interpret, type Intent } from "../ai/intent";
import { ServiceError } from "../errors";
import { log, reportError } from "../log";
import { lookUpMarketplace, marketplaceConfigured, searchMarketplace, storeSearchUrl, type Listing } from "../marketplaces";
import { select, toPick, verifiedDiscount, type Criteria } from "./select";
import type { MarketplaceQuery, Pick } from "./types";

/** The whole search. Each step is announced when it really starts, with the numbers it produced. */
export async function* runSearch(
  request: { query: string; lang: Lang; market: MarketCode; skipClarification: boolean; filters: SearchFilters },
  settings: EngineSettings,
): AsyncGenerator<SearchEvent> {
  const { market } = request;
  // Without a store there is nothing to search: do not spend an AI call.
  if (!marketplaceConfigured(market)) {
    log("error", "search.not_configured", { market });
    yield { type: "error", code: "not_configured" };
    return;
  }

  yield { type: "stage", stage: "understand" };
  const understood = await interpret(
    request.skipClarification ? `${request.query}\n(Non chiedere chiarimenti: usa l'interpretazione più comune.)` : request.query,
    request.lang,
    market,
    settings,
  );
  const { filters } = request;
  const intent: Intent = {
    ...understood,
    minPrice: filters.minPrice ?? understood.minPrice,
    maxPrice: filters.maxPrice ?? understood.maxPrice,
    searchIndex: filters.searchIndex ?? understood.searchIndex,
  };
  if (intent.status === "clarify" && intent.clarification) {
    yield { type: "clarify", ...intent.clarification };
    return;
  }
  if (intent.status !== "ok") {
    yield { type: "error", code: "unsupported" };
    return;
  }

  yield { type: "stage", stage: "search", category: intent.category };
  const query = toQuery(intent, settings);
  if (query.minPrice > query.maxPrice) {
    yield { type: "error", code: "price_out_of_range" };
    return;
  }
  const listings: Listing[] = [];
  try {
    listings.push(await searchMarketplace(query, market, settings));
  } catch (error) {
    if (!(error instanceof ServiceError)) throw error;
    log("warn", "search.handoff", { market, message: error.message });
    // Only the visitor's own prices: our limits are internal.
    const { category, minPrice, maxPrice, mustHave, niceToHave } = intent;
    const url = storeSearchUrl({ keywords: query.keywords, minPrice, maxPrice }, market);
    yield { type: "handoff", url, category, minPrice, maxPrice, wishes: [...mustHave, ...niceToHave].map(({ label }) => label) };
    return;
  }
  // Second pass: same request, discounted products only. Its failure must not cost the first one.
  try {
    listings.push(
      await searchMarketplace({ ...query, minDiscount: settings.ranking.dealMinDiscount }, market, settings),
    );
  } catch (error) {
    reportError("search.discounted_pass", error);
  }
  const products = listings.flatMap((listing) => listing.products);

  yield { type: "stage", stage: "select", found: new Set(products.map((product) => product.id)).size };
  const { picks, eligible, rejected } = select(products, intent, settings);
  log("info", "search.done", { market, found: products.length, eligible, shown: picks.length, ...rejected });
  // Why products were rejected is internal: it goes to the log, not to the browser.
  yield { type: "done", picks, checkedAt: oldest(listings) };
}

/** Best current offers across the searches chosen for this market, or for one of its categories. */
export async function findDeals(
  market: MarketCode,
  settings: EngineSettings,
  category: string | null = null,
): Promise<{ picks: Pick[]; checkedAt: string } | null> {
  if (!marketplaceConfigured(market)) return null;
  const listings: Listing[] = [];
  const groups: Pick[][] = [];
  for (const { keywords, searchIndex } of settings.dealSearches) {
    if (category && category !== searchIndex) continue;
    try {
      const listing = await searchMarketplace(
        { ...toQuery({ ...anything, keywords, searchIndex }, settings), minDiscount: settings.ranking.dealMinDiscount },
        market,
        settings,
      );
      listings.push(listing);
      groups.push(select(listing.products, anything, settings).picks.filter((pick) => pick.kind !== null));
    } catch (error) {
      reportError("deals.search", error);
    }
  }
  if (!listings.length) return null;
  // One from each search in turn, so that a single category cannot fill the page.
  const picks = Array.from({ length: settings.requirements.maxResults }, (_, rank) => groups.flatMap((group) => group[rank] ?? []))
    .flat()
    .filter((pick, index, all) => all.findIndex((other) => other.id === pick.id) === index)
    .slice(0, settings.requirements.maxResults);
  return { picks, checkedAt: oldest(listings) };
}

/** The visitor's own choices: current offers only, with no ranking and no selection. */
export async function findSaved(ids: string[], market: MarketCode, settings: EngineSettings): Promise<{ picks: Pick[]; checkedAt: string }> {
  if (!marketplaceConfigured(market)) throw new ServiceError("not_configured", `No store for ${market}`);
  const { products, fetchedAt } = await lookUpMarketplace(ids, market, settings);
  const picks = products
    .filter((product) => product.inStock)
    .map((product) => toPick(product, verifiedDiscount(product), product.promotion ? "flash" : null, []));
  return { picks, checkedAt: fetchedAt };
}

const anything: Criteria = {
  productTerms: [], accessoryTerms: [], brand: null, minPrice: null, maxPrice: null,
  mustHave: [], niceToHave: [], exclude: [],
};

function toQuery(
  intent: Criteria & globalThis.Pick<Intent, "keywords" | "searchIndex">,
  { requirements }: EngineSettings,
): MarketplaceQuery {
  return {
    keywords: intent.brand && !intent.keywords.toLowerCase().includes(intent.brand.name.toLowerCase())
      ? `${intent.brand.name} ${intent.keywords}`
      : intent.keywords,
    searchIndex: intent.searchIndex,
    brand: intent.brand?.required ? intent.brand.name : null,
    minPrice: Math.max(requirements.minPrice, intent.minPrice ?? 0),
    maxPrice: Math.min(requirements.maxPrice, intent.maxPrice ?? Infinity),
    minRating: requirements.minRating,
    minDiscount: null,
  };
}

function oldest(listings: Listing[]): string {
  return listings.map((listing) => listing.fetchedAt).sort()[0]!;
}
