import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/site";
import { guides } from "@/content/guides";
import { defaultLang, href, langs, translations, type Route } from "@/i18n/config";

const url = (path: string) => new URL(path, siteUrl).href;

export default function sitemap(): MetadataRoute.Sitemap {
  const indexed: Route[] = ["home", "deals", "how", "affiliation", "privacy", "cookie", "terms"];
  return [
    ...indexed.flatMap((route) => {
      const languages = Object.fromEntries(Object.entries(translations(route)).map(([lang, path]) => [lang, url(path)]));
      return langs.map((lang) => ({ url: url(href(lang, route)), alternates: { languages } }));
    }),
    ...guides.map(({ lang, slug, updated }) => ({
      url: url(`${lang === defaultLang ? "" : `/${lang}`}/guide/${slug}`),
      lastModified: updated,
    })),
  ];
}
