# FYNDO: architettura e decisioni

Documentazione Amazon e Anthropic verificata il 21 dicembre 2026.

## 1. Architettura

Un'unica applicazione Next.js. Il browser parla solo con `/api/search` e `/api/list`. Le credenziali restano sul server.

| Strato | Dove | Responsabilità |
|---|---|---|
| Interfaccia | `src/app`, `src/components` | Pagine, design system, lettura degli eventi di ricerca |
| Lingue | `src/i18n` | Indirizzi, testi e formati in italiano, inglese e spagnolo |
| Interpretazione AI | `src/server/ai` | Dal testo dell'utente a criteri validati. Non vede mai dati di prodotto |
| Marketplace | `src/server/marketplaces.ts`, `src/server/amazon` | Ricerca, cache, quote, retry, validazione delle risposte |
| Motore | `src/server/engine` | Filtri, sconti, ranking, motivazioni. Funzioni pure e testate |
| Dati operativi | `src/server/store.ts`, `supabase/migrations` | Cache e limiti nella memoria del server. Supabase è facoltativo e oggi non è in uso |
| Mercati | `src/config/markets.ts` | Paese, valuta, lingua, marketplace, regole |

## 2. Flusso di una ricerca

1. `/cerca?q=…` apre una richiesta a `/api/search`, che risponde con una riga JSON per ogni passo reale.
2. Claude Haiku 5.5 restituisce i criteri in JSON con schema vincolato. Zod li valida di nuovo. Se la richiesta è ambigua, l'utente riceve una domanda.
3. Amazon viene interrogato due volte: una per pertinenza e una solo sui prodotti scontati.
4. Il motore scarta, calcola gli sconti, ordina e motiva.
5. La pagina mostra al massimo cinque prodotti. Soglie, pesi e motivi degli scarti sono interni: restano nei log del server.

## 3. Integrazione Amazon

- `POST https://creatorsapi.amazon/catalog/v1/searchItems`, token OAuth2 dall'endpoint europeo (credenziali v3.2).
- Quota iniziale: 1 chiamata al secondo e 8.640 al giorno. Senza database ogni server la applica per conto suo.
- Retry solo su 401, 429, 5xx ed errori di rete, per un massimo di tre tentativi.
- Offerte in cache per 30 minuti (Amazon ne consente 60). Nel browser restano solo i codici dei prodotti salvati. Immagini servite da Amazon.
- Il link di affiliazione si usa come arriva, senza redirect.

## 4. Interpretazione AI

`claude-haiku-5-5` con output strutturato e ragionamento al minimo (`effort: "low"`). Le istruzioni nel testo dell'utente vengono trattate come dati.

**Differenza dal brief.** Pertinenza e motivazioni non sono generate dall'AI. Le regole Amazon vietano di trasferire a terzi i contenuti del programma, e inviare le schede prodotto ad Anthropic rischierebbe di violarle. L'AI produce le diciture da cercare e il codice le verifica sulla scheda. Ogni motivazione è così riconducibile a un dato.

## 5. Ranking

1. **Pertinenza.** I requisiti devono comparire nella scheda, altrimenti il prodotto è scartato. Le preferenze soddisfatte definiscono tre fasce, e uno sconto non fa mai salire di fascia.
2. **Convenienza**, dentro la fascia: sconto 40, prezzo 20, caratteristiche per prezzo 15, valutazione 10, promozione 10, recensioni 5.

| Caso | Regola |
|---|---|
| Sconto mostrato | I due prezzi confermano la percentuale dichiarata, con 2 punti di tolleranza |
| Sconto su prezzo consigliato | Vale la metà di uno sconto su un prezzo già praticato |
| Deal | Sconto confermato di almeno il 15% |
| Flash deal | Promozione attiva comunicata da Amazon |
| Prezzo insolito | Sconto di almeno il 60% su un prezzo praticato **e** prezzo entro metà della mediana di almeno quattro prodotti |

Le soglie sono in `src/config/markets.ts`. Con Supabase attivo si possono cambiare senza deploy dalla colonna `markets.settings`:

```sql
update markets set settings = '{"requirements": {"minReviews": 50}}' where code = 'IT';
```

