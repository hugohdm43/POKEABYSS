window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const { TYPE_CHART, NATURES } = ns.Catalog;

  const STAGE_MULTS = {
    "-6": 2 / 8, "-5": 2 / 7, "-4": 2 / 6, "-3": 2 / 5, "-2": 2 / 4, "-1": 2 / 3,
    "0": 1,
    "1": 3 / 2, "2": 4 / 2, "3": 5 / 2, "4": 6 / 2, "5": 7 / 2, "6": 8 / 2
  };

  function getNatureMultiplier(natureName, statKey) {
    const nat = NATURES.find(n => n.name === natureName);
    if (!nat) return 1.0;
    if (nat.up === statKey) return 1.1;
    if (nat.down === statKey) return 0.9;
    return 1.0;
  }

  function computeStats(species, level, ivs, natureName, shinyTier = 0, relics = []) {
    const base = Math.max(45, Math.floor((species.bst || 320) / 6));
    const iv = ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 };
    const shinyBonus = relics.includes("prisma_fortuna") && shinyTier > 0 ? 1 + 0.05 * shinyTier : 1;
    const evioliteBonus = relics.includes("piedra_eterna") && species.evolvesTo ? 1.25 : 1;

    const maxHp = Math.floor(((2 * base + iv.hp) * level) / 100) + level + 10;
    const calcOther = (key, extraMult = 1) => {
      const raw = Math.floor(((2 * base + (iv[key] || 15)) * level) / 100) + 5;
      return Math.max(4, Math.floor(raw * getNatureMultiplier(natureName, key) * shinyBonus * extraMult));
    };

    return {
      maxHp,
      atk: calcOther("atk", evioliteBonus),
      def: calcOther("def", evioliteBonus),
      spa: calcOther("spa", evioliteBonus),
      spd: calcOther("spd", evioliteBonus),
      spe: calcOther("spe", 1)
    };
  }

  function getEffectiveStat(mon, statKey) {
    const baseVal = mon.stats[statKey] || 10;
    const stage = Math.max(-6, Math.min(6, (mon.stages && mon.stages[statKey]) || 0));
    let val = Math.floor(baseVal * (STAGE_MULTS[String(stage)] || 1));
    if (statKey === "atk" && mon.status === "brn") val = Math.floor(val * 0.5);
    if (statKey === "spe" && mon.status === "par") val = Math.floor(val * 0.5);
    return Math.max(1, val);
  }

  function getTypeEffectiveness(moveType, defTypes, invertChart = false) {
    let mult = 1;
    const row = TYPE_CHART[moveType] || {};
    (defTypes || ["Normal"]).forEach(dt => {
      const m = row[dt] !== undefined ? row[dt] : 1;
      mult *= m;
    });
    if (invertChart) {
      if (mult === 0 || mult < 1) return 2;
      if (mult > 1) return 0.5;
    }
    return mult;
  }

  // Escudos de Jefe (src/utils/damage.ts: calculateBossSegmentDamage de PokéRogue)
  function applyBossSegmentCap(rawDmg, currentHp, maxHp, segments = 1) {
    if (!segments || segments <= 1) return rawDmg;
    const segHp = maxHp / segments;
    const segIdx = Math.ceil(currentHp / segHp) - 1;
    if (segIdx <= 0) return rawDmg;
    const threshold = Math.round(segHp * segIdx);
    const remainingInSeg = currentHp - threshold;
    const leftover = rawDmg - remainingInSeg;
    if (leftover <= 0) return rawDmg;
    // Si el daño sobrante cubre al menos 1 segmento extra, permite romper segmentos proporcionales sin perder el rango 1x–2x
    const bypassed = Math.min(Math.floor(leftover / segHp), segIdx);
    const capped = Math.max(1, Math.floor(currentHp - threshold + segHp * bypassed));
    return Math.min(rawDmg, capped);
  }

  function calculateDamage(attacker, defender, move, context = {}) {
    if (move.cat === "status" || !move.power) {
      return { damage: 0, effectiveness: 1, crit: false };
    }

    const atkKey = move.cat === "physical" ? "atk" : "spa";
    const defKey = move.cat === "physical" ? "def" : "spd";
    const crit = Math.random() < 0.0417; // Gen 7+: 1/24

    // Crítico oficial: ignora bajadas de ataque del atacante y subidas de defensa del defensor
    const rawAtkStage = (attacker.stages && attacker.stages[atkKey]) || 0;
    const rawDefStage = (defender.stages && defender.stages[defKey]) || 0;
    const effAtkStage = crit && rawAtkStage < 0 ? 0 : Math.max(-6, Math.min(6, rawAtkStage));
    const effDefStage = crit && rawDefStage > 0 ? 0 : Math.max(-6, Math.min(6, rawDefStage));

    let atkStat = Math.max(1, Math.floor((attacker.stats[atkKey] || 10) * (STAGE_MULTS[String(effAtkStage)] || 1)));
    const defStat = Math.max(1, Math.floor((defender.stats[defKey] || 10) * (STAGE_MULTS[String(effDefStage)] || 1)));

    const stab = (attacker.types || []).includes(move.type) ? 1.5 : 1.0;
    let eff = getTypeEffectiveness(move.type, defender.types, !!context.invertTypes);

    const relics = context.relics || [];
    if (relics.includes("fragmento_vacio")) {
      if (context.attackerIsPlayer && eff > 1) eff *= 1.25;
      if (!context.attackerIsPlayer && eff > 0 && eff < 1) eff = 1.0;
    }

    if (eff === 0) return { damage: 0, effectiveness: 0, crit: false };

    let itemMult = 1.0;
    const held = attacker.heldItems || [];
    if (held.includes("life_orb")) itemMult *= 1.3;
    if (stab > 1 && held.includes("type_boost")) {
      const count = held.filter(h => h === "type_boost").length;
      itemMult *= 1 + 0.2 * count;
    }
    if (context.attackerIsPlayer && relics.includes("estandarte_esp") && context.partyTypes) {
      const sameTypeCount = context.partyTypes.filter(t => t === move.type).length;
      if (sameTypeCount >= 3) itemMult *= 1.2;
    }

    // Aura Oscura de Yveltal / Barrera Prismática
    if (defender.bossAura === "prism_barrier") itemMult *= 0.8;

    // Fórmula oficial Gen 5–9 con truncamientos en cada paso
    const levelTerm = Math.floor((2 * attacker.level) / 5 + 2);
    let finalDmg = Math.floor(Math.floor((levelTerm * move.power * atkStat) / Math.max(1, defStat)) / 50) + 2;
    if (crit) finalDmg = Math.floor(finalDmg * 1.5);
    const roll = 85 + Math.floor(Math.random() * 16); // Entero 85..100
    finalDmg = Math.floor((finalDmg * roll) / 100);
    finalDmg = Math.floor(finalDmg * stab);
    finalDmg = Math.floor(finalDmg * eff);
    if (move.cat === "physical" && attacker.status === "brn") {
      finalDmg = Math.floor(finalDmg * 0.5);
    }
    finalDmg = Math.max(1, Math.floor(finalDmg * itemMult));

    // Lente Múltiple (golpea 2 veces, el segundo al 35%)
    const multiLensCount = held.filter(h => h === "multi_lens").length;
    if (multiLensCount > 0) {
      finalDmg = Math.floor(finalDmg * (1 + 0.35 * Math.min(2, multiLensCount)));
    }

    // Aplicar límite por segmentos de escudo si el defensor es Jefe
    if (defender.bossSegments && defender.bossSegments > 1) {
      finalDmg = applyBossSegmentCap(finalDmg, defender.hp, defender.maxHp, defender.bossSegments);
    }

    // Banda Focus (probabilidad de aguantar a 1 PS si estaba lleno)
    if (finalDmg >= defender.hp && defender.hp === defender.maxHp) {
      const focusCount = (defender.heldItems || []).filter(h => h === "focus_band").length;
      if (focusCount > 0 && Math.random() < 0.15 * focusCount) {
        finalDmg = defender.hp - 1;
      }
    }

    return { damage: finalDmg, effectiveness: eff, crit };
  }

  // Fórmula de Captura equilibrada (escala bien con PS restantes, estado, BST y tipo de Ball)
  function getCaptureChance(enemy, ballType, dexUnlockedCount = 27) {
    const ballMultMap = { pokeball: 1.0, greatball: 1.75, ultraball: 2.5, rogueball: 3.5, masterball: -1 };
    const ballMult = ballMultMap[ballType] ?? 1.0;
    if (ballMult === -1) return 1.0;

    const baseRate = enemy.isBoss ? 45 : Math.max(60, 255 - Math.floor((enemy.bst || 320) * 0.28));
    const statusMult = (enemy.status === "slp" || enemy.status === "frz") ? 2.5
      : (enemy.status ? 1.5 : 1.0);
    const maxHp = Math.max(1, enemy.maxHp || 1);
    const curHp = Math.max(0, enemy.hp || 0);
    const hpFactor = (3 * maxHp - 2 * curHp) / (3 * maxHp);

    // Ratio directo: de ~20-40% con Poké Ball a PS llenos hasta 100% con PS bajos / estado / Ultra o Rogue Ball
    const modCatchRate = Math.min(255, Math.max(1, Math.round(hpFactor * baseRate * ballMult * statusMult)));
    if (modCatchRate >= 255) return 1.0;

    const shakeProb = Math.min(1, 1 / Math.pow(255 / modCatchRate, 0.1875));
    const dexMult = dexUnlockedCount > 600 ? 2 : (dexUnlockedCount > 200 ? 1 : 0.75);
    const critChance = Math.min(0.5, (dexMult * modCatchRate) / 512);
    const fullProb = critChance * shakeProb + (1 - critChance) * Math.pow(shakeProb, 3);
    return Math.max(0.05, Math.min(0.99, fullProb));
  }

  function computePokeRogueCapture(enemy, ballType, dexUnlockedCount = 27) {
    if (ballType === "masterball") return { caught: true, shakes: 3, critical: true, chancePct: 100 };

    const chance = getCaptureChance(enemy, ballType, dexUnlockedCount);
    const roll = Math.random();
    const caught = roll < chance;
    const isCritical = caught && Math.random() < Math.min(0.35, chance * 0.35);
    const shakes = caught ? 3 : Math.min(2, Math.floor((roll / Math.max(0.01, 1 - chance)) * 3));
    return { caught, shakes, critical: isCritical, chancePct: Math.round(chance * 100) };
  }

  ns.BattleMath = {
    getNatureMultiplier,
    computeStats,
    getEffectiveStat,
    getTypeEffectiveness,
    applyBossSegmentCap,
    calculateDamage,
    getCaptureChance,
    computePokeRogueCapture
  };
})(window.PokeAbyss);
