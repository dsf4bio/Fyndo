import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";
import { guidePath, guides } from "@/content/guides";
import { href, langs, translations, type Route } from "@/i18n/config";

const url = (path: string) => new URL(path, siteUrl).href;

export default function sitemap(): MetadataRoute.Sitemap {
  // The deals page is left out: it can be empty, and then it carries a noindex tag. The menu links to it.
  const indexed: Route[] = ["home", "how", "affiliation", "privacy", "cookie", "terms"];
  return [
    ...indexed.flatMap((route) => {
      const languages = Object.fromEntries(Object.entries(translations(route)).map(([lang, path]) => [lang, url(path)]));
      return langs.map((lang) => ({ url: url(href(lang, route)), alternates: { languages } }));
    }),
    ...langs.flatMap((lang) => (guides[lang].length ? [{ url: url(guidePath(lang)) }] : [])),
    ...langs.flatMap((lang) => guides[lang].map(({ slug, updated }) => ({ url: url(guidePath(lang, slug)), lastModified: updated }))),
  ];
}
