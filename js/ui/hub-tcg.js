window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const { TYPE_COLORS, NATURES, getSpriteUrl, getSpecialMoves } = ns.Catalog;

  const TYPE_SYMBOLS = {
    Normal: "●", Fuego: "🔥", Agua: "💧", Eléctrico: "⚡", Planta: "🍃",
    Hielo: "❄", Lucha: "✦", Veneno: "☠", Tierra: "⛰", Volador: "◈",
    Psíquico: "◎", Bicho: "⬢", Roca: "◆", Fantasma: "☽", Dragón: "⬡",
    Siniestro: "☾", Acero: "⚙", Hada: "★"
  };

  const PACK_META = {
    basico: {
      tier: "basico",
      name: "Sobre del Abismo",
      colorLabel: "Negro · P10–90",
      img: "assets/pack-basic.png",
      accent: "#4ade80",
      odds: {
        normal: 76.0, especial: 20.0, epica: 3.5, fullart: 0.5,
        shiny: 0.8, move: 22.0, passive: 6.0, candies: "2–4", ivBonus: "+1 a 3 IVs"
      }
    },
    elite: {
      tier: "elite",
      name: "Sobre Espectral",
      colorLabel: "Gris · P100–190",
      img: "assets/pack-elite.png",
      accent: "#c084fc",
      odds: {
        normal: 50.0, especial: 34.0, epica: 13.0, fullart: 3.0,
        shiny: 2.0, move: 38.0, passive: 14.0, candies: "4–7", ivBonus: "+2 a 4 IVs"
      }
    },
    maestro: {
      tier: "maestro",
      name: "Sobre Primordial",
      colorLabel: "Oro · P200+",
      img: "assets/pack-master.png",
      accent: "#fbbf24",
      odds: {
        normal: 26.0, especial: 40.0, epica: 26.0, fullart: 8.0,
        shiny: 4.5, move: 58.0, passive: 28.0, candies: "6–10", ivBonus: "+3 a 6 IVs"
      }
    }
  };

  function typeBadgeHtml(t) {
    return `<span class="type-chip" style="background:${TYPE_COLORS[t] || "#4b5563"}">${TYPE_SYMBOLS[t] || "●"} ${t}</span>`;
  }

  function renderIVRadarSVG(ivs, size = 152) {
    const cx = size / 2;
    const cy = size / 2;
    const maxR = size * 0.32;
    const stats = [
      ["PS", ivs.hp || 0],
      ["ATQ", ivs.atk || 0],
      ["DEF", ivs.def || 0],
      ["VEL", ivs.spe || 0],
      ["DF.E", ivs.spd || 0],
      ["AT.E", ivs.spa || 0]
    ];
    const pt = (i, r) => {
      const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      return `${(cx + Math.cos(a) * maxR * r).toFixed(1)},${(cy + Math.sin(a) * maxR * r).toFixed(1)}`;
    };
    const gridOuter = stats.map((_, i) => pt(i, 1)).join(" ");
    const gridMid = stats.map((_, i) => pt(i, 0.5)).join(" ");
    const poly = stats.map(([, v], i) => pt(i, Math.min(31, v) / 31)).join(" ");
    const labels = stats.map(([lbl, v], i) => {
      const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      const lx = (cx + Math.cos(a) * maxR * 1.38).toFixed(1);
      const ly = (cy + Math.sin(a) * maxR * 1.32).toFixed(1);
      const fill = v >= 31 ? "#fde047" : "#e2e8f0";
      return `<text x="${lx}" y="${ly}" fill="${fill}" font-size="10" font-weight="bold" text-anchor="middle" dominant-baseline="middle">${lbl} ${v}</text>`;
    }).join("");
    return `<svg class="iv-radar-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <polygon points="${gridOuter}" fill="rgba(15,23,42,0.75)" stroke="rgba(148,163,184,0.35)" stroke-width="1.2"/>
      <polygon points="${gridMid}" fill="none" stroke="rgba(148,163,184,0.2)" stroke-width="1"/>
      <polygon points="${poly}" fill="rgba(56,189,248,0.42)" stroke="#38bdf8" stroke-width="2"/>
      ${labels}
    </svg>`;
  }

  function renderHub(game) {
    const dex = game.pokedex;
    const meta = game.meta;
    const filter = game.hubFilter;
    const search = (document.getElementById("hub-search-input")?.value || "").trim().toLowerCase();
    const typeFilter = document.getElementById("hub-type-filter")?.value || "all";
    const genFilter = document.getElementById("hub-gen-filter")?.value || "all";

    const unlockedCount = Object.keys(meta.unlocked).length;
    document.getElementById("hub-collection-count").textContent = `ALMAS: ${unlockedCount} / ${dex.length}`;
    document.getElementById("spire-record-label").textContent = `PISO ${meta.maxFloor} / 300`;
    document.getElementById("spire-fill-bar").style.width = `${Math.min(100, (meta.maxFloor / 300) * 100)}%`;

    const filtered = dex.filter(sp => {
      const u = meta.unlocked[sp.id];
      const cost = Math.max(1, sp.cost - (u?.costReduced || 0));
      if (filter === "unlocked" && !u) return false;
      if (filter === "shiny" && (!u || !u.shinyTier)) return false;
      if (filter === "cost12" && (cost < 1 || cost > 2)) return false;
      if (filter === "cost34" && (cost < 3 || cost > 4)) return false;
      if (filter === "cost56" && (cost < 5 || cost > 6)) return false;
      if (filter === "cost79" && cost < 7) return false;
      if (typeFilter !== "all" && !sp.types.includes(typeFilter)) return false;
      if (genFilter !== "all" && String(sp.gen) !== genFilter) return false;
      if (search && !sp.name.toLowerCase().includes(search) && !String(sp.id).includes(search)) return false;
      return true;
    });

    const grid = document.getElementById("soul-grid-container");
    grid.innerHTML = filtered.slice(0, 320).map(sp => {
      const u = meta.unlocked[sp.id];
      const cost = Math.max(1, sp.cost - (u?.costReduced || 0));
      const inTeam = game.selectedTeamIds.includes(sp.id);
      const isSel = game.selectedHubId === sp.id;
      const shinyStars = u && u.shinyTier ? "★".repeat(u.shinyTier) : "";
      return `<div class="soul-cell ${u ? "" : "locked"} ${inTeam ? "in-team" : ""} ${isSel ? "selected" : ""}" onclick="game.selectHubSpecies(${sp.id})">` +
        `<span class="soul-cost-pip">${cost}</span>` +
        `<span class="soul-shiny-pip">${shinyStars}</span>` +
        `<img loading="lazy" src="${getSpriteUrl(sp.id, !!(u && u.shinyTier))}" alt="${sp.name}" />` +
        `<div class="soul-name-mini">${sp.name}</div>` +
        `</div>`;
    }).join("");

    renderGrimorio(game);
    renderTeamFooter(game);
  }

  function renderGrimorio(game) {
    const sp = game.pokedex.find(p => p.id === game.selectedHubId) || game.pokedex[0];
    if (!sp) return;
    const u = game.meta.unlocked[sp.id];
    const cost = Math.max(1, sp.cost - (u?.costReduced || 0));

    document.getElementById("grim-dex-num").textContent = `N°${String(sp.id).padStart(4, "0")}`;
    document.getElementById("grim-candies").textContent = `Caramelos: ${u?.candies || 0}`;
    document.getElementById("grim-catches").textContent = `Capturas: ${u?.catches || 0}`;
    document.getElementById("grim-cost-badge").textContent = `Coste: ${cost} pts`;
    document.getElementById("grim-name").textContent = sp.name;
    document.getElementById("grim-bst").textContent = `BST: ${sp.bst}`;
    document.getElementById("grim-biome").textContent = sp.biome || "Bosque";
    document.getElementById("grim-ability").textContent = sp.ability || "Espesura";
    document.getElementById("grim-passive").textContent = u?.passiveUnlocked ? `${sp.passive} (Activa)` : `??? (Bloq.)`;
    document.getElementById("grim-nature").textContent = `${u?.nature || "Firme"} ↻`;

    // 4 movimientos especiales: se desbloquean de 1 en 1
    const specialList = getSpecialMoves(sp);
    const unlockedArr = (u && Array.isArray(u.unlockedSpecialMoves))
      ? u.unlockedSpecialMoves
      : (u && u.eggUnlocked ? [specialList[0]] : []);
    const movesFormatted = specialList.map(m => unlockedArr.includes(m) ? m : "???").join(" · ");
    document.getElementById("grim-egg-move").textContent = `${movesFormatted} (${unlockedArr.length}/4)`;

    const showShiny = game.hubShinyPreview && u && u.shinyTier > 0;
    const sprImg = document.getElementById("grim-sprite-img");
    sprImg.src = getSpriteUrl(sp.id, showShiny);
    sprImg.style.filter = u ? "none" : "brightness(0) invert(0.2)";

    document.getElementById("grim-types-list").innerHTML = sp.types.map(typeBadgeHtml).join("");

    const ivBox = document.getElementById("hub-iv-bars");
    const ivs = (u && u.ivs) || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
    const statLabels = { hp: "PS", atk: "ATQ", def: "DEF", spa: "AT.E", spd: "DF.E", spe: "VEL" };
    const barsHtml = Object.entries(statLabels).map(([k, lbl]) => {
      const val = ivs[k] || 0;
      const pct = Math.round((val / 31) * 100);
      return `<div class="iv-row"><span>${lbl}</span><div class="iv-track"><div class="iv-fill ${val >= 31 ? "max" : ""}" style="width:${pct}%"></div></div><span>${val}</span></div>`;
    }).join("");
    ivBox.innerHTML =
      `<div class="iv-panel-grid">` +
        `<div class="iv-radar-cell">${renderIVRadarSVG(ivs, 128)}</div>` +
        `<div class="iv-bars-col">${barsHtml}</div>` +
      `</div>`;

    const candies = u?.candies || 0;
    document.getElementById("btn-unlock-passive").disabled = !u || u.passiveUnlocked || candies < 5;
    const btnEgg = document.getElementById("btn-unlock-egg");
    btnEgg.disabled = !u || unlockedArr.length >= 4 || candies < 4;
    btnEgg.textContent = unlockedArr.length >= 4 ? "MOV. ESP (4/4)" : `MOV. ESP ${unlockedArr.length + 1}/4 (4 Car.)`;
    document.getElementById("btn-reduce-cost").disabled = !u || (u.costReduced || 0) >= 2 || candies < 6;

    const inTeam = game.selectedTeamIds.includes(sp.id);
    const btnTeam = document.getElementById("btn-toggle-team");
    btnTeam.disabled = !u;
    btnTeam.textContent = inTeam ? "- QUITAR" : "+ AL EQUIPO";
  }

  function renderTeamFooter(game) {
    let usedPts = 0;
    let totalLuck = 0;
    const slotsEl = document.getElementById("hub-team-slots");
    let html = "";

    for (let i = 0; i < 6; i++) {
      const id = game.selectedTeamIds[i];
      if (id) {
        const sp = game.pokedex.find(p => p.id === id);
        const u = game.meta.unlocked[id];
        if (sp) usedPts += Math.max(1, sp.cost - (u?.costReduced || 0));
        totalLuck += u?.shinyTier || 0;
        html += `<div class="team-slot-box filled" onclick="game.removeTeamIndex(${i})" title="Quitar ${sp?.name || ""}"><img src="${getSpriteUrl(id, !!(u && u.shinyTier))}" alt="" /></div>`;
      } else {
        html += `<div class="team-slot-box"></div>`;
      }
    }
    slotsEl.innerHTML = html;
    document.getElementById("hub-points-used").textContent = usedPts;
    const luckInfo = ns.AIRewards.getLuckInfo(game.selectedTeamIds.map(id => ({ shinyTier: game.meta.unlocked[id]?.shinyTier || 0 })));
    document.getElementById("hub-luck-label").textContent = `SUERTE: ${luckInfo.rank} (${totalLuck})`;
    document.getElementById("btn-start-run").disabled = game.selectedTeamIds.length === 0;
  }

  function renderOddsTab() {
    const tiers = ["basico", "elite", "maestro"];
    const rows = [
      ["Rareza: Normal",       t => `${PACK_META[t].odds.normal.toFixed(1)}%`],
      ["Rareza: Especial",     t => `${PACK_META[t].odds.especial.toFixed(1)}%`],
      ["Rareza: Épica",        t => `${PACK_META[t].odds.epica.toFixed(1)}%`],
      ["Rareza: Full Art / Legendaria", t => `${PACK_META[t].odds.fullart.toFixed(1)}%`],
      ["Variante Shiny ★",     t => `${PACK_META[t].odds.shiny.toFixed(1)}%`],
      ["Nuevo Mov. Especial (1/4→4/4)", t => `${PACK_META[t].odds.move.toFixed(0)}%`],
      ["Pasiva / Habilidad",   t => `${PACK_META[t].odds.passive.toFixed(0)}%`],
      ["Caramelos extra",      t => PACK_META[t].odds.candies],
      ["Mejora de IVs",        t => PACK_META[t].odds.ivBonus]
    ];
    return `
      <div class="tcg-odds-panel">
        <div class="tcg-odds-title">PROBABILIDADES POR SOBRE (1 CARTA REAL TCG POR SOBRE)</div>
        <table class="tcg-odds-table">
          <thead>
            <tr>
              <th>RECOMPENSA</th>
              ${tiers.map(t => `<th style="color:${PACK_META[t].accent};">
                <img src="${PACK_META[t].img}" alt="${PACK_META[t].name}" class="odds-pack-mini" /><br/>
                ${PACK_META[t].name}<br/><span class="odds-tier-sub">${PACK_META[t].colorLabel}</span>
              </th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${rows.map(([label, fn]) => `
              <tr>
                <td>${label}</td>
                ${tiers.map(t => `<td>${fn(t)}</td>`).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
        <div class="tcg-odds-note">
          • Cada múltiplo de 10 pisos otorga <strong>1 sobre</strong> del tramo correspondiente (P10–90 Negro · P100–190 Gris · P200+ Oro).<br/>
          • Si la especie es nueva, la desbloqueas al instante. Si ya la tienes, fusiona siempre tus mejores IVs y puede desbloquear 1 movimiento especial o su pasiva.
        </div>
      </div>
    `;
  }

  function renderCutStage(game) {
    const tier = game.activeTcgTier || "basico";
    const meta = PACK_META[tier] || PACK_META.basico;
    const isTorn = !!game.tcgPackTorn;
    return `
      <div class="tcg-cut-stage">
        <div class="tcg-cut-title" style="color:${meta.accent};">${meta.name.toUpperCase()} (${meta.colorLabel})</div>
        <div class="tcg-cut-hint">${isTorn ? "¡Sobre abierto!" : "✂ Desliza de izquierda a derecha por la línea punteada para cortar el sobre"}</div>
        <div class="tcg-pack-cutter ${isTorn ? "torn" : ""}" id="tcg-pack-cutter">
          <div class="pack-slice pack-slice-top">
            <img src="${meta.img}" alt="${meta.name}" draggable="false" />
          </div>
          <div class="pack-slice pack-slice-bottom">
            <img src="${meta.img}" alt="${meta.name}" draggable="false" />
          </div>
          <div class="cut-line-zone" id="tcg-cut-zone">
            <div class="cut-line-track">
              <div class="cut-line-progress" id="tcg-cut-progress"></div>
            </div>
            <div class="cut-handle" id="tcg-cut-handle">✂</div>
          </div>
        </div>
        <div class="btn-row" style="margin-top:8px;">
          ${isTorn ? "" : `<button class="px-btn sm" onclick="game.completePackCut()">CORTAR RÁPIDO (ESPACIO)</button>`}
          <button class="px-btn sm" onclick="game.finishTcgPack()">CANCELAR</button>
        </div>
      </div>
    `;
  }

  function attachCutHandlers(game) {
    const zone = document.getElementById("tcg-cut-zone");
    const prog = document.getElementById("tcg-cut-progress");
    const handle = document.getElementById("tcg-cut-handle");
    if (!zone || !prog || !handle) return;

    let dragging = false;
    let done = false;

    const updateFromClientX = (clientX) => {
      if (done) return;
      const rect = zone.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      prog.style.width = `${(pct * 100).toFixed(1)}%`;
      handle.style.left = `${(pct * 100).toFixed(1)}%`;
      if (pct >= 0.86) {
        done = true;
        dragging = false;
        game.completePackCut();
      }
    };

    zone.addEventListener("pointerdown", (e) => {
      dragging = true;
      zone.setPointerCapture?.(e.pointerId);
      updateFromClientX(e.clientX);
    });
    zone.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    const endDrag = () => { dragging = false; };
    zone.addEventListener("pointerup", endDrag);
    zone.addEventListener("pointercancel", endDrag);
  }

  function renderRevealStage(game) {
    const c = game.currentTcgCard;
    if (!c) return "";
    const iv = c.ivs || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
    const statLabelsTcg = { hp: "PS", atk: "ATQ", def: "DEF", spa: "AT.E", spd: "DF.E", spe: "VEL" };
    const tcgBarsHtml = Object.entries(statLabelsTcg).map(([k, lbl]) => {
      const val = iv[k] || 0;
      const pct = Math.round((val / 31) * 100);
      return `<div class="iv-row"><span>${lbl}</span><div class="iv-track"><div class="iv-fill ${val >= 31 ? "max" : ""}" style="width:${pct}%"></div></div><span>${val}</span></div>`;
    }).join("");

    // Gráfica de IVs SIEMPRE a la IZQUIERDA
    const statsPanelHtml = c.flipped
      ? `<div class="tcg-stats-panel tcg-stats-left">` +
          `<div class="tcg-stats-title">GRÁFICA DE IVs</div>` +
          `<div style="display:flex; justify-content:center;">${renderIVRadarSVG(iv, 158)}</div>` +
          `<div class="iv-bars-col" style="margin-top:6px;">${tcgBarsHtml}</div>` +
          `<div class="tcg-stats-total">TOTAL IVs: ${Object.values(iv).reduce((a, b) => a + (b || 0), 0)} / 186</div>` +
        `</div>`
      : "";

    const shinyClass = c.shinyTier > 0 ? "is-shiny" : "";
    const rarClass = `rarity-${c.rarity}`;
    const cardFrontInner = c.tcgImageUrl
      ? `<img class="real-tcg-img" src="${c.tcgImageUrl}" alt="${c.species.name}" />`
      : `<div class="fallback-tcg-card">
           <div class="fb-top"><span>${c.species.name}</span><span class="fb-rar">${c.rarity.toUpperCase()}</span></div>
           <div class="fb-art"><img src="${c.fallbackArtUrl || getSpriteUrl(c.species.id, c.shinyTier > 0)}" alt="${c.species.name}" /></div>
           <div class="tcg-types-mini">${c.species.types.map(typeBadgeHtml).join("")}</div>
           <div class="fb-bst">BST ${c.species.bst} · ${c.shinyTier > 0 ? "★ SHINY ★" : "POKÉABYSS"}</div>
         </div>`;

    const rewardsList = (c.rewards || []).map(r => `<span class="tcg-reward-chip ${r.cls || ""}">${r.text}</span>`).join("");
    const bottomStrip = c.flipped
      ? `<div class="tcg-bottom-strip">` +
          `<div class="tcg-bottom-title">${c.species.name.toUpperCase()} · ${c.rarity.toUpperCase()}${c.shinyTier > 0 ? " · ★ SHINY ★" : ""}</div>` +
          `<div class="tcg-rewards-chips">${rewardsList}</div>` +
        `</div>`
      : `<div class="tcg-bottom-hint">Pulsa la carta (o Espacio/Enter) para girarla</div>`;

    const particlesHtml = (c.flipped && (c.rarity === "epica" || c.rarity === "fullart" || c.shinyTier > 0))
      ? `<div class="tcg-burst-layer">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>`
      : "";

    const actionHtml = c.flipped
      ? `<button class="px-btn gold" onclick="game.finishTcgPack()">RECOGER CARTA ▶</button>`
      : "";

    return `
      <div class="tcg-single-wrap">
        <div class="tcg-reveal-row tcg-layout-left-graph">
          ${statsPanelHtml}
          <div class="tcg-card-column">
            <div class="tcg-card-stage ${rarClass} ${shinyClass} ${c.flipped ? "flipped" : ""} ${c.flipping ? "is-flipping" : ""}" onclick="game.flipCurrentTcgCard()">
              ${particlesHtml}
              <div class="tcg-face tcg-back-real">
                <img src="assets/card-back.jpg" alt="Reverso carta Pokémon" draggable="false" />
              </div>
              <div class="tcg-face tcg-front-real">
                ${cardFrontInner}
              </div>
            </div>
            ${bottomStrip}
          </div>
        </div>
        ${actionHtml}
      </div>
    `;
  }

  function renderTcgScreen(game) {
    const pbt = game.meta.packsByTier || { basico: 0, elite: 0, maestro: 0 };
    const total = (pbt.basico || 0) + (pbt.elite || 0) + (pbt.maestro || 0);
    document.getElementById("tcg-packs-avail").textContent = total;

    const tabOpen = document.getElementById("tcg-tab-open");
    const tabOdds = document.getElementById("tcg-tab-odds");
    const activeTab = game.tcgTab || "open";
    if (tabOpen) tabOpen.classList.toggle("primary", activeTab === "open");
    if (tabOdds) tabOdds.classList.toggle("primary", activeTab === "odds");

    const stage = document.getElementById("tcg-stage-area");
    if (activeTab === "odds") {
      stage.innerHTML = renderOddsTab();
      return;
    }

    if (game.tcgPhase === "cut") {
      stage.innerHTML = renderCutStage(game);
      attachCutHandlers(game);
      return;
    }

    if (game.tcgPhase === "reveal" && game.currentTcgCard) {
      stage.innerHTML = renderRevealStage(game);
      return;
    }

    // Selector de los 3 sobres con tus imágenes reales
    const tiers = ["basico", "elite", "maestro"];
    stage.innerHTML = `
      <div class="tcg-packs-row">
        ${tiers.map(t => {
          const m = PACK_META[t];
          const count = pbt[t] || 0;
          return `
            <div class="tcg-pack-card ${count > 0 ? "" : "empty"}" style="border-color:${count > 0 ? m.accent : "#334155"};" onclick="game.selectTcgPack('${t}')">
              <div class="pack-count-badge" style="background:${count > 0 ? m.accent : "#475569"};">${count}</div>
              <img class="pack-art-img" src="${m.img}" alt="${m.name}" />
              <div class="pack-card-name" style="color:${m.accent};">${m.name}</div>
              <div class="pack-card-sub">${m.colorLabel} · 1 carta</div>
              <div class="pack-card-cta">${count > 0 ? "PULSA PARA CORTAR" : "SIN SOBRES"}</div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  ns.HubTCG = {
    renderHub,
    renderTcgScreen,
    NATURES,
    PACK_META
  };
})(window.PokeAbyss);
