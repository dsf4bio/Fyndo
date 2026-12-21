import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "../proxy";
import { href, langForCountry, langs, routes, type Route } from "./config";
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

  it("opens the home page by country, unless the visitor chose or is a search engine", () => {
    expect(["IT", null, "ES", "MX", "DE"].map(langForCountry)).toEqual(["it", "it", "es", "es", "en"]);
    const to = (headers: Record<string, string>) => proxy(new NextRequest("https://fyndo.test/", { headers })).headers.get("location");
    expect(to({ "x-vercel-ip-country": "ES" })).toBe("https://fyndo.test/es");
    expect(to({ "x-vercel-ip-country": "ES", cookie: "lang=it" })).toBeNull();
    expect(to({ "x-vercel-ip-country": "IT", cookie: "lang=en" })).toBe("https://fyndo.test/en");
    expect(to({ "x-vercel-ip-country": "US", "user-agent": "Googlebot/2.1" })).toBeNull();
  });

  it("has four short phrases for the animated title", () => {
    for (const lang of langs) {
      expect(ui[lang].hero.phrases).toHaveLength(4);
      for (const phrase of ui[lang].hero.phrases) expect(phrase.length).toBeLessThanOrEqual(14);
    }
  });
});
