window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const { ITEMS, RELICS, BIOMES } = ns.Catalog;
  const { getTypeEffectiveness } = ns.BattleMath;

  // Puntuación de emparejamiento (docs/enemy-ai.md: getMatchupScore)
  function getMatchupScore(candidate, target) {
    let atkScore = 1;
    (candidate.moves || []).forEach(m => {
      if (m.power > 0) {
        const eff = getTypeEffectiveness(m.type, target.types);
        const stab = (candidate.types || []).includes(m.type) ? 1.5 : 1;
        atkScore = Math.max(atkScore, eff * stab);
      }
    });
    let defPenalty = 1;
    (target.types || []).forEach(t => {
      defPenalty = Math.max(defPenalty, getTypeEffectiveness(t, candidate.types));
    });
    const hpRatio = Math.max(0.1, candidate.hp / Math.max(1, candidate.maxHp));
    return (atkScore + (2 / Math.max(0.5, defPenalty))) * hpRatio;
  }

  function chooseEnemyAction(enemyParty, activeIdx, playerMon, invertTypes = false) {
    const active = enemyParty[activeIdx];
    const currentScore = getMatchupScore(active, playerMon);

    // Evaluar cambio táctico si hay otro miembro vivo con mucha mejor ventaja
    if (enemyParty.length > 1 && currentScore < 1.6 && Math.random() < 0.65) {
      let bestIdx = -1;
      let bestScore = currentScore * 1.45;
      enemyParty.forEach((mon, idx) => {
        if (idx !== activeIdx && mon.hp > 0) {
          const sc = getMatchupScore(mon, playerMon);
          if (sc > bestScore) {
            bestScore = sc;
            bestIdx = idx;
          }
        }
      });
      if (bestIdx !== -1) {
        return { type: "switch", switchIndex: bestIdx };
      }
    }

    // Elegir el movimiento con mayor puntuación esperada
    const usable = (active.moves || []).filter(m => m.pp > 0);
    if (usable.length === 0) {
      return {
        type: "move",
        move: { name: "Forcejeo", type: "Normal", cat: "physical", power: 50, acc: 100, pp: 99, maxPp: 99, recoil: 0.25 }
      };
    }

    let bestMove = usable[0];
    let bestVal = -1;
    usable.forEach(m => {
      let score = m.power || 40;
      if (m.power > 0) {
        const eff = getTypeEffectiveness(m.type, playerMon.types, invertTypes);
        const stab = (active.types || []).includes(m.type) ? 1.5 : 1;
        score = m.power * eff * stab;
      } else if (m.effect && !playerMon.status) {
        score = 65;
      } else if (m.selfBoost) {
        score = 60;
      }
      score *= (0.85 + Math.random() * 0.3);
      if (score > bestVal) {
        bestVal = score;
        bestMove = m;
      }
    });

    return { type: "move", move: bestMove };
  }

  function getLuckInfo(team) {
    const pts = (team || []).reduce((acc, m) => acc + (m.shinyTier || 0), 0);
    let rank = "D";
    if (pts >= 14) rank = "SSS";
    else if (pts >= 11) rank = "SS";
    else if (pts >= 9) rank = "S";
    else if (pts >= 7) rank = "A";
    else if (pts >= 5) rank = "B";
    else if (pts >= 2) rank = "C";
    return { points: pts, rank, upgradeChance: Math.min(0.55, 0.05 + pts * 0.035) };
  }

  // Pesos dinámicos estilo init-modifier-pools.ts de PokéRogue
  function rollRewardChoices(runState, count = 3) {
    const team = runState.team || [];
    const injuredCount = team.filter(m => m.hp > 0 && m.hp < m.maxHp * 0.65).length;
    const faintedCount = team.filter(m => m.hp <= 0).length;
    const hasEvolvable = team.some(m => m.evolvesTo && m.level >= 16);
    const luck = getLuckInfo(team);

    const tierOrder = ["comun", "raro", "epico", "rogue", "maestro"];
    const baseWeights = { comun: 54, raro: 28, epico: 12, rogue: 4.5, maestro: 1.5 };

    const pickTier = () => {
      const r = Math.random() * 100;
      let acc = 0;
      let chosenIdx = 0;
      for (let i = 0; i < tierOrder.length; i++) {
        acc += baseWeights[tierOrder[i]];
        if (r <= acc) { chosenIdx = i; break; }
      }
      // Mejora de rareza por Suerte (Shinies)
      let upgraded = false;
      if (chosenIdx < tierOrder.length - 1 && Math.random() < luck.upgradeChance) {
        chosenIdx++;
        upgraded = true;
      }
      return { tier: tierOrder[chosenIdx], upgraded };
    };

    const chosen = [];
    const usedIds = new Set();
    let guard = 0;
    while (chosen.length < count && guard < 60) {
      guard++;
      const { tier, upgraded } = pickTier();
      const pool = ITEMS.filter(it => it.tier === tier && !usedIds.has(it.id));
      if (pool.length === 0) continue;

      const weighted = pool.map(it => {
        let w = 10;
        if (it.kind === "heal" && injuredCount > 0) w += injuredCount * 14;
        if (it.kind === "revive" && faintedCount > 0) w += faintedCount * 22;
        if (it.kind === "evolve") w = hasEvolvable ? 88 : 0;
        if (it.kind === "pack") w = Math.random() < 0.12 ? 2 : 0; // Sobres muy raros
        return { item: it, w };
      }).filter(x => x.w > 0);

      if (weighted.length === 0) continue;
      const sumW = weighted.reduce((a, b) => a + b.w, 0);
      let roll = Math.random() * sumW;
      let picked = weighted[0].item;
      for (const entry of weighted) {
        roll -= entry.w;
        if (roll <= 0) { picked = entry.item; break; }
      }
      usedIds.add(picked.id);
      chosen.push({ ...picked, upgradedByLuck: upgraded });
    }
    return chosen;
  }

  // Generación procedural por semilla de 3 puertas entre salas
  function generateThreeDoors(runState, combatOnly = false) {
    const floor = runState.floor;
    const doors = [];

    // Puerta 1: Combate Salvaje (el cambio de bioma ocurre tras la sala especial post-piso 10)
    doors.push({
      id: "wild",
      title: "Sendero Salvaje",
      hint: "Captura y experiencia",
      style: "forest",
      biome: runState.biome
    });

    // Puerta 2: Combate Entrenador Élite o Sala Shiny
    if (Math.random() < 0.22) {
      doors.push({
        id: "shiny_room",
        title: "Portal Destellante",
        hint: "Alta chance Shiny",
        style: "shiny",
        biome: runState.biome
      });
    } else {
      doors.push({
        id: "trainer",
        title: "Arena de Guardia",
        hint: "Más oro y botín",
        style: "trainer",
        biome: runState.biome
      });
    }

    // Puerta 3: Evento Especial (solo si no acabamos de salir de una sala especial en este piso)
    if (combatOnly || runState.visitedSpecialFloor === floor) {
      doors.push({
        id: "anomaly",
        title: "Grieta Distorsionada",
        hint: "Desafío élite + Reliquia",
        style: "anomaly",
        biome: BIOMES.find(b => b.id === "abismo") || runState.biome
      });
    } else {
      const canShop = (floor - (runState.lastShopFloor || -10)) >= 4 && Math.random() < 0.35;
      if (canShop) {
        doors.push({
          id: "shop",
          title: "Puesto del Mercader",
          hint: "Compra objetos y IVs",
          style: "shop",
          biome: runState.biome
        });
      } else if (floor % 5 === 0 || Math.random() < 0.36) {
        doors.push({
          id: "camp",
          title: "Hoguera de Ruta",
          hint: "Cura 100% o entrena",
          style: "camp",
          biome: runState.biome
        });
      } else if (Math.random() < 0.55) {
        doors.push({
          id: "shrine",
          title: "Santuario Rúnico",
          hint: "Pasiva, Shiny o Mov.",
          style: "shrine",
          biome: runState.biome
        });
      } else {
        doors.push({
          id: "anomaly",
          title: "Grieta Distorsionada",
          hint: "Jefe secreto + Reliquia",
          style: "anomaly",
          biome: BIOMES.find(b => b.id === "abismo") || runState.biome
        });
      }
    }

    return doors;
  }

  // 3 puertas de bioma al completar un bloque de 10 pisos + sala especial
  function generateNextBiomeDoors(runState) {
    const floor = runState.floor;
    const pool = BIOMES.filter(b =>
      (floor >= 100 || !b.endgameOnly) && (!runState.biome || b.id !== runState.biome.id)
    );
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const picks = shuffled.slice(0, 3);
    return picks.map(b => ({
      id: "wild",
      title: `Bioma: ${b.name}`,
      hint: "Siguiente tramo (10 pisos)",
      style: "forest",
      biome: b
    }));
  }

  ns.AIRewards = {
    getMatchupScore,
    chooseEnemyAction,
    getLuckInfo,
    rollRewardChoices,
    generateThreeDoors,
    generateNextBiomeDoors,
    RELICS
  };
})(window.PokeAbyss);
