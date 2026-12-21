import { describe, expect, it } from "vitest";
import { href, langs, routes, type Route } from "./config";
import { ui } from "./index";

describe("languages", () => {
  it("gives every page its own address", () => {
    const all = langs.flatMap((lang) => (Object.keys(routes) as Route[]).map((route) => href(lang, route)));
    expect(new Set(all).size).toBe(all.length);
    expect([href("it", "home"), href("en", "home"), href("it", "search"), href("es", "search")]).toEqual(["/", "/en", "/cerca", "/es/buscar"]);
  });

  it("has four short phrases for the animated title", () => {
    for (const lang of langs) {
      expect(ui[lang].hero.phrases).toHaveLength(4);
      for (const phrase of ui[lang].hero.phrases) expect(phrase.length).toBeLessThanOrEqual(14);
    }
  });
});
