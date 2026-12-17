window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const { BIOMES, ITEMS, RELICS, STARTER_IDS, SEED_POKEMON, NATURES, getSpriteUrl, buildDefaultMoves, loadFullPokedex, isBaseSpecies, getSpecialMoves, getEvolutionInfo } = ns.Catalog;
  const { computeStats, calculateDamage, computePokeRogueCapture } = ns.BattleMath;
  const { PhaseManager } = ns.PhaseManager ? ns : { PhaseManager: ns.PhaseManager };
  const { chooseEnemyAction, getLuckInfo, rollRewardChoices, generateThreeDoors, generateNextBiomeDoors } = ns.AIRewards;
  const { BattleRenderer, updateBattleHUD, renderMoveButtons } = ns.BattleHUD;
  const { renderHub, renderTcgScreen } = ns.HubTCG;

  class PokeAbyssGame {
    constructor() {
      this.pokedex = [...SEED_POKEMON];
      this.meta = this._loadMeta();
      this.selectedHubId = 1;
      this.selectedTeamIds = [1, 4, 7];
      this.hubFilter = "all";
      this.hubShinyPreview = false;
      this.hubIvMode = false;
      this.soundEnabled = true;
      this.tcgTab = "open";
      this.tcgPhase = "select";
      this.activeTcgTier = null;
      this.tcgPackTorn = false;
      this.currentTcgCard = null;
      this._tcgdexCache = {};

      this.run = null;
      this.sceneMode = "battle";
      this.renderer = new BattleRenderer(document.getElementById("battle-canvas"));
      this.phases = new ns.PhaseManager(locked => this._setConsoleLocked(locked));
      this._consoleLocked = false;
      this._lastActionsRenderer = null;

      this._init();
    }

    _loadMeta() {
      const fallback = {
        maxFloor: 1,
        packs: 1,
        packsByTier: { basico: 1, elite: 0, maestro: 0 },
        unlocked: {}
      };
      STARTER_IDS.forEach(id => {
        fallback.unlocked[id] = {
          catches: 1,
          candies: 2,
          shinyTier: 0,
          nature: "Firme",
          passiveUnlocked: false,
          eggUnlocked: false,
          costReduced: 0,
          ivs: { hp: 16, atk: 16, def: 16, spa: 16, spd: 16, spe: 16 }
        };
      });
      try {
        const raw = localStorage.getItem("pokeabyss_meta_v3");
        if (raw) {
          const parsed = JSON.parse(raw);
          const merged = { ...fallback, ...parsed, unlocked: { ...fallback.unlocked, ...(parsed.unlocked || {}) } };
          if (!merged.packsByTier) {
            const existing = Math.max(0, Number(parsed.packs) || 0);
            merged.packsByTier = { basico: existing, elite: 0, maestro: 0 };
          }
          merged.packs = (merged.packsByTier.basico || 0) + (merged.packsByTier.elite || 0) + (merged.packsByTier.maestro || 0);
          return merged;
        }
      } catch (_) {}
      return fallback;
    }

    _saveMeta() {
      if (this.meta.packsByTier) {
        this.meta.packs = (this.meta.packsByTier.basico || 0) + (this.meta.packsByTier.elite || 0) + (this.meta.packsByTier.maestro || 0);
      }
      try {
        localStorage.setItem("pokeabyss_meta_v3", JSON.stringify(this.meta));
      } catch (_) {}
      this._refreshTopBar();
    }

    async _init() {
      this._refreshTopBar();
      this.renderer.renderTitle(document.getElementById("title-canvas"));
      this._startAnimLoop();

      this.pokedex = await loadFullPokedex((pct, msg) => {
        const fill = document.getElementById("dex-loader-fill");
        const txt = document.getElementById("dex-loader-text");
        if (fill) fill.style.width = pct + "%";
        if (txt) txt.textContent = msg;
      });
      this._refreshTopBar();
      if (document.getElementById("screen-hub").classList.contains("active")) {
        renderHub(this);
      }
    }

    _startAnimLoop() {
      const tick = () => {
        if (document.getElementById("screen-run").classList.contains("active") && this.run) {
          this.renderer.renderScene(this.run, this.sceneMode);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    _beep(freq = 520, dur = 0.06) {
      if (!this.soundEnabled) return;
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.value = freq;
        gain.gain.value = 0.04;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
      } catch (_) {}
    }

    _refreshTopBar() {
      const unlockedCount = Object.keys(this.meta.unlocked).length;
      document.getElementById("top-pack-count").textContent = this.meta.packs;
      document.getElementById("menu-pack-badge").textContent = this.meta.packs;
      const statsPill = document.getElementById("title-stats-pill");
      if (statsPill) {
        statsPill.innerHTML = `PISO MÁXIMO: ${this.meta.maxFloor} / 300<br />ALMAS: ${unlockedCount} / ${this.pokedex.length}<br />SOBRES TCG: ${this.meta.packs}`;
      }
      const luck = getLuckInfo(this.selectedTeamIds.map(id => ({ shinyTier: this.meta.unlocked[id]?.shinyTier || 0 })));
      document.getElementById("top-luck-badge").textContent = `SUERTE: ${luck.rank} (${luck.points})`;
      document.getElementById("btn-continue").disabled = !this.run;
    }

    _switchScreen(screenId) {
      document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
      document.getElementById(screenId).classList.add("active");
      if (window.MENU_MUSIC) window.MENU_MUSIC.syncScreen(screenId);
    }

    goTitle() {
      this._beep(420);
      this._switchScreen("screen-title");
      this.renderer.renderTitle(document.getElementById("title-canvas"));
    }

    openHub() {
      this._beep(540);
      this._switchScreen("screen-hub");
      renderHub(this);
    }

    openTcg() {
      this._beep(620);
      this._switchScreen("screen-tcg");
      renderTcgScreen(this);
    }

    toggleSound() {
      this.soundEnabled = !this.soundEnabled;
      document.getElementById("btn-sound").textContent = `SONIDO: ${this.soundEnabled ? "ON" : "OFF"}`;
      document.getElementById("menu-sound-label").textContent = `▶ SONIDO: ${this.soundEnabled ? "ON" : "OFF"}`;
      if (window.MENU_MUSIC) window.MENU_MUSIC.syncMute();
    }

    toggleSandbox() {
      document.getElementById("sandbox-bar").classList.toggle("open");
      applyFixedStageScale();
    }

    // HUB ACTIONS
    setHubFilter(f) {
      this.hubFilter = f;
      document.querySelectorAll(".filter-tab").forEach(b => b.classList.toggle("active", b.dataset.filter === f));
      renderHub(this);
    }

    selectHubSpecies(id) {
      this._beep(480, 0.04);
      this.selectedHubId = id;
      renderHub(this);
    }

    toggleHubShinyPreview() {
      this.hubShinyPreview = !this.hubShinyPreview;
      renderHub(this);
    }

    toggleHubIvView() {
      this.hubIvMode = !this.hubIvMode;
      document.getElementById("grim-sprite-mode").style.display = this.hubIvMode ? "none" : "flex";
      document.getElementById("hub-iv-bars").style.display = this.hubIvMode ? "flex" : "none";
    }

    cycleNature() {
      const u = this.meta.unlocked[this.selectedHubId];
      if (!u) return;
      const idx = NATURES.findIndex(n => n.name === u.nature);
      u.nature = NATURES[(idx + 1) % NATURES.length].name;
      this._saveMeta();
      renderHub(this);
    }

    buyMastery(kind) {
      const u = this.meta.unlocked[this.selectedHubId];
      if (!u) return;
      if (kind === "passive" && !u.passiveUnlocked && u.candies >= 5) {
        u.candies -= 5; u.passiveUnlocked = true;
      } else if (kind === "egg" && u.candies >= 4) {
        const sp = this.pokedex.find(p => p.id === this.selectedHubId);
        const list = getSpecialMoves(sp);
        if (!Array.isArray(u.unlockedSpecialMoves)) {
          u.unlockedSpecialMoves = u.eggUnlocked ? [list[0]] : [];
        }
        const nextMv = list.find(m => !u.unlockedSpecialMoves.includes(m));
        if (nextMv) {
          u.candies -= 4;
          u.unlockedSpecialMoves.push(nextMv);
          u.eggUnlocked = true;
        }
      } else if (kind === "cost" && (u.costReduced || 0) < 2 && u.candies >= 6) {
        u.candies -= 6; u.costReduced = (u.costReduced || 0) + 1;
      }
      this._beep(740, 0.09);
      this._saveMeta();
      renderHub(this);
    }

    toggleSelectedInTeam() {
      const id = this.selectedHubId;
      if (!this.meta.unlocked[id]) return;
      const idx = this.selectedTeamIds.indexOf(id);
      if (idx !== -1) {
        this.selectedTeamIds.splice(idx, 1);
      } else if (this.selectedTeamIds.length < 6) {
        const sp = this.pokedex.find(p => p.id === id);
        const u = this.meta.unlocked[id];
        const cost = Math.max(1, sp.cost - (u.costReduced || 0));
        const used = this.selectedTeamIds.reduce((acc, tid) => {
          const tsp = this.pokedex.find(p => p.id === tid);
          const tu = this.meta.unlocked[tid];
          return acc + Math.max(1, (tsp?.cost || 3) - (tu?.costReduced || 0));
        }, 0);
        if (used + cost <= 10) this.selectedTeamIds.push(id);
      }
      this._refreshTopBar();
      renderHub(this);
    }

    removeTeamIndex(idx) {
      this.selectedTeamIds.splice(idx, 1);
      this._refreshTopBar();
      renderHub(this);
    }

    autoFillTeam() {
      this.selectedTeamIds = [];
      let pts = 0;
      const pool = this.pokedex.filter(p => this.meta.unlocked[p.id]);
      for (const sp of pool) {
        const u = this.meta.unlocked[sp.id];
        const c = Math.max(1, sp.cost - (u.costReduced || 0));
        if (pts + c <= 10 && this.selectedTeamIds.length < 6) {
          this.selectedTeamIds.push(sp.id);
          pts += c;
        }
      }
      this._refreshTopBar();
      renderHub(this);
    }

    // NOTIFICACIÓN DE SOBRE RECIBIDO
    _showPackToast(text, tier = "basico") {
      const el = document.getElementById("pack-toast");
      if (!el) return;
      const colors = { basico: "#4ade80", elite: "#c084fc", maestro: "#fbbf24" };
      el.style.borderColor = colors[tier] || "#f59e0b";
      el.innerHTML = `<span style="color:${colors[tier] || "#fde047"};">✦</span> ${text}`;
      el.style.display = "flex";
      el.classList.remove("show");
      void el.offsetWidth;
      el.classList.add("show");
      clearTimeout(this._packToastTimer);
      this._packToastTimer = setTimeout(() => {
        el.classList.remove("show");
        setTimeout(() => { el.style.display = "none"; }, 260);
      }, 3600);
    }

    grantFloorPack(floorNum) {
      if (!this.meta.packsByTier) this.meta.packsByTier = { basico: 0, elite: 0, maestro: 0 };
      const tier = floorNum >= 200 ? "maestro" : floorNum >= 100 ? "elite" : "basico";
      const label = tier === "maestro" ? "Sobre Primordial (Oro)" : tier === "elite" ? "Sobre Espectral (Gris)" : "Sobre del Abismo (Negro)";
      this.meta.packsByTier[tier] = (this.meta.packsByTier[tier] || 0) + 1;
      this._saveMeta();
      this._showPackToast(`¡Has recibido un sobre! +1 ${label}`, tier);
      this._beep(780, 0.12);
      return { tier, label };
    }

    // SONIDOS TCG (Web Audio)
    _playTearSound() {
      if (!this.soundEnabled) return;
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const bufferSize = Math.floor(ctx.sampleRate * 0.22);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1200, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(3200, ctx.currentTime + 0.18);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start();
      } catch (_) {}
    }

    _playRaritySound(rarity, isShiny) {
      if (!this.soundEnabled) return;
      const seq = (rarity === "fullart" || isShiny)
        ? [523, 659, 784, 1047, 1319]
        : rarity === "epica"
          ? [440, 554, 659, 880]
          : rarity === "especial"
            ? [440, 587, 740]
            : [392, 523];
      seq.forEach((f, i) => {
        setTimeout(() => this._beep(f, 0.09), i * 80);
      });
    }

    // TCG PACK OPENING (1 carta por sobre, cortar deslizando, carta real TCGdex, 4 mov. especiales 1 a 1)
    setTcgTab(tab) {
      this.tcgTab = tab;
      this._beep(520, 0.04);
      renderTcgScreen(this);
    }

    selectTcgPack(tier) {
      const pbt = this.meta.packsByTier || { basico: 0, elite: 0, maestro: 0 };
      if ((pbt[tier] || 0) <= 0) {
        this._beep(240, 0.07);
        return;
      }
      this.tcgTab = "open";
      this.activeTcgTier = tier;
      this.tcgPackTorn = false;
      this.tcgPhase = "cut";
      this.currentTcgCard = null;
      this._beep(560, 0.06);
      renderTcgScreen(this);
    }

    async completePackCut() {
      if (this.tcgPhase !== "cut" || this.tcgPackTorn) return;
      const tier = this.activeTcgTier || "basico";
      const pbt = this.meta.packsByTier || { basico: 0, elite: 0, maestro: 0 };
      if ((pbt[tier] || 0) <= 0) return;

      this.tcgPackTorn = true;
      this._playTearSound();
      const cutter = document.getElementById("tcg-pack-cutter");
      if (cutter) cutter.classList.add("torn");

      pbt[tier]--;
      this._saveMeta();

      const card = await this._generateOneTcgCard(tier);
      this.currentTcgCard = card;

      // Empezar a precargar imagen real de TCGdex en paralelo (sin cortar la animación de giro)
      this._fetchTcgdexImage(card.species).then(url => {
        if (url && this.currentTcgCard === card) {
          card.tcgImageUrl = url;
          const front = document.querySelector(".tcg-front-real");
          if (front && !front.querySelector(".real-tcg-img")) {
            front.innerHTML = `<img class="real-tcg-img" src="${url}" alt="${card.species.name}" />`;
          }
        }
      });

      setTimeout(() => {
        this.tcgPhase = "reveal";
        renderTcgScreen(this);
      }, 650);
    }

    async _fetchTcgdexImage(species) {
      if (!species) return null;
      const key = `${species.id}_${species.name}`;
      if (this._tcgdexCache[key] !== undefined) return this._tcgdexCache[key];
      const cleanName = encodeURIComponent(species.name.replace(/\s*\(.*\)/, "").trim());
      for (const lang of ["es", "en"]) {
        try {
          const res = await fetch(`https://api.tcgdex.net/v2/${lang}/cards?name=${cleanName}`);
          if (!res.ok) continue;
          const list = await res.json();
          if (Array.isArray(list)) {
            const withImg = list.filter(c => c && c.image);
            if (withImg.length) {
              const pick = withImg[Math.floor(Math.random() * Math.min(withImg.length, 6))];
              const url = `${pick.image}/high.webp`;
              this._tcgdexCache[key] = url;
              return url;
            }
          }
        } catch (_) {}
      }
      this._tcgdexCache[key] = null;
      return null;
    }

    async _generateOneTcgCard(packType = "basico") {
      const ODDS = {
        basico:  { fullart: 0.005, epica: 0.035, especial: 0.20, shiny: 0.008, move: 0.22, passive: 0.06, cMin: 2, cMax: 4 },
        elite:   { fullart: 0.030, epica: 0.130, especial: 0.34, shiny: 0.020, move: 0.38, passive: 0.14, cMin: 4, cMax: 7 },
        maestro: { fullart: 0.080, epica: 0.260, especial: 0.40, shiny: 0.045, move: 0.58, passive: 0.28, cMin: 6, cMax: 10 }
      };
      const cfg = ODDS[packType] || ODDS.basico;
      const rollIv = () => Math.floor(Math.random() * 32);

      const r = Math.random();
      let rarity = "normal";
      let minBst = 0, maxBst = 419;
      if (r < cfg.fullart) {
        rarity = "fullart"; minBst = 570; maxBst = 9999;
      } else if (r < cfg.fullart + cfg.epica) {
        rarity = "epica"; minBst = 480; maxBst = 569;
      } else if (r < cfg.fullart + cfg.epica + cfg.especial) {
        rarity = "especial"; minBst = 390; maxBst = 479;
      }

      let candidates = this.pokedex.filter(p => p.bst >= minBst && p.bst <= maxBst && p.stage === 1);
      if (!candidates.length) candidates = this.pokedex.filter(p => p.stage === 1);
      const pool = candidates.length ? candidates : this.pokedex;
      let sp = pool[Math.floor(Math.random() * pool.length)] || this.pokedex[0];
      for (let tries = 0; tries < 6; tries++) {
        const trySp = pool[Math.floor(Math.random() * pool.length)] || sp;
        if (await isBaseSpecies(trySp)) { sp = trySp; break; }
      }

      const shinyTier = Math.random() < cfg.shiny ? (rarity === "fullart" ? 2 : 1) : 0;
      const ivs = { hp: rollIv(), atk: rollIv(), def: rollIv(), spa: rollIv(), spd: rollIv(), spe: rollIv() };
      const specialList = getSpecialMoves(sp);
      const rewards = [];
      const candiesGain = cfg.cMin + Math.floor(Math.random() * (cfg.cMax - cfg.cMin + 1));

      const existing = this.meta.unlocked[sp.id];
      let finalIvs = { ...ivs };

      if (!existing) {
        const unlockedSpecialMoves = [];
        if (Math.random() < cfg.move) unlockedSpecialMoves.push(specialList[0]);
        const passiveUnlocked = Math.random() < cfg.passive || rarity === "fullart";
        this.meta.unlocked[sp.id] = {
          catches: 1,
          candies: candiesGain,
          shinyTier,
          nature: NATURES[Math.floor(Math.random() * NATURES.length)].name,
          passiveUnlocked,
          eggUnlocked: unlockedSpecialMoves.length > 0,
          unlockedSpecialMoves,
          costReduced: 0,
          ivs: finalIvs
        };
        rewards.push({ text: "★ ESPECIE DESBLOQUEADA", cls: "rw-new" });
        if (unlockedSpecialMoves.length) {
          rewards.push({ text: `MOV. ESP: ${unlockedSpecialMoves[0]} (1/4)`, cls: "rw-move" });
        }
        if (passiveUnlocked) {
          rewards.push({ text: `PASIVA: ${sp.passive || "Activa"}`, cls: "rw-passive" });
        }
        if (shinyTier > 0) rewards.push({ text: "✦ VARIANTE SHINY", cls: "rw-shiny" });
        rewards.push({ text: `+${candiesGain} Caramelos`, cls: "rw-candy" });
      } else {
        existing.candies += candiesGain;
        if (!Array.isArray(existing.unlockedSpecialMoves)) {
          existing.unlockedSpecialMoves = existing.eggUnlocked ? [specialList[0]] : [];
        }
        if (shinyTier > (existing.shinyTier || 0)) {
          existing.shinyTier = shinyTier;
          rewards.push({ text: "✦ ¡SHINY DESBLOQUEADO!", cls: "rw-shiny" });
        }
        // Desbloquear 1 nuevo movimiento especial (si faltan)
        const nextMv = specialList.find(m => !existing.unlockedSpecialMoves.includes(m));
        if (nextMv && Math.random() < cfg.move) {
          existing.unlockedSpecialMoves.push(nextMv);
          existing.eggUnlocked = true;
          rewards.push({ text: `MOV. ESP: ${nextMv} (${existing.unlockedSpecialMoves.length}/4)`, cls: "rw-move" });
        }
        // Desbloquear pasiva si no la tenía
        if (!existing.passiveUnlocked && (Math.random() < cfg.passive || rarity === "fullart")) {
          existing.passiveUnlocked = true;
          rewards.push({ text: `PASIVA: ${sp.passive || "Activa"}`, cls: "rw-passive" });
        }
        // Fusionar SIEMPRE los mejores IVs estadística por estadística
        const cur = existing.ivs || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
        let improved = 0;
        ["hp", "atk", "def", "spa", "spd", "spe"].forEach(k => {
          if (ivs[k] > (cur[k] || 0)) { cur[k] = ivs[k]; improved++; }
        });
        existing.ivs = cur;
        finalIvs = { ...cur };
        if (improved > 0) rewards.push({ text: `${improved} IVs mejorados ↑`, cls: "rw-iv" });
        rewards.push({ text: `+${candiesGain} Caramelos`, cls: "rw-candy" });
      }

      this._saveMeta();
      const fallbackArtUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${shinyTier > 0 ? "shiny/" : ""}${sp.id}.png`;
      return {
        species: sp,
        rarity,
        shinyTier,
        ivs: finalIvs,
        rewards,
        tcgImageUrl: null,
        fallbackArtUrl,
        flipped: false,
        flipping: false
      };
    }

    flipCurrentTcgCard() {
      const c = this.currentTcgCard;
      if (!c || c.flipped || c.flipping) return;
      c.flipping = true;
      const shakeDelay = (c.rarity === "fullart" || c.shinyTier > 0) ? 520 : c.rarity === "epica" ? 340 : 40;
      const flipDuration = (c.rarity === "fullart" || c.shinyTier > 0) ? 1650 : c.rarity === "epica" ? 1500 : c.rarity === "especial" ? 1350 : 1200;

      const stageEl = document.querySelector(".tcg-card-stage");
      if (stageEl && shakeDelay > 40) {
        stageEl.classList.add("is-flipping");
      }

      setTimeout(() => {
        if (this.currentTcgCard !== c) return;
        const el = document.querySelector(".tcg-card-stage");
        if (el) {
          el.classList.remove("is-flipping");
          requestAnimationFrame(() => {
            el.classList.add("flipped");
          });
        }
        this._playRaritySound(c.rarity, c.shinyTier > 0);

        setTimeout(() => {
          if (this.currentTcgCard !== c) return;
          c.flipping = false;
          c.flipped = true;
          renderTcgScreen(this);
        }, flipDuration + 60);
      }, shakeDelay);
    }

    finishTcgPack() {
      this.currentTcgCard = null;
      this.activeTcgTier = null;
      this.tcgPackTorn = false;
      this.tcgPhase = "select";
      renderTcgScreen(this);
    }

    // RUN & COMBAT ENGINE
    _createBattler(species, level, isEnemy = false, overrides = {}) {
      const u = !isEnemy ? this.meta.unlocked[species.id] : null;
      const shinyTier = overrides.shinyTier !== undefined ? overrides.shinyTier : (u?.shinyTier || 0);
      const nature = u?.nature || NATURES[Math.floor(Math.random() * NATURES.length)].name;
      const ivs = u?.ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 };
      const relics = this.run ? this.run.relics : [];
      const stats = computeStats(species, level, ivs, nature, shinyTier, isEnemy ? [] : relics);
      const maxHp = Math.floor(stats.maxHp * (overrides.hpMult || 1));

      return {
        uid: Math.random().toString(36).slice(2, 9),
        id: species.id,
        name: overrides.name || species.name,
        types: overrides.types || [...species.types],
        bst: species.bst,
        evolvesTo: species.evolvesTo || null,
        level,
        shinyTier,
        nature,
        ivs,
        evs: overrides.evs || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        stats: { ...stats, maxHp },
        maxHp,
        hp: maxHp,
        xp: 0,
        nextXp: level * 28,
        status: null,
        toxCounter: 0,
        stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
        heldItems: [],
        moves: buildDefaultMoves(overrides.types || species.types, level, u?.eggUnlocked ? species.eggMove : null),
        isBoss: !!overrides.isBoss,
        isTrainer: !!overrides.isTrainer,
        bossSegments: overrides.bossSegments || 1,
        bossAura: overrides.bossAura || null,
        firstTurnActive: true
      };
    }

    startNewRun() {
      if (this.selectedTeamIds.length === 0) return;
      this.phases.clear();
      const startBiome = BIOMES[0];
      this.run = {
        floor: 1,
        money: 1000,
        biome: startBiome,
        relics: [],
        bag: {
          pokeball: 5, greatball: 0, ultraball: 0, rogueball: 0, masterball: 0,
          potion: 2, superpotion: 0, hyperpotion: 0, maxpotion: 0, ether: 1, revive: 0, fullheal: 0
        },
        bagPotionCharges: 2,
        bagPotionMax: 2,
        shopStock: null,
        shopFloor: -1,
        shopRestockCount: 0,
        team: [],
        activeIdx: 0,
        enemyParty: [],
        enemyIdx: 0,
        invertTypes: false,
        lastShopFloor: -10,
        inPostBiomeSpecial: false
      };
      this.run.team = this.selectedTeamIds.map(id => {
        const sp = this.pokedex.find(p => p.id === id) || this.pokedex[0];
        return this._createBattler(sp, 5, false);
      });
      this._switchScreen("screen-run");
      this._refreshTopBar();
      this._enterFloor(1);
    }

    continueRun() {
      if (!this.run) return;
      this._switchScreen("screen-run");
    }

    _enterFloor(floorNum, mode = "wild") {
      this.run.floor = floorNum;
      if (floorNum > this.meta.maxFloor) {
        this.meta.maxFloor = floorNum;
        this._saveMeta();
      }
      this.sceneMode = "battle";
      this.run.roomType = mode;
      this.run.invertTypes = false;
      document.getElementById("arena-overlay").style.display = "none";

      // Resetear etapas de combate al entrar a sala (el desgaste de PS/PP se mantiene)
      this.run.team.forEach(m => {
        m.stages = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
        m.firstTurnActive = true;
        if (m.hp > 0 && this.run.relics.includes("pacto_abismo")) {
          m.hp = Math.max(1, m.hp - Math.floor(m.maxHp * 0.15));
        }
      });

      const lvl = Math.min(100 + Math.max(0, floorNum - 300), 4 + Math.floor(floorNum * 0.85));

      if (floorNum === 100) {
        this.run.biome = BIOMES.find(b => b.id === "abismo") || this.run.biome;
        const yv = this.pokedex.find(p => p.id === 717) || this.pokedex[0];
        this.run.enemyParty = [this._createBattler(yv, 75, true, { name: "Yveltal Abisal", types: ["Siniestro", "Volador"], isBoss: true, isTrainer: true, hpMult: 2.1, bossSegments: 4, bossAura: "dark_aura" })];
      } else if (floorNum === 200) {
        this.run.biome = BIOMES.find(b => b.id === "espacio") || this.run.biome;
        const nec = this.pokedex.find(p => p.id === 800) || this.pokedex[0];
        this.run.enemyParty = [this._createBattler(nec, 90, true, { name: "Ultra-Necrozma Eclipse", types: ["Psíquico", "Dragón"], isBoss: true, isTrainer: true, hpMult: 2.5, bossSegments: 5, bossAura: "prism_barrier" })];
      } else if (floorNum === 300) {
        this.run.biome = BIOMES.find(b => b.id === "nucleo_cristalino") || this.run.biome;
        const arc = this.pokedex.find(p => p.id === 493) || this.pokedex[0];
        this.run.enemyParty = [this._createBattler(arc, 100, true, { name: "Anti-Arceus", types: ["Siniestro", "Fantasma"], isBoss: true, isTrainer: true, hpMult: 2.9, bossSegments: 6, bossAura: "inverse_reflex" })];
      } else if (mode === "anomaly") {
        this.run.invertTypes = false;
        const sp = this.pokedex[Math.floor(Math.random() * this.pokedex.length)];
        this.run.enemyParty = [this._createBattler(sp, lvl + 4, true, { name: "Anomalía MissingNo. 0x00", isBoss: true, isTrainer: true, hpMult: 1.85, bossSegments: 3 })];
      } else if (mode === "shiny_room") {
        const sp = this._pickBiomeSpecies(floorNum);
        const shinyTier = Math.random() < 0.25 ? 2 : 1;
        this.run.enemyParty = [this._createBattler(sp, lvl, true, { shinyTier })];
      } else if (floorNum % 10 === 0) {
        const sp = this._pickBiomeSpecies(floorNum, 3);
        this.run.enemyParty = [this._createBattler(sp, lvl + 2, true, { name: `Guardián ${sp.name}`, isBoss: true, isTrainer: true, hpMult: 1.65, bossSegments: 3 })];
      } else if (mode === "trainer") {
        const s1 = this._pickBiomeSpecies(floorNum);
        const s2 = this._pickBiomeSpecies(floorNum);
        this.run.enemyParty = [
          this._createBattler(s1, lvl, true, { isTrainer: true }),
          this._createBattler(s2, lvl + 1, true, { isTrainer: true })
        ];
      } else {
        const sp = this._pickBiomeSpecies(floorNum);
        const shinyTier = Math.random() < 0.04 ? 1 : 0;
        this.run.enemyParty = [this._createBattler(sp, lvl, true, { shinyTier })];
      }

      this.run.enemyIdx = 0;
      if (!this.run.team[this.run.activeIdx] || this.run.team[this.run.activeIdx].hp <= 0) {
        const firstAlive = this.run.team.findIndex(m => m.hp > 0);
        if (firstAlive !== -1) this.run.activeIdx = firstAlive;
      }
      const enemy = this.run.enemyParty[0];
      const player = this._getActivePlayer();
      this.renderer.setBattleSprites(player, enemy);
      updateBattleHUD(this.run, enemy, player, id => !!this.meta.unlocked[id]);

      const introMsg = enemy.isBoss
        ? `¡Una presencia oscura bloquea el piso ${floorNum}: ${enemy.name}!`
        : `¡Un ${enemy.name} salvaje apareció en ${this.run.biome.name}!`;
      this._setDialog(introMsg, mode === "anomaly" ? "⚠ Anomalía activa: Reglas de tipos estándar" : "¿Qué debería hacer " + player.name + "?");
      this._showMainCommands();
    }

    _pickBiomeSpecies(floor, minStage = 1) {
      const maxStage = floor <= 40 ? 1 : floor <= 100 ? 2 : 3;
      const bTypes = this.run.biome.types || [];
      let pool = this.pokedex.filter(p =>
        p.stage >= Math.min(minStage, maxStage) &&
        p.stage <= maxStage &&
        p.cost <= (floor > 100 ? 8 : 5) &&
        p.types.some(t => bTypes.includes(t))
      );
      if (pool.length === 0) pool = this.pokedex.filter(p => p.cost <= 5);
      return pool[Math.floor(Math.random() * pool.length)] || this.pokedex[0];
    }

    _getActivePlayer() {
      return this.run && this.run.team ? this.run.team[this.run.activeIdx] : null;
    }

    _setDialog(main, sub = "") {
      document.getElementById("dialog-text").textContent = main;
      document.getElementById("dialog-sub").textContent = sub;
    }

    _setConsoleLocked(locked) {
      this._consoleLocked = locked;
      document.querySelectorAll("#console-actions button").forEach(b => { b.disabled = locked; });
    }

    _showMainCommands() {
      const player = this._getActivePlayer();
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      if (player && player.hp <= 0 && this.run.team.some(m => m.hp > 0)) {
        this.openPartyMenu(true);
        return;
      }
      updateBattleHUD(this.run, enemy, player, id => !!this.meta.unlocked[id]);
      const box = document.getElementById("console-actions");
      box.innerHTML = `
        <button class="action-btn" onclick="game.openMovesMenu()"><div>⚔ LUCHAR</div><div class="move-meta">Elegir ataque</div></button>
        <button class="action-btn" onclick="game.openBagMenu()"><div>🎒 MOCHILA</div><div class="move-meta">Pociones y Balls</div></button>
        <button class="action-btn" onclick="game.openPartyMenu()"><div>◉ POKÉMON</div><div class="move-meta">Cambiar aliado</div></button>
        <button class="action-btn" onclick="game.throwDefaultBall()" ${enemy?.isTrainer ? "disabled" : ""}><div>◓ CAPTURAR</div><div class="move-meta">${enemy?.isTrainer ? "Combate entrenador" : "Lanzar Poké Ball"}</div></button>
      `;
    }

    openMovesMenu() {
      if (this._consoleLocked) return;
      const player = this._getActivePlayer();
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      const box = document.getElementById("console-actions");
      renderMoveButtons(box, player, enemy, this.run.invertTypes, moveIdx => {
        this._queueTurnWithPlayerMove(moveIdx);
      }, () => this._showMainCommands());
    }

    _getScaledPotionInfo() {
      const f = this.run ? this.run.floor : 1;
      if (f >= 70) return { key: "maxpotion", name: "Poción Máxima", pct: 1.0 };
      if (f >= 35) return { key: "hyperpotion", name: "Hiperpoción", pct: 0.75 };
      if (f >= 15) return { key: "superpotion", name: "Superpoción", pct: 0.50 };
      return { key: "potion", name: "Poción", pct: 0.25 };
    }

    openBagMenu() {
      if (this._consoleLocked) return;
      const box = document.getElementById("console-actions");
      const bag = this.run.bag;
      const pInfo = this._getScaledPotionInfo();
      const charges = this.run.bagPotionCharges ?? 0;
      const maxCharges = this.run.bagPotionMax ?? 2;
      const entries = [];
      if (charges > 0) {
        entries.push({ label: `${pInfo.name} (${charges}/${maxCharges})`, fn: () => this.useScaledBagPotion() });
      }
      if (bag.ether > 0) entries.push({ label: `Éter (${bag.ether})`, fn: () => this.useEtherItem() });
      ["pokeball", "greatball", "ultraball", "rogueball", "masterball"].forEach(k => {
        if (bag[k] > 0) {
          const names = { pokeball: "Poké Ball", greatball: "Super Ball", ultraball: "Ultra Ball", rogueball: "Rogue Ball", masterball: "Master Ball" };
          entries.push({ label: `${names[k]} (${bag[k]})`, fn: () => this.attemptCapture(k) });
        }
      });

      box.innerHTML = entries.slice(0, 3).map((e, idx) =>
        `<button class="action-btn" id="bag-act-${idx}"><div>${e.label}</div></button>`
      ).join("") + `<button class="action-btn" onclick="game._showMainCommands()"><div>↩ VOLVER</div></button>`;

      entries.slice(0, 3).forEach((e, idx) => {
        document.getElementById(`bag-act-${idx}`).onclick = e.fn;
      });
    }

    openPartyMenu(forced = false, itemMode = null) {
      if (this._consoleLocked && !forced && !itemMode) return;
      const overlay = document.getElementById("party-screen-overlay");
      if (!overlay) return;
      overlay.style.display = "flex";
      this._activeItemPick = itemMode || null;
      this._partyForced = !!forced;
      this._partyActionTarget = null;
      this._partyKbIdx = this.run.activeIdx || 0;

      let slotsHtml = "";
      for (let i = 0; i < 6; i++) {
        const m = this.run.team[i];
        if (!m) {
          slotsHtml += `<div class="hgss-slot empty" data-party-idx="${i}">VACÍO</div>`;
          continue;
        }
        const pct = Math.max(0, Math.min(100, (m.hp / Math.max(1, m.maxHp)) * 100));
        const isFainted = m.hp <= 0;
        const isActive = i === this.run.activeIdx && !isFainted;
        const barColor = isFainted ? "red" : pct <= 25 ? "orange" : pct <= 50 ? "yellow" : "";

        const badgeText = itemMode
          ? (isFainted ? (itemMode.item.kind === "revive" ? "DEBILITADO (REVIVIR)" : "DEBILITADO") : (m.heldItems?.length ? `${m.heldItems.length} obj.` : ""))
          : (isFainted ? "DEBILITADO" : isActive ? "EN COMBATE" : "");

        slotsHtml += `
          <div class="hgss-slot ${isFainted ? "fainted" : ""} ${isActive ? "active-slot" : ""}" data-party-idx="${i}" onclick="game.openPartyActionMenu(${i})">
            <div class="hgss-ball-sprite">
              <img src="${getSpriteUrl(m.id, m.shinyTier > 0)}" alt="${m.name}" />
            </div>
            <div class="hgss-info">
              <div class="hgss-top-row">
                <span>${m.name.toUpperCase()}</span>
                <span>Nv.${m.level}</span>
              </div>
              <div class="hgss-hp-row">
                <span class="hgss-ps-tag">PS</span>
                <div class="hgss-hp-track">
                  <div class="hgss-hp-fill ${barColor}" style="width:${pct}%"></div>
                </div>
              </div>
              <div class="hgss-bottom-row">
                <span>${badgeText}</span>
                <span>${Math.max(0, m.hp)} / ${m.maxHp}</span>
              </div>
            </div>
          </div>`;
      }

      const msg = itemMode
        ? `¿A qué Pokémon quieres aplicar ${itemMode.item.name}? (Flechas · Espacio · Esc)`
        : forced
          ? "¡Debes elegir otro Pokémon para continuar! (Flechas · Espacio)"
          : "Elige un Pokémon. (Flechas · Espacio · Esc)";
      const exitDisabled = forced && !itemMode;
      const exitLabel = itemMode ? "OMITIR" : "SALIR";
      overlay.innerHTML = `
        <div class="hgss-party-grid">${slotsHtml}</div>
        <div class="hgss-footer">
          <div class="hgss-dialog">${msg}</div>
          <button class="hgss-exit-btn" ${exitDisabled ? "disabled" : ""} onclick="game.closePartyMenu()">${exitLabel}</button>
        </div>
        <div id="party-action-menu" class="party-action-menu" style="display:none;"></div>
      `;
      this._refreshKbFocus();
    }

    openPartyActionMenu(teamIdx) {
      const m = this.run.team[teamIdx];
      if (!m) return;
      const menu = document.getElementById("party-action-menu");
      if (!menu) return;

      const itemMode = this._activeItemPick;
      const isFainted = m.hp <= 0;
      const isActive = teamIdx === this.run.activeIdx;
      let primaryLabel = "CAMBIAR";
      let primaryDisabled = isFainted || isActive;
      let primaryAction = `game.confirmPartyAction(${teamIdx})`;

      if (itemMode) {
        const isRevive = itemMode.item.kind === "revive";
        const isBagPotion = itemMode.item.kind === "bag_potion";
        const isBagEther = itemMode.item.kind === "bag_ether";
        primaryLabel = "DAR OBJETO";
        if (isRevive) {
          primaryDisabled = !isFainted;
        } else if (isBagPotion) {
          primaryDisabled = isFainted || m.hp >= m.maxHp;
        } else if (isBagEther) {
          primaryDisabled = isFainted || !(m.moves || []).some(mv => mv.pp < mv.maxPp);
        } else {
          primaryDisabled = isFainted;
        }
      }

      this._partyActionTarget = teamIdx;
      this._partyActionIdx = primaryDisabled ? 1 : 0;
      menu.style.display = "flex";
      menu.innerHTML = `
        <div class="party-action-box">
          <div class="party-action-title">${m.name.toUpperCase()} Nv.${m.level}</div>
          <button class="party-action-btn" data-pact="0" ${primaryDisabled ? "disabled" : ""} onclick="${primaryAction}">${primaryLabel}</button>
          <button class="party-action-btn" data-pact="1" onclick="game.closePartyActionMenu(); game.openPokemonSummary(${teamIdx}, ${this._partyForced ? 'true' : 'false'})">RESUMEN</button>
          <button class="party-action-btn" data-pact="2" onclick="game.closePartyActionMenu()">CANCELAR</button>
        </div>
      `;
      this._refreshKbFocus();
    }

    closePartyActionMenu() {
      const menu = document.getElementById("party-action-menu");
      if (menu) menu.style.display = "none";
      this._partyActionTarget = null;
      this._refreshKbFocus();
    }

    confirmPartyAction(teamIdx) {
      this.closePartyActionMenu();
      if (this._activeItemPick) {
        this.selectPartyTargetForItem(teamIdx);
      } else {
        this.switchPlayerPokemon(teamIdx, this._partyForced);
      }
    }

    selectPartyTargetForItem(targetIdx) {
      const ctx = this._activeItemPick;
      if (!ctx) return;
      const target = this.run.team[targetIdx];
      if (!target) return;

      if (ctx.item.kind === "bag_potion") {
        if (target.hp <= 0) {
          this._setDialog(`${target.name} está debilitado y no puede usar una poción.`);
          return;
        }
        if (target.hp >= target.maxHp) {
          this._setDialog(`${target.name} ya tiene todos sus PS.`);
          return;
        }
        if ((this.run.bagPotionCharges ?? 0) <= 0) {
          this._setDialog("No te quedan cargas de poción.");
          this.closePartyMenu();
          return;
        }
        const pInfo = this._getScaledPotionInfo();
        const keepChance = this.run.relics.includes("frasco_alquimista") ? 0.30 : 0;
        if (Math.random() >= keepChance) this.run.bagPotionCharges--;

        let healMult = this.run.relics.includes("frasco_alquimista") ? 1.5 : 1.0;
        if (this.run.floor === 100) healMult *= 0.75;
        const amount = Math.max(1, Math.floor(target.maxHp * pInfo.pct * healMult));
        target.hp = Math.min(target.maxHp, target.hp + amount);

        this._activeItemPick = null;
        const overlay = document.getElementById("party-screen-overlay");
        if (overlay) overlay.style.display = "none";
        this._beep(760, 0.08);
        updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => !!this.meta.unlocked[id]);
        this._setDialog(`¡Usaste ${pInfo.name} en ${target.name}! Recuperó ${amount} PS (${this.run.bagPotionCharges}/${this.run.bagPotionMax}).`);
        this._queueEnemyResponseOnly();
        return;
      }

      if (ctx.item.kind === "bag_ether") {
        if (target.hp <= 0) {
          this._setDialog(`${target.name} está debilitado.`);
          return;
        }
        const needsPp = (target.moves || []).some(m => m.pp < m.maxPp);
        if (!needsPp) {
          this._setDialog(`${target.name} ya tiene todos sus PP al máximo.`);
          return;
        }
        if ((this.run.bag.ether || 0) <= 0) {
          this._setDialog("No te quedan Éteres.");
          this.closePartyMenu();
          return;
        }
        this.run.bag.ether--;
        target.moves.forEach(m => { m.pp = Math.min(m.maxPp, m.pp + 10); });

        this._activeItemPick = null;
        const overlay = document.getElementById("party-screen-overlay");
        if (overlay) overlay.style.display = "none";
        this._beep(760, 0.08);
        this._setDialog(`¡Usaste Éter en ${target.name}! Sus PP fueron restaurados.`);
        this._queueEnemyResponseOnly();
        return;
      }

      this._activeItemPick = null;
      const overlay = document.getElementById("party-screen-overlay");
      if (overlay) overlay.style.display = "none";

      this._applyPickedItem(ctx.item, target);
      this._beep(760, 0.08);
      if (ctx.onDone) ctx.onDone();
    }

    openPokemonSummary(teamIdx, forced = false) {
      const m = this.run.team[teamIdx];
      if (!m) return;
      this._summaryState = { teamIdx, tab: "stats", forced };
      this._renderPokemonSummary();
    }

    switchPokemonSummaryTab(tab) {
      if (!this._summaryState) return;
      this._summaryState.tab = tab;
      this._renderPokemonSummary();
    }

    closePokemonSummary() {
      const el = document.getElementById("pokemon-summary-overlay");
      if (el) el.style.display = "none";
      this._summaryState = null;
      this._refreshKbFocus();
    }

    _buildRadarSvg(values, maxVal, strokeColor, fillColor) {
      const cx = 62, cy = 62, r = 46;
      const keys = ["hp", "atk", "def", "spe", "spd", "spa"];
      const labels = ["PS", "ATQ", "DEF", "VEL", "DF.E", "AT.E"];
      const pt = (idx, ratio) => {
        const ang = (-Math.PI / 2) + (idx * Math.PI * 2) / 6;
        return [cx + Math.cos(ang) * r * ratio, cy + Math.sin(ang) * r * ratio];
      };
      const outer = keys.map((_, i) => pt(i, 1).join(",")).join(" ");
      const mid = keys.map((_, i) => pt(i, 0.5).join(",")).join(" ");
      const poly = keys.map((k, i) => pt(i, Math.min(1, Math.max(0.06, (values[k] || 0) / maxVal))).join(",")).join(" ");
      const lbls = labels.map((l, i) => {
        const [x, y] = pt(i, 1.24);
        return `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" fill="#cbd5e1" font-size="8" text-anchor="middle" font-family="monospace">${l}</text>`;
      }).join("");
      return `<svg width="124" height="124" viewBox="0 0 124 124">
        <polygon points="${outer}" fill="rgba(15,23,42,0.7)" stroke="#475569" stroke-width="1"/>
        <polygon points="${mid}" fill="none" stroke="#334155" stroke-width="1" stroke-dasharray="2,2"/>
        <polygon points="${poly}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="2"/>
        ${lbls}
      </svg>`;
    }

    _renderPokemonSummary() {
      let el = document.getElementById("pokemon-summary-overlay");
      if (!el) {
        el = document.createElement("div");
        el.id = "pokemon-summary-overlay";
        el.className = "pokemon-summary-overlay";
        const host = document.getElementById("app") || document.body;
        host.appendChild(el);
      }
      const { teamIdx, tab } = this._summaryState;
      const m = this.run.team[teamIdx];
      if (!m) return;

      const sp = this.pokedex.find(p => p.id === m.id) || {};
      const stats = m.stats || {
        hp: m.maxHp, atk: m.atk || 50, def: m.def || 50,
        spa: m.spa || 50, spd: m.spd || 50, spe: m.spe || 50
      };
      const ivs = m.ivs || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
      const evs = m.evs || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
      const ivTotal = ["hp", "atk", "def", "spa", "spd", "spe"].reduce((a, k) => a + (ivs[k] || 0), 0);
      const evTotal = ["hp", "atk", "def", "spa", "spd", "spe"].reduce((a, k) => a + (evs[k] || 0), 0);

      const maxStat = Math.max(m.maxHp || 1, stats.atk || 1, stats.def || 1, stats.spa || 1, stats.spd || 1, stats.spe || 1, 100);
      const statRows = [
        ["PS", `${Math.max(0, m.hp)} / ${m.maxHp}`, m.maxHp],
        ["ATQ", stats.atk, stats.atk],
        ["DEF", stats.def, stats.def],
        ["AT.E", stats.spa, stats.spa],
        ["DF.E", stats.spd, stats.spd],
        ["VEL", stats.spe, stats.spe]
      ];
      const TYPE_COLORS = (window.PokeAbyss.Catalog && window.PokeAbyss.Catalog.TYPE_COLORS) || {};
      const typesHtml = (m.types || sp.types || []).map(t =>
        `<span class="type-chip" style="background:${TYPE_COLORS[t] || "#4b5563"}">${t}</span>`
      ).join(" ");

      const heldText = (m.heldItems && m.heldItems.length)
        ? m.heldItems.map(h => (typeof h === "string" ? h : h.name)).join(", ")
        : "Ninguno";

      const statsBody = `
        <div class="summary-stats-grid">
          <div class="summary-info-col">
            <div class="summary-row"><span>Habilidad</span><strong>${m.ability || sp.ability || "—"}</strong></div>
            <div class="summary-row"><span>Pasiva</span><strong>${m.passiveUnlocked ? (m.passive || sp.passive || "Activa") : "Bloqueada"}</strong></div>
            <div class="summary-row"><span>Naturaleza</span><strong>${m.nature || "Neutra"}</strong></div>
            <div class="summary-row"><span>Estado</span><strong>${m.status ? m.status.toUpperCase() : "Saludable"}</strong></div>
            <div class="summary-row"><span>Objetos</span><strong>${heldText}</strong></div>
            <div class="summary-row"><span>EXP</span><strong>${m.xp || 0} / ${m.nextXp || 100}</strong></div>
          </div>
          <div class="summary-bars-col">
            ${statRows.map(([lbl, val, num]) => `
              <div class="sum-stat-row">
                <span class="sum-stat-lbl">${lbl}</span>
                <div class="sum-stat-track"><div class="sum-stat-fill" style="width:${Math.min(100, Math.round((num / maxStat) * 100))}%"></div></div>
                <span class="sum-stat-val">${val}</span>
              </div>
            `).join("")}
            <div class="sum-hint-bar">[I] o [→] para ver IVs y EVs · [→] Movimientos · [ESC] Cerrar</div>
          </div>
        </div>`;

      const statKeys = [["hp", "PS"], ["atk", "ATQ"], ["def", "DEF"], ["spa", "AT.E"], ["spd", "DF.E"], ["spe", "VEL"]];
      const ivsBody = `
        <div class="summary-stats-grid">
          <div class="sum-radar-card">
            <div class="sum-radar-title">IVs (${ivTotal} / 186)</div>
            <div class="sum-radar-row">
              ${this._buildRadarSvg(ivs, 31, "#38bdf8", "rgba(56,189,248,0.28)")}
              <div class="sum-mini-bars">
                ${statKeys.map(([k, lbl]) => `
                  <div class="sum-mini-row">
                    <span>${lbl}</span>
                    <div class="sum-stat-track"><div class="sum-stat-fill ${ivs[k] >= 31 ? "max-iv" : ""}" style="width:${Math.round(((ivs[k] || 0) / 31) * 100)}%"></div></div>
                    <strong>${ivs[k] || 0}</strong>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>
          <div class="sum-radar-card">
            <div class="sum-radar-title">EVs (${evTotal} / 510)</div>
            <div class="sum-radar-row">
              ${this._buildRadarSvg(evs, 252, "#34d399", "rgba(52,211,153,0.28)")}
              <div class="sum-mini-bars">
                ${statKeys.map(([k, lbl]) => `
                  <div class="sum-mini-row">
                    <span>${lbl}</span>
                    <div class="sum-stat-track"><div class="sum-stat-fill ev-fill" style="width:${Math.round(((evs[k] || 0) / 252) * 100)}%"></div></div>
                    <strong>${evs[k] || 0}</strong>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>
        </div>
        <div class="sum-hint-bar" style="margin-top:10px;">[←] Estadísticas · [→] Movimientos · [ESC] Cerrar</div>`;

      const movesBody = `
        <div class="summary-moves-list">
          ${(m.moves || []).map(mv => {
            const catLabel = mv.cat === "physical" ? "FÍSICO" : mv.cat === "special" ? "ESPECIAL" : "ESTADO";
            const catCls = mv.cat === "physical" ? "cat-phy" : mv.cat === "special" ? "cat-spe" : "cat-sta";
            const desc = mv.desc || (
              mv.effect ? `Puede provocar ${mv.effect}.` :
              mv.selfBoost ? "Mejora las estadísticas del usuario." :
              mv.recoil ? `Ataque con retroceso (${Math.round(mv.recoil * 100)}%).` :
              mv.power > 0 ? "Ataque directo sin efecto secundario." : "Movimiento táctico de estado."
            );
            return `
              <div class="summary-move-card">
                <div class="summary-move-top">
                  <span class="summary-move-name">${mv.name}</span>
                  <span class="type-chip" style="background:${TYPE_COLORS[mv.type] || "#4b5563"}">${mv.type}</span>
                  <span class="sum-cat-badge ${catCls}">${catLabel}</span>
                </div>
                <div class="summary-move-meta">
                  <span>POT: <strong>${mv.power > 0 ? mv.power : "—"}</strong></span>
                  <span>PREC: <strong>${mv.acc ? mv.acc + "%" : "—"}</strong></span>
                  <span>PP: <strong>${mv.pp} / ${mv.maxPp}</strong></span>
                </div>
                <div class="summary-move-desc">${desc}</div>
              </div>
            `;
          }).join("")}
        </div>
        <div class="sum-hint-bar" style="margin-top:10px;">[←] IVs y EVs · [ESC] Cerrar</div>`;

      el.style.display = "flex";
      el.innerHTML = `
        <div class="summary-window">
          <div class="summary-header">
            <div class="summary-mon-head">
              <img src="${getSpriteUrl(m.id, m.shinyTier > 0)}" alt="${m.name}" />
              <div>
                <div class="summary-mon-name">${m.name.toUpperCase()} ${m.shinyTier > 0 ? "★" : ""} <span class="gold-text">Nv.${m.level}</span></div>
                <div class="summary-mon-types">${typesHtml}</div>
              </div>
            </div>
            <div class="summary-tabs">
              <button class="px-btn sm ${tab === "stats" ? "primary" : ""}" onclick="game.switchPokemonSummaryTab('stats')">ESTADÍSTICAS</button>
              <button class="px-btn sm ${tab === "ivs" ? "primary" : ""}" onclick="game.switchPokemonSummaryTab('ivs')">IVs / EVs</button>
              <button class="px-btn sm ${tab === "moves" ? "primary" : ""}" onclick="game.switchPokemonSummaryTab('moves')">MOVIMIENTOS</button>
              <button class="px-btn sm" onclick="game.closePokemonSummary()">CERRAR ✕</button>
            </div>
          </div>
          <div class="summary-body">${tab === "moves" ? movesBody : tab === "ivs" ? ivsBody : statsBody}</div>
        </div>
      `;
    }

    closePartyMenu() {
      const overlay = document.getElementById("party-screen-overlay");
      if (overlay) overlay.style.display = "none";
      if (this._activeItemPick) {
        const done = this._activeItemPick.onDone;
        this._activeItemPick = null;
        if (done) done();
        return;
      }
      this._showMainCommands();
    }

    switchPlayerPokemon(newIdx, freeSwitch = false) {
      const chosen = this.run.team[newIdx];
      if (!chosen || chosen.hp <= 0) return;
      const overlay = document.getElementById("party-screen-overlay");
      if (overlay) overlay.style.display = "none";

      this.run.activeIdx = newIdx;
      const player = this.run.team[this.run.activeIdx];
      player.firstTurnActive = true;
      if (this.run.relics.includes("pacto_abismo")) {
        player.hp = Math.max(1, player.hp - Math.floor(player.maxHp * 0.15));
      }
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      this.renderer.setBattleSprites(player, enemy);
      updateBattleHUD(this.run, enemy, player, id => !!this.meta.unlocked[id]);
      this._setDialog(`¡Adelante, ${player.name}!`);
      if (freeSwitch) {
        this._showMainCommands();
      } else {
        this._queueEnemyResponseOnly();
      }
    }

    throwDefaultBall() {
      const order = ["rogueball", "ultraball", "greatball", "pokeball", "masterball"];
      const avail = order.find(k => (this.run.bag[k] || 0) > 0);
      if (!avail) {
        this._setDialog("¡No te quedan Poké Balls en la mochila!");
        return;
      }
      this.attemptCapture(avail);
    }

    attemptCapture(ballType) {
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      if (!enemy || enemy.isTrainer) return;
      if ((this.run.bag[ballType] || 0) <= 0) return;

      this.run.bag[ballType]--;
      this.phases.push({
        name: "CapturePhase",
        start: done => {
          const res = computePokeRogueCapture(enemy, ballType, Object.keys(this.meta.unlocked).length);
          this._setDialog(`¡Lanzaste una ${ballType.toUpperCase()}! (${res.chancePct}% ratio)`, `Sacudidas: ${res.shakes}/3${res.critical ? " · ¡Captura Crítica!" : ""}`);
          this._beep(600, 0.08);
          setTimeout(() => {
            if (res.caught) {
              this._beep(860, 0.15);
              this._registerCaughtPokemon(enemy);
              this._setDialog(`¡${enemy.name} ha sido capturado!`);
              setTimeout(() => {
                done();
                this._onBattleVictory(true);
              }, 750);
            } else {
              this._setDialog(`¡Oh no! ${enemy.name} se ha liberado.`);
              setTimeout(() => {
                done();
                this._queueEnemyResponseOnly();
              }, 700);
            }
          }, 800);
        }
      });
    }

    _registerCaughtPokemon(enemy) {
      const u = this.meta.unlocked[enemy.id];
      if (!u) {
        this.meta.unlocked[enemy.id] = {
          catches: 1, candies: 2, shinyTier: enemy.shinyTier || 0,
          nature: enemy.nature, passiveUnlocked: false, eggUnlocked: false, costReduced: 0,
          ivs: enemy.ivs
        };
      } else {
        u.catches++;
        u.candies += 2;
        if ((enemy.shinyTier || 0) > u.shinyTier) u.shinyTier = enemy.shinyTier;
      }
      this._saveMeta();

      if (this.run.team.length < 6) {
        this.run.team.push(enemy);
      }
    }

    useScaledBagPotion() {
      if ((this.run.bagPotionCharges ?? 0) <= 0) {
        this._setDialog("No te quedan cargas de poción. Rellénalas en un Campamento.");
        return;
      }
      const pInfo = this._getScaledPotionInfo();
      this.openPartyMenu(false, {
        item: { kind: "bag_potion", name: pInfo.name },
        isBagAction: true,
        onDone: () => this._showMainCommands()
      });
    }

    useEtherItem() {
      if ((this.run.bag.ether || 0) <= 0) {
        this._setDialog("No te quedan Éteres.");
        return;
      }
      this.openPartyMenu(false, {
        item: { kind: "bag_ether", name: "Éter" },
        isBagAction: true,
        onDone: () => this._showMainCommands()
      });
    }


    // COLA SECUENCIAL DE TURNO (PhaseManager)
    _queueTurnWithPlayerMove(moveIdx) {
      const player = this._getActivePlayer();
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      const pMove = player.moves[moveIdx];
      if (!pMove || pMove.pp <= 0) return;

      const aiAct = chooseEnemyAction(this.run.enemyParty, this.run.enemyIdx, player, this.run.invertTypes);

      // Cambio de Pokémon rival antes de atacar
      if (aiAct.type === "switch") {
        this.phases.push({
          name: "EnemySwitchPhase",
          start: done => {
            this.run.enemyIdx = aiAct.switchIndex;
            const nextEn = this.run.enemyParty[this.run.enemyIdx];
            this.renderer.setBattleSprites(player, nextEn);
            updateBattleHUD(this.run, nextEn, player, id => !!this.meta.unlocked[id]);
            this._setDialog(`¡El rival retiró a su Pokémon y envió a ${nextEn.name}!`);
            setTimeout(done, 700);
          }
        });
        this._pushAttackPhase(player, () => this.run.enemyParty[this.run.enemyIdx], pMove, true);
        this._pushEndOfTurnPhases();
        return;
      }

      const eMove = aiAct.move;
      let pPrio = pMove.priority || 0;
      if (player.firstTurnActive && (this.run.relics.includes("piedra_vanguardia") || this.run.relics.includes("pacto_abismo"))) {
        pPrio += 1;
      }
      const ePrio = eMove.priority || 0;
      const pSpe = ns.BattleMath.getEffectiveStat(player, "spe");
      const eSpe = ns.BattleMath.getEffectiveStat(enemy, "spe");

      const playerFirst = pPrio !== ePrio ? pPrio > ePrio : pSpe >= eSpe;

      if (playerFirst) {
        this._pushAttackPhase(player, () => this.run.enemyParty[this.run.enemyIdx], pMove, true);
        this._pushAttackPhase(() => this.run.enemyParty[this.run.enemyIdx], () => this._getActivePlayer(), eMove, false);
      } else {
        this._pushAttackPhase(() => this.run.enemyParty[this.run.enemyIdx], () => this._getActivePlayer(), eMove, false);
        this._pushAttackPhase(player, () => this.run.enemyParty[this.run.enemyIdx], pMove, true);
      }
      this._pushEndOfTurnPhases();
    }

    _queueEnemyResponseOnly() {
      const player = this._getActivePlayer();
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      const aiAct = chooseEnemyAction(this.run.enemyParty, this.run.enemyIdx, player, this.run.invertTypes);
      if (aiAct.type === "move") {
        this._pushAttackPhase(enemy, () => this._getActivePlayer(), aiAct.move, false);
      }
      this._pushEndOfTurnPhases();
    }

    _pushAttackPhase(atkOrFn, defOrFn, move, attackerIsPlayer) {
      this.phases.push({
        name: "MovePhase",
        start: done => {
          const atk = typeof atkOrFn === "function" ? atkOrFn() : atkOrFn;
          const def = typeof defOrFn === "function" ? defOrFn() : defOrFn;
          if (!atk || !def || atk.hp <= 0 || def.hp <= 0) {
            done();
            return;
          }

          atk.firstTurnActive = false;

          // Comprobar Parálisis / Sueño / Congelación
          if (atk.status === "slp") {
            if (Math.random() < 0.35) { atk.status = null; this._setDialog(`¡${atk.name} se despertó!`); }
            else { this._setDialog(`${atk.name} está profundamente dormido.`); setTimeout(done, 650); return; }
          }
          if (atk.status === "frz") {
            if (Math.random() < 0.25) { atk.status = null; this._setDialog(`¡${atk.name} se descongeló!`); }
            else { this._setDialog(`${atk.name} está congelado.`); setTimeout(done, 650); return; }
          }
          if (atk.status === "par" && Math.random() < 0.25) {
            this._setDialog(`¡${atk.name} está paralizado y no se puede mover!`);
            setTimeout(done, 650);
            return;
          }

          if (move.pp > 0) move.pp--;

          if (move.cat === "status") {
            if (move.selfBoost) {
              Object.entries(move.selfBoost).forEach(([k, v]) => {
                atk.stages[k] = Math.max(-6, Math.min(6, (atk.stages[k] || 0) + v));
              });
              this._setDialog(`¡${atk.name} usó ${move.name} y aumentó sus características!`);
            } else if (move.effect && !def.status) {
              def.status = move.effect;
              this._setDialog(`¡${atk.name} usó ${move.name}! ${def.name} sufrió ${move.effect.toUpperCase()}.`);
            } else {
              this._setDialog(`${atk.name} usó ${move.name}, pero falló.`);
            }
            updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => !!this.meta.unlocked[id]);
            setTimeout(done, 700);
            return;
          }

          const partyTypes = this.run.team.flatMap(m => m.types);
          const res = calculateDamage(atk, def, move, {
            attackerIsPlayer,
            invertTypes: this.run.invertTypes,
            relics: this.run.relics,
            partyTypes
          });

          this.renderer.triggerAttackFx(move.type, attackerIsPlayer);
          this._beep(res.effectiveness > 1 ? 680 : 440, 0.08);
          def.hp = Math.max(0, def.hp - res.damage);

          // Drenaje / Retroceso / Vidasfera
          if (move.drain && res.damage > 0) {
            atk.hp = Math.min(atk.maxHp, atk.hp + Math.max(1, Math.floor(res.damage * move.drain)));
          }
          if ((atk.heldItems || []).includes("life_orb") && res.damage > 0) {
            atk.hp = Math.max(1, atk.hp - Math.floor(atk.maxHp * 0.1));
          }
          if (move.effect && !def.status && res.damage > 0 && Math.random() * 100 < (move.chance || 15)) {
            def.status = move.effect;
          }

          // Mecánica exclusiva Anti-Arceus (Piso 300): Reflejo Inverso
          if (!attackerIsPlayer === false && def.bossAura === "inverse_reflex" && res.damage > 0) {
            const counterMap = { Fuego: ["Agua", "Dragón"], Agua: ["Planta", "Dragón"], Planta: ["Fuego", "Volador"], Tierra: ["Volador", "Hada"], Lucha: ["Fantasma", "Hada"] };
            def.types = counterMap[move.type] || ["Hada", "Acero"];
          }

          const effMsg = res.effectiveness === 0 ? "No afecta..."
            : res.effectiveness > 1 ? "¡Es muy eficaz!"
            : res.effectiveness < 1 ? "No es muy eficaz..." : "";
          this._setDialog(`¡${atk.name} usó ${move.name}! (-${res.damage} PS)`, `${effMsg}${res.crit ? " ¡Golpe crítico!" : ""}`);
          updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => !!this.meta.unlocked[id]);

          setTimeout(done, 750);
        }
      });
    }

    _pushEndOfTurnPhases() {
      this.phases.push({
        name: "PostTurnAndFaintPhase",
        start: done => {
          const player = this.run.team[this.run.activeIdx];
          const enemy = this.run.enemyParty[this.run.enemyIdx];

          // Bayas automáticas y Restos
          [player, enemy].forEach(mon => {
            if (!mon || mon.hp <= 0) return;
            const leftovers = (mon.heldItems || []).filter(h => h === "leftovers").length;
            if (leftovers > 0 && mon.hp < mon.maxHp) {
              mon.hp = Math.min(mon.maxHp, mon.hp + Math.max(1, Math.floor((mon.maxHp / 16) * leftovers)));
            }
            const sitrusIdx = (mon.heldItems || []).indexOf("sitrus_berry");
            if (sitrusIdx !== -1 && mon.hp < mon.maxHp * 0.5) {
              mon.heldItems.splice(sitrusIdx, 1);
              mon.hp = Math.min(mon.maxHp, mon.hp + Math.floor(mon.maxHp * 0.25));
            }
            const lumIdx = (mon.heldItems || []).indexOf("lum_berry");
            if (lumIdx !== -1 && mon.status) {
              mon.heldItems.splice(lumIdx, 1);
              mon.status = null;
            }
            // Daño residual por estado
            if (mon.status === "brn" || mon.status === "psn") {
              mon.hp = Math.max(0, mon.hp - Math.max(1, Math.floor(mon.maxHp / 8)));
            } else if (mon.status === "tox") {
              mon.toxCounter = (mon.toxCounter || 1) + 1;
              mon.hp = Math.max(0, mon.hp - Math.max(1, Math.floor((mon.maxHp / 16) * mon.toxCounter)));
            }
          });

          updateBattleHUD(this.run, enemy, player, id => !!this.meta.unlocked[id]);

          // Comprobar debilitamientos
          if (enemy && enemy.hp <= 0) {
            this.renderer.animState.enemyAlpha = 0;
            this._beep(260, 0.14);
            this._grantVictoryExpAndGold(enemy);

            const nextAlive = this.run.enemyParty.findIndex(m => m.hp > 0);
            if (nextAlive !== -1) {
              this.run.enemyIdx = nextAlive;
              const nextEn = this.run.enemyParty[nextAlive];
              this.renderer.setBattleSprites(player, nextEn);
              updateBattleHUD(this.run, nextEn, player, id => !!this.meta.unlocked[id]);
              this._setDialog(`¡${enemy.name} cayó! El rival envía a ${nextEn.name}.`);
              done();
              this._showMainCommands();
            } else {
              this._setDialog(`¡${enemy.name} fue debilitado!`);
              setTimeout(() => {
                done();
                this._onBattleVictory(false);
              }, 650);
            }
            return;
          }

          if (player && player.hp <= 0) {
            this.renderer.animState.playerAlpha = 0;
            this._beep(210, 0.16);
            const nextAlly = this.run.team.findIndex(m => m.hp > 0);
            if (nextAlly === -1) {
              this._setDialog("¡Todo tu equipo ha caído en el Abismo!", "Regresando al Hub con tus progresos guardados...");
              setTimeout(() => {
                done();
                this.run = null;
                this._refreshTopBar();
                this.openHub();
              }, 1500);
            } else {
              this._setDialog(`¡${player.name} se ha debilitado! Elige otro Pokémon.`);
              this.phases.clear();
              this.openPartyMenu(true);
            }
            return;
          }

          done();
          this._showMainCommands();
        }
      });
    }

    _grantVictoryExpAndGold(enemy) {
      let gold = 120 + this.run.floor * 18 + (enemy.isBoss ? 500 : 0);
      const coinCount = (this.run.relics || []).filter(r => r === "amulet_coin").length;
      if (coinCount > 0) gold = Math.floor(gold * (1 + 0.25 * coinCount));
      if (this.run.relics.includes("cafetera_rota")) gold *= 2;
      this.run.money += gold;

      const xpGain = 18 + enemy.level * 9;
      this.run.team.forEach((m, idx) => {
        if (m.hp <= 0) return;
        const share = idx === this.run.activeIdx ? xpGain : Math.floor(xpGain * 0.5);
        m.xp += share;
        while (m.xp >= m.nextXp) {
          m.xp -= m.nextXp;
          m.level++;
          m.nextXp = m.level * 28;
          const prevMax = m.maxHp;
          const newStats = computeStats(m, m.level, m.ivs, m.nature, m.shinyTier, this.run.relics);
          m.stats = newStats;
          m.maxHp = newStats.maxHp;
          m.hp = Math.min(m.maxHp, m.hp + (m.maxHp - prevMax));
          m._evoCheckPending = true;
        }
        // Caramelos de Maestría ocasionales
        if (this.meta.unlocked[m.id] && Math.random() < 0.25) {
          this.meta.unlocked[m.id].candies++;
        }
      });
      this._saveMeta();
    }

    _onBattleVictory(wasCaptured) {
      // Recompensa de 1 sobre TCG cada 10 pisos (10-90 Negro, 100-190 Gris, 200+ Oro)
      let earnedPackInfo = null;
      if (this.run.floor % 10 === 0 && !this.run.inPostBiomeSpecial) {
        earnedPackInfo = this.grantFloorPack(this.run.floor);
      }

      // Hitos de Jefe Final (100, 200, 300)
      if (this.run.floor === 100 || this.run.floor === 200 || this.run.floor === 300) {
        this.run.team.forEach(m => { m.hp = m.maxHp; m.status = null; m.moves.forEach(mv => { mv.pp = mv.maxPp; }); });
        const relic = RELICS[Math.floor(Math.random() * RELICS.length)];
        if (!this.run.relics.includes(relic.id)) this.run.relics.push(relic.id);
        this._setDialog(`¡HITO PISO ${this.run.floor} SUPERADO! Equipo curado al 100%, +1 ${earnedPackInfo ? earnedPackInfo.label : "Sobre TCG"} y Reliquia: ${relic.name}.`);
        setTimeout(() => this._afterRewardFlow(), 1300);
        return;
      }

      if (wasCaptured) {
        this._runPendingEvolutions(() => this._afterRewardFlow());
        return;
      }

      this._runPendingEvolutions(() => {
      // Mostrar fila de 3 recompensas post-combate estilo PokéRogue
      const choices = rollRewardChoices(this.run, 3);
      const overlay = document.getElementById("arena-overlay");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>ELIGE UNA RECOMPENSA DE SALA</span>
          <button class="px-btn sm" onclick="game._afterRewardFlow()">SALTAR ➔</button>
        </div>
        <div class="cards-grid">
          ${choices.map((c, idx) => `
            <div class="reward-card tier-${c.tier}" onclick="game.claimReward(${idx})">
              <span class="tier-label">${c.tier}${c.upgradedByLuck ? " ★ SUERTE" : ""}</span>
              <img src="${c.sprite}" alt="${c.name}" />
              <div style="font-family:var(--font-pixel); font-size:8px;">${c.name}</div>
              <div style="font-size:16px; color:#cbd5e1;">${c.desc}</div>
            </div>
          `).join("")}
        </div>
        <div style="font-size:16px; color:#93c5fd; text-align:center;">Los objetos equipables se acumulan automáticamente en tu Pokémon activo.</div>
      `;
      this._pendingRewards = choices;
      });
    }

    _itemNeedsTarget(item) {
      if (item.kind === "relic" || item.id === "amulet_coin") return false;
      return ["held", "candy", "evolve", "iv_cap", "vitamin", "heal", "pp", "revive"].includes(item.kind);
    }

    claimReward(idx) {
      const item = this._pendingRewards && this._pendingRewards[idx];
      if (!item) { this._afterRewardFlow(); return; }
      this._beep(720, 0.08);
      if (this._itemNeedsTarget(item)) {
        this.openPartyMenu(false, { item, onDone: () => this._afterRewardFlow() });
        return;
      }
      this._applyPickedItem(item);
      this._afterRewardFlow();
    }

    // Flujo estricto de pisos:
    // - Salas 1 a 9 del bioma: avanzan directamente a la siguiente sala del mismo bioma (SALA X/10)
    // - Sala 10 del bioma (Guardián/Jefe): tras ganarla sale la Sala Especial / Campamento / Entrenamiento (NO cuenta como piso)
    // - Tras la Sala Especial: salen las 3 puertas para elegir el siguiente bioma (Piso + 1, Sala 1/10)
    _afterRewardFlow() {
      if (this.run.inPostBiomeSpecial) {
        this.run.inPostBiomeSpecial = false;
        this._showNextBiomeDoors();
        return;
      }
      if (this.run.floor % 10 === 0) {
        this._showPostBiomeChoice();
      } else {
        const nextFloor = this.run.floor + 1;
        const nextMode = (nextFloor % 10 === 0) ? "wild" : (Math.random() < 0.25 ? "trainer" : "wild");
        this._enterFloor(nextFloor, nextMode);
      }
    }

    // Tras salir de una sala especial/campamento/tienda/santuario
    _finishSpecialRoom() {
      if (this.run.shopReturnToBattle) {
        this.run.shopReturnToBattle = false;
        document.getElementById("arena-overlay").style.display = "none";
        this.sceneMode = "battle";
        const enemyPlate = document.getElementById("enemy-plate");
        const playerPlate = document.getElementById("player-plate");
        if (enemyPlate) enemyPlate.style.display = "";
        if (playerPlate) playerPlate.style.display = "";
        updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => !!this.meta.unlocked[id]);
        this._showMainCommands();
        return;
      }
      if (this.run.inPostBiomeSpecial) {
        this.run.inPostBiomeSpecial = false;
        this._showNextBiomeDoors();
      } else {
        this.run.visitedSpecialFloor = this.run.floor;
        const nextFloor = this.run.floor + 1;
        const nextMode = (nextFloor % 10 === 0) ? "wild" : (Math.random() < 0.25 ? "trainer" : "wild");
        this._enterFloor(nextFloor, nextMode);
      }
    }

    // Elección tras completar 10 pisos de un bioma (NO avanza el contador de piso)
    _showPostBiomeChoice() {
      this.sceneMode = "doors";
      document.getElementById("enemy-plate").style.display = "none";
      document.getElementById("player-plate").style.display = "none";

      const overlay = document.getElementById("arena-overlay");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>PISO ${this.run.floor} · FIN DE ${this.run.biome.name.toUpperCase()}</span>
          <span class="gold-text">NO CUENTA COMO PISO</span>
        </div>
        <div class="cards-grid">
          <div class="reward-card tier-maestro" onclick="game.pickPostBiomeOption('random_special')">
            <div style="font-size:34px;">🎲</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px; color:#fde68a;">SALA ESPECIAL AL AZAR</div>
            <div style="font-size:16px; color:#cbd5e1;">Mercader, Santuario o Shiny (gratis de piso)</div>
          </div>
          <div class="reward-card tier-raro" onclick="game.pickPostBiomeOption('camp')">
            <div style="font-size:34px;">🔥</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px; color:#fde68a;">CAMPAMENTO</div>
            <div style="font-size:16px; color:#cbd5e1;">Descansar: cura 100% PS y PP al equipo</div>
          </div>
          <div class="reward-card tier-epico" onclick="game.pickPostBiomeOption('train')">
            <div style="font-size:34px;">⚔</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px; color:#fde68a;">ENTRENAMIENTO</div>
            <div style="font-size:16px; color:#cbd5e1;">Sube +2 niveles a todo tu equipo</div>
          </div>
        </div>
        <div style="font-size:16px; color:#93c5fd; text-align:center;">Después aparecerán las 3 puertas hacia el siguiente bioma (Piso ${this.run.floor + 1}).</div>
      `;
      this._setDialog(`Has superado los 10 pisos de ${this.run.biome.name}.`, "Elige una sala especial, campamento o entrenamiento.");
    }

    pickPostBiomeOption(kind) {
      this._beep(620, 0.08);
      this.run.inPostBiomeSpecial = true;
      if (kind === "camp") {
        this.run.bagPotionCharges = this.run.bagPotionMax ?? 2;
        if (!this.run.relics.includes("cafetera_rota")) {
          this.run.team.forEach(m => {
            if (m.hp > 0) {
              m.hp = m.maxHp;
              m.status = null;
              m.moves.forEach(mv => { mv.pp = mv.maxPp; });
            }
          });
        }
        this._setDialog("Has descansado en el campamento. ¡Equipo y pociones de mochila recargados!");
        this._finishSpecialRoom();
      } else if (kind === "train") {
        this.run.team.forEach(m => {
          m.level += 2;
          const st = computeStats(m, m.level, m.ivs, m.nature, m.shinyTier, this.run.relics);
          m.stats = st; m.maxHp = st.maxHp; m.hp = Math.min(m.maxHp, m.hp + 12);
          m._evoCheckPending = true;
        });
        this._setDialog("¡Sesión de entrenamiento completada! Todo el equipo sube +2 niveles.");
        this._runPendingEvolutions(() => this._finishSpecialRoom());
      } else {
        const pool = ["shop", "shrine", "shiny_room"];
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick === "shop") {
          this.run.lastShopFloor = this.run.floor;
          this._openVisualShop();
        } else if (pick === "shrine") {
          this._openAscensionShrine();
        } else {
          // Combate bonus en Sala Shiny que NO cuenta como piso
          this._enterFloor(this.run.floor, "shiny_room");
        }
      }
    }

    // 3 puertas de los 3 posibles siguientes biomas -> avanzan al piso floor + 1 (ej. 10 -> 11)
    _showNextBiomeDoors() {
      this.sceneMode = "doors";
      document.getElementById("enemy-plate").style.display = "none";
      document.getElementById("player-plate").style.display = "none";

      const doors = generateNextBiomeDoors(this.run);
      this._pendingDoors = doors;
      const overlay = document.getElementById("arena-overlay");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>ELIGE EL SIGUIENTE BIOMA · PISO ${this.run.floor + 1}</span>
          <span class="gold-text">${this.run.money} P</span>
        </div>
        <div class="cards-grid">
          ${doors.map((d, idx) => `
            <div class="reward-card tier-raro" onclick="game.chooseDoor(${idx})">
              <div style="font-size:34px;">🚪</div>
              <div style="font-family:var(--font-pixel); font-size:8.5px; color:#fde68a;">${d.title}</div>
              <div style="font-size:17px; color:#cbd5e1;">${d.hint}</div>
            </div>
          `).join("")}
        </div>
        <div style="font-size:16px; color:#93c5fd; text-align:center;">Las salas especiales y campamentos no cuentan como piso. Entrarás en el Piso ${this.run.floor + 1}.</div>
      `;
      this._setDialog("Tres portales se abren hacia nuevos biomas...", `Elige tu destino para el Piso ${this.run.floor + 1}.`);
    }

    _applyPickedItem(item, targetMon = null) {
      const target = targetMon || this._getActivePlayer();
      if (item.kind === "ball") {
        this.run.bag[item.ballType] = (this.run.bag[item.ballType] || 0) + item.qty;
      } else if (item.kind === "status") {
        this.run.team.forEach(m => { m.status = null; });
      } else if (item.kind === "heal" && target) {
        const amt = Math.max(1, Math.floor(target.maxHp * (item.healPct || 0.25)));
        target.hp = Math.min(target.maxHp, target.hp + amt);
      } else if (item.kind === "pp" && target) {
        (target.moves || []).forEach(mv => { mv.pp = Math.min(mv.maxPp, mv.pp + (item.ppAmt || 10)); });
      } else if (item.kind === "revive" && target) {
        target.hp = Math.max(1, Math.floor(target.maxHp * (item.healPct || 0.5)));
        target.status = null;
      } else if (item.kind === "vitamin" && target) {
        target.heldItems.push("type_boost");
      } else if (item.kind === "money") {
        this.run.money += item.moneyAmt;
      } else if (item.kind === "pack") {
        this.meta.packs += 1;
        this._saveMeta();
      } else if (item.kind === "relic") {
        const rid = item.relicId || item.id;
        this.run.relics.push(rid);
        this._setDialog(`¡${item.name} guardado en el inventario del jugador!`);
      } else if (item.kind === "held" && target) {
        target.heldItems.push(item.heldId);
      } else if (item.kind === "candy" && target) {
        target.level += item.lvlAmt;
        const st = computeStats(target, target.level, target.ivs, target.nature, target.shinyTier, this.run.relics);
        target.stats = st; target.maxHp = st.maxHp; target.hp = st.maxHp;
        target._evoCheckPending = true;
      } else if (item.kind === "evolve" && target) {
        const cand = target.evolvesTo ? target : this.run.team.find(m => m.evolvesTo);
        if (cand) {
          const nextSp = this.pokedex.find(p => p.id === cand.evolvesTo);
          if (nextSp) {
            cand.id = nextSp.id; cand.name = nextSp.name; cand.types = [...nextSp.types];
            cand.bst = nextSp.bst; cand.evolvesTo = nextSp.evolvesTo || null;
            const st = computeStats(cand, cand.level, cand.ivs, cand.nature, cand.shinyTier, this.run.relics);
            cand.stats = st; cand.maxHp = st.maxHp; cand.hp = st.maxHp;
          }
        }
      } else if (item.kind === "iv_cap" && target) {
        if (item.capMode === "all") {
          target.ivs = { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 };
        } else {
          const keys = ["hp", "atk", "def", "spa", "spd", "spe"];
          const k = keys.find(key => target.ivs[key] < 31) || "atk";
          target.ivs[k] = 31;
        }
        if (this.meta.unlocked[target.id]) {
          this.meta.unlocked[target.id].ivs = { ...target.ivs };
          this._saveMeta();
        }
      }
      if (target) {
        const enemy = this.run.enemyParty ? this.run.enemyParty[this.run.enemyIdx] : null;
        updateBattleHUD(this.run, enemy, this._getActivePlayer(), id => !!this.meta.unlocked[id]);
      }
    }

    // 3 PUERTAS CON CÁMARA HACIA EL FONDO
    _showThreeDoors(combatOnly = false) {
      this.sceneMode = "doors";
      document.getElementById("enemy-plate").style.display = "none";
      document.getElementById("player-plate").style.display = "none";

      const doors = generateThreeDoors(this.run, combatOnly);
      this._pendingDoors = doors;
      const overlay = document.getElementById("arena-overlay");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>PISO ${this.run.floor} DESPEJADO · ELIGE TU RUTA DE ASCENSO</span>
          <span class="gold-text">${this.run.money} P</span>
        </div>
        <div class="cards-grid">
          ${doors.map((d, idx) => `
            <div class="reward-card tier-${d.style === "shiny" ? "maestro" : d.style === "anomaly" ? "rogue" : "raro"}" onclick="game.chooseDoor(${idx})">
              <div style="font-size:34px;">${d.style === "shiny" ? "✨" : d.style === "shop" ? "🏮" : d.style === "camp" ? "🔥" : d.style === "shrine" ? "🔮" : d.style === "anomaly" ? "🌀" : "🚪"}</div>
              <div style="font-family:var(--font-pixel); font-size:8.5px; color:#fde68a;">${d.title}</div>
              <div style="font-size:17px; color:#cbd5e1;">${d.hint}</div>
            </div>
          `).join("")}
        </div>
        <div style="font-size:16px; color:#93c5fd; text-align:center;">Las salas de combate avanzan al Piso ${this.run.floor + 1}. Las salas especiales y campamentos no cuentan como piso.</div>
      `;
      this._setDialog("La cámara avanza hacia tres entradas en la penumbra...", "Elige una ruta para continuar el ascenso.");
    }

    chooseDoor(idx) {
      const door = this._pendingDoors && this._pendingDoors[idx];
      if (!door) return;
      this._beep(560, 0.08);
      if (door.biome) this.run.biome = door.biome;
      const nextFloor = this.run.floor + 1;

      // Las salas especiales, campamentos y tiendas NO cuentan como piso
      if (door.id === "shop") {
        this.run.lastShopFloor = this.run.floor;
        this.run.visitedSpecialFloor = this.run.floor;
        this._openVisualShop();
      } else if (door.id === "camp") {
        this.run.visitedSpecialFloor = this.run.floor;
        this.sceneMode = "camp";
        this._openCampfireRoom();
      } else if (door.id === "shrine") {
        this.run.visitedSpecialFloor = this.run.floor;
        this.sceneMode = "shrine";
        this._openAscensionShrine();
      } else {
        this._enterFloor(nextFloor, door.id);
      }
    }

    _getShopRestockCost() {
      return 200 * ((this.run.shopRestockCount || 0) + 1);
    }

    _openVisualShop(forceNewStock = false) {
      this.sceneMode = "shop";
      if (forceNewStock || !this.run.shopStock || this.run.shopFloor !== this.run.floor) {
        this.run.shopStock = rollRewardChoices(this.run, 4).map(it => ({ ...it, sold: false }));
        this.run.shopFloor = this.run.floor;
        if (!forceNewStock) this.run.shopRestockCount = 0;
      }
      const stock = this.run.shopStock;
      const restockCost = this._getShopRestockCost();
      const overlay = document.getElementById("arena-overlay");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>MERCADER ABISAL (PISO ${this.run.floor})</span>
          <div class="btn-row">
            <span class="gold-text">${this.run.money} P</span>
            <button class="px-btn sm" onclick="game.restockShop()">↻ RESTOCK (${restockCost} P)</button>
            <button class="px-btn sm primary" onclick="game._finishSpecialRoom()">SALIR ▶</button>
          </div>
        </div>
        <div class="cards-grid">
          ${stock.map((it, idx) => `
            <div class="reward-card tier-${it.tier} ${it.sold ? "sold" : ""}" style="${it.sold ? "opacity:0.4; pointer-events:none;" : ""}" onclick="game.buyShopItem(${idx})">
              <img src="${it.sprite}" alt="${it.name}" />
              <div style="font-family:var(--font-pixel); font-size:8px;">${it.name}</div>
              <div style="font-size:15px; color:#cbd5e1;">${it.desc}</div>
              <div class="gold-text" style="font-family:var(--font-pixel); font-size:8px;">${it.sold ? "AGOTADO" : (it.price || 350) + " P"}</div>
            </div>
          `).join("")}
        </div>
      `;
    }

    restockShop() {
      const cost = this._getShopRestockCost();
      if (this.run.money < cost) {
        this._setDialog(`Necesitas ${cost} P para hacer restock en la tienda.`);
        return;
      }
      this.run.money -= cost;
      this.run.shopRestockCount = (this.run.shopRestockCount || 0) + 1;
      this._beep(660, 0.08);
      this._setDialog(`¡Tienda renovada! El próximo restock costará ${this._getShopRestockCost()} P.`);
      updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => !!this.meta.unlocked[id]);
      this._openVisualShop(true);
    }

    buyShopItem(idx) {
      const it = this.run.shopStock && this.run.shopStock[idx];
      if (!it || it.sold) return;
      const cost = it?.price || 350;
      if (this.run.money < cost) {
        this._setDialog("No tienes suficientes monedas para ese artículo.");
        return;
      }
      this.run.money -= cost;
      it.sold = true;
      this._beep(780, 0.08);
      if (this._itemNeedsTarget(it)) {
        this.openPartyMenu(false, { item: it, onDone: () => this._openVisualShop(false) });
        return;
      }
      this._applyPickedItem(it);
      updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => !!this.meta.unlocked[id]);
      this._openVisualShop(false);
    }

    _openCampfireRoom() {
      const noRest = this.run.relics.includes("cafetera_rota");
      const overlay = document.getElementById("arena-overlay");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>CAMPAMENTO DE RUTA (PISO ${this.run.floor})</span>
          <span>Elige una acción</span>
        </div>
        <div class="cards-grid">
          <div class="reward-card tier-raro" onclick="game.campAction('rest')">
            <div style="font-size:32px;">🔥</div>
            <div style="font-family:var(--font-pixel); font-size:8px;">DESCANSAR</div>
            <div style="font-size:16px;">${noRest ? "Desactivado por Cafetera Rota" : "Cura 100% de PS y PP al equipo"}</div>
          </div>
          <div class="reward-card tier-epico" onclick="game.campAction('train')">
            <div style="font-size:32px;">⚔</div>
            <div style="font-family:var(--font-pixel); font-size:8px;">ENTRENAR</div>
            <div style="font-size:16px;">Sube +2 niveles a todo tu equipo</div>
          </div>
        </div>
      `;
    }

    campAction(kind) {
      if (kind === "rest") {
        if (this.run.relics.includes("cafetera_rota")) return;
        this.run.bagPotionCharges = this.run.bagPotionMax ?? 2;
        this.run.team.forEach(m => {
          if (m.hp > 0) {
            m.hp = m.maxHp;
            m.status = null;
            m.moves.forEach(mv => { mv.pp = mv.maxPp; });
          }
        });
      } else {
        this.run.team.forEach(m => {
          m.level += 2;
          const st = computeStats(m, m.level, m.ivs, m.nature, m.shinyTier, this.run.relics);
          m.stats = st; m.maxHp = st.maxHp; m.hp = Math.min(m.maxHp, m.hp + 12);
          m._evoCheckPending = true;
        });
      }
      this._beep(660, 0.1);
      this._runPendingEvolutions(() => this._finishSpecialRoom());
    }

    _openAscensionShrine() {
      const overlay = document.getElementById("arena-overlay");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>SANTUARIO DE ASCENSIÓN (PISO ${this.run.floor})</span>
          <span>Bendición para tu Pokémon activo</span>
        </div>
        <div class="cards-grid">
          <div class="reward-card tier-maestro" onclick="game.shrineAction('shiny')">
            <div style="font-size:32px;">★</div>
            <div style="font-family:var(--font-pixel); font-size:8px;">ASCENDER SHINY</div>
            <div style="font-size:16px;">Sube +1 tier Shiny en la run y lo guarda en el Hub</div>
          </div>
          <div class="reward-card tier-epico" onclick="game.shrineAction('egg')">
            <div style="font-size:32px;">📜</div>
            <div style="font-family:var(--font-pixel); font-size:8px;">DESPERTAR MOV. ESPECIAL</div>
            <div style="font-size:16px;">Desbloquea su Movimiento Especial para siempre</div>
          </div>
        </div>
      `;
    }

    shrineAction(kind) {
      const active = this._getActivePlayer();
      if (active && this.meta.unlocked[active.id]) {
        if (kind === "shiny") {
          active.shinyTier = Math.min(3, (active.shinyTier || 0) + 1);
          this.meta.unlocked[active.id].shinyTier = Math.max(this.meta.unlocked[active.id].shinyTier || 0, active.shinyTier);
        } else {
          this.meta.unlocked[active.id].eggUnlocked = true;
        }
        this._saveMeta();
      }
      this._beep(820, 0.1);
      this._finishSpecialRoom();
    }

    // SANDBOX HELPERS
    sbAddPacks() {
      if (!this.meta.packsByTier) this.meta.packsByTier = { basico: 0, elite: 0, maestro: 0 };
      this.meta.packsByTier.basico += 1;
      this.meta.packsByTier.elite += 1;
      this.meta.packsByTier.maestro += 1;
      this._saveMeta();
      this._showPackToast("¡Has recibido 3 sobres! (+1 Negro · +1 Gris · +1 Oro)", "maestro");
      if (document.getElementById("screen-tcg").classList.contains("active")) renderTcgScreen(this);
    }
    sbAddMoney() { if (this.run) { this.run.money += 5000; updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer()); } }
    sbJumpFloor(f) { if (!this.run) this.startNewRun(); this.phases.clear(); this._enterFloor(f); }
    sbTriggerAnomaly() { if (!this.run) this.startNewRun(); this.phases.clear(); this._enterFloor(this.run.floor, "anomaly"); }
    sbForceShiny() { if (!this.run) this.startNewRun(); this.phases.clear(); this._enterFloor(this.run.floor, "shiny_room"); }
    sbOpenShop() { if (!this.run) this.startNewRun(); this.phases.clear(); this.run.shopReturnToBattle = (this.sceneMode === "battle"); this._openVisualShop(); }

    async _runPendingEvolutions(onAllDone) {
      const candidates = [];
      for (const mon of (this.run?.team || [])) {
        if (!mon || !mon._evoCheckPending) continue;
        mon._evoCheckPending = false;
        if (mon._evoCancelledAtLevel === mon.level) continue;
        const sp = this.pokedex.find(p => p.id === mon.id);
        const info = await getEvolutionInfo(sp || mon);
        if (info && info.evolvesTo && mon.level >= info.minLevel) {
          const nextSp = this.pokedex.find(p => p.id === info.evolvesTo);
          if (nextSp) candidates.push({ mon, nextSp });
        }
      }
      if (!candidates.length) {
        if (onAllDone) onAllDone();
        return;
      }
      const next = () => {
        const pair = candidates.shift();
        if (!pair) {
          if (onAllDone) onAllDone();
          return;
        }
        this._playEvolutionSequence(pair.mon, pair.nextSp, next);
      };
      next();
    }

    _playEvolutionSequence(mon, nextSp, onDone) {
      let el = document.getElementById("evolution-overlay");
      if (!el) {
        el = document.createElement("div");
        el.id = "evolution-overlay";
        el.className = "evolution-overlay";
        (document.getElementById("app") || document.body).appendChild(el);
      }

      const oldName = mon.name;
      const isShiny = (mon.shinyTier || 0) > 0;
      const oldSprite = getSpriteUrl(mon.id, isShiny);
      const newSprite = getSpriteUrl(nextSp.id, isShiny);
      const durationMs = 4200;
      const startAt = Date.now();

      this._evoState = { phase: "running", mon, nextSp, onDone, timer: null, swapTimer: null };
      el.style.display = "flex";
      el.innerHTML = `
        <div class="evo-title">✦ ¡${oldName.toUpperCase()} ESTÁ EVOLUCIONANDO!</div>
        <div class="evo-stage">
          <img id="evo-sprite-img" class="evo-sprite is-evolving" src="${oldSprite}" alt="${oldName}" />
        </div>
        <div class="evo-progress-track"><div id="evo-progress-fill" class="evo-progress-fill"></div></div>
        <div class="evo-msg" id="evo-msg-text">¿Qué? ¡${oldName} está cambiando!</div>
        <div class="evo-hint">Pulsa [ESC] para cancelar la evolución</div>
        <button class="px-btn sm crimson" id="evo-cancel-btn" onclick="game.cancelEvolution()">CANCELAR [ESC]</button>
      `;

      let showNew = false;
      this._evoState.swapTimer = setInterval(() => {
        if (!this._evoState || this._evoState.phase !== "running") return;
        const img = document.getElementById("evo-sprite-img");
        const fill = document.getElementById("evo-progress-fill");
        const pct = Math.min(100, ((Date.now() - startAt) / durationMs) * 100);
        if (fill) fill.style.width = pct + "%";
        showNew = !showNew;
        if (img && pct > 35) img.src = showNew ? newSprite : oldSprite;
      }, 220);

      this._evoState.timer = setTimeout(() => {
        this._completeEvolution();
      }, durationMs);
    }

    cancelEvolution() {
      const st = this._evoState;
      if (!st || st.phase !== "running") return;
      clearTimeout(st.timer);
      clearInterval(st.swapTimer);
      st.phase = "done";
      st.mon._evoCancelledAtLevel = st.mon.level;

      const img = document.getElementById("evo-sprite-img");
      const msg = document.getElementById("evo-msg-text");
      const btn = document.getElementById("evo-cancel-btn");
      if (img) { img.classList.remove("is-evolving"); img.src = getSpriteUrl(st.mon.id, (st.mon.shinyTier || 0) > 0); }
      if (msg) msg.textContent = `¿Eh? ¡${st.mon.name} dejó de evolucionar!`;
      if (btn) { btn.textContent = "CONTINUAR [ENTER]"; btn.className = "px-btn sm primary"; btn.onclick = () => this.finishEvolutionOverlay(); }
      this._beep(260, 0.12);
    }

    _completeEvolution() {
      const st = this._evoState;
      if (!st || st.phase !== "running") return;
      clearTimeout(st.timer);
      clearInterval(st.swapTimer);
      st.phase = "done";

      const { mon, nextSp } = st;
      const oldName = mon.name;
      const prevMax = mon.maxHp;

      mon.id = nextSp.id;
      mon.name = nextSp.name;
      mon.types = [...nextSp.types];
      mon.bst = nextSp.bst;
      mon.evolvesTo = nextSp.evolvesTo || null;
      mon.evolveLevel = nextSp.evolveLevel || null;

      const newStats = computeStats(mon, mon.level, mon.ivs, mon.nature, mon.shinyTier, this.run.relics);
      mon.stats = newStats;
      mon.maxHp = newStats.maxHp;
      mon.hp = Math.min(mon.maxHp, mon.hp + Math.max(0, mon.maxHp - prevMax));

      if (!this.meta.unlocked[nextSp.id]) {
        this.meta.unlocked[nextSp.id] = {
          catches: 1, candies: 0, shinyTier: mon.shinyTier || 0,
          nature: mon.nature, passiveUnlocked: false, eggUnlocked: false,
          costReduced: 0, ivs: { ...mon.ivs }
        };
        this._saveMeta();
      }

      const active = this._getActivePlayer();
      const enemy = this.run.enemyParty ? this.run.enemyParty[this.run.enemyIdx] : null;
      if (active === mon) this.renderer.setBattleSprites(active, enemy);
      updateBattleHUD(this.run, enemy, active, id => !!this.meta.unlocked[id]);

      const img = document.getElementById("evo-sprite-img");
      const msg = document.getElementById("evo-msg-text");
      const fill = document.getElementById("evo-progress-fill");
      const btn = document.getElementById("evo-cancel-btn");
      if (fill) fill.style.width = "100%";
      if (img) { img.classList.remove("is-evolving"); img.classList.add("is-done"); img.src = getSpriteUrl(nextSp.id, (mon.shinyTier || 0) > 0); }
      if (msg) msg.textContent = `¡Enhorabuena! ¡${oldName} evolucionó a ${nextSp.name}!`;
      if (btn) { btn.textContent = "CONTINUAR [ENTER]"; btn.className = "px-btn sm primary"; btn.onclick = () => this.finishEvolutionOverlay(); }
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this._beep(f, 0.09), i * 95));
    }

    finishEvolutionOverlay() {
      const st = this._evoState;
      const el = document.getElementById("evolution-overlay");
      if (el) el.style.display = "none";
      this._evoState = null;
      if (st && st.onDone) st.onDone();
    }

    _getKbContext() {
      const evoEl = document.getElementById("evolution-overlay");
      if (evoEl && evoEl.style.display === "flex") return "evolution";

      const sumEl = document.getElementById("pokemon-summary-overlay");
      if (sumEl && sumEl.style.display === "flex") return "summary";

      const pactEl = document.getElementById("party-action-menu");
      if (pactEl && pactEl.style.display === "flex") return "party_action";

      const partyEl = document.getElementById("party-screen-overlay");
      if (partyEl && partyEl.style.display === "flex") return "party";

      if (document.getElementById("screen-run")?.classList.contains("active")) {
        const overlay = document.getElementById("arena-overlay");
        if (overlay && overlay.style.display === "flex") return "overlay";
        return "console";
      }
      if (document.getElementById("screen-title")?.classList.contains("active")) return "title";
      if (document.getElementById("screen-hub")?.classList.contains("active")) return "hub";
      if (document.getElementById("screen-tcg")?.classList.contains("active")) return "tcg";
      return null;
    }

    _refreshKbFocus() {
      document.querySelectorAll(".kb-focus").forEach(el => el.classList.remove("kb-focus"));
      const ctx = this._getKbContext();
      if (ctx === "party_action") {
        const btns = Array.from(document.querySelectorAll("#party-action-menu .party-action-btn:not(:disabled)"));
        if (!btns.length) return;
        this._partyActionIdx = Math.max(0, Math.min(btns.length - 1, this._partyActionIdx || 0));
        btns[this._partyActionIdx].classList.add("kb-focus");
      } else if (ctx === "party") {
        const slots = Array.from(document.querySelectorAll("#party-screen-overlay .hgss-slot:not(.empty)"));
        if (!slots.length) return;
        this._partyKbIdx = Math.max(0, Math.min(slots.length - 1, this._partyKbIdx || 0));
        slots[this._partyKbIdx].classList.add("kb-focus");
      } else if (ctx === "overlay") {
        const items = Array.from(document.querySelectorAll("#arena-overlay .reward-card:not(.sold), #arena-overlay button:not(:disabled)"));
        if (!items.length) return;
        this._overlayKbIdx = Math.max(0, Math.min(items.length - 1, this._overlayKbIdx || 0));
        items[this._overlayKbIdx].classList.add("kb-focus");
      } else if (ctx === "console") {
        const btns = Array.from(document.querySelectorAll("#console-actions button:not(:disabled)"));
        if (!btns.length) return;
        this._consoleKbIdx = Math.max(0, Math.min(btns.length - 1, this._consoleKbIdx || 0));
        btns[this._consoleKbIdx].classList.add("kb-focus");
      } else if (ctx === "title") {
        const btns = Array.from(document.querySelectorAll("#screen-title .title-menu-item:not(:disabled)"));
        if (!btns.length) return;
        this._titleKbIdx = Math.max(0, Math.min(btns.length - 1, this._titleKbIdx || 0));
        btns[this._titleKbIdx].classList.add("kb-focus");
      }
    }

    handleKeyDown(e) {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const key = e.key;
      const ctx = this._getKbContext();
      if (!ctx) return;

      const isNav = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Enter", "Escape", "i", "I"].includes(key);
      if (isNav) e.preventDefault();

      if (ctx === "evolution") {
        if (key === "Escape" && this._evoState?.phase === "running") { this.cancelEvolution(); return; }
        if ((key === " " || key === "Enter") && this._evoState?.phase === "done") { this.finishEvolutionOverlay(); return; }
        return;
      }

      if (ctx === "summary") {
        const order = ["stats", "ivs", "moves"];
        const cur = order.indexOf(this._summaryState?.tab || "stats");
        if (key === "Escape") { this.closePokemonSummary(); return; }
        if (key === "i" || key === "I") { this.switchPokemonSummaryTab("ivs"); return; }
        if (key === "ArrowRight") { this.switchPokemonSummaryTab(order[(cur + 1) % order.length]); return; }
        if (key === "ArrowLeft") { this.switchPokemonSummaryTab(order[(cur - 1 + order.length) % order.length]); return; }
        if (key === " " || key === "Enter") {
          this.switchPokemonSummaryTab(order[(cur + 1) % order.length]);
        }
        return;
      }

      if (ctx === "party_action") {
        const btns = Array.from(document.querySelectorAll("#party-action-menu .party-action-btn:not(:disabled)"));
        if (key === "Escape") { this.closePartyActionMenu(); return; }
        if (!btns.length) return;
        if (key === "ArrowDown" || key === "ArrowRight") this._partyActionIdx = ((this._partyActionIdx || 0) + 1) % btns.length;
        if (key === "ArrowUp" || key === "ArrowLeft") this._partyActionIdx = ((this._partyActionIdx || 0) - 1 + btns.length) % btns.length;
        if (key === " " || key === "Enter") { btns[this._partyActionIdx || 0].click(); return; }
        this._refreshKbFocus();
        return;
      }

      if (ctx === "party") {
        const slots = Array.from(document.querySelectorAll("#party-screen-overlay .hgss-slot:not(.empty)"));
        if (key === "Escape") {
          if (!this._partyForced || this._activeItemPick) this.closePartyMenu();
          return;
        }
        if (!slots.length) return;
        const n = slots.length;
        let idx = this._partyKbIdx || 0;
        if (key === "ArrowRight") idx = (idx + 1) % n;
        if (key === "ArrowLeft") idx = (idx - 1 + n) % n;
        if (key === "ArrowDown") idx = Math.min(n - 1, idx + 2);
        if (key === "ArrowUp") idx = Math.max(0, idx - 2);
        if (key === " " || key === "Enter") { slots[idx].click(); return; }
        this._partyKbIdx = idx;
        this._refreshKbFocus();
        return;
      }

      if (ctx === "overlay") {
        const items = Array.from(document.querySelectorAll("#arena-overlay .reward-card:not(.sold), #arena-overlay button:not(:disabled)"));
        if (key === "Escape") {
          if (this.sceneMode === "shop") this._finishSpecialRoom();
          return;
        }
        if (!items.length) return;
        let idx = this._overlayKbIdx || 0;
        if (key === "ArrowRight" || key === "ArrowDown") idx = (idx + 1) % items.length;
        if (key === "ArrowLeft" || key === "ArrowUp") idx = (idx - 1 + items.length) % items.length;
        if (key === " " || key === "Enter") { items[idx].click(); return; }
        this._overlayKbIdx = idx;
        this._refreshKbFocus();
        return;
      }

      if (ctx === "console") {
        if (key === "Escape") { this._showMainCommands(); return; }
        const btns = Array.from(document.querySelectorAll("#console-actions button:not(:disabled)"));
        if (!btns.length) return;
        let idx = this._consoleKbIdx || 0;
        if (key === "ArrowRight") idx = (idx + 1) % btns.length;
        if (key === "ArrowLeft") idx = (idx - 1 + btns.length) % btns.length;
        if (key === "ArrowDown") idx = (idx + 2) % btns.length;
        if (key === "ArrowUp") idx = (idx - 2 + btns.length) % btns.length;
        if (key === " " || key === "Enter") { btns[idx].click(); return; }
        this._consoleKbIdx = idx;
        this._refreshKbFocus();
        return;
      }

      if (ctx === "title") {
        const btns = Array.from(document.querySelectorAll("#screen-title .title-menu-item:not(:disabled)"));
        if (!btns.length) return;
        let idx = this._titleKbIdx || 0;
        if (key === "ArrowDown" || key === "ArrowRight") idx = (idx + 1) % btns.length;
        if (key === "ArrowUp" || key === "ArrowLeft") idx = (idx - 1 + btns.length) % btns.length;
        if (key === " " || key === "Enter") { btns[idx].click(); return; }
        this._titleKbIdx = idx;
        this._refreshKbFocus();
        return;
      }

      if (ctx === "tcg" && (key === " " || key === "Enter")) {
        if (this.tcgPhase === "cut") { this.completePackCut(); return; }
        if (this.tcgPhase === "reveal" && this.currentTcgCard) {
          if (!this.currentTcgCard.flipped) this.flipCurrentTcgCard();
          else this.finishTcgPack();
          return;
        }
      }

      if ((ctx === "hub" || ctx === "tcg") && key === "Escape") {
        this.goTitle();
      }
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    window.game = new PokeAbyssGame();
    window.addEventListener("keydown", e => window.game.handleKeyDown(e));
  });

  // Escala proporcional exacta centrada en el viewport (sin position:fixed ni recortes)
  function applyFixedStageScale() {
    const app = document.getElementById("app");
    if (!app) return;
    app.style.transform = "none";
    const baseW = Math.max(968, app.offsetWidth || 968);
    const baseH = Math.max(720, app.offsetHeight || 720);
    const availW = Math.max(100, window.innerWidth - 12);
    const availH = Math.max(100, window.innerHeight - 12);
    const scale = Math.min(availW / baseW, availH / baseH);
    app.style.transformOrigin = "center center";
    app.style.transform = `scale(${scale.toFixed(4)})`;
  }
  window.addEventListener("resize", applyFixedStageScale);
  window.addEventListener("DOMContentLoaded", () => {
    applyFixedStageScale();
    setTimeout(applyFixedStageScale, 150);
  });
  window.addEventListener("load", applyFixedStageScale);

})(window.PokeAbyss);