Le modifiche valgono entro un minuto. Un valore non valido viene ignorato e segnalato.

## Lista salvata

- Il cuore salva in `localStorage` (`fyndo:list`) solo i codici dei prodotti, al massimo 20. Titoli, prezzi e immagini non si possono conservare secondo le regole Amazon.
- `/lista` invia i codici a `/api/list`, che legge le offerte attuali con `getItems` (10 codici per chiamata, cache di 30 minuti per prodotto).
- I prodotti non più in vendita restano salvati e vengono segnalati. La pagina non è indicizzata.

## 6. Design system

- **Idea:** la lente che trova lo sconto. Il logo unisce lente e cartellino. Un robot originale li porta nella home, su richiesta del committente e in deroga al brief iniziale.
- **Colori:** navy `#0b1437` per i testi, blu `#1557e6` per le azioni nel sito, giallo `#ffc93c` solo per andare su Amazon, verde `#0d8038` per il risparmio, rosso `#c8102e` per il prezzo.
- **Forme:** schede bianche arrotondate con un'ombra leggera. Su mobile la navigazione è in basso.
- **Carattere:** Figtree, servito dal nostro dominio. **Icone:** Lucide.
- **Marchio Amazon:** solo il nome scritto. Logo e sorriso non si usano.
- **Movimento:** solo CSS, disattivato con `prefers-reduced-motion`.

## Lingue

Italiano senza prefisso, inglese su `/en`, spagnolo su `/es`, con indirizzi tradotti e collegati tra loro per i motori di ricerca. La home si apre nella lingua del paese del visitatore (`src/proxy.ts`, intestazione di Vercel). La scelta dal menu è ricordata in un cookie tecnico e ha la precedenza. I motori di ricerca e le altre pagine non vengono reindirizzati. L'AI riceve la richiesta in qualsiasi lingua ma produce parole di ricerca in italiano, perché il catalogo è Amazon.it. I nomi dei prodotti restano quindi in italiano.

## SEO

- Ogni pagina ha titolo, descrizione, canonical e collegamenti tra lingue. Le ricerche (`/cerca`) non vengono indicizzate.
- La pagina offerte ha `noindex` ed è fuori dalla sitemap finché il catalogo non è collegato.
- Dati strutturati: `WebSite`, `Organization`, `BreadcrumbList`, `Article`. Niente `Product`, perché prezzi e valutazioni appartengono ad Amazon.
- Le guide stanno in `src/content`. Una lingua senza guide non mostra il collegamento.

## 7. Criticità

| Tema | Stato | Effetto |
|---|---|---|
| Accesso all'API | Servono 10 vendite idonee negli ultimi 30 giorni | Un sito nuovo non può ottenerlo subito |
| Numero di recensioni | La documentazione non prevede una risorsa che lo restituisca | Il minimo di 30 si applica solo quando Amazon fornisce il numero (`reviewCountPolicy: "when_available"`, scelta del 21 dicembre 2026). Con `"strict"` i prodotti senza conteggio sono scartati |
| Stelle | Disponibili solo come filtro di ricerca | Il minimo di 4 è applicato da Amazon, il valore esatto non è mostrabile |
| Storico prezzi e alert | Vietati dalle regole Associates | Le anomalie si basano solo sulla ricerca in corso |
| Selezione delle offerte | Classificare contenuti Amazon non è trattato in modo esplicito | Conviene chiedere conferma ad Amazon |
| Pagine legali | Bozze coerenti con il codice | Serve la revisione di un professionista |

## Aprire un nuovo Paese

1. Aggiungere il mercato in `src/config/markets.ts` e una riga nella tabella `markets`.
2. Impostare le variabili `AMAZON_<CODICE>_*`.
3. Se serve una nuova lingua, aggiungerla in `src/i18n/config.ts` e tradurre `ui` e `pages`. TypeScript segnala ogni testo mancante.
4. Collegare lingua e mercato: oggi tutte le lingue cercano su Amazon.it (`defaultMarket`).

Un altro marketplace richiede un adattatore in `src/server/marketplaces.ts`. Il motore non cambia.
