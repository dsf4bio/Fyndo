"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { MAX_QUERY_LENGTH } from "@/lib/search-events";

export function SearchBar({ defaultValue = "", autoFocus = false }: { defaultValue?: string; autoFocus?: boolean }) {
  return (
    <Form
      action="/cerca"
      role="search"
      className="card flex flex-col gap-2 p-2 transition-colors focus-within:border-brand sm:flex-row sm:items-stretch"
    >
      <label className="flex min-h-12 flex-1 cursor-text items-center gap-3 px-3 py-2">
        <Search aria-hidden className="size-6 shrink-0 text-mute" />
        <span className="sr-only">Cosa cerchi?</span>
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
          placeholder="Aspirapolvere senza fili, massimo 250 euro"
          className="field-sizing-content max-h-40 w-full resize-none bg-transparent text-lg leading-snug outline-none placeholder:text-mute"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
      </label>
      <button className="button text-lg sm:px-7">Find my deal</button>
    </Form>
  );
}
