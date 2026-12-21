"use client";

import { ChevronDown } from "lucide-react";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef } from "react";
import { href, LANG_COOKIE, langs, routes, type Lang, type Route } from "@/i18n/config";

const name = (code: Lang) => {
  const text = new Intl.DisplayNames(code, { type: "language" }).of(code)!;
  return text[0]!.toUpperCase() + text.slice(1);
};

/** Current language, opening onto the others. A full page load, because the document language changes. */
export function LanguagePicker({ lang, label }: { lang: Lang; label: string }) {
  const segment = useSelectedLayoutSegment();
  const { [0]: route = "home" } = (Object.keys(routes) as Route[]).filter((key) => routes[key].it === (segment ?? ""));
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (event: PointerEvent | KeyboardEvent) => {
      const outside = event instanceof KeyboardEvent ? event.key === "Escape" : !menu.current?.contains(event.target as Node);
      if (outside) menu.current?.removeAttribute("open");
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <nav aria-label={label} className="relative">
      <details ref={menu} className="group">
        <summary
          aria-label={`${label}: ${name(lang)}`}
          className="flex h-9 cursor-pointer list-none items-center gap-1 rounded-full border border-line bg-paper pr-2 pl-3 text-sm font-semibold uppercase hover:border-brand [&::-webkit-details-marker]:hidden"
        >
          {lang}
          <ChevronDown aria-hidden className="size-4 text-mute transition-transform group-open:rotate-180" />
        </summary>
        <ul className="card absolute top-full right-0 z-30 mt-2 w-40 p-1.5">
          {langs.map((code) => (
            <li key={code}>
              <a
                href={href(code, route)}
                hrefLang={code}
                lang={code}
                aria-current={code === lang ? "true" : undefined}
                onClick={(event) => {
                  // Remembered so that the visitor's country does not override this choice.
                  document.cookie = `${LANG_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
                  // Keeps the search in progress.
                  event.currentTarget.search = location.search;
                }}
                className="flex min-h-11 items-center rounded-xl px-3 font-medium hover:bg-mist aria-[current=true]:font-bold aria-[current=true]:text-brand"
              >
                {name(code)}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}
