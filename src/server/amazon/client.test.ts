import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mergeSettings } from "../settings";

// Shape taken from Amazon's Creators API reference. The products are invented and exist only in this test.
const listing = (extra: object = {}) => ({
  isBuyBoxWinner: true,
  condition: { value: "New" },
  availability: { type: "IN_STOCK" },
  merchantInfo: { name: "Venditore" },
  price: {
    money: { amount: 59.49, currency: "EUR", displayAmount: "59,49 €" },
    savingBasis: { money: { amount: 69.99, currency: "EUR" }, savingBasisType: "WAS_PRICE" },
    savings: { percentage: 15 },
  },
  ...extra,
});
const item = (asin: string, offer: object | null = listing(), extra: object = {}) => ({
  asin,
  detailPageURL: `https://www.amazon.it/dp/${asin}?tag=x-21&linkCode=osi`,
  itemInfo: { title: { displayValue: `Prodotto ${asin}` } },
  offersV2: offer && { listings: [offer] },
  customerReviews: null,
  ...extra,
});
const found = (...items: object[]) => Response.json({ searchResult: { items } });
const token = () => Response.json({ access_token: "secret-token", expires_in: 3600 });

const settings = mergeSettings({ limits: { amazonPerSecond: 1000 } });
const query = { keywords: "trapano", searchIndex: "All", brand: null, minPrice: 2, maxPrice: 150, minRating: 4, minDiscount: null };
const calls: { url: string; init: RequestInit }[] = [];

function answer(...responses: (() => Response)[]) {
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    if (url.includes("/auth/")) return token();
    return (responses.length > 1 ? responses.shift()! : responses[0]!)();
  });
}

async function search() {
  const { searchAmazon } = await import("./client");
  return searchAmazon(query, "IT", settings);
}
const searches = () => calls.filter((call) => call.url.endsWith("/searchItems"));

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers({ toFake: ["setTimeout"], shouldAdvanceTime: true, advanceTimeDelta: 500 });
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  calls.length = 0;
  vi.stubEnv("AMAZON_IT_CLIENT_ID", "id");
  vi.stubEnv("AMAZON_IT_CLIENT_SECRET", "secret");
  vi.stubEnv("AMAZON_IT_PARTNER_TAG", "x-21");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Amazon adapter", () => {
  it("sends prices in cents and the rating filter, and keeps the affiliate link untouched", async () => {
    answer(() => found(item("A1")));
    const [product] = await search();
    expect(product).toMatchObject({
      id: "A1", price: 59.49, reference: { amount: 69.99, basis: "was" }, rating: null, reviewCount: null,
      ratingFilter: 4, url: "https://www.amazon.it/dp/A1?tag=x-21&linkCode=osi", inStock: true,
    });
    const { init } = searches()[0]!;
    expect(JSON.parse(init.body as string)).toMatchObject({ minPrice: 200, maxPrice: 15000, minReviewsRating: 4, partnerTag: "x-21" });
    expect(init.headers).toMatchObject({ "x-marketplace": "www.amazon.it", authorization: "Bearer secret-token" });
  });

  it("drops items without a valid new offer instead of filling the gaps", async () => {
    answer(() => found(
      item("USED", listing({ condition: { value: "Used" } })),
      item("NONE", null),
      item("SUBS", listing({ type: "SUBSCRIBE_AND_SAVE" })),
      item("USD", listing({ price: { money: { amount: 5, currency: "USD" } } })),
      item("LINK", listing(), { detailPageURL: "https://example.com/dp/LINK" }),
      { asin: "BROKEN" },
      item("GOOD"),
    ));
    expect((await search()).map((product) => product.id)).toEqual(["GOOD"]);
  });

  it("reads live lightning deals and ignores expired ones", async () => {
    const deal = (endTime: string) => listing({ type: "LIGHTNING_DEAL", dealDetails: { accessType: "PRIME_EXCLUSIVE", endTime } });
    answer(() => found(item("LIVE", deal("2099-01-01T00:00:00Z")), item("OVER", deal("2020-01-01T00:00:00Z"))));
    const [live, over] = await search();
    expect(live?.promotion).toEqual({ lightning: true, endsAt: "2099-01-01T00:00:00Z", primeOnly: true });
    expect(over?.promotion).toBeNull();
  });

  it("retries when throttled, renews a refused token, and reuses a good one", async () => {
    answer(
      () => Response.json({ type: "ThrottleException", retryAfterSeconds: 1 }, { status: 429 }),
      () => Response.json({ type: "UnauthorizedException", reason: "TokenExpired" }, { status: 401 }),
      () => found(item("A1")),
    );
    expect(await search()).toHaveLength(1);
    expect(searches()).toHaveLength(3);
    expect(calls.filter((call) => call.url.includes("/auth/"))).toHaveLength(2);
  });

  it("does not retry, or ask again soon, when the account is not eligible", async () => {
    answer(() => Response.json({ type: "AccessDeniedException", reason: "AssociateNotEligible" }, { status: 403 }));
    await expect(search()).rejects.toMatchObject({ code: "unavailable" });
    await expect(search()).rejects.toMatchObject({ code: "unavailable" });
    expect(searches()).toHaveLength(1);
  });

  it("gives up after three failures, and treats no results as an empty list", async () => {
    answer(() => Response.json({}, { status: 500 }));
    await expect(search()).rejects.toMatchObject({ code: "unavailable" });
    expect(searches()).toHaveLength(3);
    answer(() => Response.json({ type: "ResourceNotFoundException" }, { status: 404 }));
    expect(await search()).toEqual([]);
  });

  it("says so when credentials are missing", async () => {
    vi.stubEnv("AMAZON_IT_CLIENT_SECRET", "");
    answer(() => found());
    await expect(search()).rejects.toMatchObject({ code: "not_configured" });
    expect(calls).toHaveLength(0);
  });

  it("looks up saved products ten at a time, under either documented name, and reuses recent answers", async () => {
    const ids = Array.from({ length: 12 }, (_, index) => `B${String(index).padStart(9, "0")}`);
    answer(
      () => Response.json({ itemsResult: { items: ids.slice(0, 10).reverse().map((id) => item(id)) } }),
      () => Response.json({ itemResults: { items: [item(ids[10]!)] }, errors: [{ code: "ItemNotAccessible" }] }),
    );
    const { lookUpMarketplace } = await import("../marketplaces");
    const first = await lookUpMarketplace(ids, "IT", settings);
    expect(first.products.map((product) => product.id)).toEqual(ids.slice(0, 11));
    const lookups = () => calls.filter((call) => call.url.endsWith("/getItems"));
    expect(lookups().map((call) => JSON.parse(call.init.body as string).itemIds.length)).toEqual([10, 2]);
    await lookUpMarketplace(ids, "IT", settings);
    expect(lookups()).toHaveLength(2);
  });
});
