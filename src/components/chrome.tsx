import Link from "next/link";
import { company } from "@/config/site";
import { Logo } from "./logo";

const nav = [
  { href: "/cerca", label: "Cerca prodotti" },
  { href: "/come-funziona", label: "Come funziona" },
  { href: "/offerte", label: "Offerte" },
];

export const container = "mx-auto w-full max-w-[70rem] px-5 sm:px-8";

export function Header() {
  return (
    <header className={`${container} relative z-10 flex h-20 items-center justify-between`}>
      <Link href="/" className="py-2 text-[1.75rem]">
        <Logo />
      </Link>
      <nav aria-label="Principale" className="max-sm:hidden">
        <ul className="flex gap-8 font-medium">
          {nav.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="py-3 transition-colors hover:text-brand">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

const legal = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/cookie", label: "Cookie Policy" },
  { href: "/termini", label: "Termini di utilizzo" },
  { href: "/affiliazione", label: "Programma di affiliazione" },
];

export function Footer() {
  const details = [company.name, company.address, company.vat && `P. IVA ${company.vat}`].filter(Boolean);
  return (
    <footer className="mt-auto bg-mist">
      <div className={`${container} grid gap-10 py-12 text-sm leading-relaxed md:grid-cols-[1fr_auto]`}>
        <div className="max-w-xl space-y-3">
          <Logo className="text-xl" />
          <p className="font-medium">In qualità di Affiliato Amazon io ricevo un guadagno dagli acquisti idonei.</p>
          <p className="text-mute">
            FYNDO è un servizio indipendente. Non è gestito, sponsorizzato o approvato da Amazon.
          </p>
          {details.length > 0 && <p className="text-mute">{details.join(", ")}</p>}
          {company.email && (
            <p>
              <a className="link" href={`mailto:${company.email}`}>{company.email}</a>
            </p>
          )}
        </div>
        <ul className="space-y-1">
          {legal.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="inline-block py-1.5 hover:underline hover:underline-offset-4">{label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
