import type { Pick } from "@/server/engine/types";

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
  | { type: "stage"; stage: "search"; category: string }
  | { type: "stage"; stage: "select"; found: number }
  | { type: "clarify"; question: string; options: string[] }
  | { type: "done"; picks: Pick[]; checkedAt: string }
  /** The store gives no data right now: the search continues on its own site. */
  | { type: "handoff"; url: string; category: string; minPrice: number | null; maxPrice: number | null; wishes: string[] }
  | { type: "error"; code: SearchErrorCode };

/** The /api/list response. */
export type ListAnswer = { picks: Pick[]; checkedAt: string } | { code: SearchErrorCode };

export const MAX_QUERY_LENGTH = 300;
