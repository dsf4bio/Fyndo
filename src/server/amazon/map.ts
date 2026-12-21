import { z } from "zod";
import type { Product } from "../engine/types";
import { log } from "../log";

const money = z.object({ amount: z.number().positive(), currency: z.string() });
const text = z.object({ displayValue: z.string() });

const listingSchema = z.object({
  isBuyBoxWinner: z.boolean().nullish(),
  violatesMAP: z.boolean().nullish(),
  type: z.string().nullish(),
  condition: z.object({ value: z.string() }).nullish(),
  availability: z.object({ type: z.string().nullish() }).nullish(),
  merchantInfo: z.object({ name: z.string().nullish() }).nullish(),
  price: z.object({
    money,
    savingBasis: z.object({ money, savingBasisType: z.string().nullish() }).nullish(),
    savings: z.object({ percentage: z.number().nullish() }).nullish(),
  }),
  dealDetails: z
    .object({
      accessType: z.string().nullish(),
      startTime: z.string().nullish(),
      endTime: z.string().nullish(),
    })
    .nullish(),
});

const itemSchema = z.object({
  asin: z.string().min(1),
  detailPageURL: z.url({ protocol: /^https$/ }),
  images: z
    .object({
      primary: z
        .object({ large: z.object({ url: z.url(), width: z.number(), height: z.number() }).nullish() })
        .nullish(),
    })
    .nullish(),
  itemInfo: z.object({
    title: text,
    byLineInfo: z.object({ brand: text.nullish() }).nullish(),
    features: z.object({ displayValues: z.array(z.string()) }).nullish(),
  }),
  offersV2: z.object({ listings: z.array(z.unknown()).nullish() }).nullish(),
  // Present in Amazon's sample responses, but no documented resource requests it.
  customerReviews: z
    .object({
      count: z.number().int().nullish().catch(null),
      starRating: z.object({ value: z.number() }).nullish().catch(null),
    })
    .nullish()
    .catch(null),
});

const itemList = z.object({ items: z.array(z.unknown()).nullish() }).nullish();
const payloadSchema = z.object({
  searchResult: itemList,
  // Amazon's own pages disagree on the name getItems uses, so both are read.
  itemsResult: itemList,
  itemResults: itemList,
  errors: z.array(z.unknown()).nullish(),
});

const BASIS: Record<string, "was" | "lowest" | "list"> = {
  WAS_PRICE: "was",
  LOWEST_PRICE: "lowest",
  LOWEST_PRICE_STRIKETHROUGH: "lowest",
  LIST_PRICE: "list",
};

/** Turns an Amazon answer into products. Items without a usable new, one-off offer are dropped. */
export function readProducts(
  payload: unknown,
  context: { host: string; currency: string; ratingFilter: number | null },
): Product[] {
  const { searchResult, itemsResult, itemResults, errors } = payloadSchema.parse(payload);
  if (errors?.length) log("warn", "amazon.partial", { errors: errors.length });
  const items = (searchResult ?? itemsResult ?? itemResults)?.items ?? [];
  const products = items.flatMap((raw) => readItem(raw, context) ?? []);
  if (products.length < items.length) {
    log("info", "amazon.unusable_items", { dropped: items.length - products.length, received: items.length });
  }
  return products;
}

function readItem(raw: unknown, context: { host: string; currency: string; ratingFilter: number | null }): Product | null {
  const item = itemSchema.safeParse(raw).data;
  if (!item || new URL(item.detailPageURL).hostname !== context.host) return null;

  const offers = (item.offersV2?.listings ?? [])
    .flatMap((listing) => listingSchema.safeParse(listing).data ?? [])
    .filter(
      (listing) =>
        listing.condition?.value === "New" &&
        listing.type !== "SUBSCRIBE_AND_SAVE" &&
        !listing.violatesMAP &&
        listing.price.money.currency === context.currency,
    );
  const offer = offers.find((listing) => listing.isBuyBoxWinner) ?? offers[0];
  if (!offer) return null;

  const { savingBasis, savings } = offer.price;
  const basis = BASIS[savingBasis?.savingBasisType ?? ""];
  const deal = offer.dealDetails;
  const now = Date.now();
  const dealIsLive =
    (!deal?.startTime || Date.parse(deal.startTime) <= now) && (!deal?.endTime || Date.parse(deal.endTime) > now);
  const lightning = offer.type === "LIGHTNING_DEAL";
  const image = item.images?.primary?.large;

  return {
    id: item.asin,
    title: item.itemInfo.title.displayValue,
    brand: item.itemInfo.byLineInfo?.brand?.displayValue ?? null,
    url: item.detailPageURL,
    image: image ? { url: image.url, width: image.width, height: image.height } : null,
    features: item.itemInfo.features?.displayValues ?? [],
    price: offer.price.money.amount,
    currency: offer.price.money.currency,
    reference:
      savingBasis && basis && savingBasis.money.currency === context.currency
        ? { amount: savingBasis.money.amount, basis }
        : null,
    declaredDiscount: savings?.percentage ?? null,
    rating: item.customerReviews?.starRating?.value ?? null,
    reviewCount: item.customerReviews?.count ?? null,
    ratingFilter: context.ratingFilter,
    inStock: ["IN_STOCK", "IN_STOCK_SCARCE"].includes(offer.availability?.type ?? ""),
    promotion:
      (deal || lightning) && dealIsLive
        ? { lightning, endsAt: deal?.endTime ?? null, primeOnly: deal?.accessType === "PRIME_EXCLUSIVE" }
        : null,
    seller: offer.merchantInfo?.name ?? null,
  };
}
