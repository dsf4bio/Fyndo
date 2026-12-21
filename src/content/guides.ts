/** Editorial guides, written by people. Each one becomes /guide/<slug> and enters the sitemap. */
export interface Guide {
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
