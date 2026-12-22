import { Heart } from "lucide-react";
import Link from "next/link";
import { company } from "@/config/site";
import { guidePath, guides } from "@/content/guides";
import { ui } from "@/i18n";
import { href, type Lang } from "@/i18n/config";
import { LanguagePicker } from "./language-picker";
import { Logo } from "./logo";
import { SavedCount } from "./save-button";

export const container = "mx-auto w-full max-w-[70rem] px-5 sm:px-8";

export function Header({ lang }: { lang: Lang }) {
  const { nav } = ui[lang];
  const items = [
    [href(lang, "deals"), nav.deals],
    ...(guides[lang].length ? [[guidePath(lang), nav.guides] as const] : []),
    [href(lang, "how"), nav.how],
  ] as const;
  return (
    <header className={`${container} relative z-10 flex h-20 items-center gap-8`}>
      <Link href={href(lang, "home")} className="mr-auto flex py-2 text-[1.75rem]">
        <Logo />
      </Link>
      <nav aria-label={nav.label} className="whitespace-nowrap max-lg:hidden">
        <ul className="flex gap-8 font-medium">
          {items.map(([path, label]) => (
            <li key={path}>
              <Link href={path} className="py-3 transition-colors hover:text-brand">{label}</Link>
            </li>
          ))}
          <li>
            <Link href={href(lang, "list")} className="flex items-center gap-1.5 transition-colors hover:text-brand">
              <Heart aria-hidden className="size-5" /> {nav.list} <SavedCount lang={lang} className="" />
            </Link>
          </li>
        </ul>
      </nav>
      <LanguagePicker lang={lang} label={nav.language} />
    </header>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  const { footer } = ui[lang];
  const details = [company.name, company.address, company.vat && `${footer.vat} ${company.vat}`].filter(Boolean);
  return (
    <footer className="mt-auto bg-mist">
      <div className={`${container} grid gap-10 py-12 text-sm leading-relaxed md:grid-cols-[1fr_auto]`}>
        <div className="max-w-xl space-y-3">
          <Logo className="text-xl" />
          <p className="font-medium">{footer.associate}</p>
          <p className="text-mute">{footer.associateWhy}</p>
          <p className="text-mute">{footer.independent}</p>
          {details.length > 0 && <p className="text-mute">{details.join(", ")}</p>}
          {company.email && <p><a className="link" href={`mailto:${company.email}`}>{company.email}</a></p>}
        </div>
        <ul className="space-y-1">
          {guides[lang].length > 0 && (
            <li><Link href={guidePath(lang)} className="inline-block py-1.5 hover:underline hover:underline-offset-4">{ui[lang].guides.title}</Link></li>
          )}
          {(["privacy", "cookie", "terms", "affiliation"] as const).map((route) => (
            <li key={route}>
              <Link href={href(lang, route)} className="inline-block py-1.5 hover:underline hover:underline-offset-4">{footer[route]}</Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
