import Link from "next/link";
import { guidePath, type Guide } from "@/content/guides";
import type { Lang } from "@/i18n/config";

export function GuideLinks({ lang, items }: { lang: Lang; items: Guide[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map(({ slug, title, description }) => (
        <li key={slug}>
          <Link href={guidePath(lang, slug)} className="card block h-full p-5 transition-colors hover:border-brand">
            <span className="block text-lg leading-snug font-bold">{title}</span>
            <span className="mt-2 block text-[0.9375rem] leading-relaxed text-mute">{description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
