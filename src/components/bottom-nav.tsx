"use client";

import { House, Info, Search, Tag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home", Icon: House },
  { href: "/cerca", label: "Cerca", Icon: Search },
  { href: "/offerte", label: "Offerte", Icon: Tag },
  { href: "/come-funziona", label: "Info", Icon: Info },
];

/** Main navigation on phones. */
export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Principale" className="sticky bottom-0 z-20 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] sm:hidden">
      <ul className="grid grid-cols-4">
        {items.map(({ href, label, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={path === href ? "page" : undefined}
              className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-mute aria-[current=page]:font-bold aria-[current=page]:text-brand"
            >
              <Icon aria-hidden className="size-6" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
