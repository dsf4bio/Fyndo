"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { ui } from "@/i18n";
import { href, type Lang } from "@/i18n/config";
import { MAX_QUERY_LENGTH } from "@/lib/search-events";

export function SearchBar({ lang, defaultValue = "", autoFocus = false }: { lang: Lang; defaultValue?: string; autoFocus?: boolean }) {
  const { searchBar } = ui[lang];
  return (
    <Form
      action={href(lang, "search")}
      role="search"
      className="card flex flex-col gap-2 p-2 transition-colors focus-within:border-brand sm:flex-row sm:items-stretch"
    >
      <label className="flex min-h-12 flex-1 cursor-text items-center gap-3 px-3 py-2">
        <Search aria-hidden className="size-6 shrink-0 text-mute" />
        <span className="sr-only">{searchBar.label}</span>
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
          placeholder={searchBar.placeholder}
          className="field-sizing-content max-h-40 w-full resize-none bg-transparent text-lg leading-snug outline-none placeholder:text-mute"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
      </label>
      <button className="button text-lg sm:px-7">{searchBar.button}</button>
    </Form>
  );
}
