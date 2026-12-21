import Link from "next/link";
import { container } from "@/components/chrome";

export default function NotFound() {
  return (
    <div className={`${container} space-y-4 pt-16`}>
      <h1 className="text-3xl font-bold tracking-tight">Questa pagina non esiste</h1>
      <p>L&apos;indirizzo potrebbe essere cambiato o contenere un errore.</p>
      <Link href="/" className="button">Cerca un prodotto</Link>
    </div>
  );
}
