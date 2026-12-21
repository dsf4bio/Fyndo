"use client";

import { Heart, House, Info, Search, Tag } from "lucide-react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { ui } from "@/i18n";
import { href, routes, type Lang } from "@/i18n/config";
import { SavedCount } from "./save-button";

const items = [
  { route: "home", label: "home", Icon: House },
  { route: "search", label: "search", Icon: Search },
  { route: "deals", label: "deals", Icon: Tag },
  { route: "list", label: "list", Icon: Heart },
  { route: "how", label: "info", Icon: Info },
] as const;

/** Main navigation on phones and tablets. */
export function BottomNav({ lang }: { lang: Lang }) {
  const segment = useSelectedLayoutSegment() ?? "";
  const { nav } = ui[lang];
  return (
    <nav aria-label={nav.label} className="sticky bottom-0 z-20 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid grid-cols-5">
        {items.map(({ route, label, Icon }) => (
          <li key={route}>
            <Link
              href={href(lang, route)}
              aria-current={routes[route].it === segment ? "page" : undefined}
              className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-mute aria-[current=page]:font-bold aria-[current=page]:text-brand"
            >
              <span className="relative">
                <Icon aria-hidden className="size-6" />
                {route === "list" && <SavedCount lang={lang} className="absolute -top-1.5 left-3.5" />}
              </span>
              {nav[label]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
