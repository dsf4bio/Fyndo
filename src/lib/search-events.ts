import type { Pick } from "@/server/engine/types";

export interface Understood {
  category: string;
  brand: string | null;
  minPrice: number | null;
  maxPrice: number | null;
  required: string[];
  preferred: string[];
  excluded: string[];
}

/** Chosen by hand by the visitor. They replace what the AI understood. */
export interface SearchFilters {
  minPrice: number | null;
  maxPrice: number | null;
  searchIndex: string | null;
}

export type SearchErrorCode =
  | "not_configured"
  | "busy"
  | "unavailable"
  | "unsupported"
  | "price_out_of_range"
  | "invalid"
  | "too_many";

/** One line of the /api/search response, which is newline-delimited JSON. */
export type SearchEvent =
  | { type: "stage"; stage: "understand" }
  | { type: "stage"; stage: "search"; understood: Understood }
  | { type: "stage"; stage: "select"; found: number }
  | { type: "clarify"; question: string; options: string[] }
  | { type: "done"; picks: Pick[]; checkedAt: string }
  | { type: "error"; code: SearchErrorCode };

export const MAX_QUERY_LENGTH = 300;
