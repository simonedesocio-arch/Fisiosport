/* ============================================================
   content.js — L'UNICO FILE DA TOCCARE PER IL CONTENUTO
   ------------------------------------------------------------
   Tutto il contenuto e i dati ri-ordinabili stanno qui.
   Il motore (app.js) è cieco al contenuto: aggiungere un
   segmento o un'applicazione = aggiungere dati qui, senza
   toccare i componenti.

   Convenzioni:
   - [SEGNAPOSTO] marca ogni testo non ancora validato.
   - I percorsi immagine puntano a /assets/ e sono sostituibili.
   - evidence.strength: "solida" | "moderata" | "incerta"
       quando "incerta" il motore CAMBIA il linguaggio del claim:
       non afferma efficacia, si appoggia a mechanism + caso reale.
   - L'ordine dell'array `pillars` È l'ordine dell'esperienza.
       Ribaltare la priorità = riordinare l'array. Niente codice.
   ============================================================ */

const CONTENT = {

  /* --- Marchio, prodotto, hero d'apertura --- */
  meta: {
    brand: "Fisiosport Italia",
    product: "Laserix Pro",
    productCost: 40000,
    logo: "assets/logofisiosport.png",
    hero: {
      image: "assets/laser2.png",
      imageAlt: "[SEGNAPOSTO] Laserix Pro — laser ad alta potenza per fisioterapia",
      // Frase di valore dal lato del CLIENTE, non elenco di specifiche.
      kicker: "[SEGNAPOSTO] Laser ad alta potenza per fisioterapia",
      headline: "[SEGNAPOSTO] Trattamento laser del dolore muscolo-scheletrico cronico: applicazioni cliniche, evidenza scientifica e ritorno economico.",
    },
    // Micro-passo di auto-identificazione del RUOLO (attributo secondario).
    // NON è un secondo ramo: accende/spegne solo l'enfasi sul pilastro ROI.
    rolePrompt: "[SEGNAPOSTO] Per tarare il ritorno economico sulla tua realtà:",
  },

  /* --- I tre pilastri. L'ORDINE = la sequenza dell'esperienza. ---
     role: "gate"    -> stage a sé, è il cancello (mostrato per primo)
     role: "context" -> NON è uno stage: si fonde dentro ogni scheda
     role: "close"   -> stage a sé, chiusura
     Per ribaltare la priorità (es. se il vero blocco diventasse il
     finanziamento) basta riordinare questo array. */
  pillars: [
    {
      id: "efficacia",
      role: "gate",
      label: "Efficacia",
      tagline: "[SEGNAPOSTO] Tre quadri clinici comuni nel dolore muscolo-scheletrico cronico. Per ciascuno è indicata la forza dell'evidenza scientifica disponibile.",
    },
    {
      id: "operativo",
      role: "context",
      label: "Nel tuo protocollo",
      tagline: "[SEGNAPOSTO] Cosa cambia rispetto a quello che fai oggi.",
    },
    {
      id: "roi",
      role: "close",
      label: "Ritorno economico",
      tagline: "[SEGNAPOSTO] Stima dei mesi necessari a coprire il costo del macchinario in base alla tua attività.",
      emphasizedForRoles: ["titolare"],
    },
  ],

  /* --- Ruolo: attributo secondario (flag enfasi ROI) --- */
  roles: [
    {
      id: "professionista",
      label: "Professionista",
      note: "[SEGNAPOSTO] Lavori sui pazienti, il macchinario è uno strumento clinico.",
    },
    {
      id: "titolare",
      label: "Titolare di centro",
      note: "[SEGNAPOSTO] Il macchinario è anche un investimento da far rientrare.",
    },
  ],

  /* --- Parametri e assunzioni del calcolatore ROI (tutto modificabile) --- */
  roi: {
    intro: "[SEGNAPOSTO] Inserisci i dati della tua attività per stimare in quanti mesi i ricavi delle sedute coprono il costo del macchinario. Tutti i valori e le assunzioni sono modificabili.",
    machineCost: 40000,
    defaults: {
      sessionsPerWeek: 12,
      pricePerSession: 35,
      leasingMonthly: 0,
      weeksPerMonth: 4,
    },
    fields: [
      { id: "sessionsPerWeek", label: "Sedute laser a settimana", min: 1, max: 80, step: 1, suffix: "/sett" },
      { id: "pricePerSession", label: "Prezzo a seduta", min: 5, max: 200, step: 1, prefix: "€" },
      { id: "leasingMonthly",  label: "Rata leasing mensile (0 se acquisto)", min: 0, max: 2000, step: 10, prefix: "€" },
      { id: "machineCost",     label: "Costo del macchinario", min: 0, max: 100000, step: 500, prefix: "€" },
    ],
    assumptions: [
      "[SEGNAPOSTO] 4 settimane lavorative al mese.",
      "[SEGNAPOSTO] Il prezzo a seduta è il ricavo lordo attribuibile al laser, non il margine netto.",
      "[SEGNAPOSTO] Con leasing, il rientro è calcolato sul costo macchinario; la rata è indicata a parte come flusso mensile.",
      "[SEGNAPOSTO] Non sono inclusi costi di consumabili, manutenzione e formazione: aggiungili tu se rilevanti.",
    ],
  },

  /* --- L'ALBERO: aree cliniche -> patologie -> scheda --- */
  clinicalAreas: [
    {
      id: "dolore-muscoloscheletrico-cronico",
      label: "Dolore muscolo-scheletrico cronico",
      status: "complete",
      blurb: "[SEGNAPOSTO] Pazienti che convivono col dolore da mesi e che hanno già provato altro.",
      intro: "[SEGNAPOSTO] Tre quadri clinici in cui Laserix Pro entra dove serve. Per ognuno: cosa cerca il paziente, cosa dice davvero l'evidenza, cosa cambia nel tuo protocollo, e una prova reale.",

      pathologies: [

        /* --- 1. Gonartrosi — evidenza MODERATA --- */
        {
          id: "artrosi-ginocchio",
          label: "Artrosi del ginocchio",
          teaser: "[SEGNAPOSTO] Dolore cronico al ginocchio che limita il cammino e fa rimandare l'intervento.",
          image: "assets/laser1.png",
          imageAlt: "[SEGNAPOSTO] Applicazione su ginocchio",
          scenario: "[SEGNAPOSTO] Paziente over 55, dolore al ginocchio da oltre un anno, peggiora salendo le scale. Rifiuta o rimanda l'intervento, vuole tornare a camminare senza zoppicare.",
          clientWants: "[SEGNAPOSTO] Ridurre il dolore quotidiano e recuperare funzione senza farmaci continui.",
          evidence: {
            strength: "moderata",
            statement: "[SEGNAPOSTO] La laserterapia ad alta potenza riduce dolore e migliora la funzione nella gonartrosi, con effetto più marcato se associata all'esercizio.",
            source: "[SEGNAPOSTO] Rif. da inserire — metanalisi su laserterapia e osteoartrosi del ginocchio.",
          },
          mechanism: "[SEGNAPOSTO] Fotobiomodulazione profonda: modula l'infiammazione locale e stimola il metabolismo tissutale, creando la finestra in cui l'esercizio diventa tollerabile.",
          delta: {
            prompt: "Cosa usi oggi per questo caso?",
            baselines: [
              { id: "manuale", label: "Terapia manuale ed esercizio",
                oggi: "[SEGNAPOSTO] Progressi lenti: il dolore limita il carico, il ciclo si allunga.",
                con: {
                  gain: "[SEGNAPOSTO] Rispetto a manuale ed esercizio da soli, apre prima la finestra in cui il carico è tollerabile: il paziente progredisce dove altrimenti si fermerebbe.",
                  limit: "[SEGNAPOSTO] Non sostituisce l'esercizio: senza il lavoro attivo a seguire l'effetto è transitorio. Evidenza moderata, non certa.",
                } },
              { id: "tecar", label: "Tecar / diatermia",
                oggi: "[SEGNAPOSTO] Sollievo nell'immediato che spesso non regge tra una seduta e l'altra.",
                con: {
                  gain: "[SEGNAPOSTO] Dove la tecar dà sollievo che svanisce in fretta, la fotobiomodulazione agisce più in profondità: l'effetto antalgico tiene più a lungo e dirada le sedute.",
                  limit: "[SEGNAPOSTO] Non è un salto di categoria sulla tecar: spesso la differenza è di durata, non di natura. Evidenza moderata.",
                } },
              { id: "onde", label: "Onde d'urto",
                oggi: "[SEGNAPOSTO] Già uno strumento efficace su questo quadro.",
                con: {
                  gain: "[SEGNAPOSTO] Sui casi che le onde d'urto già gestiscono, il laser è meglio tollerato e si affianca senza il dolore meccanico del trattamento.",
                  limit: "[SEGNAPOSTO] Se le onde d'urto funzionano, qui il laser aggiunge poco: ha senso solo in combinazione, nei quadri più resistenti.",
                } },
            ],
          },
          proof: {
            label: "Caso reale",
            text: "[SEGNAPOSTO] Donna, 61 anni. Dopo 6 sedute combinate, dolore da 7 a 3 su 10 e ripresa delle scale senza appoggio.",
            metric: "[SEGNAPOSTO] −4 punti dolore in 6 sedute",
          },
        },

        /* --- 2. Lombalgia cronica — evidenza INCERTA (mostra l'onestà) --- */
        {
          id: "lombalgia-cronica",
          label: "Lombalgia cronica aspecifica",
          teaser: "[SEGNAPOSTO] Mal di schiena lombare che dura da mesi, quando il resto si è fermato.",
          image: "assets/laser3.png",
          imageAlt: "[SEGNAPOSTO] Manipoli del laser",
          scenario: "[SEGNAPOSTO] Paziente 40-50 anni, mal di schiena lombare da mesi senza causa strutturale chiara, già passato per farmaci e fisioterapia con sollievo parziale.",
          clientWants: "[SEGNAPOSTO] Qualcosa che rompa il ciclo dolore-rigidità quando il resto si è fermato.",
          evidence: {
            strength: "incerta",
            statement: "[SEGNAPOSTO] Sulla lombalgia cronica aspecifica l'evidenza per la laserterapia è eterogenea e non conclusiva: non promettiamo un effetto sull'efficacia clinica isolata.",
            source: "[SEGNAPOSTO] Rif. da inserire — review con risultati contrastanti.",
          },
          mechanism: "[SEGNAPOSTO] Il razionale è l'effetto analgesico e antinfiammatorio locale che può agevolare il movimento attivo; qui il laser è un facilitatore dell'esercizio, non una cura a sé.",
          delta: {
            prompt: "Cosa usi oggi per questo caso?",
            // Evidenza INCERTA: nessuna baseline può affermare superiorità clinica
            // del laser. Framing = finestra analgesica / facilitatore dell'esercizio,
            // e dichiarazione esplicita dove mancano dati di superiorità.
            baselines: [
              { id: "manuale", label: "Terapia manuale ed esercizio",
                oggi: "[SEGNAPOSTO] Funziona finché il paziente regge la progressione; quando il dolore blocca, il percorso si arena.",
                con: {
                  gain: "[SEGNAPOSTO] Come finestra analgesica prima dell'esercizio può tenere dentro al percorso un paziente che altrimenti si arena quando il dolore blocca la progressione.",
                  limit: "[SEGNAPOSTO] Non è più efficace di manuale ed esercizio di per sé: su questo quadro non esistono dati che lo mostrino superiore. Vale solo come facilitatore, non come cura.",
                } },
              { id: "tecar", label: "Tecar / diatermia",
                oggi: "[SEGNAPOSTO] Sollievo termico nell'immediato, spesso non duraturo.",
                con: {
                  gain: "[SEGNAPOSTO] Alternativa con un razionale analgesico simile, da provare quando la risposta alla tecar è insufficiente sul singolo paziente.",
                  limit: "[SEGNAPOSTO] Nessun dato mostra il laser superiore alla tecar su questo quadro: la scelta è empirica, guidata da cosa risponde, non da prove di superiorità.",
                } },
              { id: "farmaci", label: "Farmaci antidolorifici al bisogno",
                oggi: "[SEGNAPOSTO] Controllano il sintomo ma non cambiano il decorso, coi limiti dell'uso prolungato.",
                con: {
                  gain: "[SEGNAPOSTO] Con l'effetto analgesico locale punta ad aprire una finestra in cui il movimento attivo diventa possibile, riducendo la dipendenza dal sintomatico.",
                  limit: "[SEGNAPOSTO] Non sostituisce il farmaco né ne dimostra superiorità: non ci sono dati di efficacia superiore alle alternative. Resta un coadiuvante.",
                } },
            ],
          },
          proof: {
            label: "Caso reale",
            text: "[SEGNAPOSTO] Uomo, 47 anni. Non un dato di efficacia isolata: aderenza al percorso attivo passata da saltuaria a costante per 8 settimane.",
            metric: "[SEGNAPOSTO] +aderenza, non +efficacia dichiarata",
          },
        },

        /* --- 3. Cervicalgia — evidenza MODERATA --- */
        {
          id: "cervicalgia-cronica",
          label: "Cervicalgia cronica",
          teaser: "[SEGNAPOSTO] Collo rigido e dolente da lavoro sedentario, con cefalea muscolo-tensiva associata.",
          image: "assets/laser1.png",
          imageAlt: "[SEGNAPOSTO] Applicazione cervicale",
          scenario: "[SEGNAPOSTO] Paziente da lavoro sedentario, dolore e rigidità cervicale ricorrenti da oltre tre mesi, cefalea muscolo-tensiva associata.",
          clientWants: "[SEGNAPOSTO] Sollievo che duri oltre la singola seduta e gli permetta di lavorare senza dolore.",
          evidence: {
            strength: "moderata",
            statement: "[SEGNAPOSTO] La laserterapia mostra effetti positivi su dolore cervicale cronico nel breve-medio termine, specie integrata con esercizio.",
            source: "[SEGNAPOSTO] Rif. da inserire — review su laser e dolore cervicale.",
          },
          mechanism: "[SEGNAPOSTO] Riduzione del tono e dell'infiammazione dei tessuti molli cervicali, che apre spazio alla rieducazione posturale.",
          delta: {
            prompt: "Cosa usi oggi per questo caso?",
            baselines: [
              { id: "manuale", label: "Terapia manuale ed esercizio",
                oggi: "[SEGNAPOSTO] Efficace nell'immediato ma il sollievo spesso svanisce tra una seduta e l'altra.",
                con: {
                  gain: "[SEGNAPOSTO] Riduce tono e infiammazione dei tessuti molli più a lungo della sola terapia manuale: l'intervallo tra le sedute si allunga e regge il lavoro posturale.",
                  limit: "[SEGNAPOSTO] Non sostituisce la rieducazione posturale: senza il lavoro attivo il beneficio non si consolida. Evidenza moderata, breve-medio termine.",
                } },
              { id: "tecar", label: "Tecar / diatermia",
                oggi: "[SEGNAPOSTO] Riscaldamento profondo con beneficio che tende a esaurirsi in fretta.",
                con: {
                  gain: "[SEGNAPOSTO] Azione antalgica più persistente della tecar sui tessuti molli cervicali, utile a sostenere la rieducazione tra una seduta e l'altra.",
                  limit: "[SEGNAPOSTO] La differenza è di durata, non di meccanismo: su alcuni pazienti la tecar basta. Evidenza moderata.",
                } },
              { id: "farmaci", label: "Antinfiammatori / miorilassanti",
                oggi: "[SEGNAPOSTO] Già efficaci nelle fasi acute.",
                con: {
                  gain: "[SEGNAPOSTO] Nel cronico ricorrente offre controllo del dolore senza il carico farmacologico, lasciando spazio al lavoro attivo.",
                  limit: "[SEGNAPOSTO] In fase acuta il farmaco resta di prima scelta e il laser aggiunge poco: il valore arriva solo nel cronico.",
                } },
            ],
          },
          proof: {
            label: "Caso reale",
            text: "[SEGNAPOSTO] Donna, 38 anni, impiegata. Da 2 sedute settimanali a 1, mantenendo il controllo del dolore per 10 settimane.",
            metric: "[SEGNAPOSTO] sedute dimezzate a pari controllo",
          },
        },

      ],
    },

    /* --- Altri segmenti: solo voci "in arrivo" (aggiungere = aggiungere dati) --- */
    {
      id: "recupero-sportivo",
      label: "Recupero post-infortunio sportivo",
      status: "coming-soon",
      blurb: "[SEGNAPOSTO] Atleti che vogliono tornare in campo prima e senza ricadute.",
    },
    {
      id: "post-chirurgico",
      label: "Riabilitazione post-chirurgica",
      status: "coming-soon",
      blurb: "[SEGNAPOSTO] Gestione di dolore ed edema nelle fasi precoci del recupero.",
    },
    {
      id: "tendinopatie",
      label: "Tendinopatie",
      status: "coming-soon",
      blurb: "[SEGNAPOSTO] Spalla, gomito, achilleo: dolore che limita gesto e lavoro.",
    },
  ],

  /* --- Etichette UI riutilizzabili (testo, mai colore-solo) --- */
  ui: {
    evidenceLabels: {
      solida:   "Evidenza solida",
      moderata: "Evidenza moderata",
      incerta:  "Evidenza incerta",
    },
    evidenceNote: {
      // Nota mostrata accanto alla forza, per spiegare cosa cambia nel claim.
      solida:   "[SEGNAPOSTO] Affermazione sostenuta da studi convergenti.",
      moderata: "[SEGNAPOSTO] Effetto plausibile e supportato, con margini di variabilità.",
      incerta:  "[SEGNAPOSTO] Qui non affermiamo efficacia: il valore poggia sul meccanismo e sul caso reale.",
    },
    comingSoon: "In arrivo",
    cta: {
      begin: "Inizia",
      openArea: "Esplora questo percorso",
      toRoi: "Vedi il ritorno economico",
      restart: "Ricomincia",
    },
    sectionLabels: {
      scenario: "Scenario clinico",
      clientWants: "Cosa cerca il paziente",
      evidence: "Cosa dice l'evidenza",
      mechanism: "Meccanismo d'azione",
      delta: "Cosa cambia nel tuo protocollo",
      proof: "Prova del valore",
    },
  },

  /* --- Chiusura / contatto (integrato, non pagina marketing) --- */
  closing: {
    headline: "[SEGNAPOSTO] Riepilogo delle applicazioni cliniche presentate, con i rispettivi limiti.",
    sub: "[SEGNAPOSTO] Per valutare lo strumento sui tuoi pazienti è possibile richiedere una dimostrazione o un periodo di prova.",
    contactLabel: "[SEGNAPOSTO] Contatto",
    contact: "[SEGNAPOSTO] nome@fisiosportitalia.it · +39 000 000 0000",
  },
};
