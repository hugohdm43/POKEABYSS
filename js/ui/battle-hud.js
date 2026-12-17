window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const { TYPE_COLORS, getSpriteUrl, getBackSpriteUrl } = ns.Catalog;
  const { getTypeEffectiveness } = ns.BattleMath;

  class BattleRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.images = {};
      this.sprites = { player: null, enemy: null };
      this.animState = {
        shakePlayer: 0,
        shakeEnemy: 0,
        fxType: null,
        fxTimer: 0,
        ballProgress: 0,
        ballActive: false,
        enemyAlpha: 1,
        playerAlpha: 1,
        cameraZoom: 1
      };
      this._preloadOptionalAssets();
    }

    _preloadOptionalAssets() {
      const files = [
        "portada.jpg", "caminos.jpg", "tienda.jpg",
        "biomes_1.png", "biomes_2.png", "biomes_3.png", "biomes_4.png",
        "special_rooms.png", "boss_yveltal.png", "boss_necrozma.png", "boss_antiarceus.png"
      ];
      files.forEach(f => {
        const img = new Image();
        img.onload = () => { this.images[f] = img; };
        img.src = "assets/" + f;
      });
    }

    setBattleSprites(playerMon, enemyMon) {
      if (playerMon) {
        const imgP = new Image();
        imgP.crossOrigin = "anonymous";
        imgP.onload = () => { this.sprites.player = imgP; };
        imgP.onerror = () => {
          const fallback = new Image();
          fallback.src = getSpriteUrl(playerMon.id, playerMon.shinyTier > 0);
          fallback.onload = () => { this.sprites.player = fallback; };
        };
        imgP.src = getBackSpriteUrl(playerMon.id, playerMon.shinyTier > 0);
      } else {
        this.sprites.player = null;
      }

      if (enemyMon) {
        const imgE = new Image();
        imgE.crossOrigin = "anonymous";
        imgE.onload = () => { this.sprites.enemy = imgE; };
        imgE.src = getSpriteUrl(enemyMon.id, enemyMon.shinyTier > 0);
      } else {
        this.sprites.enemy = null;
      }
      this.animState.enemyAlpha = 1;
      this.animState.playerAlpha = 1;
    }

    triggerAttackFx(moveType, targetIsEnemy) {
      this.animState.fxType = moveType || "Normal";
      this.animState.fxTimer = 18;
      if (targetIsEnemy) this.animState.shakeEnemy = 14;
      else this.animState.shakePlayer = 14;
    }

    renderTitle(canvas) {
      const ctx = canvas.getContext("2d");
      const w = canvas.width;
      const h = canvas.height;
      if (this.images["portada.jpg"]) {
        ctx.drawImage(this.images["portada.jpg"], 0, 0, w, h);
        return;
      }
      // Fallback pixel-art atmosférico del Inframundo
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#090617");
      grad.addColorStop(0.55, "#231142");
      grad.addColorStop(1, "#0b0914");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "rgba(168, 85, 247, 0.16)";
      for (let i = 0; i < 45; i++) {
        const x = (i * 97) % w;
        const y = (i * 53 + Math.floor(Date.now() / 60)) % h;
        ctx.fillRect(x, y, 4, 4);
      }
      // Arcos abisales pixelados
      ctx.strokeStyle = "#4c1d95";
      ctx.lineWidth = 6;
      ctx.strokeRect(80, 70, w - 160, h - 140);
    }

    renderScene(runState, sceneMode = "battle") {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);

      if (sceneMode === "doors" && this.images["caminos.jpg"]) {
        ctx.drawImage(this.images["caminos.jpg"], 0, 0, w, h);
        return;
      }
      if (sceneMode === "shop" && this.images["tienda.jpg"]) {
        ctx.drawImage(this.images["tienda.jpg"], 0, 0, w, h);
        return;
      }

      const biome = runState.biome;
      let drewSheet = false;

      if (runState.floor === 100 && this.images["boss_yveltal.png"]) {
        ctx.drawImage(this.images["boss_yveltal.png"], 0, 0, w, h);
        drewSheet = true;
      } else if (runState.floor === 200 && this.images["boss_necrozma.png"]) {
        ctx.drawImage(this.images["boss_necrozma.png"], 0, 0, w, h);
        drewSheet = true;
      } else if (runState.floor === 300 && this.images["boss_antiarceus.png"]) {
        ctx.drawImage(this.images["boss_antiarceus.png"], 0, 0, w, h);
        drewSheet = true;
      } else if (biome && this.images[biome.sheet]) {
        const sheet = this.images[biome.sheet];
        const cellW = Math.floor(sheet.width / 4);
        const cellH = Math.floor(sheet.height / 2);
        ctx.drawImage(sheet, biome.col * cellW, biome.row * cellH, cellW, cellH, 0, 0, w, h);
        drewSheet = true;
      }

      if (!drewSheet) {
        const sky = (biome && biome.sky) || "#183324";
        const ground = (biome && biome.ground) || "#2d5a3c";
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, sky);
        g.addColorStop(0.62, "#110e21");
        g.addColorStop(1, ground);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Plataformas de combate pixel-art
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath();
        ctx.ellipse(680, 268, 128, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.beginPath();
        ctx.ellipse(265, 452, 155, 40, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Dibujar sprites en combate centrados por los pies en cada círculo de plataforma
      if (sceneMode === "battle") {
        // Anclas adaptables según bioma o sala de jefe (coordenadas del centro del círculo)
        const defaultEnemyAnchor = { x: 618, footY: 286, size: 176 };
        const defaultPlayerAnchor = { x: 278, footY: 468, size: 196 };
        let eAnc = (biome && biome.enemyAnchor) || defaultEnemyAnchor;
        let pAnc = (biome && biome.playerAnchor) || defaultPlayerAnchor;

        if (runState.floor === 100 || runState.floor === 200 || runState.floor === 300) {
          eAnc = { x: 645, footY: 282, size: 205 };
          pAnc = { x: 272, footY: 466, size: 196 };
        }

        if (this.sprites.enemy && this.animState.enemyAlpha > 0) {
          const sx = this.animState.shakeEnemy > 0 ? (Math.random() - 0.5) * 14 : 0;
          if (this.animState.shakeEnemy > 0) this.animState.shakeEnemy--;
          ctx.save();
          ctx.globalAlpha = this.animState.enemyAlpha;
          const es = eAnc.size || 176;
          ctx.drawImage(this.sprites.enemy, Math.round(eAnc.x - es / 2 + sx), Math.round(eAnc.footY - es), es, es);
          ctx.restore();
        }

        if (this.sprites.player && this.animState.playerAlpha > 0) {
          const px = this.animState.shakePlayer > 0 ? (Math.random() - 0.5) * 14 : 0;
          if (this.animState.shakePlayer > 0) this.animState.shakePlayer--;
          ctx.save();
          ctx.globalAlpha = this.animState.playerAlpha;
          const ps = pAnc.size || 196;
          ctx.drawImage(this.sprites.player, Math.round(pAnc.x - ps / 2 + px), Math.round(pAnc.footY - ps), ps, ps);
          ctx.restore();
        }

        // Partículas elementales del ataque
        if (this.animState.fxTimer > 0) {
          this.animState.fxTimer--;
          const col = TYPE_COLORS[this.animState.fxType] || "#fbbf24";
          ctx.fillStyle = col;
          for (let i = 0; i < 14; i++) {
            const rx = 620 + Math.sin(i * 1.7 + this.animState.fxTimer) * 65;
            const ry = 175 + Math.cos(i * 2.1 + this.animState.fxTimer) * 45;
            ctx.fillRect(rx, ry, 10, 10);
          }
        }
      }
    }
  }

    const TYPE_SYMBOLS = {
    Normal: "●", Fuego: "🔥", Agua: "💧", Eléctrico: "⚡", Planta: "🍃",
    Hielo: "❄", Lucha: "✦", Veneno: "☠", Tierra: "⛰", Volador: "◈",
    Psíquico: "◎", Bicho: "⬢", Roca: "◆", Fantasma: "☽", Dragón: "⬡",
    Siniestro: "☾", Acero: "⚙", Hada: "★"
  };

  function formatTypeBadges(types) {
    return (types || []).map(t => {
      const sym = TYPE_SYMBOLS[t] || "●";
      const bg = TYPE_COLORS[t] || "#4b5563";
      return `<span class="type-chip" style="background:${bg}">${sym} ${t}</span>`;
    }).join(" ");
  }

  function updateBattleHUD(runState, enemyMon, playerMon, isSpeciesUnlockedFn) {
    // Tira superior izquierda: 6 Poké Balls + Reliquias
    const partyEl = document.getElementById("run-party-balls");
    if (partyEl) {
      let html = "";
      for (let i = 0; i < 6; i++) {
        const m = runState.team[i];
        if (!m) {
          html += `<div class="party-ball-dot empty"><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png" alt="Vacío" /></div>`;
        } else {
          const cls = m.hp <= 0 ? "fainted" : "";
          html += `<div class="party-ball-dot ${cls}" title="${m.name} N.${m.level} (${m.hp}/${m.maxHp} PS)"><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png" alt="${m.name}" /></div>`;
        }
      }
      partyEl.innerHTML = html;
    }

    const relicsEl = document.getElementById("run-relics-strip");
    if (relicsEl) {
      relicsEl.innerHTML = (runState.relics || []).map(rid => {
        const rel = ns.Catalog.RELICS.find(r => r.id === rid);
        return rel ? `<div class="relic-badge" title="${rel.name}: ${rel.desc}">${rel.glyph}</div>` : "";
      }).join("");
    }

    // HUD superior derecho
    const trEl = document.getElementById("run-hud-tr");
    if (trEl) {
      const roomInBiome = ((runState.floor - 1) % 10) + 1;
      const luck = ns.AIRewards.getLuckInfo(runState.team);
      trEl.innerHTML = `${runState.biome.name.toUpperCase()} · SALA ${roomInBiome}/10 (PISO ${runState.floor})<br />` +
        `<span class="gold-text">${runState.money} P</span><br />` +
        `<span class="cyan-text">SUERTE: ${luck.rank} (${luck.points})</span>`;
    }

    // Placa Rival
    const enemyPlate = document.getElementById("enemy-plate");
    if (enemyMon && enemyPlate) {
      enemyPlate.style.display = "block";
      document.getElementById("enemy-name").textContent = enemyMon.name.toUpperCase();
      document.getElementById("enemy-lvl").textContent = `N.${enemyMon.level}`;
      document.getElementById("enemy-types").innerHTML = formatTypeBadges(enemyMon.types);

      const unlocked = isSpeciesUnlockedFn ? isSpeciesUnlockedFn(enemyMon.id) : false;
      document.getElementById("enemy-caught-icon").style.display = unlocked ? "inline-block" : "none";
      document.getElementById("enemy-new-badge").style.display = (!unlocked && !enemyMon.isTrainer) ? "inline-block" : "none";
      document.getElementById("enemy-shiny-badge").style.display = enemyMon.shinyTier > 0 ? "inline-block" : "none";

      const pct = Math.max(0, Math.min(100, (enemyMon.hp / enemyMon.maxHp) * 100));
      const bar = document.getElementById("enemy-hp-bar");
      bar.style.width = pct + "%";
      bar.className = "hp-bar-fill" + (pct <= 25 ? " low" : pct <= 50 ? " mid" : "");

      // Segmentos de escudo de jefe
      const notches = document.getElementById("enemy-hp-notches");
      if (enemyMon.bossSegments && enemyMon.bossSegments > 1) {
        notches.innerHTML = Array.from({ length: enemyMon.bossSegments }, () => `<div class="hp-notch-seg"></div>`).join("");
      } else {
        notches.innerHTML = "";
      }

      const stEl = document.getElementById("enemy-status");
      stEl.innerHTML = enemyMon.status ? `<span class="status-pill st-${enemyMon.status}">${enemyMon.status.toUpperCase()}</span>` : "";
      renderStageChips("enemy-stages", enemyMon.stages);
    } else if (enemyPlate) {
      enemyPlate.style.display = "none";
    }

    // Placa Jugador
    const playerPlate = document.getElementById("player-plate");
    if (playerMon && playerPlate) {
      playerPlate.style.display = "block";
      document.getElementById("player-name").textContent = playerMon.name.toUpperCase();
      document.getElementById("player-lvl").textContent = `N.${playerMon.level}`;
      document.getElementById("player-types").innerHTML = formatTypeBadges(playerMon.types);
      document.getElementById("player-hp-text").textContent = `${Math.max(0, playerMon.hp)}/${playerMon.maxHp}`;
      document.getElementById("player-shiny-badge").style.display = playerMon.shinyTier > 0 ? "inline-block" : "none";

      const pct = Math.max(0, Math.min(100, (playerMon.hp / playerMon.maxHp) * 100));
      const bar = document.getElementById("player-hp-bar");
      bar.style.width = pct + "%";
      bar.className = "hp-bar-fill" + (pct <= 25 ? " low" : pct <= 50 ? " mid" : "");

      const xpPct = Math.min(100, ((playerMon.xp || 0) / (playerMon.nextXp || 100)) * 100);
      document.getElementById("player-xp-bar").style.width = xpPct + "%";
      renderStageChips("player-stages", playerMon.stages);
    } else if (playerPlate) {
      playerPlate.style.display = "none";
    }
  }

  function renderStageChips(elId, stages) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!stages) { el.innerHTML = ""; return; }
    const labels = { atk: "ATQ", def: "DEF", spa: "AT.E", spd: "DF.E", spe: "VEL" };
    el.innerHTML = Object.entries(stages)
      .filter(([, v]) => v !== 0)
      .map(([k, v]) => `<span class="stage-chip ${v < 0 ? "neg" : ""}">${v > 0 ? "+" : ""}${v} ${labels[k] || k}</span>`)
      .join("");
  }

  function renderMoveButtons(container, playerMon, enemyMon, invertTypes, onSelectMove, onBack) {
    container.innerHTML = "";
    (playerMon.moves || []).forEach((m, idx) => {
      const btn = document.createElement("button");
      btn.className = "action-btn";
      btn.disabled = m.pp <= 0;
      const eff = m.power > 0 && enemyMon ? getTypeEffectiveness(m.type, enemyMon.types, invertTypes) : 1;
      let effTag = "";
      if (m.power > 0 && enemyMon) {
        if (eff === 0) effTag = `<span class="eff-badge eff-immune">x0</span>`;
        else if (eff > 1) effTag = `<span class="eff-badge eff-super">x${eff}</span>`;
        else if (eff < 1) effTag = `<span class="eff-badge eff-resist">x${eff}</span>`;
      }
      const catTag = m.cat === "physical" ? "FÍS" : m.cat === "special" ? "ESP" : "EST";
      btn.innerHTML = `<div>${m.name}</div>` +
        `<div class="move-meta"><span style="color:${TYPE_COLORS[m.type] || "#fff"}">${m.type}</span> · ${catTag} · PP ${m.pp}/${m.maxPp} ${effTag}</div>`;
      btn.onclick = () => onSelectMove(idx);
      container.appendChild(btn);
    });
    if ((playerMon.moves || []).length < 4) {
      const backBtn = document.createElement("button");
      backBtn.className = "action-btn";
      backBtn.innerHTML = `<div>↩ VOLVER</div>`;
      backBtn.onclick = onBack;
      container.appendChild(backBtn);
    }
  }

  ns.BattleHUD = {
    BattleRenderer,
    updateBattleHUD,
    renderMoveButtons
  };
})(window.PokeAbyss);
