import { describe, expect, it } from "vitest";
import { href, langs, routes, type Route } from "./config";
import { ui } from "./index";

describe("languages", () => {
  it("gives every page its own address", () => {
    const all = langs.flatMap((lang) => (Object.keys(routes) as Route[]).map((route) => href(lang, route)));
    expect(new Set(all).size).toBe(all.length);
    expect([href("it", "home"), href("en", "home"), href("it", "search"), href("es", "search")]).toEqual(["/", "/en", "/cerca", "/es/buscar"]);
  });

  it("introduces the results, even when the AI names no category", () => {
    expect(ui.it.results.heading("gli aspirapolvere", 5)).toBe("Ecco gli aspirapolvere più convenienti attualmente su Amazon");
    expect(ui.it.results.heading("", 5)).toBe("Ecco le offerte più convenienti attualmente su Amazon");
  });

  it("has four short phrases for the animated title", () => {
    for (const lang of langs) {
      expect(ui[lang].hero.phrases).toHaveLength(4);
      for (const phrase of ui[lang].hero.phrases) expect(phrase.length).toBeLessThanOrEqual(14);
    }
  });
});
