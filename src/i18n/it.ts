import type { SearchErrorCode, Understood } from "@/lib/search-events";
import type { Pick, Reason } from "@/server/engine/types";

const LOCALE = "it-IT";
const TIME_ZONE = "Europe/Rome";

export const formatPrice = (amount: number, currency: string) =>
  new Intl.NumberFormat(LOCALE, { style: "currency", currency }).format(amount);

const formatNumber = (value: number) => new Intl.NumberFormat(LOCALE).format(value);

export const formatMoment = (iso: string) =>
  new Intl.DateTimeFormat(LOCALE, {
    day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: TIME_ZONE,
  }).format(new Date(iso));

/** Categories offered to visitors. Amazon has more: the AI picks among all of them. */
export const categories = [
  { searchIndex: "Electronics", label: "Elettronica" },
  { searchIndex: "HomeAndKitchen", label: "Casa e cucina" },
  { searchIndex: "VideoGames", label: "Gaming" },
  { searchIndex: "Beauty", label: "Bellezza" },
  { searchIndex: "Computers", label: "Informatica" },
  { searchIndex: "ToolsAndHomeImprovement", label: "Fai da te" },
] as const;

const basisName = {
  was: "prezzo precedente",
  lowest: "prezzo più basso recente",
  list: "prezzo consigliato",
};

export const referenceLabel = (basis: keyof typeof basisName) => basisName[basis];

export const referenceExplanation = {
  was: "Lo sconto è calcolato sul prezzo precedente comunicato da Amazon.",
  lowest: "Lo sconto è calcolato sul prezzo più basso recente comunicato da Amazon.",
  list: "Lo sconto è calcolato sul prezzo consigliato dal produttore, non su un prezzo già praticato.",
};

export function reasonText(reason: Reason): string {
  switch (reason.code) {
    case "unusual_price":
      return "Prezzo molto più basso di quello dei prodotti simili.";
    case "discount":
      return `Costa il ${reason.percent}% in meno del ${basisName[reason.basis]}.`;
    case "promotion":
      return "È in promozione per un periodo limitato.";
    case "below_median":
      return `Costa il ${reason.percent}% in meno del prezzo mediano dei ${reason.compared} prodotti confrontati.`;
    case "matches":
      return `Ha ciò che preferisci: ${reason.labels.join(", ")}.`;
    case "well_rated":
      return `Valutato ${formatNumber(reason.rating)} su 5 da ${formatNumber(reason.reviews)} clienti.`;
    case "relevant":
      return "Corrisponde a ciò che hai chiesto.";
  }
}

export function kindLabel(pick: Pick): string | null {
  if (pick.kind === "unusual_price") return "Prezzo insolito";
  if (pick.kind !== "flash" || !pick.promotion) return null;
  const name = pick.promotion.lightning ? "Offerta lampo" : "Offerta a tempo";
  return pick.promotion.endsAt ? `${name} fino al ${formatMoment(pick.promotion.endsAt)}` : name;
}

export const ratingText = (rating: number, reviews: number) =>
  `${formatNumber(rating)} su 5, ${formatNumber(reviews)} recensioni`;

export function understoodText(understood: Understood, currency: string): string {
  const { minPrice, maxPrice } = understood;
  const euros = (amount: number) =>
    new Intl.NumberFormat(LOCALE, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  return [
    understood.category,
    understood.brand,
    minPrice !== null && maxPrice !== null
      ? `da ${euros(minPrice)} a ${euros(maxPrice)}`
      : maxPrice !== null
        ? `fino a ${euros(maxPrice)}`
        : minPrice !== null && `da ${euros(minPrice)}`,
    ...understood.required,
    ...understood.preferred.map((label) => `meglio se: ${label}`),
    ...understood.excluded.map((label) => `escluso: ${label}`),
  ]
    .filter(Boolean)
    .join(" · ");
}

export const errorText: Record<SearchErrorCode, { title: string; text: string; retry: boolean }> = {
  not_configured: {
    title: "La ricerca non è ancora attiva",
    text: "Il collegamento con il catalogo Amazon deve essere completato. Non mostriamo prodotti di esempio al suo posto.",
    retry: false,
  },
  busy: {
    title: "Troppe ricerche in questo momento",
    text: "Il catalogo accetta un numero limitato di richieste. Riprova tra qualche secondo.",
    retry: true,
  },
  unavailable: {
    title: "Il catalogo non risponde",
    text: "Non siamo riusciti a leggere prezzi aggiornati, quindi non mostriamo risultati. Riprova tra poco.",
    retry: true,
  },
  unsupported: {
    title: "Non è un prodotto che possiamo cercare",
    text: "Descrivi un oggetto da acquistare, per esempio “cuffie Bluetooth fino a 100 euro”.",
    retry: false,
  },
  price_out_of_range: {
    title: "Controlla la fascia di prezzo",
    text: "Il prezzo richiesto non è valido. Modifica l'importo e riprova.",
    retry: false,
  },
  invalid: {
    title: "Richiesta non valida",
    text: "Scrivi cosa cerchi usando da 2 a 300 caratteri.",
    retry: false,
  },
  too_many: {
    title: "Hai fatto molte ricerche in poco tempo",
    text: "Aspetta un minuto e riprova.",
    retry: true,
  },
};
