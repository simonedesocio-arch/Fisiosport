# Laserix Pro — esperienza di pre-vendita (v1)

Sito statico (HTML/CSS/JS, **zero build**, zero API, zero AI in tempo reale).
Pubblicabile direttamente su GitHub Pages: basta servire la cartella.

## Cosa fa

Aiuta un professionista che valuta l'acquisto del laser **Laserix Pro** (~40.000 €)
a vedere il valore reale dal **suo** lato — i suoi pazienti, il suo ritorno, il suo
rischio — senza toni da brochure.

La spina dell'esperienza è il **delta**: «la tua situazione vs cosa cambia».
Il cancello è l'**efficacia** (l'evidenza onesta); la **chiusura** è il **ROI**;
l'**operativo** fa da contesto dentro ogni scheda.

## Avvio in locale

Apri `index.html` con un piccolo server statico (per i path relativi):

```
python -m http.server 8000
```
poi vai su `http://localhost:8000`. (Doppio-click sul file funziona quasi sempre,
ma un server evita sorprese con i percorsi.)

## Struttura

```
index.html          unico entry point
assets/             immagini sostituibili (stessi nomi = sostituzione diretta)
css/tokens.css      IL CONTRATTO: palette, tipografia, spazi. Non scrivere valori altrove.
css/styles.css      layout + componenti (leggono solo i token)
js/content.js       >>> L'UNICO FILE DA TOCCARE PER IL CONTENUTO <<<
js/app.js           motore di rendering, cieco al contenuto
```

## Modificare il contenuto

Tutto sta in **`js/content.js`**. Il motore non va toccato.

- Ogni testo non validato è marcato **`[SEGNAPOSTO]`**: cerca questa stringa per
  trovare tutto ciò che resta da scrivere.
- **Aggiungere un'applicazione clinica** a un'area: aggiungi un oggetto a
  `pathologies`. Campi: `scenario`, `clientWants`, `evidence {strength, statement,
  source}`, `mechanism`, `delta {oggi, conLaserix}`, `proof {label, text, metric}`,
  `image`.
- **Aggiungere un nuovo segmento** (area clinica): aggiungi un oggetto a
  `clinicalAreas`. Con `status: "coming-soon"` appare come voce «In arrivo»; con
  `status: "complete"` e un array `pathologies` diventa percorso navigabile.
  Nessuna modifica al codice.

## Le tre decisioni di design (codificate come dati, non come codice)

1. **Priorità dei pilastri ri-ordinabile.** L'ordine dell'array `pillars` *è*
   l'ordine dell'esperienza. Oggi: `efficacia` (gate) → `roi` (close), con
   `operativo` (context) fuso nelle schede. Se il vero blocco diventasse il
   finanziamento, **sposta `roi` in cima all'array**: nessun codice da cambiare.

2. **Evidenza first-class.** `evidence.strength` ∈ `solida | moderata | incerta`.
   Quando è `incerta`, il motore **cambia il linguaggio del claim**: non afferma
   efficacia, evidenzia il `mechanism` (blocco ambra) e si appoggia al caso reale.
   La forza è resa con un **contatore a 3 segmenti + etichetta scritta + rapporto
   x/3** — mai con rosso/verde (vincolo daltonismo).

3. **Ruolo = flag, non ramo.** `roles` (professionista / titolare) non apre un
   secondo albero: accende l'enfasi sul pilastro che lo elenca in
   `emphasizedForRoles` (oggi il ROI, badge «Rilevante per te»).

## Calcolatore ROI

Matematica trasparente, assunzioni visibili e modificabili
(`content.js → roi.assumptions`):

```
ricavo mensile = sedute/sett × prezzo/seduta × settimane/mese
mesi al rientro = arrotonda-per-eccesso( costo macchinario / ricavo mensile )
flusso netto    = ricavo mensile − rata leasing   (mostrato solo con leasing > 0)
```

## Sostituire gli asset

Metti i file reali in `assets/` con gli stessi nomi
(`logofisiosport.png`, `laser1.png`, `laser2.png`, `laser3.png`), oppure cambia i
percorsi in `content.js` (`meta.logo`, `meta.hero.image`, e `image` di ogni scheda).

## Accessibilità

- Contrasto AA, focus tastiera visibile.
- Nessuna informazione affidata al **solo** colore: ogni stato porta etichetta,
  forma o posizione. Niente rosso/verde come unico segnale.
- `prefers-reduced-motion` rispettato.

## Stato

v1: completo il profilo **«Dolore muscolo-scheletrico cronico»** (gonartrosi,
lombalgia cronica, cervicalgia). Gli altri segmenti sono voci «In arrivo».
Tutti i testi sono **`[SEGNAPOSTO]`** da validare.
