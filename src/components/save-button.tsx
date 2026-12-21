"use client";

import { Heart } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { ui } from "@/i18n";
import type { Lang } from "@/i18n/config";
import { LIST_KEY, MAX_SAVED, parseList, toggleSaved } from "@/lib/saved-list";

const listeners = new Set<() => void>();
// Used when the browser refuses to store: the list then lasts until the page is closed.
let unsaved: string | null = null;

function read(): string {
  if (unsaved !== null) return unsaved;
  try {
    return localStorage.getItem(LIST_KEY) ?? "";
  } catch {
    return "";
  }
}

function write(ids: string[]) {
  const text = JSON.stringify(ids);
  try {
    localStorage.setItem(LIST_KEY, text);
    unsaved = null;
  } catch {
    unsaved = text;
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changed the list.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const readSaved = () => parseList(read());
export const removeSaved = (gone: string[]) => write(readSaved().filter((id) => !gone.includes(id)));

export function useSaved(): string[] {
  const text = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => parseList(text), [text]);
}

export function SaveButton({ lang, id, title, className = "" }: { lang: Lang; id: string; title: string; className?: string }) {
  const copy = ui[lang].list;
  const saved = useSaved().includes(id);
  const [full, setFull] = useState(false);
  const toggle = () => {
    const next = toggleSaved(readSaved(), id);
    setFull(!next);
    if (next) write(next);
  };
  return (
    <div className={`relative shrink-0 ${className}`}>
      <button
        type="button"
        onClick={toggle}
        onBlur={() => setFull(false)}
        aria-pressed={saved}
        aria-label={`${copy.save}: ${title}`}
        title={saved ? copy.remove : copy.save}
        className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-paper text-mute transition-colors hover:border-price hover:text-price aria-pressed:text-price"
      >
        <Heart aria-hidden className={`size-5 ${saved ? "fill-price" : ""}`} />
      </button>
      <p role="status" className={full ? "card absolute top-full right-0 z-10 mt-2 w-52 p-3 text-sm" : "sr-only"}>
        {full && copy.full(MAX_SAVED)}
      </p>
    </div>
  );
}

/** Number of saved products, next to the link to the list. */
export function SavedCount({ lang, className }: { lang: Lang; className: string }) {
  const { length } = useSaved();
  if (!length) return null;
  return (
    <span className={`flex h-5 min-w-5 items-center justify-center rounded-full bg-price px-1 text-xs font-bold text-paper ${className}`}>
      <span aria-hidden>{length}</span>
      <span className="sr-only">{ui[lang].list.count(length)}</span>
    </span>
  );
}
