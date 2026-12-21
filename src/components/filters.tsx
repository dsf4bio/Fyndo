"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { categories } from "@/i18n/it";
import type { SearchFilters } from "@/lib/search-events";

/** Narrows the search itself, not just the five products on screen. */
export function Filters({ query, filters }: { query: string; filters: SearchFilters }) {
  const active = Object.values(filters).filter((value) => value !== null).length;
  const form = (
    <Form action="/cerca" className="space-y-5">
      <input type="hidden" name="q" value={query} />
      <fieldset>
        <legend className="mb-2 font-bold">Prezzo</legend>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          <label className="relative block">
            <span className="sr-only">Prezzo minimo in euro</span>
            <input className="field" type="number" name="min" min={1} inputMode="numeric" placeholder="Min €" defaultValue={filters.minPrice ?? ""} />
          </label>
          <label className="relative block">
            <span className="sr-only">Prezzo massimo in euro</span>
            <input className="field" type="number" name="max" min={1} inputMode="numeric" placeholder="Max €" defaultValue={filters.maxPrice ?? ""} />
          </label>
        </div>
      </fieldset>
      <label className="block">
        <span className="mb-2 block font-bold">Categoria</span>
        <select name="categoria" className="field" defaultValue={filters.searchIndex ?? ""}>
          <option value="">Automatica</option>
          {categories.map(({ searchIndex, label }) => <option key={searchIndex} value={searchIndex}>{label}</option>)}
        </select>
      </label>
      <div className="grid gap-2">
        <button className="button">Applica</button>
        {active > 0 && (
          <Link
            href={{ pathname: "/cerca", query: { q: query } }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line font-semibold hover:bg-mist"
          >
            <RotateCcw aria-hidden className="size-4" />
            Azzera filtri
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
          Filtri{active > 0 && ` (${active})`}
        </summary>
        <div className="border-t border-line p-4">{form}</div>
      </details>
      <aside aria-label="Filtri" className="card p-5 max-lg:hidden">{form}</aside>
    </>
  );
}
