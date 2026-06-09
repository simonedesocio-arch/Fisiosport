/* ============================================================
   app.js — MOTORE DI RENDERING (cieco al contenuto)
   ------------------------------------------------------------
   Non contiene testi né dati di dominio: legge solo CONTENT.
   L'ordine dell'esperienza viene da CONTENT.pillars (dato,
   non codice). Ogni pillar con uno stage-renderer registrato
   diventa uno stage, nell'ordine dell'array. I pillar
   role:"context" non sono stage: si fondono nelle schede.
   ============================================================ */

(function () {
  "use strict";

  const root = document.getElementById("app");

  const state = {
    areaId: null,
    roleId: CONTENT.roles[0].id, // default = primo ruolo
    baselines: {},               // pathologyId -> id baseline selezionata
    expanded: {},                // pathologyId -> bool (accordion aperto/chiuso)
    openingStep: 0,              // SOLO mobile: 0 hero, 1 ruolo, 2 aree (desktop ignora)
    roi: { ...CONTENT.roi.defaults, machineCost: CONTENT.roi.machineCost },
  };

  /* ---------- helper minimi ---------- */
  const byId = (arr, id) => arr.find((x) => x.id === id);
  const pillar = (id) => byId(CONTENT.pillars, id);
  const area = (id) => byId(CONTENT.clinicalAreas, id);
  const pathById = (pid) => area(state.areaId).pathologies.find((p) => p.id === pid);
  // baseline selezionata per una patologia (default = la prima)
  const selectedBaseline = (path) =>
    path.delta.baselines.find((b) => b.id === state.baselines[path.id]) || path.delta.baselines[0];
  const escapeAttr = (s) => String(s).replace(/"/g, "&quot;");

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- registro stage: pillar.id -> renderer ----------
     L'ESISTENZA dei renderer è codice; il loro ORDINE è dato
     (CONTENT.pillars). I context-pillar non hanno stage qui. */
  const STAGE_RENDERERS = {
    efficacia: renderEfficaciaStage,
    roi: renderRoiStage,
  };

  /* ============================================================
     APERTURA
     - DESKTOP: pagina unica, INVARIATA.
     - MOBILE (<=700px): wizard a step con avanzamento automatico.
     Il ramo e' scelto da matchMedia: il desktop non vede nulla di mobile.
     ============================================================ */
  const mobileMQ = window.matchMedia("(max-width: 700px)");
  const isMobile = () => mobileMQ.matches;
  // se si attraversa il breakpoint mentre si e' sull'apertura, ridisegna nella forma giusta
  mobileMQ.addEventListener("change", () => { if (state.areaId === null) renderOpening(); });

  // ---- builder di markup condivisi tra desktop e mobile ----
  function buildAreaCards() {
    return CONTENT.clinicalAreas
      .map((a) => {
        const done = a.status === "complete";
        return `
          <button class="area-card ${done ? "" : "is-soon"}"
                  data-area="${a.id}" ${done ? "" : "disabled aria-disabled='true'"}>
            <span class="area-card__label">${a.label}</span>
            <span class="area-card__blurb">${a.blurb || ""}</span>
            ${done
              ? `<span class="area-card__go">${CONTENT.ui.cta.openArea} &rarr;</span>`
              : `<span class="tag tag--soon">${CONTENT.ui.comingSoon}</span>`}
          </button>`;
      })
      .join("");
  }

  // checkDefault: il desktop pre-seleziona il ruolo; il mobile no (qualunque tap = scelta che avanza)
  function buildRoleOptions(checkDefault) {
    return CONTENT.roles
      .map(
        (r) => `
        <label class="role-opt">
          <input type="radio" name="role" value="${r.id}"
                 ${checkDefault && r.id === state.roleId ? "checked" : ""}>
          <span class="role-opt__label">${r.label}</span>
          <span class="role-opt__note">${r.note}</span>
        </label>`
      )
      .join("");
  }

  // aggancio comune: click su un'area completa -> percorso
  function wireAreaCards() {
    root.querySelectorAll(".area-card[data-area]:not([disabled])").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.areaId = btn.getAttribute("data-area");
        renderArea();
        scrollTop();
      });
    });
  }

  function renderOpening() {
    if (isMobile()) renderOpeningMobile();
    else renderOpeningDesktop();
  }

  /* ---------- DESKTOP: pagina unica (markup invariato) ---------- */
  function renderOpeningDesktop() {
    const m = CONTENT.meta;

    root.innerHTML = `
      <header class="topbar">
        <img class="topbar__logo" src="${escapeAttr(m.logo)}" alt="${escapeAttr(m.brand)}">
      </header>

      <section class="hero">
        <div class="hero__media">
          <img src="${escapeAttr(m.hero.image)}" alt="${escapeAttr(m.hero.imageAlt)}">
        </div>
        <div class="hero__body">
          <p class="kicker">${m.hero.kicker}</p>
          <h1 class="hero__headline">${m.hero.headline}</h1>
          ${m.hero.sub ? `<p class="hero__sub">${m.hero.sub}</p>` : ""}
        </div>
      </section>

      <section class="identify">
        <div class="role-pick">
          <p class="role-pick__prompt">${m.rolePrompt}</p>
          <div class="role-opts">${buildRoleOptions(true)}</div>
        </div>

        <h2 class="identify__q">In cosa ti riconosci?</h2>
        <div class="area-grid">${buildAreaCards()}</div>
      </section>

      <footer class="pagefoot">
        <img class="pagefoot__logo" src="${escapeAttr(m.logo)}" alt="">
        <span>${CONTENT.meta.brand} — ${CONTENT.meta.product}</span>
      </footer>
    `;

    wireAreaCards();
    root.querySelectorAll("input[name='role']").forEach((inp) => {
      inp.addEventListener("change", (e) => { state.roleId = e.target.value; });
    });
  }

  /* ---------- MOBILE: wizard (0 hero -> 1 ruolo -> 2 aree -> percorso) ---------- */
  function renderOpeningMobile() {
    const m = CONTENT.meta;
    const step = state.openingStep || 0;
    const topbar = `
      <header class="topbar">
        <img class="topbar__logo" src="${escapeAttr(m.logo)}" alt="${escapeAttr(m.brand)}">
      </header>`;

    // STEP 0 — solo hero a tutta altezza: titolo + immagine + CTA "Avanti" (pulsazione)
    if (step === 0) {
      root.innerHTML = `
        <section class="m-step m-hero">
          ${topbar}
          <div class="m-hero__content">
            <p class="kicker">${m.hero.kicker}</p>
            <h1 class="m-hero__title">${m.hero.headline}</h1>
            <div class="m-hero__media">
              <img src="${escapeAttr(m.hero.image)}" alt="${escapeAttr(m.hero.imageAlt)}">
            </div>
          </div>
          <div class="m-hero__cta">
            <button type="button" class="btn btn--primary btn--pulse" data-next>Avanti &rarr;</button>
          </div>
        </section>`;
      root.querySelector("[data-next]").addEventListener("click", () => {
        state.openingStep = 1;
        renderOpening();
      });
      return;
    }

    // STEP 1 — ruolo: il tap su un'opzione avanza subito, senza bottone
    if (step === 1) {
      root.innerHTML = `
        ${topbar}
        <section class="m-step m-pad">
          <p class="role-pick__prompt">${m.rolePrompt}</p>
          <div class="role-opts">${buildRoleOptions(false)}</div>
        </section>`;
      root.querySelectorAll("input[name='role']").forEach((inp) => {
        inp.addEventListener("change", (e) => {
          state.roleId = e.target.value;
          state.openingStep = 2;
          renderOpening();
        });
      });
      return;
    }

    // STEP 2 — aree: il tap su un'area apre direttamente il percorso
    root.innerHTML = `
      ${topbar}
      <section class="m-step m-pad">
        <h2 class="identify__q">In cosa ti riconosci?</h2>
        <div class="area-grid">${buildAreaCards()}</div>
      </section>`;
    wireAreaCards();
  }

  /* ============================================================
     PERCORSO DI UN'AREA — stage ordinati da CONTENT.pillars
     ============================================================ */
  function renderArea() {
    const a = area(state.areaId);

    // default apertura accordion: la PRIMA patologia aperta, le altre chiuse.
    // Inizializzato una sola volta; i toggle dell'utente sopravvivono ai re-render.
    a.pathologies.forEach((path, i) => {
      if (!(path.id in state.expanded)) state.expanded[path.id] = i === 0;
    });

    // costruisci gli stage seguendo l'ORDINE dei pillar (dato)
    const stagesHtml = CONTENT.pillars
      .map((p) => {
        const renderer = STAGE_RENDERERS[p.id];
        return renderer ? renderer(a, p) : ""; // context-pillar -> nessuno stage
      })
      .join("");

    root.innerHTML = `
      <header class="topbar topbar--inner">
        <img class="topbar__logo" src="${escapeAttr(CONTENT.meta.logo)}" alt="${escapeAttr(CONTENT.meta.brand)}">
        <button class="link-back" data-back>&larr; Cambia percorso</button>
      </header>

      <section class="area-head">
        <p class="kicker">${a.label}</p>
        <p class="area-head__intro">${a.intro}</p>
      </section>

      ${stagesHtml}

      <section class="closing">
        <h2>${CONTENT.closing.headline}</h2>
        <p>${CONTENT.closing.sub}</p>
        <p class="closing__contact">
          <span class="kicker">${CONTENT.closing.contactLabel}</span><br>
          ${CONTENT.closing.contact}
        </p>
        <button class="btn btn--ghost" data-back>${CONTENT.ui.cta.restart}</button>
      </section>

      <footer class="pagefoot">
        <img class="pagefoot__logo" src="${escapeAttr(CONTENT.meta.logo)}" alt="">
        <span>${CONTENT.meta.brand} — ${CONTENT.meta.product}</span>
      </footer>
    `;

    root.querySelectorAll("[data-back]").forEach((b) =>
      b.addEventListener("click", () => { state.areaId = null; renderOpening(); scrollTop(); })
    );

    wireAccordion();
    wireBaselines();
    wireRoi();
  }

  /* ---------- STAGE: efficacia (gate) = le schede ---------- */
  function renderEfficaciaStage(a, p) {
    const schede = a.pathologies.map((path) => renderScheda(path)).join("");
    return `
      <section class="stage stage--efficacia" id="stage-efficacia">
        <div class="stage__head">
          <span class="pillar-badge">${p.label}</span>
          <p class="stage__tagline">${p.tagline}</p>
        </div>
        <div class="schede">${schede}</div>
      </section>`;
  }

  /* ---------- una scheda-scenario come elemento accordion ----------
     Intestazione sempre visibile (button) + corpo collassabile.
     Il corpo resta SEMPRE nel DOM (anche da chiuso): i bottoni baseline
     esistono e l'aggiornamento mirato del delta continua a funzionare. */
  function renderScheda(path) {
    const L = CONTENT.ui.sectionLabels;
    const operativo = pillar("operativo"); // context woven here
    const incerta = path.evidence.strength === "incerta";
    const isOpen = !!state.expanded[path.id];

    return `
      <article class="scheda accordion-item ${incerta ? "scheda--incerta" : ""} ${isOpen ? "is-open" : ""}">
        <button type="button" class="accordion-head"
                data-accordion="${path.id}"
                aria-expanded="${isOpen ? "true" : "false"}"
                aria-controls="acc-body-${path.id}">
          <span class="accordion-head__text">
            <span class="accordion-head__title">${path.label}</span>
            <span class="accordion-head__teaser">${path.teaser}</span>
          </span>
          <span class="accordion-head__sig">
            ${renderEvidencePill(path.evidence)}
            <span class="accordion-chevron" aria-hidden="true">&#9662;</span>
          </span>
        </button>

        <div class="accordion-body" id="acc-body-${path.id}">
          <div class="accordion-body__inner">
            <div class="scheda__inner">
              <div class="scheda__media">
                <img src="${escapeAttr(path.image)}" alt="${escapeAttr(path.imageAlt || "")}">
              </div>
              <div class="scheda__body">
                <div class="field">
                  <span class="field__label">${L.scenario}</span>
                  <p>${path.scenario}</p>
                </div>

                <div class="field">
                  <span class="field__label">${L.clientWants}</span>
                  <p>${path.clientWants}</p>
                </div>

                ${renderEvidence(path.evidence)}

                ${incerta
                  ? `<div class="field field--accent">
                       <span class="field__label">${L.mechanism}</span>
                       <p>${path.mechanism}</p>
                     </div>`
                  : `<div class="field">
                       <span class="field__label">${L.mechanism}</span>
                       <p>${path.mechanism}</p>
                     </div>`}

                <div class="delta">
                  <span class="field__label">${operativo ? operativo.label : L.delta}</span>
                  <p class="delta__prompt">${path.delta.prompt}</p>
                  <div class="baseline-group" role="group"
                       aria-label="${escapeAttr(path.delta.prompt)}">
                    ${path.delta.baselines
                      .map((b) => {
                        const on = b.id === selectedBaseline(path).id;
                        return `<button type="button"
                          class="baseline-btn ${on ? "is-on" : ""}"
                          data-baseline="${path.id}" data-baseline-id="${b.id}"
                          aria-pressed="${on ? "true" : "false"}">${b.label}</button>`;
                      })
                      .join("")}
                  </div>
                  <div class="delta__panel" id="delta-panel-${path.id}">
                    ${renderDeltaPanel(path)}
                  </div>
                </div>

                <div class="proof">
                  <span class="proof__label">${path.proof.label}</span>
                  <p class="proof__text">${path.proof.text}</p>
                  <p class="proof__metric">${path.proof.metric}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>`;
  }

  /* ---------- pastiglia evidenza compatta (per l'intestazione chiusa) ----------
     Riusa meter + parola. Visibile anche da chiusa: e' il segnale chiave. */
  function renderEvidencePill(ev) {
    const filled = { solida: 3, moderata: 2, incerta: 1 }[ev.strength] || 1;
    const segs = [0, 1, 2]
      .map((i) => `<span class="meter__seg ${i < filled ? "is-on" : ""}"></span>`)
      .join("");
    const label = CONTENT.ui.evidenceLabels[ev.strength];
    return `
      <span class="ev-pill">
        <span class="meter meter--sm" role="img" aria-label="${escapeAttr(label)} (${filled} su 3)">${segs}</span>
        <span class="ev-pill__word">${label}</span>
      </span>`;
  }

  /* ---------- aggancio accordion: toggle mirato, niente re-render dell'area ---------- */
  function wireAccordion() {
    document.querySelectorAll("button[data-accordion]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-accordion");
        const open = !state.expanded[pid];
        state.expanded[pid] = open;
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        const item = btn.closest(".accordion-item");
        if (item) item.classList.toggle("is-open", open);
      });
    });
  }

  /* ---------- pannello delta: Oggi -> Con, per la baseline selezionata ----------
     Estratto a parte così il click di una baseline può riscrivere SOLO questo
     (stesso schema mirato di wireRoi), senza ricaricare la scheda. */
  function renderDeltaPanel(path) {
    const b = selectedBaseline(path);
    return `
      <div class="delta__grid">
        <div class="delta__col delta__col--oggi">
          <span class="delta__tag">Oggi &middot; ${b.label}</span>
          <p>${b.oggi}</p>
        </div>
        <div class="delta__arrow" aria-hidden="true">&rarr;</div>
        <div class="delta__col delta__col--con">
          <span class="delta__tag delta__tag--con">Con ${CONTENT.meta.product}</span>
          <p class="delta__gain">${b.con.gain}</p>
          <p class="delta__limit">
            <span class="delta__limit-label">Dove non cambia</span>
            <span>${b.con.limit}</span>
          </p>
        </div>
      </div>`;
  }

  /* ---------- aggancio baseline: aggiorna stato, aria-pressed, e SOLO il pannello ---------- */
  function wireBaselines() {
    document.querySelectorAll("button[data-baseline]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-baseline");
        const bid = btn.getAttribute("data-baseline-id");
        state.baselines[pid] = bid;
        // stato selezionato nel gruppo (classe + aria-pressed, mai colore-solo)
        document.querySelectorAll(`button[data-baseline="${pid}"]`).forEach((b) => {
          const on = b.getAttribute("data-baseline-id") === bid;
          b.classList.toggle("is-on", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        // riscrittura mirata del solo pannello delta di questa scheda
        const panel = document.getElementById("delta-panel-" + pid);
        if (panel) panel.innerHTML = renderDeltaPanel(pathById(pid));
      });
    });
  }

  /* ---------- evidenza: forza resa con contatore + ETICHETTA SCRITTA ----------
     Mai rosso/verde. Distinzione = numero di segmenti pieni + parola. */
  function renderEvidence(ev) {
    const filled = { solida: 3, moderata: 2, incerta: 1 }[ev.strength] || 1;
    const segs = [0, 1, 2]
      .map((i) => `<span class="meter__seg ${i < filled ? "is-on" : ""}"></span>`)
      .join("");
    const label = CONTENT.ui.evidenceLabels[ev.strength];
    const note = CONTENT.ui.evidenceNote[ev.strength];

    return `
      <div class="evidence">
        <span class="field__label">${CONTENT.ui.sectionLabels.evidence}</span>
        <div class="evidence__head">
          <span class="meter" role="img" aria-label="${escapeAttr(label)} (${filled} su 3)">${segs}</span>
          <span class="evidence__strength evidence__strength--${ev.strength}">${label}</span>
          <span class="evidence__ratio">${filled}/3</span>
        </div>
        <p class="evidence__statement">${ev.statement}</p>
        <p class="evidence__note">${note}</p>
        <p class="evidence__source">${ev.source}</p>
      </div>`;
  }

  /* ---------- STAGE: roi (close) — interattivo ---------- */
  function renderRoiStage(a, p) {
    const emphasised = (p.emphasizedForRoles || []).includes(state.roleId);
    const fields = CONTENT.roi.fields
      .map((f) => {
        const val = state.roi[f.id];
        return `
          <label class="roi-field">
            <span class="roi-field__label">${f.label}</span>
            <span class="roi-input">
              ${f.prefix ? `<span class="roi-input__fix">${f.prefix}</span>` : ""}
              <input type="number" data-roi="${f.id}" value="${val}"
                     min="${f.min}" max="${f.max}" step="${f.step}" inputmode="numeric">
              ${f.suffix ? `<span class="roi-input__fix">${f.suffix}</span>` : ""}
            </span>
          </label>`;
      })
      .join("");

    const assumptions = CONTENT.roi.assumptions.map((x) => `<li>${x}</li>`).join("");

    return `
      <section class="stage stage--roi ${emphasised ? "is-emphasised" : ""}" id="stage-roi">
        <div class="stage__head">
          <span class="pillar-badge">${p.label}</span>
          ${emphasised ? `<span class="tag tag--rel">Rilevante per te</span>` : ""}
          <p class="stage__tagline">${p.tagline}</p>
        </div>
        <p class="roi__intro">${CONTENT.roi.intro}</p>

        <div class="roi-grid">
          <form class="roi-inputs" autocomplete="off">${fields}</form>
          <div class="roi-out" id="roi-out"><!-- live --></div>
        </div>

        <details class="roi-assume">
          <summary>Le assunzioni del calcolo (modificabili)</summary>
          <ul>${assumptions}</ul>
        </details>
      </section>`;
  }

  function computeRoi() {
    const r = state.roi;
    const weeks = CONTENT.roi.defaults.weeksPerMonth;
    const monthlyRevenue = r.sessionsPerWeek * r.pricePerSession * weeks;
    const payback = monthlyRevenue > 0 ? Math.ceil(r.machineCost / monthlyRevenue) : Infinity;
    const netMonthly = monthlyRevenue - r.leasingMonthly;
    return { monthlyRevenue, payback, netMonthly, hasLeasing: r.leasingMonthly > 0 };
  }

  function renderRoiOut() {
    const out = document.getElementById("roi-out");
    if (!out) return;
    const c = computeRoi();
    const eur = (n) => "€ " + Math.round(n).toLocaleString("it-IT");
    const paybackTxt = c.payback === Infinity ? "—" : c.payback;

    // segno del flusso netto: parola + segno, MAI colore-solo
    const netSign = c.netMonthly >= 0 ? "positivo" : "negativo";

    out.innerHTML = `
      <div class="roi-result roi-result--primary">
        <span class="roi-result__num">${paybackTxt}</span>
        <span class="roi-result__unit">${c.payback === 1 ? "mese" : "mesi"} al rientro del macchinario</span>
      </div>
      <div class="roi-result">
        <span class="roi-result__num roi-result__num--sm">${eur(c.monthlyRevenue)}</span>
        <span class="roi-result__unit">ricavo lordo mensile attribuibile al laser</span>
      </div>
      ${c.hasLeasing ? `
        <div class="roi-result roi-result--net">
          <span class="roi-result__num roi-result__num--sm">${eur(c.netMonthly)}</span>
          <span class="roi-result__unit">flusso netto mensile durante il leasing
            <span class="roi-flag">flusso ${netSign}</span>
          </span>
        </div>` : ""}
    `;
  }

  function wireRoi() {
    const out = document.getElementById("roi-out");
    if (!out) return;
    document.querySelectorAll("input[data-roi]").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const id = e.target.getAttribute("data-roi");
        const v = parseFloat(e.target.value);
        state.roi[id] = isNaN(v) ? 0 : v;
        renderRoiOut();
      });
    });
    renderRoiOut();
  }

  /* ---------- avvio ---------- */
  renderOpening();
})();
