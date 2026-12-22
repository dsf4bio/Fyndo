"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { useEffect, useState } from "react";
import { ui } from "@/i18n";
import { href, type Lang } from "@/i18n/config";
import { MAX_QUERY_LENGTH } from "@/lib/search-events";

export function SearchBar({ lang, defaultValue = "", autoFocus = false }: { lang: Lang; defaultValue?: string; autoFocus?: boolean }) {
  const { searchBar } = ui[lang];
  const [empty, setEmpty] = useState(!defaultValue);
  const [hint, setHint] = useState(0);

  // The examples teach what can be asked: budget and requirements, not only a product name.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (!document.activeElement?.matches("textarea")) setHint((value) => (value + 1) % searchBar.hints.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [searchBar.hints.length]);
  return (
    <Form
      action={href(lang, "search")}
      role="search"
      className="card flex flex-col gap-2 p-2 transition-colors focus-within:border-brand sm:flex-row sm:items-stretch"
    >
      <label className="flex min-h-12 flex-1 cursor-text items-center gap-3 px-3 py-2">
        <Search aria-hidden className="size-6 shrink-0 text-mute" />
        <span className="sr-only">{searchBar.label}</span>
        <span className="relative w-full">
          {/* Not a placeholder: a placeholder wraps and would change the height at every turn. */}
          {empty && (
            <span key={hint} aria-hidden className="arrive pointer-events-none absolute inset-x-0 top-0 truncate text-lg leading-snug text-mute">
              {searchBar.hints[hint]}
            </span>
          )}
          <textarea
            // A new search from the address bar or an example must replace the text.
            key={defaultValue}
            name="q"
            rows={1}
            required
            minLength={2}
            maxLength={MAX_QUERY_LENGTH}
            defaultValue={defaultValue}
            autoFocus={autoFocus}
            enterKeyHint="search"
            className="field-sizing-content max-h-40 w-full resize-none bg-transparent text-lg leading-snug outline-none placeholder:text-mute"
            onInput={(event) => setEmpty(!event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
        </span>
      </label>
      <button className="button text-lg sm:px-7">{searchBar.button}</button>
    </Form>
  );
}
