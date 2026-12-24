import type { Lang } from "@/i18n/config";
import { guidesIt } from "./guides.it";

/**
 * Editorial guides. Each one becomes /guide/<slug>, after its language prefix, and enters the sitemap.
 * Add one only when it answers a real question, and have a person read it before it goes online.
 */
export interface Guide {
  slug: string;
  title: string;
  description: string;
  /** ISO date. */
  published: string;
  /** ISO date of the last real revision. */
  updated: string;
  intro: string;
  /** The answer in a few lines, each one explained in a section below. */
  summary: string[];
  sections: { heading: string; paragraphs: string[]; list?: string[] }[];
  source?: { label: string; url: string };
  /** Search suggested at the end of the guide. */
  search: string;
}

/** A language without guides shows no link to them. */
export const guides: Record<Lang, Guide[]> = { it: guidesIt, en: [], es: [] };

export const guidePath = (lang: Lang, slug?: string) => `${lang === "it" ? "" : `/${lang}`}/guide${slug ? `/${slug}` : ""}`;
