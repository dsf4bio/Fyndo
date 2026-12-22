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
  const { hints } = searchBar;
  // Starts complete: that is what people see with reduced motion or before the page is ready.
  const [typed, setTyped] = useState({ hint: 0, length: hints[0]!.length, deleting: false });
  const hint = hints[typed.hint]!;

  // Typewriter loop. The examples teach what can be asked: a budget and requirements, not only a name.
  useEffect(() => {
    if (!empty || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { length, deleting } = typed;
    const complete = !deleting && length === hint.length;
    const timer = setTimeout(() => {
      if (complete) {
        // Rests on the whole example while the field is in use.
        setTyped({ ...typed, deleting: !document.activeElement?.matches("textarea") });
      } else if (deleting && length === 0) {
        setTyped({ hint: (typed.hint + 1) % hints.length, length: 0, deleting: false });
      } else {
        setTyped({ ...typed, length: length + (deleting ? -1 : 1) });
      }
    }, complete ? 2000 : deleting ? 25 : 60);
    return () => clearTimeout(timer);
  }, [typed, empty, hint, hints.length]);

  return (
    <Form
      action={href(lang, "search")}
      role="search"
      className="card flex flex-col gap-2 p-2 transition-colors focus-within:border-brand sm:flex-row sm:items-stretch"
    >
      <label className="group flex min-h-12 flex-1 cursor-text items-center gap-3 px-3 py-2">
        <Search aria-hidden className="size-6 shrink-0 text-mute" />
        <span className="sr-only">{searchBar.label}</span>
        <span className="relative w-full">
          {/* Not a placeholder: its text could not have a cursor, and would wrap onto a second line. */}
          {empty && (
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 truncate text-lg leading-snug text-mute">
              {hint.slice(0, typed.length)}
              <span className="ml-0.5 border-l-2 border-brand group-focus-within:hidden motion-safe:animate-pulse motion-reduce:hidden" />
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
