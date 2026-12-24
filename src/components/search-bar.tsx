"use client";

import { Search, X } from "lucide-react";
import Form from "next/form";
import { useEffect, useRef, useState } from "react";
import { HeroArt } from "@/components/hero-art";
import { ui } from "@/i18n";
import { href, type Lang } from "@/i18n/config";
import { MAX_QUERY_LENGTH } from "@/lib/search-events";

export function SearchBar({ lang, defaultValue = "", autoFocus = false }: { lang: Lang; defaultValue?: string; autoFocus?: boolean }) {
  const { searchBar } = ui[lang];
  const [empty, setEmpty] = useState(!defaultValue);
  const { hints } = searchBar;
  const [guide, setGuide] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  // Starts complete: that is what people see with reduced motion or before the page is ready.
  const [typed, setTyped] = useState({ hint: 0, length: hints[0]!.length, deleting: false });
  const hint = hints[typed.hint]!;

  // Typewriter loop. The examples teach to say what the product is for. No prices: the catalogue may have nothing there.
  useEffect(() => {
    if (!empty || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { length, deleting } = typed;
    const complete = !deleting && length === hint.length;
    const timer = setTimeout(() => {
      if (complete) {
        setTyped({ ...typed, deleting: true });
      } else if (deleting && length === 0) {
        setTyped({ hint: (typed.hint + 1) % hints.length, length: 0, deleting: false });
      } else {
        setTyped({ ...typed, length: length + (deleting ? -1 : 1) });
      }
    }, complete ? 2000 : deleting ? 25 : 60);
    return () => clearTimeout(timer);
  }, [typed, empty, hint, hints.length]);

  useEffect(() => {
    if (!guide) return;
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setGuide(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGuide(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [guide]);

  const fillWith = (text: string) => {
    field.current!.value = text;
    field.current!.focus();
    setEmpty(!text);
    setGuide(false);
  };

  return (
    <div ref={box} className="relative">
      <Form
        action={href(lang, "search")}
        role="search"
        // Our guide replaces the browser's own message.
        noValidate
        onSubmit={(event) => {
          if (field.current!.value.trim().length >= 2) return;
          event.preventDefault();
          setGuide(true);
          // On touch screens the keyboard would cover the guide.
          if (matchMedia("(pointer: coarse)").matches) field.current!.blur();
          else field.current!.focus();
        }}
        className="card flex flex-col gap-2 p-2 transition-colors focus-within:border-brand sm:flex-row sm:items-stretch"
      >
        {/* The field fills the whole box: a selection may start anywhere in it. */}
        <div className="group relative flex min-h-12 flex-1 items-center">
          <Search aria-hidden className="pointer-events-none absolute left-3 size-6 text-mute" />
          {/* Not a placeholder: its text could not have a cursor, and would wrap onto a second line. */}
          {empty && (
            <span aria-hidden className="pointer-events-none absolute inset-x-12 top-3 truncate group-focus-within:hidden text-lg leading-snug text-mute">
              {hint.slice(0, typed.length)}
              <span className="ml-0.5 border-l-2 border-brand motion-safe:animate-pulse motion-reduce:hidden" />
            </span>
          )}
          <textarea
            // A new search from the address bar or an example must replace the text.
            key={defaultValue}
            ref={field}
            name="q"
            aria-label={searchBar.label}
            rows={1}
            required
            minLength={2}
            maxLength={MAX_QUERY_LENGTH}
            defaultValue={defaultValue}
            autoFocus={autoFocus}
            enterKeyHint="search"
            className="field-sizing-content max-h-40 w-full resize-none bg-transparent px-12 py-3 text-lg leading-snug outline-none placeholder:text-mute"
            onInput={(event) => {
              setEmpty(!event.currentTarget.value);
              setGuide(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
          />
          {!empty && (
            <button
              type="button"
              aria-label={searchBar.clear}
              onClick={() => fillWith("")}
              className="absolute right-0 flex size-11 cursor-pointer items-center justify-center rounded-full text-mute hover:text-brand"
            >
              <X aria-hidden className="size-5" />
            </button>
          )}
        </div>
        <button className="button text-lg sm:px-7">{searchBar.button}</button>
      </Form>
      {guide && (
        <div className="absolute inset-x-0 top-full z-10 mt-3">
          <span aria-hidden className="absolute -top-2 left-8 size-4 rotate-45 border-t border-l border-brand bg-paper" />
          <div className="arrive card flex items-start gap-3 border-brand p-4 text-left">
            <HeroArt className="w-16 shrink-0 sm:w-20" />
            <div className="min-w-0">
              <p role="alert" className="font-bold">{searchBar.guide}</p>
              <p className="mt-1 text-sm text-mute">{searchBar.guideTry}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {hints.slice(0, 3).map((example) => (
                  <li key={example}>
                    <button
                      type="button"
                      onClick={() => fillWith(example)}
                      className="min-h-11 cursor-pointer rounded-full border border-line px-4 text-sm font-medium transition-colors hover:border-brand hover:text-brand"
                    >
                      {example}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
