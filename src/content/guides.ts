import type { Lang } from "@/i18n/config";

/** Editorial guides, written by people. Each one becomes /guide/<slug>, after its language prefix, and enters the sitemap. */
export interface Guide {
  lang: Lang;
  slug: string;
  title: string;
  description: string;
  /** ISO date of the last real revision. */
  updated: string;
  sections: { heading: string; paragraphs: string[] }[];
  /** Search suggested at the end of the guide. */
  search: string;
}

export const guides: Guide[] = [];
