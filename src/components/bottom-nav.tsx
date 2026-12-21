"use client";

import { House, Info, Search, Tag } from "lucide-react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { ui } from "@/i18n";
import { href, routes, type Lang } from "@/i18n/config";

const items = [
  { route: "home", label: "home", Icon: House },
  { route: "search", label: "search", Icon: Search },
  { route: "deals", label: "deals", Icon: Tag },
  { route: "how", label: "info", Icon: Info },
] as const;

/** Main navigation on phones. */
export function BottomNav({ lang }: { lang: Lang }) {
  const segment = useSelectedLayoutSegment() ?? "";
  const { nav } = ui[lang];
  return (
    <nav aria-label={nav.label} className="sticky bottom-0 z-20 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-4">
        {items.map(({ route, label, Icon }) => (
          <li key={route}>
            <Link
              href={href(lang, route)}
              aria-current={routes[route].it === segment ? "page" : undefined}
              className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-mute aria-[current=page]:font-bold aria-[current=page]:text-brand"
            >
              <Icon aria-hidden className="size-6" />
              {nav[label]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
