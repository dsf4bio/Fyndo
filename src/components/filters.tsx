"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { categories, ui } from "@/i18n";
import { href, type Lang } from "@/i18n/config";
import type { SearchFilters } from "@/lib/search-events";

/** Narrows the search itself, not just the five products on screen. */
export function Filters({ lang, query, filters }: { lang: Lang; query: string; filters: SearchFilters }) {
  const { filters: copy, categories: names } = ui[lang];
  const active = Object.values(filters).filter((value) => value !== null).length;
  const form = (
    <Form action={href(lang, "search")} className="space-y-5">
      <input type="hidden" name="q" value={query} />
      <fieldset>
        <legend className="mb-2 font-bold">{copy.price}</legend>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          <label className="relative block">
            <span className="sr-only">{copy.min}</span>
            <input className="field" type="number" name="min" min={1} inputMode="numeric" placeholder="Min €" defaultValue={filters.minPrice ?? ""} />
          </label>
          <label className="relative block">
            <span className="sr-only">{copy.max}</span>
            <input className="field" type="number" name="max" min={1} inputMode="numeric" placeholder="Max €" defaultValue={filters.maxPrice ?? ""} />
          </label>
        </div>
      </fieldset>
      <label className="block">
        <span className="mb-2 block font-bold">{copy.category}</span>
        <select name="cat" className="field" defaultValue={filters.searchIndex ?? ""}>
          <option value="">{copy.automatic}</option>
          {categories.map((category) => <option key={category} value={category}>{names[category]}</option>)}
        </select>
      </label>
      <div className="grid gap-2">
        <button className="button">{copy.apply}</button>
        {active > 0 && (
          <Link
            href={{ pathname: href(lang, "search"), query: { q: query } }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line font-semibold hover:bg-mist"
          >
            <RotateCcw aria-hidden className="size-4" />
            {copy.reset}
          </Link>
        )}
      </div>
    </Form>
  );
  return (
    <>
      <details className="card lg:hidden">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2 px-4 font-semibold [&::-webkit-details-marker]:hidden">
          <SlidersHorizontal aria-hidden className="size-5" />
          {copy.title}{active > 0 && ` (${active})`}
        </summary>
        <div className="border-t border-line p-4">{form}</div>
      </details>
      <aside aria-label={copy.title} className="card p-5 max-lg:hidden">{form}</aside>
    </>
  );
}
