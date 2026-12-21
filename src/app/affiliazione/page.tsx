import type { Metadata } from "next";
import { TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "Programma di affiliazione", alternates: { canonical: "/affiliazione" } };

export default function AffiliationPage() {
  return (
    <TextPage title="Programma di affiliazione">
      <p className="text-lg font-medium">In qualità di Affiliato Amazon io ricevo un guadagno dagli acquisti idonei.</p>
      <h2>Come guadagna FYNDO</h2>
      <p>
        I link ai prodotti portano ad Amazon e contengono un codice che ci identifica. Se acquisti dopo aver aperto un
        link, Amazon può riconoscerci una commissione. Il prezzo che paghi non cambia.
      </p>
      <h2>Che effetto ha sui risultati</h2>
      <p>Nessuno. Le commissioni non fanno parte dei criteri con cui scegliamo e ordiniamo i prodotti.</p>
      <h2>Il rapporto con Amazon</h2>
      <p>
        FYNDO è un servizio indipendente. Non è gestito, sponsorizzato o approvato da Amazon. Amazon e il logo Amazon
        sono marchi di Amazon.com, Inc. o delle sue affiliate. L&apos;acquisto, la spedizione, i resi e la garanzia sono
        gestiti da Amazon o dal venditore.
      </p>
      <h2>Prezzi e disponibilità</h2>
      <p>
        I prezzi e la disponibilità dei prodotti sono accurati alla data/ora indicata e sono soggetti a modifica.
        Qualsiasi informazione di prezzo o disponibilità visualizzata su Amazon.it al momento dell&apos;acquisto sarà
        applicata all&apos;acquisto.
      </p>
    </TextPage>
  );
}
