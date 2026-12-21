import type { Understood } from "@/lib/search-events";
import type { Pick, Reason } from "@/server/engine/types";
import type { Lang } from "./config";
import { en } from "./ui/en";
import { es } from "./ui/es";
import { it, type Ui } from "./ui/it";

export const ui: Record<Lang, Ui> = { it, en, es };

/** Categories offered to visitors. Amazon has more: the AI picks among all of them. */
export const categories = ["Electronics", "HomeAndKitchen", "VideoGames", "Beauty", "Computers", "ToolsAndHomeImprovement"] as const;

/** The shops served are Italian: offers end at Italian time in every language. */
const TIME_ZONE = "Europe/Rome";

const formatNumber = (lang: Lang, value: number) => new Intl.NumberFormat(ui[lang].locale).format(value);

export const formatPrice = (lang: Lang, amount: number, currency: string, maximumFractionDigits = 2) =>
  new Intl.NumberFormat(ui[lang].locale, { style: "currency", currency, maximumFractionDigits }).format(amount);

export const formatMoment = (lang: Lang, iso: string) =>
  new Intl.DateTimeFormat(ui[lang].locale, {
    day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE,
  }).format(new Date(iso));

export function reasonText(lang: Lang, reason: Reason): string {
  const { reasons, basis } = ui[lang];
  switch (reason.code) {
    case "unusual_price": return reasons.unusual;
    case "discount": return reasons.discount(reason.percent, basis[reason.basis]);
    case "promotion": return reasons.promotion;
    case "below_median": return reasons.belowMedian(reason.percent, reason.compared);
    case "matches": return reasons.matches(reason.labels.join(", "));
    case "well_rated": return reasons.rated(formatNumber(lang, reason.rating), formatNumber(lang, reason.reviews));
    case "relevant": return reasons.relevant;
  }
}

export function kindLabel(lang: Lang, pick: Pick): string | null {
  const { product } = ui[lang];
  if (pick.kind === "unusual_price") return product.unusual;
  if (pick.kind !== "flash" || !pick.promotion) return null;
  const offer = pick.promotion.lightning ? product.lightning : product.timed;
  return pick.promotion.endsAt ? product.until(offer, formatMoment(lang, pick.promotion.endsAt)) : offer;
}

export const ratingText = (lang: Lang, rating: number, reviews: number) =>
  ui[lang].product.rating(formatNumber(lang, rating), formatNumber(lang, reviews));

export function understoodText(lang: Lang, understood: Understood, currency: string): string {
  const copy = ui[lang].understood;
  const min = understood.minPrice === null ? null : formatPrice(lang, understood.minPrice, currency, 0);
  const max = understood.maxPrice === null ? null : formatPrice(lang, understood.maxPrice, currency, 0);
  return [
    understood.category,
    understood.brand,
    min && max ? copy.between(min, max) : max ? copy.upTo(max) : min && copy.from(min),
    ...understood.required,
    ...understood.preferred.map(copy.preferred),
    ...understood.excluded.map(copy.excluded),
  ]
    .filter(Boolean)
    .join(" · ");
}
