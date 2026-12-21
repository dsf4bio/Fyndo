import type { MetadataRoute } from "next";
import { defaultMarket } from "@/config/markets";
import { siteUrl } from "@/config/site";
import { guidePath, guides } from "@/content/guides";
import { href, langs, translations, type Route } from "@/i18n/config";
import { marketplaceConfigured } from "@/server/marketplaces";

const url = (path: string) => new URL(path, siteUrl).href;

export default function sitemap(): MetadataRoute.Sitemap {
  const indexed: Route[] = ["home", "how", "affiliation", "privacy", "cookie", "terms"];
  // Without a catalogue the deals page is empty and carries a noindex tag.
  if (marketplaceConfigured(defaultMarket)) indexed.push("deals");
  return [
    ...indexed.flatMap((route) => {
      const languages = Object.fromEntries(Object.entries(translations(route)).map(([lang, path]) => [lang, url(path)]));
      return langs.map((lang) => ({ url: url(href(lang, route)), alternates: { languages } }));
    }),
    ...langs.flatMap((lang) => (guides[lang].length ? [{ url: url(guidePath(lang)) }] : [])),
    ...langs.flatMap((lang) => guides[lang].map(({ slug, updated }) => ({ url: url(guidePath(lang, slug)), lastModified: updated }))),
  ];
}
