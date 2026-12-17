window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const { TYPE_COLORS, NATURES, getSpriteUrl } = ns.Catalog;

  const TYPE_SYMBOLS = {
    Normal: "●", Fuego: "🔥", Agua: "💧", Eléctrico: "⚡", Planta: "🍃",
    Hielo: "❄", Lucha: "✦", Veneno: "☠", Tierra: "⛰", Volador: "◈",
    Psíquico: "◎", Bicho: "⬢", Roca: "◆", Fantasma: "☽", Dragón: "⬡",
    Siniestro: "☾", Acero: "⚙", Hada: "★"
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
    grid.innerHTML = filtered.map(sp => {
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

    // Movimientos especiales: mostrar ??? hasta desbloquear
    const specialList = Array.isArray(sp.specialMoves) && sp.specialMoves.length
      ? sp.specialMoves
      : [sp.eggMove || "Movimiento Especial"];
    const unlockedEgg = !!u?.eggUnlocked;
    const unlockedArr = u?.unlockedSpecialMoves || (unlockedEgg ? specialList : []);
    const movesFormatted = specialList.map(m => unlockedArr.includes(m) ? m : "???").join(" · ");
    document.getElementById("grim-egg-move").textContent = movesFormatted;

    const showShiny = game.hubShinyPreview && u && u.shinyTier > 0;
    const sprImg = document.getElementById("grim-sprite-img");
    sprImg.src = getSpriteUrl(sp.id, showShiny);
    sprImg.style.filter = u ? "none" : "brightness(0) invert(0.2)";

    document.getElementById("grim-types-list").innerHTML = sp.types.map(typeBadgeHtml).join("");

    // Gráfica radar SVG + barras de IVs récord en 2 columnas compactas (sin solapamientos)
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
    document.getElementById("btn-unlock-egg").disabled = !u || u.eggUnlocked || candies < 4;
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

  function renderTcgScreen(game) {
    const _pt = game.meta.packsByTier || { basico: game.meta.packs || 0, elite: 0, maestro: 0 };
    document.getElementById("tcg-packs-avail").textContent = game.meta.packs;
    const stage = document.getElementById("tcg-stage-area");

    if (!game.currentPackCards) {
      stage.innerHTML = `<div class="tcg-packs-row">` +
        `<div class="tcg-pack-item" onclick="game.openOneTcgPack('basico')">` +
          `<div style="font-family:var(--font-pixel); font-size:9px; color:#cbd5e1; margin-bottom:8px;">SOBRE DEL ABISMO</div>` +
          `<div style="font-size:40px; margin:8px 0;">🃏</div>` +
          `<div style="font-size:15px; color:#94a3b8;">Legendario: 0.05% · Shiny: 0.5%</div>` +
          `<div style="font-family:var(--font-pixel); font-size:7px; color:#38bdf8; margin-top:8px;">${_pt.basico > 0 ? `ABRIR (${_pt.basico})` : "SIN SOBRES"}</div>` +
        `</div>` +
        `<div class="tcg-pack-item" onclick="game.openOneTcgPack('elite')">` +
          `<div style="font-family:var(--font-pixel); font-size:9px; color:#c084fc; margin-bottom:8px;">SOBRE ESPECTRAL</div>` +
          `<div style="font-size:40px; margin:8px 0;">✨</div>` +
          `<div style="font-size:15px; color:#94a3b8;">Legendario: 0.30% · Shiny: 1.5%</div>` +
          `<div style="font-family:var(--font-pixel); font-size:7px; color:#a855f7; margin-top:8px;">${_pt.elite > 0 ? `ABRIR (${_pt.elite})` : "SIN SOBRES"}</div>` +
        `</div>` +
        `<div class="tcg-pack-item" onclick="game.openOneTcgPack('maestro')">` +
          `<div style="font-family:var(--font-pixel); font-size:9px; color:#fde047; margin-bottom:8px;">SOBRE PRIMORDIAL</div>` +
          `<div style="font-size:40px; margin:8px 0;">👑</div>` +
          `<div style="font-size:15px; color:#94a3b8;">Legendario: 1.00% · Shiny: 3.0%</div>` +
          `<div style="font-family:var(--font-pixel); font-size:7px; color:#facc15; margin-top:8px;">${_pt.maestro > 0 ? `ABRIR (${_pt.maestro})` : "SIN SOBRES"}</div>` +
        `</div>` +
      `</div>`;
      return;
    }

    const idx = Math.min(game.currentPackIndex || 0, game.currentPackCards.length - 1);
    const c = game.currentPackCards[idx];
    const iv = c.ivs || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
    const ivMini = `<div class="tcg-ivs-grid">` +
      `<span>PS:${iv.hp}</span><span>ATQ:${iv.atk}</span><span>DEF:${iv.def}</span>` +
      `<span>A.E:${iv.spa}</span><span>D.E:${iv.spd}</span><span>VEL:${iv.spe}</span>` +
      `</div>`;
    const shinyClass = c.shinyTier > 0 ? "is-shiny" : "";
    const shinyTag = c.shinyTier > 0 ? `<div class="tcg-shiny-tag">★ SHINY ★</div>` : "";
    const dots = game.currentPackCards.map((card, i) =>
      `<div class="tcg-progress-dot ${i < idx || (i === idx && card.flipped) ? "done" : i === idx ? "current" : ""}"></div>`
    ).join("");

    const isLast = idx >= game.currentPackCards.length - 1;
    const actionHtml = c.flipped
      ? (isLast
        ? `<button class="px-btn gold" onclick="game.finishTcgPack()">RECOGER CARTAS ▶</button>`
        : `<button class="px-btn primary" onclick="game.nextTcgCard()">SIGUIENTE CARTA (${idx + 2}/5) ➔</button>`)
      : `<div style="font-size:17px; color:#fde68a;">Pulsa la carta para revelarla</div>`;

    const statLabelsTcg = { hp: "PS", atk: "ATQ", def: "DEF", spa: "AT.E", spd: "DF.E", spe: "VEL" };
    const tcgBarsHtml = Object.entries(statLabelsTcg).map(([k, lbl]) => {
      const val = iv[k] || 0;
      const pct = Math.round((val / 31) * 100);
      return `<div class="iv-row"><span>${lbl}</span><div class="iv-track"><div class="iv-fill ${val >= 31 ? "max" : ""}" style="width:${pct}%"></div></div><span>${val}</span></div>`;
    }).join("");
    const statsPanelHtml = c.flipped
      ? `<div class="tcg-stats-panel">` +
          `<div class="tcg-stats-title">GRÁFICA DE IVs</div>` +
          `<div style="display:flex; justify-content:center;">${renderIVRadarSVG(iv, 178)}</div>` +
          `<div class="iv-bars-col" style="margin-top:8px;">${tcgBarsHtml}</div>` +
          `<div class="tcg-stats-total">TOTAL IVs: ${Object.values(iv).reduce((a, b) => a + (b || 0), 0)} / 186</div>` +
        `</div>`
      : "";

    stage.innerHTML = `<div class="tcg-single-wrap">` +
      `<div style="font-family:var(--font-pixel); font-size:10px; color:#cbd5e1;">CARTA ${idx + 1} / ${game.currentPackCards.length}</div>` +
      `<div class="tcg-progress-dots">${dots}</div>` +
      `<div class="tcg-reveal-row">` +
        `<div class="tcg-card rarity-${c.rarity} ${shinyClass} ${c.flipped ? "flipped" : ""}" onclick="game.flipTcgCard(${idx})">` +
          `<div class="tcg-face tcg-back">POKÉABYSS<br/>TCG<br/><br/>[CARTA ${idx + 1}/5]<br/><br/>TOCA PARA ABRIR</div>` +
          `<div class="tcg-face tcg-front">` +
            `<div style="font-family:var(--font-pixel); font-size:8px; color:#fbbf24;">${c.rarity.toUpperCase()}</div>` +
            shinyTag +
            `<img src="${getSpriteUrl(c.species.id, c.shinyTier > 0)}" alt="${c.species.name}" />` +
            `<div style="font-family:var(--font-pixel); font-size:10px;">${c.species.name}</div>` +
            `<div class="tcg-types-mini">${c.species.types.map(typeBadgeHtml).join("")}</div>` +
            ivMini +
            `<div style="font-size:15px; color:#93c5fd;">${c.bonusText}</div>` +
          `</div>` +
        `</div>` +
        statsPanelHtml +
      `</div>` +
      actionHtml +
      `</div>`;
  }

  ns.HubTCG = {
    renderHub,
    renderTcgScreen,
    NATURES
  };
})(window.PokeAbyss);
