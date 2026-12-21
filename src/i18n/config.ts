export const langs = ["it", "en", "es"] as const;
export type Lang = (typeof langs)[number];
export const defaultLang: Lang = "it";

export const LANG_COOKIE = "lang";

const ITALIAN = ["IT", "SM", "VA"];
const SPANISH = ["ES", "MX", "AR", "CO", "CL", "PE", "VE", "EC", "GT", "CU", "BO", "DO", "HN", "PY", "SV", "NI", "CR", "PA", "UY", "PR"];

/** Language for a two-letter country code. Italian when the country is unknown. */
export function langForCountry(country: string | null): Lang {
  if (!country || ITALIAN.includes(country)) return defaultLang;
  return SPANISH.includes(country) ? "es" : "en";
}

export const isLang = (value: unknown): value is Lang => langs.includes(value as Lang);

/**
 * Public address of each page. The Italian one is also the folder name in src/app/[lang]:
 * next.config.ts maps the others onto it. Italian has no language prefix.
 */
export const routes = {
  home: { it: "", en: "", es: "" },
  search: { it: "cerca", en: "search", es: "buscar" },
  deals: { it: "offerte", en: "deals", es: "ofertas" },
  list: { it: "lista", en: "list", es: "lista" },
  how: { it: "come-funziona", en: "how-it-works", es: "como-funciona" },
  affiliation: { it: "affiliazione", en: "affiliate", es: "afiliacion" },
  privacy: { it: "privacy", en: "privacy", es: "privacidad" },
  cookie: { it: "cookie", en: "cookies", es: "cookies" },
  terms: { it: "termini", en: "terms", es: "terminos" },
} as const satisfies Record<string, Record<Lang, string>>;

export type Route = keyof typeof routes;

export function href(lang: Lang, route: Route): string {
  const parts = [lang === defaultLang ? "" : lang, routes[route][lang]].filter(Boolean);
  return `/${parts.join("/")}`;
}

/** The same page in every language, for search engines. */
export const translations = (route: Route) => ({
  ...Object.fromEntries(langs.map((lang) => [lang, href(lang, route)])),
  "x-default": href(defaultLang, route),
});
