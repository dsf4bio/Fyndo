"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { href, langs, routes, type Lang, type Route } from "@/i18n/config";

/** Same page in the other languages. A full page load, because the document language changes. */
export function LanguagePicker({ lang, label }: { lang: Lang; label: string }) {
  const segment = useSelectedLayoutSegment();
  const { [0]: route = "home" } = (Object.keys(routes) as Route[]).filter((name) => routes[name].it === (segment ?? ""));
  return (
    <nav aria-label={label}>
      <ul className="flex rounded-full border border-line bg-paper p-1 text-sm font-semibold">
        {langs.map((code) => (
          <li key={code}>
            <a
              href={href(code, route)}
              hrefLang={code}
              lang={code}
              aria-label={new Intl.DisplayNames(code, { type: "language" }).of(code)}
              aria-current={code === lang ? "true" : undefined}
              // Keeps the search in progress.
              onClick={(event) => { event.currentTarget.search = location.search; }}
              className="flex min-h-9 min-w-10 items-center justify-center rounded-full uppercase text-mute hover:text-brand aria-[current=true]:bg-brand aria-[current=true]:text-paper"
            >
              {code}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
