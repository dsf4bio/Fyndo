import type { EngineSettings } from "@/config/markets";
import type { Intent } from "../ai/intent";
import { mentions, normalize, sameProduct } from "./match";
import type { Pick, Product, Reason, Rejections } from "./types";

export type Criteria = globalThis.Pick<
  Intent,
  "productTerms" | "accessoryTerms" | "brand" | "minPrice" | "maxPrice" | "mustHave" | "niceToHave" | "exclude"
>;

/** With fewer comparable products than this, the median says nothing reliable. */
const MIN_COMPARABLE = 4;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function median(values: number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

/** The discount the two prices really give, or null when they do not agree with the declared one. */
export function verifiedDiscount(product: globalThis.Pick<Product, "price" | "reference" | "declaredDiscount">) {
  if (!product.reference || product.reference.amount <= product.price) return null;
  const percent = (1 - product.price / product.reference.amount) * 100;
  if (product.declaredDiscount !== null && Math.abs(product.declaredDiscount - percent) > 2) return null;
  return Math.floor(percent) || null;
}

function rejectionOf(product: Product, criteria: Criteria, rules: EngineSettings["requirements"]): keyof Rejections | null {
  const title = normalize(product.title);
  const sheet = normalize([product.title, product.brand ?? "", ...product.features].join(" | "));

  if (criteria.productTerms.length && !mentions(title, criteria.productTerms)) return "irrelevant";
  if (mentions(title, criteria.accessoryTerms)) return "irrelevant";
  if (criteria.brand?.required && !mentions(normalize(`${product.brand ?? ""} ${product.title}`), [criteria.brand.name])) {
    return "irrelevant";
  }
  // A requirement the product sheet does not confirm counts as not met.
  if (!criteria.mustHave.every((need) => mentions(sheet, need.terms))) return "irrelevant";
  if (criteria.exclude.some((unwanted) => mentions(sheet, unwanted.terms))) return "irrelevant";

  const lowest = Math.max(rules.minPrice, criteria.minPrice ?? 0);
  const highest = Math.min(rules.maxPrice, criteria.maxPrice ?? Infinity);
  if (product.price < lowest || product.price > highest) return "price";
  if (!product.inStock) return "unavailable";

  // Either Amazon supplies the rating, or its own search filter must be at least as strict as the rule.
  const ratingFloor = product.rating ?? product.ratingFilter;
  if (ratingFloor === null || ratingFloor < rules.minRating || ratingFloor > rules.maxRating) return "requirements";
  if (product.reviewCount === null) return rules.reviewCountPolicy === "strict" ? "reviewsUnknown" : null;
  return product.reviewCount < rules.minReviews ? "requirements" : null;
}

export function toPick(product: Product, discount: Pick["discount"], kind: Pick["kind"], reasons: Reason[]): Pick {
  const { declaredDiscount: _d, ratingFilter: _f, inStock: _s, ...facts } = product;
  return { ...facts, discount, kind, reasons };
}

/** Filters, ranks and explains. Pure: the same input always gives the same selection. */
export function select(
  products: Product[],
  criteria: Criteria,
  settings: EngineSettings,
): { picks: Pick[]; eligible: number; rejected: Rejections } {
  const { ranking, requirements } = settings;
  const rejected: Rejections = {
    irrelevant: 0, requirements: 0, reviewsUnknown: 0, price: 0, unavailable: 0, duplicate: 0,
  };

  const unique = [...new Map(products.map((product) => [product.id, product])).values()];
  rejected.duplicate = products.length - unique.length;

  let eligible = unique.filter((product) => {
    const reason = rejectionOf(product, criteria, requirements);
    if (reason) rejected[reason]++;
    return !reason;
  });

  const comparable = eligible.length >= MIN_COMPARABLE;
  const midPrice = eligible.length ? median(eligible.map((product) => product.price)) : 0;
  if (comparable) {
    eligible = eligible.filter((product) => {
      const accessory =
        product.price < midPrice * ranking.accessoryMaxMedianRatio && verifiedDiscount(product) === null;
      if (accessory) rejected.irrelevant++;
      return !accessory;
    });
  }

  const scored = eligible.map((product) => {
    const sheet = normalize([product.title, ...product.features].join(" | "));
    const matched = criteria.niceToHave.filter((wish) => mentions(sheet, wish.terms)).map((wish) => wish.label);
    const wishes = criteria.niceToHave.length + (criteria.brand && !criteria.brand.required ? 1 : 0);
    const brandMatched =
      criteria.brand && !criteria.brand.required
        ? mentions(normalize(`${product.brand ?? ""} ${product.title}`), [criteria.brand.name])
        : false;
    const relevance = wishes ? (matched.length + (brandMatched ? 1 : 0)) / wishes : 1;

    const discount = verifiedDiscount(product);
    const basis = product.reference?.basis;
    const confidence = basis === "list" ? ranking.listPriceConfidence : 1;
    const cheapness = clamp(1 - product.price / (2 * midPrice));
    const { weights } = ranking;
    const score =
      weights.discount * clamp((discount ?? 0) / 60) * confidence +
      weights.price * cheapness +
      weights.value * cheapness * relevance +
      weights.rating * clamp((product.rating ?? 4) - 4) +
      weights.reviews * clamp(Math.log10((product.reviewCount ?? 0) + 1) / 4) +
      weights.promotion * (product.promotion ? 1 : 0);

    const unusual =
      comparable &&
      discount !== null &&
      basis !== "list" &&
      discount >= ranking.anomalyMinDiscount &&
      product.price <= midPrice * ranking.anomalyMaxMedianRatio;
    const kind: Pick["kind"] = unusual
      ? "unusual_price"
      : product.promotion
        ? "flash"
        : discount !== null && discount >= ranking.dealMinDiscount
          ? "deal"
          : null;

    const belowMedian = comparable ? Math.floor((1 - product.price / midPrice) * 100) : 0;
    const labels = brandMatched && criteria.brand ? [criteria.brand.name, ...matched] : matched;
    const reasons: Reason[] = [];
    if (unusual) reasons.push({ code: "unusual_price" });
    if (discount !== null && basis && discount >= ranking.dealMinDiscount) {
      reasons.push({ code: "discount", percent: discount, basis });
    }
    if (labels.length) reasons.push({ code: "matches", labels });
    if (belowMedian >= 10) reasons.push({ code: "below_median", percent: belowMedian, compared: eligible.length });
    if (product.promotion) reasons.push({ code: "promotion" });
    if (product.rating !== null && product.rating >= 4.5 && product.reviewCount !== null) {
      reasons.push({ code: "well_rated", rating: product.rating, reviews: product.reviewCount });
    }
    if (!reasons.length) reasons.push({ code: "relevant" });

    const pick = toPick(product, discount, kind, reasons.slice(0, 2));
    // Relevance comes first: a discount can only win inside the same band.
    return { pick, band: Math.round(relevance * 2), score };
  });

  scored.sort((a, b) => b.band - a.band || b.score - a.score || a.pick.price - b.pick.price);

  const picks: Pick[] = [];
  for (const { pick } of scored) {
    if (picks.some((chosen) => sameProduct(chosen, pick))) rejected.duplicate++;
    else if (picks.length < requirements.maxResults) picks.push(pick);
  }
  return { picks, eligible: scored.length, rejected };
}
