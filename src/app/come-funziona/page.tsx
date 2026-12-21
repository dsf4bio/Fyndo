import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/text-page";

export const metadata: Metadata = {
  title: "Come funziona",
  description: "Descrivi cosa cerchi: FYNDO legge la richiesta e ti mostra le offerte più adatte.",
  alternates: { canonical: "/come-funziona" },
};

// Thresholds and weights are internal: describe the criteria here, never the numbers.
export default function HowItWorks() {
  return (
    <TextPage title="Come funziona">
      <p className="text-lg">
        Scrivi cosa cerchi come lo diresti a una persona. Al resto pensa FYNDO.
      </p>
      <h2>Descrivi il prodotto</h2>
      <p>
        Indica che cosa ti serve, quanto vuoi spendere e le caratteristiche importanti. Un modello di intelligenza
        artificiale traduce la frase in una ricerca precisa.
      </p>
      <h2>Noi cerchiamo e confrontiamo</h2>
      <p>
        Leggiamo prezzi, sconti e caratteristiche da Amazon. Conta prima quanto il prodotto risponde alla tua richiesta,
        poi la convenienza: sconto, prezzo, caratteristiche, valutazioni e promozioni. Le commissioni non influenzano
        l&apos;ordine.
      </p>
      <h2>Tu scegli</h2>
      <p>
        Ricevi pochi prodotti, ognuno con il motivo per cui te lo proponiamo. L&apos;acquisto avviene su Amazon.
      </p>
      <h2>Che cosa significa “Prezzo insolito”</h2>
      <p>
        Il prodotto costa molto meno di quelli simili. Può essere un&apos;occasione o un errore. Il venditore può
        correggere il prezzo o annullare l&apos;ordine.
      </p>
      <p className="pt-4"><Link href="/" className="button">Cerca un prodotto</Link></p>
    </TextPage>
  );
}
