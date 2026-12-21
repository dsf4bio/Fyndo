import { expect, it } from "vitest";
import { langs } from "@/i18n/config";
import { pages } from "@/i18n/pages";
import { ui } from "@/i18n";
import { guides } from "./guides";

it("gives every indexed page a unique title and description that fit in search results", () => {
  for (const lang of langs) {
    const entries = [
      ui[lang].meta,
      ui[lang].deals,
      ...(guides[lang].length ? [ui[lang].guides] : []),
      ...Object.values(pages[lang]),
      ...guides[lang],
    ];
    expect(new Set(entries.map(({ title }) => title)).size).toBe(entries.length);
    expect(new Set(entries.map(({ description }) => description)).size).toBe(entries.length);
    for (const { title, description } of entries) {
      expect(title.length, title).toBeLessThanOrEqual(60);
      expect(description.length, description).toBeLessThanOrEqual(160);
    }
  }
});
