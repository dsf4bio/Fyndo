import Link from "next/link";
import { company } from "@/config/site";
import { ui } from "@/i18n";
import { href, type Lang } from "@/i18n/config";
import { LanguagePicker } from "./language-picker";
import { Logo } from "./logo";

export const container = "mx-auto w-full max-w-[70rem] px-5 sm:px-8";

export function Header({ lang }: { lang: Lang }) {
  const { nav } = ui[lang];
  const items = [["search", nav.searchLong], ["how", nav.how], ["deals", nav.deals]] as const;
  return (
    <header className={`${container} relative z-10 flex h-20 items-center gap-8`}>
      <Link href={href(lang, "home")} className="mr-auto py-2 text-[1.75rem]">
        <Logo />
      </Link>
      <nav aria-label={nav.label} className="max-md:hidden">
        <ul className="flex gap-8 font-medium">
          {items.map(([route, label]) => (
            <li key={route}>
              <Link href={href(lang, route)} className="py-3 transition-colors hover:text-brand">{label}</Link>
            </li>
          ))}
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
          <p className="text-mute">{footer.independent}</p>
          {details.length > 0 && <p className="text-mute">{details.join(", ")}</p>}
          {company.email && <p><a className="link" href={`mailto:${company.email}`}>{company.email}</a></p>}
        </div>
        <ul className="space-y-1">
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
