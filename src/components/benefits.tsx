import { BadgePercent, Euro, Sparkles, Zap } from "lucide-react";
import type { Ui } from "@/i18n/ui/it";

const icons = [Euro, BadgePercent, Zap, Sparkles];

/** Four in a row on every screen: on phones the icon goes above the text, so they fit. */
export function Benefits({ items }: { items: Ui["hero"]["benefits"] }) {
  return (
    <ul className="grid grid-cols-4 gap-2 sm:flex sm:justify-center sm:gap-x-6">
      {items.map((title, index) => {
        const Icon = icons[index]!;
        return (
          <li key={title} className="flex flex-col items-center gap-1 text-center sm:flex-row sm:gap-2">
            <Icon aria-hidden className="size-5.5 shrink-0 text-save" />
            <span className="text-xs leading-tight font-bold sm:text-base">{title}</span>
          </li>
        );
      })}
    </ul>
  );
}
