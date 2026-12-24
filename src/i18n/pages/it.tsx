import { CompanyDetails } from "@/components/company-details";
import type { PagesCopy } from "./index";

export const it: PagesCopy = {
  how: {
    title: "Come funziona",
    description: "Scrivi il prodotto: FYNDO confronta prezzi e sconti e ti mostra le offerte migliori.",
    body: (
      <>
        <p className="text-lg">Scrivi cosa cerchi come lo diresti a una persona. Al resto pensa FYNDO.</p>
        <h2>Cerca il prodotto</h2>
        <p>Indica che cosa ti serve, per quale uso e le caratteristiche importanti. Il prezzo lo puoi filtrare dopo, tra i risultati. Un modello di intelligenza artificiale traduce la frase in una ricerca precisa.</p>
        <h2>Noi cerchiamo e confrontiamo</h2>
        <p>Leggiamo prezzi, sconti e caratteristiche da Amazon. Conta prima quanto il prodotto risponde alla tua richiesta, poi la convenienza: sconto, prezzo, caratteristiche, valutazioni e promozioni. Le commissioni non influenzano l&apos;ordine.</p>
        <h2>Tu scegli</h2>
        <p>Ricevi pochi prodotti, ognuno con il motivo per cui te lo proponiamo. L&apos;acquisto avviene su Amazon. Se i prezzi aggiornati non sono disponibili, ti prepariamo la stessa ricerca da aprire su Amazon.</p>
        <h2>Che cosa significa “Prezzo insolito”</h2>
        <p>Il prodotto costa molto meno di quelli simili. Può essere un&apos;occasione o un errore. Il venditore può correggere il prezzo o annullare l&apos;ordine.</p>
      </>
    ),
  },
  affiliation: {
    title: "Programma di affiliazione",
    description: "Come guadagna FYNDO con i link ad Amazon, perché il prezzo per te non cambia e perché le commissioni non influenzano i risultati.",
    body: (
      <>
        <p className="text-lg font-medium">In qualità di Affiliato Amazon io ricevo un guadagno dagli acquisti idonei.</p>
        <h2>Come guadagna FYNDO</h2>
        <p>I link ai prodotti portano ad Amazon e contengono un codice che ci identifica. Se acquisti dopo aver aperto un link, Amazon può riconoscerci una commissione. Il prezzo che paghi non cambia.</p>
        <h2>Che effetto ha sui risultati</h2>
        <p>Nessuno. Le commissioni non fanno parte dei criteri con cui scegliamo e ordiniamo i prodotti.</p>
        <h2>Il rapporto con Amazon</h2>
        <p>FYNDO è un servizio indipendente. Non è gestito, sponsorizzato o approvato da Amazon. Amazon e il logo Amazon sono marchi di Amazon.com, Inc. o delle sue affiliate. L&apos;acquisto, la spedizione, i resi e la garanzia sono gestiti da Amazon o dal venditore.</p>
        <h2>Prezzi e disponibilità</h2>
        <p>I prezzi e la disponibilità dei prodotti sono accurati alla data/ora indicata e sono soggetti a modifica. Qualsiasi informazione di prezzo o disponibilità visualizzata su Amazon.it al momento dell&apos;acquisto sarà applicata all&apos;acquisto.</p>
      </>
    ),
  },
  privacy: {
    title: "Privacy Policy",
    description: "Quali dati tratta FYNDO quando cerchi un prodotto, per quanto tempo, chi li riceve e come esercitare i tuoi diritti.",
    body: (
      <>
        <p className="text-lg">FYNDO non richiede un account e non crea profili dei visitatori.</p>
        <h2>Titolare del trattamento</h2>
        <CompanyDetails lang="it" />
        <h2>Quali dati trattiamo</h2>
        <ul>
          <li><strong>Testo della ricerca.</strong> Serve a trovare i prodotti. Non lo colleghiamo alla tua identità e non lo salviamo in un archivio. I criteri ricavati restano nella memoria temporanea del server per 24 ore al massimo, per non ripetere la stessa analisi. Non scrivere dati personali nella ricerca.</li>
          <li><strong>La tua lista.</strong> I codici dei prodotti che salvi con il cuore restano nel tuo browser. Quando apri la lista, il nostro server li riceve per chiedere ad Amazon i prezzi attuali. Non li colleghiamo a te e non li conserviamo come lista.</li>
          <li><strong>Indirizzo IP.</strong> Serve a far funzionare il sito e a limitare gli abusi. Il fornitore di hosting ne ricava il paese, per aprire la home nella tua lingua. Per contare le richieste ne teniamo nella memoria temporanea una versione cifrata in modo irreversibile, che cambia ogni giorno.</li>
          <li><strong>Dati tecnici sugli errori.</strong> Servono a correggere i malfunzionamenti. Escludiamo il testo della ricerca.</li>
        </ul>
        <h2>Base giuridica</h2>
        <p>Trattiamo il testo della ricerca e i codici della tua lista per fornire il servizio che chiedi (art. 6.1.b GDPR). Trattiamo gli altri dati per il legittimo interesse alla sicurezza e al funzionamento del sito (art. 6.1.f GDPR).</p>
        <h2>Chi riceve i dati</h2>
        <ul>
          <li><strong>Anthropic</strong>, il fornitore dell&apos;intelligenza artificiale Claude, riceve il testo della ricerca per interpretarlo per nostro conto.</li>
          <li><strong>Amazon</strong> riceve dal nostro server i criteri di ricerca e i codici dei prodotti salvati. Le immagini dei prodotti si caricano dai server di Amazon, che quindi riceve il tuo indirizzo IP. Quando apri un link si applica l&apos;informativa di Amazon.</li>
          <li><strong>Vercel</strong>, il fornitore di hosting, tratta i dati per nostro conto.</li>
        </ul>
        <p>Alcuni fornitori possono trattare dati fuori dallo Spazio economico europeo, sulla base delle garanzie previste dagli articoli 44 e seguenti del GDPR.</p>
        <h2>I tuoi diritti</h2>
        <p>Puoi chiedere accesso, rettifica, cancellazione, limitazione e portabilità dei dati, oppure opporti al trattamento, scrivendo al titolare. Puoi anche presentare reclamo al Garante per la protezione dei dati personali.</p>
      </>
    ),
  },
  cookie: {
    title: "Cookie Policy",
    description: "FYNDO non usa cookie di profilazione né strumenti di tracciamento. Come funziona la tua lista e cosa succede quando apri un link verso Amazon.",
    body: (
      <>
        <p className="text-lg">FYNDO non usa cookie di profilazione né strumenti di tracciamento.</p>
        <p>Se scegli una lingua dal menu, un cookie tecnico chiamato <code>lang</code> la ricorda per un anno. Contiene solo la sigla della lingua.</p>
        <p>Per questo non trovi un banner di consenso. Se in futuro introdurremo cookie non necessari, chiederemo prima il tuo consenso.</p>
        <h2>La tua lista</h2>
        <p>Quando tocchi il cuore, il tuo browser salva il codice del prodotto nella sua memoria locale (<em>local storage</em>). Serve solo a mostrarti la lista che hai creato. Resta sul dispositivo finché non togli i prodotti o cancelli i dati del sito dal browser.</p>
        <h2>Quando passi ad Amazon</h2>
        <p>Se apri il link di un prodotto arrivi su Amazon, che usa cookie propri, compresi quelli che attribuiscono l&apos;acquisto a FYNDO. Puoi gestirli dalle impostazioni di Amazon e del tuo browser.</p>
      </>
    ),
  },
  terms: {
    title: "Termini di utilizzo",
    description: "Le condizioni per usare FYNDO: cosa fa il servizio, come valgono prezzi e disponibilità e quali usi non sono consentiti.",
    body: (
      <>
        <h2>Chi offre il servizio</h2>
        <CompanyDetails lang="it" />
        <h2>Che cosa fa FYNDO</h2>
        <p>FYNDO è un servizio gratuito che cerca e seleziona prodotti in vendita su Amazon. Non vende prodotti e non è parte del contratto di acquisto, che concludi con Amazon o con il venditore.</p>
        <h2>Acquisti su Amazon</h2>
        <p>FYNDO ti aiuta a cercare in modo intelligente. Quando apri un prodotto passi su Amazon: ordine, pagamento e contratto di vendita avvengono lì, tra te e Amazon o il venditore, alle loro condizioni.</p>
        <p>FYNDO non incassa pagamenti, non gestisce ordini e non possiede né spedisce i prodotti. Nei limiti consentiti dalla legge, non risponde quindi di:</p>
        <ul>
          <li>pagamenti, addebiti e altre transazioni;</li>
          <li>qualità, conformità, sicurezza e disponibilità dei prodotti;</li>
          <li>spedizioni, ritardi e mancate consegne;</li>
          <li>resi, recesso, rimborsi e garanzia.</li>
        </ul>
        <p>Per qualsiasi problema con un ordine rivolgiti al servizio clienti di Amazon o al venditore. FYNDO non può vedere né modificare i tuoi ordini.</p>
        <h2>Selezione dei prodotti</h2>
        <p>I risultati dipendono dai dati forniti da Amazon e dalla tua richiesta, interpretata da un sistema automatico che può sbagliare. Sono un aiuto alla scelta, non una garanzia che il prodotto sia il più economico o il più adatto a te.</p>
        <h2>Prezzi e informazioni sui prodotti</h2>
        <p>Le informazioni arrivano da Amazon e possono cambiare in ogni momento. Valgono sempre il prezzo, la disponibilità e la descrizione mostrati su Amazon quando acquisti. Prima di ordinare controlla che il prodotto abbia le caratteristiche che ti servono.</p>
        <h2>Prezzi insoliti</h2>
        <p>La dicitura “Prezzo insolito” segnala un prezzo molto basso. Non garantisce che il venditore lo mantenga o che l&apos;ordine venga evaso.</p>
        <h2>Uso corretto</h2>
        <p>Non è consentito interrogare il servizio con strumenti automatici, aggirarne i limiti o estrarne sistematicamente i contenuti.</p>
        <h2>Legge applicabile</h2>
        <p>Si applica la legge italiana. Queste condizioni non escludono la responsabilità per dolo o colpa grave, né i diritti che la legge riconosce ai consumatori.</p>
      </>
    ),
  },
};
