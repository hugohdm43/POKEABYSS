/* ============================================================================
   POKÉABYSS — BUNDLE ÚNICO CONSOLIDADO (game.js)
   Agrupa los 9 módulos originales en orden de dependencia.
   Compatible con file:// y GitHub Pages sin servidor ni empaquetador.
   ============================================================================ */


/* ----------------------------------------------------------------------------
   [CATÁLOGO, BIOMAS, OBJETOS, MOVIMIENTOS Y EVOLUCIONES]  (origen: catalog.js)
   ---------------------------------------------------------------------------- */
window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const TYPE_COLORS = {
    Normal: "#9ca3af", Fuego: "#ef4444", Agua: "#3b82f6", Planta: "#22c55e",
    Eléctrico: "#eab308", Hielo: "#38bdf8", Lucha: "#ea580c", Veneno: "#a855f7",
    Tierra: "#ca8a04", Volador: "#818cf8", Psíquico: "#ec4899", Bicho: "#84cc16",
    Roca: "#a16207", Fantasma: "#6366f1", Dragón: "#4f46e5", Siniestro: "#475569",
    Acero: "#94a3b8", Hada: "#f472b6"
  };

  const TYPE_EN_TO_ES = {
    normal: "Normal", fire: "Fuego", water: "Agua", grass: "Planta",
    electric: "Eléctrico", ice: "Hielo", fighting: "Lucha", poison: "Veneno",
    ground: "Tierra", flying: "Volador", psychic: "Psíquico", bug: "Bicho",
    rock: "Roca", ghost: "Fantasma", dragon: "Dragón", dark: "Siniestro",
    steel: "Acero", fairy: "Hada"
  };

  // Tabla completa de 18 tipos (atacante -> defensor -> multiplicador)
  const TYPE_CHART = {
    Normal: { Roca: 0.5, Fantasma: 0, Acero: 0.5 },
    Fuego: { Fuego: 0.5, Agua: 0.5, Planta: 2, Hielo: 2, Bicho: 2, Roca: 0.5, Dragón: 0.5, Acero: 2 },
    Agua: { Fuego: 2, Agua: 0.5, Planta: 0.5, Tierra: 2, Roca: 2, Dragón: 0.5 },
    Planta: { Fuego: 0.5, Agua: 2, Planta: 0.5, Veneno: 0.5, Tierra: 2, Volador: 0.5, Bicho: 0.5, Roca: 2, Dragón: 0.5, Acero: 0.5 },
    Eléctrico: { Agua: 2, Planta: 0.5, Eléctrico: 0.5, Tierra: 0, Volador: 2, Dragón: 0.5 },
    Hielo: { Fuego: 0.5, Agua: 0.5, Planta: 2, Hielo: 0.5, Tierra: 2, Volador: 2, Dragón: 2, Acero: 0.5 },
    Lucha: { Normal: 2, Hielo: 2, Veneno: 0.5, Volador: 0.5, Psíquico: 0.5, Bicho: 0.5, Roca: 2, Fantasma: 0, Siniestro: 2, Acero: 2, Hada: 0.5 },
    Veneno: { Planta: 2, Veneno: 0.5, Tierra: 0.5, Roca: 0.5, Fantasma: 0.5, Acero: 0, Hada: 2 },
    Tierra: { Fuego: 2, Planta: 0.5, Eléctrico: 2, Veneno: 2, Volador: 0, Bicho: 0.5, Roca: 2, Acero: 2 },
    Volador: { Planta: 2, Eléctrico: 0.5, Lucha: 2, Bicho: 2, Roca: 0.5, Acero: 0.5 },
    Psíquico: { Lucha: 2, Veneno: 2, Psíquico: 0.5, Siniestro: 0, Acero: 0.5 },
    Bicho: { Fuego: 0.5, Planta: 2, Lucha: 0.5, Veneno: 0.5, Volador: 0.5, Psíquico: 2, Fantasma: 0.5, Siniestro: 2, Acero: 0.5, Hada: 0.5 },
    Roca: { Fuego: 2, Hielo: 2, Lucha: 0.5, Tierra: 0.5, Volador: 2, Bicho: 2, Acero: 0.5 },
    Fantasma: { Normal: 0, Psíquico: 2, Fantasma: 2, Siniestro: 0.5 },
    Dragón: { Dragón: 2, Acero: 0.5, Hada: 0 },
    Siniestro: { Lucha: 0.5, Psíquico: 2, Fantasma: 2, Siniestro: 0.5, Hada: 0.5 },
    Acero: { Fuego: 0.5, Agua: 0.5, Eléctrico: 0.5, Hielo: 2, Roca: 2, Acero: 0.5, Hada: 2 },
    Hada: { Fuego: 0.5, Lucha: 2, Veneno: 0.5, Dragón: 2, Siniestro: 2, Acero: 0.5 }
  };

  // 25 Naturalezas reales de PokéRogue
  const NATURES = [
    { name: "Fuerte", up: null, down: null },
    { name: "Huraña", up: "atk", down: "def" },
    { name: "Firme", up: "atk", down: "spa" },
    { name: "Pícara", up: "atk", down: "spd" },
    { name: "Audaz", up: "atk", down: "spe" },
    { name: "Osada", up: "def", down: "atk" },
    { name: "Dócil", up: null, down: null },
    { name: "Agitada", up: "def", down: "spa" },
    { name: "Floja", up: "def", down: "spd" },
    { name: "Plácida", up: "def", down: "spe" },
    { name: "Modesta", up: "spa", down: "atk" },
    { name: "Afable", up: "spa", down: "def" },
    { name: "Tímida", up: null, down: null },
    { name: "Alocada", up: "spa", down: "spd" },
    { name: "Mansa", up: "spa", down: "spe" },
    { name: "Serena", up: "spd", down: "atk" },
    { name: "Amable", up: "spd", down: "def" },
    { name: "Cauta", up: "spd", down: "spa" },
    { name: "Rara", up: null, down: null },
    { name: "Grosera", up: "spd", down: "spe" },
    { name: "Miedosa", up: "spe", down: "atk" },
    { name: "Activa", up: "spe", down: "def" },
    { name: "Alegre", up: "spe", down: "spa" },
    { name: "Ingenua", up: "spe", down: "spd" },
    { name: "Seria", up: null, down: null }
  ];

  const STAT_SHORT_LABELS = { hp: "PS", atk: "ATQ", def: "DEF", spa: "AT.E", spd: "DF.E", spe: "VEL" };

  function getNatureInfo(name) {
    return NATURES.find(n => n.name === name) || null;
  }

  function formatNaturePlain(name) {
    const nat = getNatureInfo(name);
    if (nat && nat.up && nat.down) {
      return `${nat.name} (+${STAT_SHORT_LABELS[nat.up]} / -${STAT_SHORT_LABELS[nat.down]})`;
    }
    return `${nat ? nat.name : (name || "Neutra")} (Neutra)`;
  }

  function formatNatureHtml(name) {
    const nat = getNatureInfo(name);
    if (nat && nat.up && nat.down) {
      return `${nat.name} <span class="nat-hint">(<span class="nat-up">+${STAT_SHORT_LABELS[nat.up]}</span> <span class="nat-down">-${STAT_SHORT_LABELS[nat.down]}</span>)</span>`;
    }
    return `${nat ? nat.name : (name || "Neutra")} <span class="nat-hint nat-neutral">(Neutra)</span>`;
  }

  // 32 Biomas (28 abiertos desde Piso 1 + 4 Endgame Piso 101+)
  const BIOMES = [
    // Superficie (biomes_1.png — 16:9 outpainted, recortadas a 2.40:1)
    { id: "bosque", name: "Bosque", group: "Superficie", sheet: "biomes_1.png", col: 0, row: 0, types: ["Planta", "Bicho"], weather: null, sky: "#183324", ground: "#2d5a3c", enemyAnchor: { x: 576, footY: 256, size: 176 }, playerAnchor: { x: 386, footY: 432, size: 196 } },
    { id: "pradera", name: "Pradera", group: "Superficie", sheet: "biomes_1.png", col: 1, row: 0, types: ["Normal", "Volador"], weather: null, sky: "#264653", ground: "#4c7c44", enemyAnchor: { x: 595, footY: 252, size: 176 }, playerAnchor: { x: 408, footY: 432, size: 196 } },
    { id: "hierba_alta", name: "Hierba Alta", group: "Superficie", sheet: "biomes_1.png", col: 2, row: 0, types: ["Planta", "Normal"], weather: null, sky: "#1f4037", ground: "#3b7a57", enemyAnchor: { x: 595, footY: 252, size: 176 }, playerAnchor: { x: 400, footY: 436, size: 196 } },
    { id: "playa", name: "Playa", group: "Superficie", sheet: "biomes_1.png", col: 3, row: 0, types: ["Agua", "Tierra"], weather: "sun", sky: "#1d4ed8", ground: "#d97706", enemyAnchor: { x: 576, footY: 252, size: 176 }, playerAnchor: { x: 392, footY: 439, size: 196 } },
    { id: "lago", name: "Lago", group: "Superficie", sheet: "biomes_1.png", col: 0, row: 1, types: ["Agua", "Planta"], weather: "rain", sky: "#1e3a8a", ground: "#2563eb", enemyAnchor: { x: 605, footY: 257, size: 176 }, playerAnchor: { x: 400, footY: 436, size: 196 } },
    { id: "rio", name: "Río", group: "Superficie", sheet: "biomes_1.png", col: 1, row: 1, types: ["Agua", "Bicho"], weather: null, sky: "#1d4ed8", ground: "#3b82f6", enemyAnchor: { x: 595, footY: 257, size: 176 }, playerAnchor: { x: 392, footY: 436, size: 196 } },
    { id: "prado_florido", name: "Prado Florido", group: "Superficie", sheet: "biomes_1.png", col: 2, row: 1, types: ["Hada", "Planta"], weather: null, sky: "#4c1d95", ground: "#16a34a", enemyAnchor: { x: 605, footY: 252, size: 176 }, playerAnchor: { x: 400, footY: 436, size: 196 } },
    { id: "pueblo", name: "Pueblo", group: "Superficie", sheet: "biomes_1.png", col: 3, row: 1, types: ["Normal", "Eléctrico"], weather: null, sky: "#334155", ground: "#64748b", enemyAnchor: { x: 605, footY: 252, size: 176 }, playerAnchor: { x: 412, footY: 450, size: 196 } },
    // Terreno Hostil (biomes_2.png)
    { id: "cueva", name: "Cueva", group: "Hostil", sheet: "biomes_2.png", col: 0, row: 0, types: ["Roca", "Tierra"], weather: null, sky: "#1e1b2e", ground: "#44403c", enemyAnchor: { x: 586, footY: 246, size: 176 }, playerAnchor: { x: 392, footY: 439, size: 196 } },
    { id: "montana", name: "Montaña", group: "Hostil", sheet: "biomes_2.png", col: 1, row: 0, types: ["Roca", "Volador"], weather: "sand", sky: "#374151", ground: "#78716c", enemyAnchor: { x: 614, footY: 252, size: 176 }, playerAnchor: { x: 400, footY: 436, size: 196 } },
    { id: "desierto", name: "Desierto", group: "Hostil", sheet: "biomes_2.png", col: 2, row: 0, types: ["Tierra", "Fuego"], weather: "sand", sky: "#78350f", ground: "#d97706", enemyAnchor: { x: 605, footY: 257, size: 176 }, playerAnchor: { x: 400, footY: 436, size: 196 } },
    { id: "pantano", name: "Pantano", group: "Hostil", sheet: "biomes_2.png", col: 3, row: 0, types: ["Veneno", "Agua"], weather: "rain", sky: "#2e1065", ground: "#3f6212", enemyAnchor: { x: 614, footY: 257, size: 176 }, playerAnchor: { x: 400, footY: 436, size: 196 } },
    { id: "jungla", name: "Jungla", group: "Hostil", sheet: "biomes_2.png", col: 0, row: 1, types: ["Planta", "Veneno"], weather: "rain", sky: "#14532d", ground: "#166534", enemyAnchor: { x: 634, footY: 257, size: 176 }, playerAnchor: { x: 410, footY: 439, size: 196 } },
    { id: "mar_abierto", name: "Mar Abierto", group: "Hostil", sheet: "biomes_2.png", col: 1, row: 1, types: ["Agua", "Dragón"], weather: "rain", sky: "#0f172a", ground: "#1d4ed8", enemyAnchor: { x: 585, footY: 233, size: 176 }, playerAnchor: { x: 380, footY: 387, size: 196 } },
    { id: "bosque_nevado", name: "Bosque Nevado", group: "Hostil", sheet: "biomes_2.png", col: 2, row: 1, types: ["Hielo", "Planta"], weather: "hail", sky: "#1e293b", ground: "#cbd5e1", enemyAnchor: { x: 600, footY: 247, size: 176 }, playerAnchor: { x: 395, footY: 407, size: 196 } },
    { id: "tierras_baldias", name: "Tierras Baldías", group: "Hostil", sheet: "biomes_2.png", col: 3, row: 1, types: ["Siniestro", "Tierra"], weather: "sand", sky: "#27272a", ground: "#52525b", enemyAnchor: { x: 613, footY: 253, size: 176 }, playerAnchor: { x: 403, footY: 420, size: 196 } },
    // Civilización y Ruinas (biomes_3.png — hoja corregida)
    { id: "metropolis", name: "Metrópolis", group: "Civilización", sheet: "biomes_3.png", col: 0, row: 0, types: ["Acero", "Eléctrico"], weather: null, sky: "#0f172a", ground: "#334155", enemyAnchor: { x: 591, footY: 277, size: 176 }, playerAnchor: { x: 405, footY: 443, size: 196 } },
    { id: "suburbios", name: "Suburbios", group: "Civilización", sheet: "biomes_3.png", col: 1, row: 0, types: ["Siniestro", "Veneno"], weather: null, sky: "#18181b", ground: "#3f3f46", enemyAnchor: { x: 596, footY: 270, size: 176 }, playerAnchor: { x: 406, footY: 429, size: 196 } },
    { id: "central_electrica", name: "Central Eléctrica", group: "Civilización", sheet: "biomes_3.png", col: 2, row: 0, types: ["Eléctrico", "Acero"], weather: null, sky: "#1e1b4b", ground: "#ca8a04", enemyAnchor: { x: 590, footY: 277, size: 176 }, playerAnchor: { x: 406, footY: 443, size: 196 } },
    { id: "fabrica", name: "Fábrica", group: "Civilización", sheet: "biomes_3.png", col: 3, row: 0, types: ["Acero", "Fuego"], weather: null, sky: "#1c1917", ground: "#57534e", enemyAnchor: { x: 596, footY: 270, size: 176 }, playerAnchor: { x: 406, footY: 443, size: 196 } },
    { id: "dojo", name: "Dojo", group: "Civilización", sheet: "biomes_3.png", col: 0, row: 1, types: ["Lucha", "Psíquico"], weather: null, sky: "#450a0a", ground: "#991b1b", enemyAnchor: { x: 607, footY: 277, size: 176 }, playerAnchor: { x: 401, footY: 429, size: 196 } },
    { id: "templo", name: "Templo", group: "Civilización", sheet: "biomes_3.png", col: 1, row: 1, types: ["Psíquico", "Roca"], weather: null, sky: "#311042", ground: "#7e22ce", enemyAnchor: { x: 595, footY: 277, size: 176 }, playerAnchor: { x: 406, footY: 436, size: 196 } },
    { id: "ruinas_antiguas", name: "Ruinas Antiguas", group: "Civilización", sheet: "biomes_3.png", col: 2, row: 1, types: ["Roca", "Psíquico"], weather: "sand", sky: "#292524", ground: "#78716c", enemyAnchor: { x: 601, footY: 270, size: 176 }, playerAnchor: { x: 401, footY: 422, size: 196 } },
    { id: "cementerio", name: "Cementerio", group: "Civilización", sheet: "biomes_3.png", col: 3, row: 1, types: ["Fantasma", "Siniestro"], weather: null, sky: "#111827", ground: "#374151", enemyAnchor: { x: 595, footY: 270, size: 176 }, playerAnchor: { x: 407, footY: 429, size: 196 } },
    // Abismo y Anomalía (biomes_4.png — hoja corregida)
    { id: "volcan", name: "Volcán", group: "Abismo", sheet: "biomes_4.png", col: 0, row: 0, types: ["Fuego", "Roca"], weather: "sun", sky: "#450a0a", ground: "#b91c1c", enemyAnchor: { x: 592, footY: 207, size: 176 }, playerAnchor: { x: 393, footY: 413, size: 196 } },
    { id: "cueva_helada", name: "Cueva Helada", group: "Abismo", sheet: "biomes_4.png", col: 1, row: 0, types: ["Hielo", "Agua"], weather: "hail", sky: "#0c4a6e", ground: "#38bdf8", enemyAnchor: { x: 601, footY: 227, size: 176 }, playerAnchor: { x: 399, footY: 393, size: 196 } },
    { id: "lecho_marino", name: "Lecho Marino", group: "Abismo", sheet: "biomes_4.png", col: 2, row: 0, types: ["Agua", "Roca"], weather: "rain", sky: "#082f49", ground: "#0369a1", enemyAnchor: { x: 606, footY: 213, size: 176 }, playerAnchor: { x: 409, footY: 413, size: 196 } },
    { id: "cueva_hadas", name: "Cueva de Hadas", group: "Abismo", sheet: "biomes_4.png", col: 3, row: 0, types: ["Hada", "Psíquico"], weather: null, sky: "#4a044e", ground: "#c026d3", enemyAnchor: { x: 592, footY: 207, size: 176 }, playerAnchor: { x: 399, footY: 400, size: 196 } },
    { id: "laboratorio", name: "Laboratorio", group: "Endgame", endgameOnly: true, sheet: "biomes_4.png", col: 0, row: 1, types: ["Psíquico", "Acero"], weather: null, sky: "#0f172a", ground: "#0ea5e9", enemyAnchor: { x: 602, footY: 263, size: 176 }, playerAnchor: { x: 406, footY: 450, size: 196 } },
    { id: "abismo", name: "Abismo", group: "Endgame", endgameOnly: true, sheet: "biomes_4.png", col: 1, row: 1, types: ["Siniestro", "Fantasma"], weather: null, sky: "#090712", ground: "#4c1d95", enemyAnchor: { x: 596, footY: 167, size: 176 }, playerAnchor: { x: 394, footY: 380, size: 196 } },
    { id: "espacio", name: "Espacio Exterior", group: "Endgame", endgameOnly: true, sheet: "biomes_4.png", col: 2, row: 1, types: ["Dragón", "Psíquico"], weather: null, sky: "#030712", ground: "#312e81", enemyAnchor: { x: 591, footY: 180, size: 176 }, playerAnchor: { x: 394, footY: 387, size: 196 } },
    { id: "nucleo_cristalino", name: "Núcleo Cristalino", group: "Endgame", endgameOnly: true, sheet: "biomes_4.png", col: 3, row: 1, types: ["Hada", "Dragón"], weather: null, sky: "#1e1b4b", ground: "#ec4899", enemyAnchor: { x: 597, footY: 200, size: 176 }, playerAnchor: { x: 398, footY: 400, size: 196 } }
  ];

  // Sprites oficiales de PokeAPI para objetos
  const ITEM_SPRITE_BASE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/";

  const ITEMS = [
    // TIER 1: COMÚN
    { id: "pokeball_x5", name: "Poké Ball x5", tier: "comun", price: 240, kind: "ball", ballType: "pokeball", qty: 5, sprite: ITEM_SPRITE_BASE + "poke-ball.png", desc: "5 Poké Balls estándar (x1.0)." },
    { id: "potion", name: "Poción", tier: "comun", price: 150, kind: "heal", bagKey: "potion", healPct: 0.25, sprite: ITEM_SPRITE_BASE + "potion.png", desc: "Restaura 25% PS a un Pokémon." },
    { id: "superpotion", name: "Superpoción", tier: "comun", price: 280, kind: "heal", bagKey: "superpotion", healPct: 0.50, sprite: ITEM_SPRITE_BASE + "super-potion.png", desc: "Restaura 50% PS a un Pokémon." },
    { id: "ether", name: "Éter", tier: "comun", price: 230, kind: "pp", bagKey: "ether", ppAmt: 10, sprite: ITEM_SPRITE_BASE + "ether.png", desc: "Restaura 10 PP a todos los ataques." },
    { id: "revive", name: "Revivir", tier: "comun", price: 420, kind: "revive", bagKey: "revive", healPct: 0.50, sprite: ITEM_SPRITE_BASE + "revive.png", desc: "Revive a un aliado con 50% PS." },
    { id: "fullheal", name: "Cura Total", tier: "comun", price: 220, kind: "status", bagKey: "fullheal", sprite: ITEM_SPRITE_BASE + "full-heal.png", desc: "Cura problemas de estado del equipo." },
    { id: "x_attack", name: "Ataque X", tier: "comun", price: 260, kind: "bag_item", bagKey: "x_attack", qty: 1, sprite: ITEM_SPRITE_BASE + "x-attack.png", desc: "Mochila: +2 Atq/At.Esp en combate." },
    { id: "x_defense", name: "Defensa X", tier: "comun", price: 260, kind: "bag_item", bagKey: "x_defense", qty: 1, sprite: ITEM_SPRITE_BASE + "x-defense.png", desc: "Mochila: +2 Def/Def.Esp en combate." },
    { id: "x_speed", name: "Velocidad X", tier: "comun", price: 260, kind: "bag_item", bagKey: "x_speed", qty: 1, sprite: ITEM_SPRITE_BASE + "x-speed.png", desc: "Mochila: +2 Velocidad en combate." },
    { id: "sitrus_berry", name: "Baya Zidra", tier: "comun", price: 210, kind: "held", heldId: "sitrus_berry", maxStack: null, sprite: ITEM_SPRITE_BASE + "sitrus-berry.png", desc: "Equipable: cura 25% PS al bajar del 50%." },
    { id: "lum_berry", name: "Baya Ziuela", tier: "comun", price: 230, kind: "held", heldId: "lum_berry", maxStack: null, sprite: ITEM_SPRITE_BASE + "lum-berry.png", desc: "Equipable: cura cualquier estado alterado." },
    { id: "iron_ball", name: "Bola Férrea", tier: "comun", price: 320, kind: "held", heldId: "iron_ball", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "iron-ball.png", desc: "Equipable (máx. 2): Vel x0.5 y anula inmunidad a Tierra." },
    { id: "nugget", name: "Pepita", tier: "comun", price: 0, kind: "money", moneyBase: 320, moneyPerFloor: 18, sprite: ITEM_SPRITE_BASE + "nugget.png", desc: "Oro instantáneo (escala con el piso)." },

    // TIER 2: RARO
    { id: "greatball_x3", name: "Super Ball x3", tier: "raro", price: 400, kind: "ball", ballType: "greatball", qty: 3, sprite: ITEM_SPRITE_BASE + "great-ball.png", desc: "3 Super Balls (ratio x1.5)." },
    { id: "hyperpotion", name: "Hiperpoción", tier: "raro", price: 480, kind: "heal", bagKey: "hyperpotion", healPct: 0.75, sprite: ITEM_SPRITE_BASE + "hyper-potion.png", desc: "Restaura 75% PS a un Pokémon." },
    { id: "elixir", name: "Elixir", tier: "raro", price: 460, kind: "pp", bagKey: "elixir", ppAmt: 99, sprite: ITEM_SPRITE_BASE + "elixir.png", desc: "Restaura todos los PP de un Pokémon." },
    { id: "wide_lens", name: "Lupa", tier: "raro", price: 540, kind: "held", heldId: "wide_lens", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "wide-lens.png", desc: "Equipable (máx. 2): +10% precisión por copia." },
    { id: "shell_bell", name: "Campana Concha", tier: "raro", price: 620, kind: "held", heldId: "shell_bell", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "shell-bell.png", desc: "Equipable (máx. 2): recupera 1/8 del daño infligido." },
    { id: "rocky_helmet", name: "Casco Dentado", tier: "raro", price: 600, kind: "held", heldId: "rocky_helmet", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "rocky-helmet.png", desc: "Equipable (máx. 2): daña 1/6 PS ante golpes físicos." },
    { id: "metronome", name: "Metrónomo", tier: "raro", price: 620, kind: "held", heldId: "metronome", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "metronome.png", desc: "Equipable (máx. 2): +20% daño al repetir movimiento (hasta +100%)." },
    { id: "muscle_band", name: "Cinta Fuerte", tier: "raro", price: 580, kind: "held", heldId: "muscle_band", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "muscle-band.png", desc: "Equipable (máx. 2): +10% potencia en ataques físicos." },
    { id: "wise_glasses", name: "Gafas Especiales", tier: "raro", price: 580, kind: "held", heldId: "wise_glasses", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "wise-glasses.png", desc: "Equipable (máx. 2): +10% potencia en ataques especiales." },
    { id: "flame_orb", name: "Llamasfera", tier: "raro", price: 560, kind: "held", heldId: "flame_orb", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "flame-orb.png", desc: "Equipable (máx. 2): quema al portador al fin del turno (Agallas)." },
    { id: "toxic_orb", name: "Toxisfera", tier: "raro", price: 560, kind: "held", heldId: "toxic_orb", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "toxic-orb.png", desc: "Equipable (máx. 2): envenena gravemente al fin del turno." },
    { id: "bright_powder", name: "Polvo Brillo", tier: "raro", price: 580, kind: "held", heldId: "bright_powder", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "bright-powder.png", desc: "Equipable (máx. 2): -10% precisión a los ataques recibidos." },
    { id: "air_balloon", name: "Globo Helio", tier: "raro", price: 590, kind: "held", heldId: "air_balloon", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "air-balloon.png", desc: "Equipable (máx. 2): inmune a Tierra hasta recibir daño directo." },
    { id: "black_sludge", name: "Lodo Negro", tier: "raro", price: 640, kind: "held", heldId: "black_sludge", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "black-sludge.png", desc: "Equipable (máx. 2): cura 1/16 PS a Veneno; daña 1/8 a otros." },
    { id: "big_root", name: "Raíz Grande", tier: "raro", price: 580, kind: "held", heldId: "big_root", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "big-root.png", desc: "Equipable (máx. 2): +30% curación en ataques de drenaje." },
    { id: "protective_pads", name: "Paracontacto", tier: "raro", price: 550, kind: "held", heldId: "protective_pads", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "protective-pads.png", desc: "Equipable (máx. 2): evita daño de contacto como Casco Dentado." },
    { id: "quick_claw", name: "Garra Rápida", tier: "raro", price: 620, kind: "held", heldId: "quick_claw", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "quick-claw.png", desc: "Equipable (máx. 2): +20% prob. de atacar primero." },
    { id: "white_herb", name: "Hierba Blanca", tier: "raro", price: 600, kind: "held", heldId: "white_herb", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "white-herb.png", desc: "Equipable (máx. 2): anula bajadas de estadísticas (1 uso)." },
    { id: "protein", name: "Proteína / Calcio", tier: "raro", price: 550, kind: "vitamin", stats: ["atk", "spa"], evAmt: 32, sprite: ITEM_SPRITE_BASE + "protein.png", desc: "+32 EV en Ataque y At.Esp (máx. 252/510)." },
    { id: "iron", name: "Hierro / Zinc", tier: "raro", price: 550, kind: "vitamin", stats: ["def", "spd"], evAmt: 32, sprite: ITEM_SPRITE_BASE + "iron.png", desc: "+32 EV en Defensa y Def.Esp (máx. 252/510)." },
    { id: "carbos", name: "Carburante", tier: "raro", price: 520, kind: "vitamin", stats: ["spe"], evAmt: 32, sprite: ITEM_SPRITE_BASE + "carbos.png", desc: "+32 EV en Velocidad (máx. 252/510)." },
    { id: "big_nugget", name: "Maxipepita", tier: "raro", price: 0, kind: "money", moneyBase: 700, moneyPerFloor: 32, sprite: ITEM_SPRITE_BASE + "big-nugget.png", desc: "Gran botín de oro (escala con el piso)." },
    { id: "tcg_basic", name: "Sobre del Abismo", tier: "raro", price: 780, kind: "pack", packTier: "basic", sprite: ITEM_SPRITE_BASE + "premier-ball.png", desc: "Añade 1 Sobre TCG Negro a tu cuenta." },

    // TIER 3: ÉPICO
    { id: "ultraball_x3", name: "Ultra Ball x3", tier: "epico", price: 750, kind: "ball", ballType: "ultraball", qty: 3, sprite: ITEM_SPRITE_BASE + "ultra-ball.png", desc: "3 Ultra Balls (ratio x2.0)." },
    { id: "maxpotion", name: "Poción Máxima", tier: "epico", price: 780, kind: "heal", bagKey: "maxpotion", healPct: 1.0, sprite: ITEM_SPRITE_BASE + "max-potion.png", desc: "Restaura el 100% de PS." },
    { id: "maxrevive", name: "Revivir Máximo", tier: "epico", price: 920, kind: "revive", bagKey: "maxrevive", healPct: 1.0, sprite: ITEM_SPRITE_BASE + "max-revive.png", desc: "Revive a un aliado con 100% PS." },
    { id: "rarecandy", name: "Caramelo Raro", tier: "epico", price: 700, kind: "candy", lvlAmt: 1, sprite: ITEM_SPRITE_BASE + "rare-candy.png", desc: "+1 Nivel a un Pokémon del equipo." },
    { id: "silver_cap", name: "Chapa Plateada", tier: "epico", price: 1100, kind: "iv_cap", capMode: "single", sprite: ITEM_SPRITE_BASE + "bottle-cap.png", desc: "Sube un IV a 31 en la run y en el Hub." },
    { id: "life_orb", name: "Vidasfera", tier: "epico", price: 950, kind: "held", heldId: "life_orb", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "life-orb.png", desc: "Equipable (máx. 2): +30% daño por 10% PS al atacar." },
    { id: "scope_lens", name: "Periscopio", tier: "epico", price: 880, kind: "held", heldId: "scope_lens", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "scope-lens.png", desc: "Equipable (máx. 2): +1 etapa de golpe crítico." },
    { id: "choice_band", name: "Cinta Elegida", tier: "epico", price: 980, kind: "held", heldId: "choice_band", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "choice-band.png", desc: "Equipable (máx. 2): +35% potencia en ataques físicos." },
    { id: "choice_specs", name: "Gafas Elegidas", tier: "epico", price: 980, kind: "held", heldId: "choice_specs", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "choice-specs.png", desc: "Equipable (máx. 2): +35% potencia en ataques especiales." },
    { id: "choice_scarf", name: "Pañuelo Elegido", tier: "epico", price: 980, kind: "held", heldId: "choice_scarf", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "choice-scarf.png", desc: "Equipable (máx. 2): +35% Velocidad por copia." },
    { id: "expert_belt", name: "Cinta Experto", tier: "epico", price: 860, kind: "held", heldId: "expert_belt", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "expert-belt.png", desc: "Equipable (máx. 2): +20% daño supereficaz por copia." },
    { id: "eviolite", name: "Mineral Evol", tier: "epico", price: 920, kind: "held", heldId: "eviolite", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "eviolite.png", desc: "Equipable (máx. 2): +40% Def y Def.Esp si puede evolucionar." },
    { id: "weakness_policy", name: "Seguro Debilidad", tier: "epico", price: 940, kind: "held", heldId: "weakness_policy", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "weakness-policy.png", desc: "Equipable (máx. 2): +2 Atq/+2 At.Esp tras golpe supereficaz (1 uso)." },
    { id: "covert_cloak", name: "Capa Furtiva", tier: "epico", price: 840, kind: "held", heldId: "covert_cloak", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "covert-cloak.png", desc: "Equipable (máx. 2): bloquea efectos secundarios rivales." },
    { id: "assault_vest", name: "Chaleco Asalto", tier: "epico", price: 960, kind: "held", heldId: "assault_vest", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "assault-vest.png", desc: "Equipable (máx. 2): +40% Def.Esp, impide mov. de estado." },
    { id: "red_card", name: "Tarjeta Roja", tier: "epico", price: 820, kind: "held", heldId: "red_card", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "red-card.png", desc: "Equipable (máx. 2): fuerza cambio rival al recibir daño (1 uso)." },
    { id: "lucky_egg", name: "Huevo Suerte", tier: "epico", price: 860, kind: "held", heldId: "lucky_egg", maxStack: 3, sprite: ITEM_SPRITE_BASE + "lucky-egg.png", desc: "Equipable (máx. 3): +30% EXP ganada por copia." },
    { id: "amulet_coin", name: "Amuleto Moneda", tier: "epico", price: 900, kind: "relic", relicId: "amulet_coin", sprite: ITEM_SPRITE_BASE + "amulet-coin.png", desc: "Reliquia: +25% dinero tras combatir (acum.)." },

    // TIER 4: ROGUE
    { id: "rogueball_x3", name: "Rogue Ball x3", tier: "rogue", price: 1180, kind: "ball", ballType: "rogueball", qty: 3, sprite: ITEM_SPRITE_BASE + "luxury-ball.png", desc: "3 Rogue Balls (ratio x3.0)." },
    { id: "leftovers", name: "Restos", tier: "rogue", price: 1150, kind: "held", heldId: "leftovers", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "leftovers.png", desc: "Equipable (máx. 2): cura 1/16 PS cada turno por copia." },
    { id: "kings_rock", name: "Roca del Rey", tier: "rogue", price: 1100, kind: "held", heldId: "kings_rock", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "kings-rock.png", desc: "Equipable (máx. 2): +12% prob. de hacer retroceder." },
    { id: "focus_band", name: "Banda Focus", tier: "rogue", price: 1150, kind: "held", heldId: "focus_band", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "focus-band.png", desc: "Equipable (máx. 2): +15% prob. de resistir a 1 PS." },
    { id: "focus_sash", name: "Banda Aguante", tier: "rogue", price: 1120, kind: "held", heldId: "focus_sash", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "focus-sash.png", desc: "Equipable (máx. 2): al 100% PS aguanta golpe letal a 1 PS (1 uso)." },
    { id: "light_ball", name: "Bolaluminosa", tier: "rogue", price: 1050, kind: "held", heldId: "light_ball", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "light-ball.png", desc: "Equipable (máx. 2): Pikachu duplica Ataque y At.Esp." },
    { id: "rarecandy_xl", name: "Caramelo Tarro", tier: "rogue", price: 1380, kind: "candy_all", lvlAmt: 1, sprite: ITEM_SPRITE_BASE + "rare-candy.png", desc: "+1 Nivel a todo el equipo vivo." },
    { id: "tcg_elite", name: "Sobre Espectral", tier: "rogue", price: 1480, kind: "pack", packTier: "elite", sprite: ITEM_SPRITE_BASE + "cherish-ball.png", desc: "Añade 1 Sobre TCG Gris/Élite a tu cuenta." },

    // TIER 5: MAESTRO
    { id: "masterball", name: "Master Ball", tier: "maestro", price: 2450, kind: "ball", ballType: "masterball", qty: 1, sprite: ITEM_SPRITE_BASE + "master-ball.png", desc: "Captura garantizada al 100%." },
    { id: "gold_cap", name: "Chapa Dorada", tier: "maestro", price: 2350, kind: "iv_cap", capMode: "all", sprite: ITEM_SPRITE_BASE + "gold-bottle-cap.png", desc: "Sube los 6 IVs a 31 y los guarda en el Hub." },
    { id: "multi_lens", name: "Lente Múltiple", tier: "maestro", price: 2200, kind: "held", heldId: "multi_lens", maxStack: 2, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "zoom-lens.png", desc: "Equipable (máx. 2): golpea 2 veces (2º al 35%)." },
    { id: "black_hole", name: "Agujero Negro Mini", tier: "maestro", price: 2350, kind: "held", heldId: "black_hole", maxStack: 1, isCompetitive: true, sprite: ITEM_SPRITE_BASE + "dusk-stone.png", desc: "Equipable (máx. 1): 20% prob./turno de robar objeto rival (10% jefes)." },

    // POKÉ BALLS TÁCTICAS
    { id: "nestball_x3", name: "Nido Ball x3", tier: "comun", price: 340, kind: "ball", ballType: "nestball", qty: 3, sprite: ITEM_SPRITE_BASE + "nest-ball.png", desc: "3 Nido Balls (hasta x4.0 en Pokémon de nivel bajo)." },
    { id: "healball_x3", name: "Sana Ball x3", tier: "comun", price: 320, kind: "ball", ballType: "healball", qty: 3, sprite: ITEM_SPRITE_BASE + "heal-ball.png", desc: "3 Sana Balls (x1.2 y cura 100% PS/estado/PP al capturar)." },
    { id: "netball_x3", name: "Malla Ball x3", tier: "raro", price: 480, kind: "ball", ballType: "netball", qty: 3, sprite: ITEM_SPRITE_BASE + "net-ball.png", desc: "3 Malla Balls (x3.5 a Agua y Bicho)." },
    { id: "diveball_x3", name: "Buceo Ball x3", tier: "raro", price: 480, kind: "ball", ballType: "diveball", qty: 3, sprite: ITEM_SPRITE_BASE + "dive-ball.png", desc: "3 Buceo Balls (x3.5 en biomas de Agua o tipo Agua)." },
    { id: "repeatball_x3", name: "Acopio Ball x3", tier: "raro", price: 480, kind: "ball", ballType: "repeatball", qty: 3, sprite: ITEM_SPRITE_BASE + "repeat-ball.png", desc: "3 Acopio Balls (x3.5 si la especie ya está capturada)." },
    { id: "timerball_x3", name: "Turno Ball x3", tier: "raro", price: 520, kind: "ball", ballType: "timerball", qty: 3, sprite: ITEM_SPRITE_BASE + "timer-ball.png", desc: "3 Turno Balls (sube hasta x4.0 con los turnos)." },
    { id: "duskball_x3", name: "Ocaso Ball x3", tier: "raro", price: 500, kind: "ball", ballType: "duskball", qty: 3, sprite: ITEM_SPRITE_BASE + "dusk-ball.png", desc: "3 Ocaso Balls (x3.0 en cuevas, cementerios y abismo)." },
    { id: "quickball_x3", name: "Veloz Ball x3", tier: "epico", price: 740, kind: "ball", ballType: "quickball", qty: 3, sprite: ITEM_SPRITE_BASE + "quick-ball.png", desc: "3 Veloz Balls (x5.0 en el primer turno del combate)." }
  ];

  // 18 potenciadores oficiales por tipo (+20% solo a movimientos de SU tipo)
  const TYPE_BOOSTER_DEFS = [
    ["silk_scarf", "Pañuelo Seda", "Normal", "silk-scarf"],
    ["charcoal", "Carbón", "Fuego", "charcoal"],
    ["mystic_water", "Agua Mística", "Agua", "mystic-water"],
    ["miracle_seed", "Semilla Milagro", "Planta", "miracle-seed"],
    ["magnet", "Imán", "Eléctrico", "magnet"],
    ["never_melt_ice", "Antiderretir", "Hielo", "never-melt-ice"],
    ["black_belt", "Cinturón Negro", "Lucha", "black-belt"],
    ["poison_barb", "Flecha Venenosa", "Veneno", "poison-barb"],
    ["soft_sand", "Arena Fina", "Tierra", "soft-sand"],
    ["sharp_beak", "Pico Afilado", "Volador", "sharp-beak"],
    ["twisted_spoon", "Cuchara Torcida", "Psíquico", "twisted-spoon"],
    ["silver_powder", "Polvo Plata", "Bicho", "silver-powder"],
    ["hard_stone", "Piedra Dura", "Roca", "hard-stone"],
    ["spell_tag", "Hechizo", "Fantasma", "spell-tag"],
    ["dragon_fang", "Colmillo Dragón", "Dragón", "dragon-fang"],
    ["black_glasses", "Gafas de Sol", "Siniestro", "black-glasses"],
    ["metal_coat", "Revestimiento Metálico", "Acero", "metal-coat"],
    ["fairy_feather", "Pluma Feérica", "Hada", "fairy-feather"]
  ];
  const TYPE_BOOST_BY_HELD_ID = {};
  TYPE_BOOSTER_DEFS.forEach(([id, name, boostType, slug]) => {
    TYPE_BOOST_BY_HELD_ID[id] = boostType;
    ITEMS.push({
      id,
      name,
      tier: "raro",
      price: 540,
      kind: "held",
      heldId: id,
      maxStack: 2,
      boostType,
      isCompetitive: true,
      sprite: `${ITEM_SPRITE_BASE}${slug}.png`,
      desc: `Equipable (máx. 2): +20% potencia en ataques de tipo ${boostType}.`
    });
  });

  // Objetos evolutivos estrictos (solo aparecen y funcionan con el Pokémon que los necesita)
  const EVO_ITEM_DEFS = [
    ["fire-stone", "Piedra Fuego", "fire-stone"],
    ["water-stone", "Piedra Agua", "water-stone"],
    ["thunder-stone", "Piedra Trueno", "thunder-stone"],
    ["leaf-stone", "Piedra Hoja", "leaf-stone"],
    ["moon-stone", "Piedra Lunar", "moon-stone"],
    ["sun-stone", "Piedra Solar", "sun-stone"],
    ["shiny-stone", "Piedra Día", "shiny-stone"],
    ["dusk-stone", "Piedra Noche", "dusk-stone"],
    ["dawn-stone", "Piedra Alba", "dawn-stone"],
    ["ice-stone", "Piedra Hielo", "ice-stone"],
    ["linking-cord", "Cordón Unión", "oval-stone"],
    ["metal-coat", "Rev. Metálico (Evo)", "metal-coat"],
    ["kings-rock", "Roca del Rey (Evo)", "kings-rock"],
    ["dragon-scale", "Escama Dragón", "dragon-scale"],
    ["up-grade", "Mejora", "up-grade"],
    ["dubious-disc", "Disco Extraño", "dubious-disc"],
    ["protector", "Protector", "protector"],
    ["electirizer", "Electrizador", "electirizer"],
    ["magmarizer", "Magmatizador", "magmarizer"],
    ["reaper-cloth", "Tela Terrible", "reaper-cloth"],
    ["prism-scale", "Escama Bella", "prism-scale"],
    ["sachet", "Saquito Fragante", "sachet"],
    ["whipped-dream", "Dulce de Nata", "whipped-dream"],
    ["oval-stone", "Piedra Oval", "oval-stone"],
    ["razor-fang", "Colmillo Agudo", "razor-fang"],
    ["razor-claw", "Garra Afilada", "razor-claw"],
    ["cracked-pot", "Tetera Agrietada", "cracked-pot"],
    ["tart-apple", "Manzana Ácida", "tart-apple"],
    ["sweet-apple", "Manzana Dulce", "sweet-apple"]
  ];
  EVO_ITEM_DEFS.forEach(([evoItemId, name, spriteSlug]) => {
    ITEMS.push({
      id: `evo_${evoItemId.replace(/-/g, "_")}`,
      name,
      tier: "raro",
      price: 650,
      kind: "evolve",
      evoItemId,
      sprite: `${ITEM_SPRITE_BASE}${spriteSlug}.png`,
      desc: `Evolución específica: solo funciona en Pokémon que requieran ${name}.`
    });
  });

  // 21 Mentas (desbloquean permanentemente la naturaleza en el Pokémon base)
  const MINT_DEFS = [
    ["Huraña", "lonely"], ["Firme", "adamant"], ["Pícara", "naughty"], ["Audaz", "brave"],
    ["Osada", "bold"], ["Agitada", "impish"], ["Floja", "lax"], ["Plácida", "relaxed"],
    ["Modesta", "modest"], ["Afable", "mild"], ["Alocada", "rash"], ["Mansa", "quiet"],
    ["Serena", "calm"], ["Amable", "gentle"], ["Cauta", "careful"], ["Grosera", "sassy"],
    ["Miedosa", "timid"], ["Activa", "hasty"], ["Alegre", "jolly"], ["Ingenua", "naive"],
    ["Seria", "serious"]
  ];
  MINT_DEFS.forEach(([natName, slug]) => {
    ITEMS.push({
      id: `mint_${slug}`,
      name: `Menta ${natName}`,
      tier: "raro",
      price: 520,
      kind: "mint",
      mintNature: natName,
      sprite: `${ITEM_SPRITE_BASE}${slug}-mint.png`,
      desc: `Cambia y desbloquea ${formatNaturePlain(natName)} para siempre.`
    });
  });

  // 6 Pactos / Maldiciones (Santuario de Pacto)
  const PACTS = [
    { id: "avaricia", name: "Pacto de la Avaricia", icon: "🪙", boon: "+100% oro ganado y -25% precio en tienda", curse: "-15% PS máx. a todo tu equipo" },
    { id: "coleccionista", name: "Pacto del Coleccionista", icon: "🎒", boon: "+1 copia al límite maxStack de un objeto elegido", curse: "Los enemigos infligen +15% daño" },
    { id: "sangre", name: "Pacto de la Sangre", icon: "🩸", boon: "+25% Ataque y At.Esp a todo tu equipo", curse: "Tu Pokémon pierde 10% PS al final de cada turno" },
    { id: "vacio", name: "Pacto del Vacío", icon: "🕳", boon: "Obtienes 1 Reliquia Rogue o Maestro al instante", curse: "Los Guardianes de piso 10 tienen +1 escudo" },
    { id: "tiempo", name: "Pacto del Tiempo", icon: "⏳", boon: "+1 opción extra al elegir recompensas", curse: "Sin Descansar en el próximo Campamento" },
    { id: "destellante", name: "Pacto Destellante", icon: "✦", boon: "+1 tier Shiny temporal a tu equipo en esta run", curse: "+20% prob. de encuentros Élite" }
  ];

  // Jefes de Acto (reutilizando assets existentes)
  const ACT_BOSSES = {
    1: { act: 1, floor: 100, name: "Yveltal Abisal", img: "assets/boss_yveltal.png", biomeId: "abismo", color: "#ef4444" },
    2: { act: 2, floor: 200, name: "Ultra-Necrozma Eclipse", img: "assets/boss_necrozma.png", biomeId: "espacio", color: "#eab308" },
    3: { act: 3, floor: 300, name: "Anti-Arceus", img: "assets/boss_antiarceus.png", biomeId: "nucleo_cristalino", color: "#a855f7" }
  };

  // Historia oficial de PokéAbyss (textos literales)
  const STORY_DATA = {
    intro: [
      "El mundo Pokémon ha sido tragado por una grieta dimensional conocida como El Abismo. Un ser ancestral, Anti-Arceus, corrompió el tejido de la realidad y selló el descenso en tres grandes Actos.",
      "Cada Acto está custodiado por un Guardián del Sello: Yveltal Abisal, Ultra-Necrozma Eclipse y el propio Anti-Arceus en el Trono Inverso.",
      "Solo las Almas de los Pokémon —resonancias puras atrapadas en Cartas TCG— conservan su poder original y pueden romper los sellos.",
      "Desciende piso a piso, forja sinergias imposibles, domina tu Suerte Shiny y reclama la corona del Piso 300."
    ],
    actIntros: {
      1: "Acto 1 — El Sello de la Destrucción. El Abismo drena la vida de todo lo que cae. Derrota a Yveltal Abisal para abrir la grieta.",
      2: "Acto 2 — El Sello del Eclipse. Atrapado entre la luz pura y el vacío, Ultra-Necrozma custodia el paso hacia el corazón del Abismo.",
      3: "Acto 3 — El Trono Inverso. Anti-Arceus reescribe las leyes del combate. Rompe sus escudos y quiebra el ciclo eterno."
    },
    bossLines: {
      100: {
        name: "Yveltal Abisal",
        entry: "La sombra de Yveltal cubre el Abismo. ¡Ninguna curación está a salvo!",
        defeat: "El Sello de la Destrucción se ha quebrado. Una luz distorsionada se abre ante ti."
      },
      200: {
        name: "Ultra-Necrozma Eclipse",
        entry: "La luz y la oscuridad chocan en torno a Ultra-Necrozma. ¡Prepárate para el Eclipse!",
        defeat: "El Eclipse cede. El Trono Inverso te espera en lo más profundo."
      },
      300: {
        name: "Anti-Arceus",
        entry: "Soy el Arquitecto del Abismo. Tus reglas no significan nada aquí.",
        defeat: "Imposible... el ciclo ha sido roto."
      }
    },
    ending: "El Abismo se disuelve en destellos dorados y las Almas atrapadas recuperan su libertad. Has derrotado a Anti-Arceus, conquistado el Piso 300 y grabado tu nombre en la historia de PokéAbyss. Sin embargo, las grietas más lejanas siguen latiendo... El Modo Infinito ha sido desbloqueado."
  };

  function getHeldItemDef(heldId) {
    if (!heldId) return null;
    if (heldId === "type_boost") {
      return { id: "type_boost", heldId: "type_boost", name: "Potenciador (Legado)", price: 540, maxStack: 2, kind: "held" };
    }
    return ITEMS.find(i => i.kind === "held" && (i.heldId === heldId || i.id === heldId)) || null;
  }

  function getHeldItemDisplayName(heldId) {
    const def = getHeldItemDef(heldId);
    return def ? def.name : String(heldId || "Objeto");
  }

  function getHeldItemInfo(heldId) {
    if (!heldId) return null;
    if (heldId === "type_boost") {
      return {
        id: "type_boost",
        name: "Potenciador (Legado)",
        sprite: ITEM_SPRITE_BASE + "charcoal.png",
        desc: "+20% daño de tipo (legado).",
        tier: "raro",
        maxStack: 2
      };
    }
    const def = getHeldItemDef(heldId);
    if (!def) {
      return {
        id: heldId,
        name: String(heldId),
        sprite: "",
        desc: "",
        tier: "comun",
        maxStack: null
      };
    }
    return {
      id: def.heldId || def.id,
      name: def.name,
      sprite: def.sprite || "",
      desc: def.desc || "",
      tier: def.tier || "comun",
      maxStack: def.maxStack ?? null
    };
  }

  // Entrenadores con sprites de Pokémon Showdown y Rival local configurable
  const TRAINER_SPRITE_BASE = "https://play.pokemonshowdown.com/sprites/trainers/";
  const RIVAL_FLOORS = [25, 55, 95, 145, 195, 245, 295];

  const TRAINERS = {
    regular: [
      { id: "bugcatcher", name: "Cazabichos", spriteId: "bugcatcher", types: ["Bicho", "Planta"], intro: "¡Mis bichos te atraparán antes de que pestañees!" },
      { id: "lass", name: "Chica", spriteId: "lass", types: ["Normal", "Hada"], intro: "¡No subestimes la fuerza de mi equipo!" },
      { id: "youngster", name: "Joven", spriteId: "youngster", types: ["Normal", "Volador"], intro: "¡Mi equipo está en plena forma!" },
      { id: "swimmer", name: "Nadador", spriteId: "swimmer", types: ["Agua"], intro: "¡Las corrientes del Abismo no me detienen!" },
      { id: "fisherman", name: "Pescador", spriteId: "fisherman", types: ["Agua", "Tierra"], intro: "¡Acabo de pescar algo enorme para ti!" },
      { id: "hiker", name: "Montañero", spriteId: "hiker", types: ["Roca", "Tierra"], intro: "¡Sólidos como una roca, así somos nosotros!" },
      { id: "blackbelt", name: "Karateka", spriteId: "blackbelt", types: ["Lucha"], intro: "¡Entreno cada día entre estas sombras!" },
      { id: "psychic", name: "Médium", spriteId: "psychic", types: ["Psíquico", "Fantasma"], intro: "Ya he previsto tu próximo movimiento..." },
      { id: "hexmaniac", name: "Brujita", spriteId: "hexmaniac", types: ["Fantasma", "Siniestro", "Veneno"], intro: "Los espíritus susurran tu derrota..." },
      { id: "scientist", name: "Científico", spriteId: "scientist", types: ["Acero", "Eléctrico", "Psíquico"], intro: "¡Fascinante! Servirás como prueba de campo." },
      { id: "acetrainer", name: "Entrenador Guay", spriteId: "acetrainer", types: ["Fuego", "Dragón", "Eléctrico"], intro: "Solo los mejores llegan tan lejos." },
      { id: "beauty", name: "Bella", spriteId: "beauty", types: ["Hada", "Hielo", "Planta"], intro: "Elegancia y poder pueden ir de la mano." },
      { id: "burglar", name: "Ladrón", spriteId: "burglar", types: ["Fuego", "Siniestro", "Veneno"], intro: "¡O me das tu oro o lo tomo por la fuerza!" },
      { id: "skier", name: "Esquiadora", spriteId: "skier", types: ["Hielo", "Agua"], intro: "¡El frío paralizará tu estrategia!" }
    ],
    leader: {
      Normal:    { id: "whitney",  name: "Líder Blanca",     spriteId: "whitney",  type: "Normal",    aceIds: [241, 113, 143], intro: "¡No te fíes de lo adorables que parecen mis Pokémon!" },
      Fuego:     { id: "flannery", name: "Líder Candela",    spriteId: "flannery", type: "Fuego",     aceIds: [324, 59, 6],    intro: "¡Mi espíritu arde al rojo vivo!" },
      Agua:      { id: "misty",    name: "Líder Misty",      spriteId: "misty",    type: "Agua",      aceIds: [121, 130, 350], intro: "¡Te arrastrará una marea imparable!" },
      Planta:    { id: "erika",    name: "Líder Erika",      spriteId: "erika",    type: "Planta",    aceIds: [45, 3, 407],    intro: "La serenidad del bosque esconde espinas afiladas." },
      Eléctrico: { id: "volkner",  name: "Líder Lectro",     spriteId: "volkner",  type: "Eléctrico", aceIds: [466, 405, 135], intro: "¡Por fin un combate con verdadero voltaje!" },
      Hielo:     { id: "candice",  name: "Líder Inverna",    spriteId: "candice",  type: "Hielo",     aceIds: [478, 460, 131], intro: "¡El secreto está en la concentración glacial!" },
      Lucha:     { id: "maylene",  name: "Líder Brega",      spriteId: "maylene",  type: "Lucha",     aceIds: [448, 68, 214],  intro: "¡Demostraré todo lo que he entrenado!" },
      Veneno:    { id: "koga",     name: "Líder Koga",       spriteId: "koga",     type: "Veneno",    aceIds: [169, 94, 110],  intro: "¡Las sombras y el veneno sellarán tu destino!" },
      Tierra:    { id: "giovanni", name: "Líder Giovanni",   spriteId: "giovanni", type: "Tierra",    aceIds: [112, 34, 445],  intro: "El poder absoluto no entiende de piedad." },
      Volador:   { id: "winona",   name: "Líder Alana",      spriteId: "winona",   type: "Volador",   aceIds: [334, 227, 398], intro: "Dominaré los vientos del Abismo." },
      Psíquico:  { id: "sabrina",  name: "Líder Sabrina",    spriteId: "sabrina",  type: "Psíquico",  aceIds: [65, 282, 196],  intro: "Pude ver tu derrota antes de que entraras." },
      Bicho:     { id: "bugsy",    name: "Líder Antón",      spriteId: "bugsy",    type: "Bicho",     aceIds: [212, 123, 214], intro: "¡Mi investigación sobre los Bicho es insuperable!" },
      Roca:      { id: "brock",    name: "Líder Brock",      spriteId: "brock",    type: "Roca",      aceIds: [208, 76, 248],  intro: "¡Mi voluntad es tan firme como la piedra!" },
      Fantasma:  { id: "morty",    name: "Líder Morti",      spriteId: "morty",    type: "Fantasma",  aceIds: [94, 429, 477],  intro: "He entrenado para ver más allá de lo oculto." },
      Dragón:    { id: "clair",    name: "Líder Débora",     spriteId: "clair",    type: "Dragón",    aceIds: [230, 149, 445], intro: "¡Los dragones solo respetan a los más fuertes!" },
      Siniestro: { id: "grimsley", name: "Líder Aza",        spriteId: "grimsley", type: "Siniestro", aceIds: [625, 229, 197], intro: "La partida se decide en la última carta." },
      Acero:     { id: "jasmine",  name: "Líder Yasmina",    spriteId: "jasmine",  type: "Acero",     aceIds: [208, 212, 376], intro: "El acero más puro resiste cualquier embate." },
      Hada:      { id: "valerie",  name: "Líder Valeria",    spriteId: "valerie",  type: "Hada",      aceIds: [700, 282, 36],  intro: "Las hadas tejen ilusiones tan bellas como letales." }
    },
    elite: [
      { id: "cynthia", name: "Campeona Cintia", spriteId: "cynthia", aceIds: [445, 448, 350, 442], intro: "Los mitos del Abismo cobran vida ante ti." },
      { id: "steven",  name: "Campeón Máximo",  spriteId: "steven",  aceIds: [376, 306, 227, 348], intro: "Admiro tu determinación, pero no me contendré." },
      { id: "lance",   name: "Campeón Lance",   spriteId: "lance",   aceIds: [149, 130, 142, 6],   intro: "¡Siente la furia de los dragones legendarios!" },
      { id: "red",     name: "Leyenda Rojo",    spriteId: "red",     aceIds: [25, 6, 143, 3, 9],   intro: "..." },
      { id: "blue",    name: "Campeón Azul",    spriteId: "blue",    aceIds: [9, 65, 130, 59],     intro: "¡Aún me falta un combate para seguir siendo el número uno!" },
      { id: "n",       name: "Rey N",           spriteId: "n",       aceIds: [571, 635, 567, 448], intro: "Muéstrame la verdad que guía a tu equipo." }
    ],
    rival: {
      id: "rival",
      name: "Rival",
      title: "Rival",
      localSprite: "assets/trainer_rival.png",
      fallbackSpriteId: "blue",
      aceIds: [6, 9, 3, 94, 448],
      intro: "¡Al fin te alcanzo! Veamos cuánto has mejorado en el Abismo."
    }
  };

  function getTrainerSpriteUrl(trainer) {
    if (!trainer) return "";
    if (trainer.localSprite) return trainer.localSprite;
    if (trainer.spriteId) return TRAINER_SPRITE_BASE + trainer.spriteId + ".png";
    if (trainer.fallbackSpriteId) return TRAINER_SPRITE_BASE + trainer.fallbackSpriteId + ".png";
    return "";
  }

  function getTrainerFallbackSpriteUrl(trainer) {
    if (!trainer) return TRAINER_SPRITE_BASE + "blue.png";
    if (trainer.fallbackSpriteId) return TRAINER_SPRITE_BASE + trainer.fallbackSpriteId + ".png";
    if (trainer.tier === "rival" || trainer.id === "rival") return TRAINER_SPRITE_BASE + "blue.png";
    return "";
  }

  function pickTrainerForBiome(tier, biome) {
    if (tier === "rival") return { ...TRAINERS.rival, tier: "rival" };
    if (tier === "leader") {
      const pType = (biome && biome.types && biome.types[0]) || "Normal";
      const base = TRAINERS.leader[pType] || TRAINERS.leader.Normal;
      return { ...base, tier: "leader" };
    }
    if (tier === "elite") {
      const pick = TRAINERS.elite[Math.floor(Math.random() * TRAINERS.elite.length)];
      return { ...pick, tier: "elite" };
    }
    const bTypes = (biome && biome.types) || [];
    const matching = TRAINERS.regular.filter(t => t.types.some(ty => bTypes.includes(ty)));
    const pool = matching.length ? matching : TRAINERS.regular;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return { ...pick, tier: "regular" };
  }

  // Modificadores visibles en los nodos de Bioma del mapa
  const BIOME_MODIFIERS = [
    { id: "sun",         icon: "☀",  label: "Sol Abrasador",  desc: "Clima soleado: Fuego x1.25 / Agua x0.75", weather: "sun" },
    { id: "rain",        icon: "🌧", label: "Lluvia Abisal",  desc: "Lluvia activa: Agua x1.25 / Fuego x0.75", weather: "rain" },
    { id: "sand",        icon: "🌪", label: "Tormenta Arena", desc: "Arena: +25% Def.Esp para tipo Roca", weather: "sand" },
    { id: "gold_rush",   icon: "💰", label: "Fiebre del Oro", desc: "+50% oro ganado en este bioma", goldMult: 1.5 },
    { id: "danger",      icon: "⚠",  label: "Zona Peligrosa", desc: "Rivales +2 Nv. · +30% EXP ganada", levelBonus: 2, expMult: 1.3 },
    { id: "shiny_surge", icon: "✨", label: "Brillo Fugaz",   desc: "Doble prob. de Pokémon Shiny", shinyMult: 2.0 },
    { id: "tension",     icon: "⚡", label: "Alta Tensión",   desc: "Mayor probabilidad de entrenadores", trainerBonus: 0.22 },
    { id: "nest",        icon: "🥚", label: "Nido Fértil",    desc: "+1 Caramelo extra al derrotar jefes/salvajes", candyBonus: 1 }
  ];

  function getEffectiveMaxStack(heldId, runState = null) {
    const def = getHeldItemDef(heldId);
    if (!def || def.maxStack === null || def.maxStack === undefined) return Infinity;
    const bonus = Number(runState?.stackLimitBonuses?.[heldId]) || 0;
    return Math.max(1, Number(def.maxStack) + bonus);
  }

  function canHoldMore(mon, heldId, runState = null) {
    if (!mon || !heldId) return false;
    const cur = ((mon.heldItems) || []).filter(h => h === heldId).length;
    return cur < getEffectiveMaxStack(heldId, runState);
  }

  function getMonNeededEvoItems(mon) {
    if (!mon) return [];
    if (Array.isArray(mon.evolveBranches) && mon.evolveBranches.length) {
      return mon.evolveBranches
        .filter(b => b && (b.itemName || b.evoItemId))
        .map(b => ({ evoItemId: b.evoItemId || b.itemName, evolvesTo: b.evolvesTo, trigger: b.trigger || "use-item" }));
    }
    if ((mon._canItemEvolve || mon.evolveTrigger === "use-item" || mon.evolveTrigger === "trade") && mon.evolveItem) {
      return [{ evoItemId: mon.evolveItem, evolvesTo: mon.evolvesTo, trigger: mon.evolveTrigger || "use-item" }];
    }
    return [];
  }

  // 9 Reliquias Exclusivas de Run
  const RELICS = [
    { id: "amulet_coin", name: "Amuleto Moneda", tier: "epico", glyph: "💰", desc: "+25% de dinero ganado tras combatir (acumulable en inventario)." },
    { id: "prisma_fortuna", name: "Prisma de la Fortuna", tier: "rogue", glyph: "◈", desc: "Cada Shiny en tu equipo gana +5% en todas sus estadísticas." },
    { id: "saco_lujo", name: "Saco de Dormir de Lujo", tier: "rogue", glyph: "⛺", desc: "Permite elegir 2 acciones en los Campamentos en vez de 1." },
    { id: "piedra_eterna", name: "Piedra Eterna Afilada", tier: "rogue", glyph: "◆", desc: "Los Pokémon que aún pueden evolucionar reciben +25% Ataque y Defensas." },
    { id: "frasco_alquimista", name: "Frasco de Alquimista", tier: "epico", glyph: "⚗", desc: "Pociones y éteres curan +50% y tienen 30% de no gastarse." },
    { id: "piedra_vanguardia", name: "Piedra de Vanguardia", tier: "rogue", glyph: "⚡", desc: "El primer ataque de cada Pokémon al entrar al campo gana +1 prioridad." },
    { id: "estandarte_esp", name: "Estandarte de Especialista", tier: "epico", glyph: "⚑", desc: "Si llevas 3+ Pokémon del mismo tipo, sus ataques de ese tipo hacen +20% daño." },
    { id: "cafetera_rota", name: "Cafetera Rota", tier: "maestro", glyph: "☕", desc: "Desactiva Descansar en Campamentos, pero ganas el doble de dinero." },
    { id: "pacto_abismo", name: "Pacto del Abismo", tier: "maestro", glyph: "👁", desc: "+1 prioridad en el primer turno de cada Pokémon, pero pierde 15% PS al entrar." },
    { id: "fragmento_vacio", name: "Fragmento de Vacío", tier: "maestro", glyph: "❖", desc: "Ataques supereficaces +25% daño; los poco eficaces recibidos golpean neutro." }
  ];

  // Movimientos base escalonados por tipo (temprano / medio / utilidad / tardío)
  const MOVES_BY_TYPE = {
    Planta: [
      { name: "Látigo Cepa", type: "Planta", cat: "physical", power: 45, acc: 100, maxPp: 25, desc: "Azota con lianas rápidas." },
      { name: "Hoja Afilada", type: "Planta", cat: "physical", power: 60, acc: 95, maxPp: 20, critStage: 1, desc: "Alto índice de golpe crítico." },
      { name: "Gigadrenado", type: "Planta", cat: "special", power: 75, acc: 100, maxPp: 10, drain: 0.5, desc: "Drena el 50% del daño como PS." },
      { name: "Hoja Aguda", type: "Planta", cat: "physical", power: 90, acc: 100, maxPp: 15, critStage: 1, desc: "Corte afilado con alto crítico." },
      { name: "Energibola", type: "Planta", cat: "special", power: 90, acc: 100, maxPp: 10, targetDrop: { spd: -1 }, dropChance: 10, desc: "Puede bajar Def.Esp rival." },
      { name: "Síntesis", type: "Planta", cat: "status", power: 0, acc: null, maxPp: 5, healPct: 0.5, desc: "Restaura el 50% de PS." }
    ],
    Fuego: [
      { name: "Ascuas", type: "Fuego", cat: "special", power: 45, acc: 100, maxPp: 25, effect: "brn", chance: 15, desc: "Puede quemar al objetivo." },
      { name: "Colmillo Ígneo", type: "Fuego", cat: "physical", power: 65, acc: 95, maxPp: 15, effect: "brn", chance: 15, flinchChance: 10, desc: "Puede quemar o hacer retroceder." },
      { name: "Fuego Fatuo", type: "Fuego", cat: "status", power: 0, acc: 85, maxPp: 15, effect: "brn", chance: 100, desc: "Quema al rival." },
      { name: "Lanzallamas", type: "Fuego", cat: "special", power: 90, acc: 100, maxPp: 15, effect: "brn", chance: 10, desc: "Potente llama; puede quemar." },
      { name: "Envite Ígneo", type: "Fuego", cat: "physical", power: 110, acc: 100, maxPp: 10, recoil: 0.25, effect: "brn", chance: 10, desc: "Gran daño con 25% retroceso." }
    ],
    Agua: [
      { name: "Pistola Agua", type: "Agua", cat: "special", power: 45, acc: 100, maxPp: 25, desc: "Chorro básico de agua." },
      { name: "Hidropulso", type: "Agua", cat: "special", power: 65, acc: 100, maxPp: 20, desc: "Onda acuática de presión." },
      { name: "Cascada", type: "Agua", cat: "physical", power: 80, acc: 100, maxPp: 15, flinchChance: 20, desc: "Puede hacer retroceder." },
      { name: "Surf", type: "Agua", cat: "special", power: 90, acc: 100, maxPp: 15, desc: "Ola potente de daño fiable." },
      { name: "Acua Cola", type: "Agua", cat: "physical", power: 90, acc: 95, maxPp: 10, desc: "Fuerte latigazo acuático." }
    ],
    Eléctrico: [
      { name: "Impactrueno", type: "Eléctrico", cat: "special", power: 45, acc: 100, maxPp: 25, effect: "par", chance: 15, desc: "Descarga que puede paralizar." },
      { name: "Chispa", type: "Eléctrico", cat: "physical", power: 65, acc: 100, maxPp: 20, effect: "par", chance: 25, desc: "Placaje eléctrico paralizante." },
      { name: "Onda Trueno", type: "Eléctrico", cat: "status", power: 0, acc: 90, maxPp: 20, effect: "par", chance: 100, desc: "Paraliza al rival." },
      { name: "Rayo", type: "Eléctrico", cat: "special", power: 90, acc: 100, maxPp: 15, effect: "par", chance: 10, desc: "Potente descarga eléctrica." },
      { name: "Placaje Eléctrico", type: "Eléctrico", cat: "physical", power: 115, acc: 100, maxPp: 10, recoil: 0.25, effect: "par", chance: 10, desc: "Enorme impacto con retroceso." }
    ],
    Normal: [
      { name: "Placaje", type: "Normal", cat: "physical", power: 40, acc: 100, maxPp: 35, desc: "Embestida física básica." },
      { name: "Ataque Rápido", type: "Normal", cat: "physical", power: 40, acc: 100, maxPp: 30, priority: 1, desc: "Prioridad +1." },
      { name: "Foco Energía", type: "Normal", cat: "status", power: 0, acc: null, maxPp: 20, focusEnergy: true, desc: "+2 etapa de golpe crítico." },
      { name: "Golpe Cuerpo", type: "Normal", cat: "physical", power: 85, acc: 100, maxPp: 15, effect: "par", chance: 30, desc: "Puede paralizar al objetivo." },
      { name: "Danza Espada", type: "Normal", cat: "status", power: 0, acc: null, maxPp: 20, selfBoost: { atk: 2 }, desc: "Sube Ataque +2." },
      { name: "Recuperación", type: "Normal", cat: "status", power: 0, acc: null, maxPp: 10, healPct: 0.5, desc: "Restaura el 50% de PS." }
    ],
    Volador: [
      { name: "Tornado", type: "Volador", cat: "special", power: 45, acc: 100, maxPp: 25, desc: "Ráfaga de viento cortante." },
      { name: "Golpe Aéreo", type: "Volador", cat: "physical", power: 60, acc: null, maxPp: 20, sureHit: true, desc: "Nunca falla." },
      { name: "Tajo Aéreo", type: "Volador", cat: "special", power: 75, acc: 95, maxPp: 15, flinchChance: 30, desc: "30% de hacer retroceder." },
      { name: "Respiro", type: "Volador", cat: "status", power: 0, acc: null, maxPp: 10, healPct: 0.5, desc: "Restaura el 50% de PS." },
      { name: "Pájaro Osado", type: "Volador", cat: "physical", power: 115, acc: 100, maxPp: 10, recoil: 0.30, desc: "Ataque devastador con retroceso." }
    ],
    Bicho: [
      { name: "Picadura", type: "Bicho", cat: "physical", power: 60, acc: 100, maxPp: 20, desc: "Picotazo rápido." },
      { name: "Ida y Vuelta", type: "Bicho", cat: "physical", power: 70, acc: 100, maxPp: 20, desc: "Ataque táctico veloz." },
      { name: "Tijera X", type: "Bicho", cat: "physical", power: 80, acc: 100, maxPp: 15, desc: "Corte doble cruzado." },
      { name: "Zumbido", type: "Bicho", cat: "special", power: 90, acc: 100, maxPp: 10, targetDrop: { spd: -1 }, dropChance: 15, desc: "Puede bajar Def.Esp." }
    ],
    Veneno: [
      { name: "Ácido", type: "Veneno", cat: "special", power: 45, acc: 100, maxPp: 30, effect: "psn", chance: 20, desc: "Puede envenenar." },
      { name: "Púa Tóxica", type: "Veneno", cat: "physical", power: 55, acc: 100, maxPp: 20, effect: "psn", chance: 30, desc: "Púa venenosa; 30% psn." },
      { name: "Tóxico", type: "Veneno", cat: "status", power: 0, acc: 90, maxPp: 10, effect: "tox", chance: 100, desc: "Envenenamiento grave creciente." },
      { name: "Bomba Lodo", type: "Veneno", cat: "special", power: 90, acc: 100, maxPp: 10, effect: "psn", chance: 30, desc: "Fuerte onda tóxica (30% psn)." }
    ],
    Tierra: [
      { name: "Disparo Lodo", type: "Tierra", cat: "special", power: 55, acc: 95, maxPp: 15, targetDrop: { spe: -1 }, dropChance: 100, desc: "Baja Velocidad rival." },
      { name: "Tierra Viva", type: "Tierra", cat: "special", power: 90, acc: 100, maxPp: 10, targetDrop: { spd: -1 }, dropChance: 15, desc: "Puede bajar Def.Esp." },
      { name: "Terremoto", type: "Tierra", cat: "physical", power: 100, acc: 100, maxPp: 10, desc: "Sacudida sísmica devastadora." }
    ],
    Roca: [
      { name: "Lanzarrocas", type: "Roca", cat: "physical", power: 50, acc: 95, maxPp: 15, desc: "Arroja rocas." },
      { name: "Avalancha", type: "Roca", cat: "physical", power: 75, acc: 90, maxPp: 10, flinchChance: 30, desc: "30% de hacer retroceder." },
      { name: "Roca Afilada", type: "Roca", cat: "physical", power: 100, acc: 80, maxPp: 5, critStage: 1, desc: "Alto índice de crítico." }
    ],
    Lucha: [
      { name: "Ultrapuño", type: "Lucha", cat: "physical", power: 45, acc: 100, maxPp: 25, priority: 1, desc: "Prioridad +1." },
      { name: "Corpulencia", type: "Lucha", cat: "status", power: 0, acc: null, maxPp: 20, selfBoost: { atk: 1, def: 1 }, desc: "Sube Ataque y Defensa +1." },
      { name: "Demolición", type: "Lucha", cat: "physical", power: 75, acc: 100, maxPp: 15, desc: "Golpe marcial firme." },
      { name: "Esfera Aural", type: "Lucha", cat: "special", power: 80, acc: null, maxPp: 20, sureHit: true, desc: "Pulso de aura; nunca falla." },
      { name: "A Bocajarro", type: "Lucha", cat: "physical", power: 120, acc: 100, maxPp: 5, selfDrop: { def: -1, spd: -1 }, desc: "Enorme poder; baja defensas." }
    ],
    Psíquico: [
      { name: "Confusión", type: "Psíquico", cat: "special", power: 50, acc: 100, maxPp: 25, desc: "Onda mental básica." },
      { name: "Psicorrayo", type: "Psíquico", cat: "special", power: 65, acc: 100, maxPp: 20, desc: "Haz psíquico concentrado." },
      { name: "Paz Mental", type: "Psíquico", cat: "status", power: 0, acc: null, maxPp: 20, selfBoost: { spa: 1, spd: 1 }, desc: "Sube At.Esp y Def.Esp +1." },
      { name: "Hipnosis", type: "Psíquico", cat: "status", power: 0, acc: 65, maxPp: 20, effect: "slp", chance: 100, desc: "Puede dormir al rival." },
      { name: "Psíquico", type: "Psíquico", cat: "special", power: 90, acc: 100, maxPp: 10, targetDrop: { spd: -1 }, dropChance: 10, desc: "Puede bajar Def.Esp." }
    ],
    Hielo: [
      { name: "Nieve Polvo", type: "Hielo", cat: "special", power: 40, acc: 100, maxPp: 25, effect: "frz", chance: 10, desc: "Puede congelar." },
      { name: "Chuzos", type: "Hielo", cat: "physical", power: 85, acc: 90, maxPp: 10, flinchChance: 30, desc: "30% de hacer retroceder." },
      { name: "Rayo Hielo", type: "Hielo", cat: "special", power: 90, acc: 100, maxPp: 10, effect: "frz", chance: 10, desc: "Puede congelar al rival." }
    ],
    Fantasma: [
      { name: "Sombra Vil", type: "Fantasma", cat: "physical", power: 40, acc: 100, maxPp: 30, priority: 1, desc: "Prioridad +1." },
      { name: "Garra Umbría", type: "Fantasma", cat: "physical", power: 70, acc: 100, maxPp: 15, critStage: 1, desc: "Alto índice de crítico." },
      { name: "Bola Sombra", type: "Fantasma", cat: "special", power: 80, acc: 100, maxPp: 15, targetDrop: { spd: -1 }, dropChance: 20, desc: "Puede bajar Def.Esp." },
      { name: "Maldición", type: "Fantasma", cat: "status", power: 0, acc: null, maxPp: 10, selfBoost: { atk: 1, def: 1 }, desc: "Refuerza Ataque y Defensa +1." }
    ],
    Dragón: [
      { name: "Dragoaliento", type: "Dragón", cat: "special", power: 60, acc: 100, maxPp: 20, effect: "par", chance: 30, desc: "30% de paralizar." },
      { name: "Danza Dragón", type: "Dragón", cat: "status", power: 0, acc: null, maxPp: 20, selfBoost: { atk: 1, spe: 1 }, desc: "Sube Ataque y Velocidad +1." },
      { name: "Garra Dragón", type: "Dragón", cat: "physical", power: 80, acc: 100, maxPp: 15, desc: "Zarpazo dracónico." },
      { name: "Pulso Dragón", type: "Dragón", cat: "special", power: 85, acc: 100, maxPp: 10, desc: "Onda dracónica pura." },
      { name: "Meteoro Draco", type: "Dragón", cat: "special", power: 130, acc: 90, maxPp: 5, selfDrop: { spa: -2 }, desc: "Devastador; baja At.Esp -2." }
    ],
    Siniestro: [
      { name: "Mordisco", type: "Siniestro", cat: "physical", power: 60, acc: 100, maxPp: 25, flinchChance: 30, desc: "30% de hacer retroceder." },
      { name: "Tajo Umbrío", type: "Siniestro", cat: "physical", power: 70, acc: 100, maxPp: 15, critStage: 1, desc: "Alto índice de crítico." },
      { name: "Triturar", type: "Siniestro", cat: "physical", power: 80, acc: 100, maxPp: 15, targetDrop: { def: -1 }, dropChance: 20, desc: "Puede bajar Defensa." },
      { name: "Pulso Umbrío", type: "Siniestro", cat: "special", power: 80, acc: 100, maxPp: 15, flinchChance: 20, desc: "Puede hacer retroceder." },
      { name: "Maquinación", type: "Siniestro", cat: "status", power: 0, acc: null, maxPp: 20, selfBoost: { spa: 2 }, desc: "Sube At.Esp +2." }
    ],
    Acero: [
      { name: "Puño Bala", type: "Acero", cat: "physical", power: 40, acc: 100, maxPp: 30, priority: 1, desc: "Prioridad +1." },
      { name: "Cabeza de Hierro", type: "Acero", cat: "physical", power: 80, acc: 100, maxPp: 15, flinchChance: 30, desc: "30% de hacer retroceder." },
      { name: "Foco Resplandor", type: "Acero", cat: "special", power: 80, acc: 100, maxPp: 10, targetDrop: { spd: -1 }, dropChance: 10, desc: "Puede bajar Def.Esp." },
      { name: "Puño Meteoro", type: "Acero", cat: "physical", power: 90, acc: 90, maxPp: 10, selfBoost: { atk: 1 }, boostChance: 20, desc: "Puede subir Ataque +1." }
    ],
    Hada: [
      { name: "Viento Feérico", type: "Hada", cat: "special", power: 45, acc: 100, maxPp: 25, desc: "Brisa encantada." },
      { name: "Beso Drenaje", type: "Hada", cat: "special", power: 50, acc: 100, maxPp: 10, drain: 0.75, desc: "Drena el 75% del daño." },
      { name: "Carantoña", type: "Hada", cat: "physical", power: 90, acc: 90, maxPp: 10, targetDrop: { atk: -1 }, dropChance: 10, desc: "Puede bajar Ataque rival." },
      { name: "Fuerza Lunar", type: "Hada", cat: "special", power: 95, acc: 100, maxPp: 15, targetDrop: { spa: -1 }, dropChance: 30, desc: "Puede bajar At.Esp rival." }
    ]
  };

  // Movimientos especiales e icónicos adicionales (referenciados por CURATED_SPECIAL_MOVES)
  const EXTRA_MOVES = [
    { name: "Drenadoras", type: "Planta", cat: "status", power: 0, acc: 90, maxPp: 10, targetDrop: { def: -1 }, desc: "Debilita defensas con esporas." },
    { name: "Furia Dragón", type: "Dragón", cat: "special", power: 65, acc: 100, maxPp: 15, desc: "Llama dracónica precisa." },
    { name: "Velo Sagrado", type: "Normal", cat: "status", power: 0, acc: null, maxPp: 20, selfBoost: { def: 1, spd: 1 }, desc: "Protege subiendo Def y Def.Esp +1." },
    { name: "Coraza Trampa", type: "Fuego", cat: "status", power: 0, acc: null, maxPp: 10, selfBoost: { def: 2 }, desc: "Sube Defensa +2." },
    { name: "Vuelo", type: "Volador", cat: "physical", power: 90, acc: 95, maxPp: 15, desc: "Ataque aéreo de gran impacto." },
    { name: "Deseo", type: "Normal", cat: "status", power: 0, acc: null, maxPp: 10, healPct: 0.5, desc: "Recupera el 50% de PS." },
    { name: "Vozarrón", type: "Normal", cat: "special", power: 90, acc: 100, maxPp: 10, desc: "Potente onda sonora." },
    { name: "Psicoonda", type: "Psíquico", cat: "special", power: 95, acc: 100, maxPp: 10, targetDrop: { def: -1 }, dropChance: 15, desc: "Onda psíquica demoledora." },
    { name: "Fuerza Bruta", type: "Lucha", cat: "physical", power: 120, acc: 100, maxPp: 5, selfDrop: { atk: -1, def: -1 }, desc: "Golpe brutal; baja Atq y Def." },
    { name: "Patada Salto Alta", type: "Lucha", cat: "physical", power: 125, acc: 90, maxPp: 10, recoil: 0.15, desc: "Patada potentísima con riesgo." },
    { name: "Velocidad Extrema", type: "Normal", cat: "physical", power: 80, acc: 100, maxPp: 5, priority: 2, desc: "Prioridad +2." },
    { name: "Sentencia", type: "Normal", cat: "special", power: 100, acc: 100, maxPp: 10, desc: "Ataque supremo de Arceus." },
    { name: "Ala Mortífera", type: "Volador", cat: "special", power: 80, acc: 100, maxPp: 10, drain: 0.75, desc: "Drena el 75% del daño como PS." },
    { name: "Onda Certera", type: "Lucha", cat: "special", power: 120, acc: 70, maxPp: 5, targetDrop: { spd: -1 }, dropChance: 10, desc: "Potencia masiva, menor precisión." },
    { name: "Láser Prisma", type: "Psíquico", cat: "special", power: 120, acc: 95, maxPp: 5, desc: "Rayo de luz estelar abisal." },
    { name: "Sol Matinal", type: "Normal", cat: "status", power: 0, acc: null, maxPp: 5, healPct: 0.5, desc: "Recupera el 50% de PS." },
    { name: "Truco Floral", type: "Planta", cat: "physical", power: 75, acc: null, maxPp: 10, sureHit: true, critStage: 3, desc: "Nunca falla y siempre es crítico." },
    { name: "Canto Ardiente", type: "Fuego", cat: "special", power: 80, acc: 100, maxPp: 10, selfBoost: { spa: 1 }, boostChance: 100, desc: "Sube At.Esp +1 cada vez." },
    { name: "Relajo", type: "Normal", cat: "status", power: 0, acc: null, maxPp: 10, healPct: 0.5, desc: "Recupera el 50% de PS." },
    { name: "Danza Acuática", type: "Agua", cat: "physical", power: 80, acc: 100, maxPp: 10, selfBoost: { spe: 1 }, boostChance: 100, desc: "Sube Velocidad +1 cada vez." },
    { name: "Protección", type: "Normal", cat: "status", power: 0, acc: null, maxPp: 10, selfBoost: { def: 1, spd: 1 }, desc: "Asegura defensas +1." },
    { name: "Descanso", type: "Psíquico", cat: "status", power: 0, acc: null, maxPp: 10, healPct: 1.0, desc: "Recupera el 100% de PS." },
    { name: "Mil Flechas", type: "Tierra", cat: "physical", power: 90, acc: 100, maxPp: 10, desc: "Ataque firma de Zygarde." },
    { name: "Enfado", type: "Dragón", cat: "physical", power: 110, acc: 100, maxPp: 10, desc: "Furia dracónica arrolladora." }
  ];

  const ALL_MOVES_MAP = new Map();
  Object.values(MOVES_BY_TYPE).forEach(arr => arr.forEach(m => ALL_MOVES_MAP.set(m.name, m)));
  EXTRA_MOVES.forEach(m => ALL_MOVES_MAP.set(m.name, m));

  function getMoveByName(name) {
    if (!name) return null;
    const found = ALL_MOVES_MAP.get(name);
    return found ? { ...found } : null;
  }

  // Iniciales clásicos (desbloqueados por defecto) + especies base offline
  const STARTER_IDS = [
    1, 4, 7, 152, 155, 158, 252, 255, 258,
    387, 390, 393, 495, 498, 501, 650, 653, 656,
    722, 725, 728, 810, 813, 816, 906, 909, 912
  ];

  const SEED_POKEMON = [
    { id: 1, name: "Bulbasaur", types: ["Planta", "Veneno"], bst: 318, baseStats: { hp: 45, atk: 49, def: 49, spa: 65, spd: 65, spe: 45 }, catchRate: 45, cost: 3, gen: 1, stage: 1, evolvesTo: 2, evolveLevel: 16, evolveTrigger: "level-up", biome: "Bosque", ability: "Espesura", passive: "Clorofila", eggMove: "Tierra Viva" },
    { id: 2, name: "Ivysaur", types: ["Planta", "Veneno"], bst: 405, baseStats: { hp: 60, atk: 62, def: 63, spa: 80, spd: 80, spe: 60 }, catchRate: 45, cost: 4, gen: 1, stage: 2, evolvesTo: 3, evolveLevel: 32, evolveTrigger: "level-up", biome: "Bosque", ability: "Espesura", passive: "Clorofila", eggMove: "Tierra Viva" },
    { id: 3, name: "Venusaur", types: ["Planta", "Veneno"], bst: 525, baseStats: { hp: 80, atk: 82, def: 83, spa: 100, spd: 100, spe: 80 }, catchRate: 45, cost: 5, gen: 1, stage: 3, biome: "Jungla", ability: "Espesura", passive: "Sebo", eggMove: "Tierra Viva" },
    { id: 4, name: "Charmander", types: ["Fuego"], bst: 309, baseStats: { hp: 39, atk: 52, def: 43, spa: 60, spd: 50, spe: 65 }, catchRate: 45, cost: 3, gen: 1, stage: 1, evolvesTo: 5, evolveLevel: 16, evolveTrigger: "level-up", biome: "Volcán", ability: "Mar Llamas", passive: "Poder Solar", eggMove: "Pulso Dragón" },
    { id: 5, name: "Charmeleon", types: ["Fuego"], bst: 405, baseStats: { hp: 58, atk: 64, def: 58, spa: 80, spd: 65, spe: 80 }, catchRate: 45, cost: 4, gen: 1, stage: 2, evolvesTo: 6, evolveLevel: 36, evolveTrigger: "level-up", biome: "Volcán", ability: "Mar Llamas", passive: "Poder Solar", eggMove: "Pulso Dragón" },
    { id: 6, name: "Charizard", types: ["Fuego", "Volador"], bst: 534, baseStats: { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 }, catchRate: 45, cost: 5, gen: 1, stage: 3, biome: "Montaña", ability: "Mar Llamas", passive: "Sequía", eggMove: "Tajo Aéreo" },
    { id: 7, name: "Squirtle", types: ["Agua"], bst: 314, baseStats: { hp: 44, atk: 48, def: 65, spa: 50, spd: 64, spe: 43 }, catchRate: 45, cost: 3, gen: 1, stage: 1, evolvesTo: 8, evolveLevel: 16, evolveTrigger: "level-up", biome: "Playa", ability: "Torrente", passive: "Cura Lluvia", eggMove: "Rayo Hielo" },
    { id: 8, name: "Wartortle", types: ["Agua"], bst: 405, baseStats: { hp: 59, atk: 63, def: 80, spa: 65, spd: 80, spe: 58 }, catchRate: 45, cost: 4, gen: 1, stage: 2, evolvesTo: 9, evolveLevel: 36, evolveTrigger: "level-up", biome: "Lago", ability: "Torrente", passive: "Cura Lluvia", eggMove: "Rayo Hielo" },
    { id: 9, name: "Blastoise", types: ["Agua"], bst: 530, baseStats: { hp: 79, atk: 83, def: 100, spa: 85, spd: 105, spe: 78 }, catchRate: 45, cost: 5, gen: 1, stage: 3, biome: "Mar Abierto", ability: "Torrente", passive: "Megadisparador", eggMove: "Foco Resplandor" },
    { id: 25, name: "Pikachu", types: ["Eléctrico"], bst: 320, baseStats: { hp: 35, atk: 55, def: 40, spa: 50, spd: 50, spe: 90 }, catchRate: 190, cost: 3, gen: 1, stage: 1, evolvesTo: 26, evolveLevel: null, evolveTrigger: "use-item", biome: "Bosque", ability: "Elec. Estática", passive: "Pararrayos", eggMove: "Surf" },
    { id: 26, name: "Raichu", types: ["Eléctrico"], bst: 485, baseStats: { hp: 60, atk: 90, def: 55, spa: 90, spd: 80, spe: 110 }, catchRate: 75, cost: 4, gen: 1, stage: 3, biome: "Central Eléctrica", ability: "Elec. Estática", passive: "Electrogenerador", eggMove: "Energibola" },
    { id: 92, name: "Gastly", types: ["Fantasma", "Veneno"], bst: 310, baseStats: { hp: 30, atk: 35, def: 30, spa: 100, spd: 35, spe: 80 }, catchRate: 190, cost: 3, gen: 1, stage: 1, evolvesTo: 93, evolveLevel: 25, evolveTrigger: "level-up", biome: "Cementerio", ability: "Levitación", passive: "Sombra Trampa", eggMove: "Energibola" },
    { id: 93, name: "Haunter", types: ["Fantasma", "Veneno"], bst: 405, baseStats: { hp: 45, atk: 50, def: 45, spa: 115, spd: 55, spe: 95 }, catchRate: 90, cost: 4, gen: 1, stage: 2, evolvesTo: 94, evolveLevel: null, evolveTrigger: "trade", biome: "Cementerio", ability: "Levitación", passive: "Sombra Trampa", eggMove: "Energibola" },
    { id: 94, name: "Gengar", types: ["Fantasma", "Veneno"], bst: 500, baseStats: { hp: 60, atk: 65, def: 60, spa: 130, spd: 75, spe: 110 }, catchRate: 45, cost: 5, gen: 1, stage: 3, biome: "Abismo", ability: "Cuerpo Maldito", passive: "Levitación", eggMove: "Fuerza Lunar" },
    { id: 152, name: "Chikorita", types: ["Planta"], bst: 318, baseStats: { hp: 45, atk: 49, def: 65, spa: 49, spd: 65, spe: 45 }, catchRate: 45, cost: 3, gen: 2, stage: 1, evolvesTo: 153, evolveLevel: 16, evolveTrigger: "level-up", biome: "Prado Florido", ability: "Espesura", passive: "Hervíboro", eggMove: "Fuerza Lunar" },
    { id: 155, name: "Cyndaquil", types: ["Fuego"], bst: 309, baseStats: { hp: 39, atk: 52, def: 43, spa: 60, spd: 50, spe: 65 }, catchRate: 45, cost: 3, gen: 2, stage: 1, evolvesTo: 156, evolveLevel: 14, evolveTrigger: "level-up", biome: "Volcán", ability: "Mar Llamas", passive: "Absorbe Fuego", eggMove: "Tierra Viva" },
    { id: 158, name: "Totodile", types: ["Agua"], bst: 314, baseStats: { hp: 50, atk: 65, def: 64, spa: 44, spd: 48, spe: 43 }, catchRate: 45, cost: 3, gen: 2, stage: 1, evolvesTo: 159, evolveLevel: 18, evolveTrigger: "level-up", biome: "Río", ability: "Torrente", passive: "Potencia Bruta", eggMove: "Garra Dragón" },
    { id: 252, name: "Treecko", types: ["Planta"], bst: 310, baseStats: { hp: 40, atk: 45, def: 35, spa: 65, spd: 55, spe: 70 }, catchRate: 45, cost: 3, gen: 3, stage: 1, evolvesTo: 253, evolveLevel: 16, evolveTrigger: "level-up", biome: "Jungla", ability: "Espesura", passive: "Liviano", eggMove: "Pulso Dragón" },
    { id: 255, name: "Torchic", types: ["Fuego"], bst: 310, baseStats: { hp: 45, atk: 60, def: 40, spa: 70, spd: 50, spe: 45 }, catchRate: 45, cost: 3, gen: 3, stage: 1, evolvesTo: 256, evolveLevel: 16, evolveTrigger: "level-up", biome: "Pradera", ability: "Mar Llamas", passive: "Impulso", eggMove: "A Bocajarro" },
    { id: 258, name: "Mudkip", types: ["Agua"], bst: 310, baseStats: { hp: 50, atk: 70, def: 50, spa: 50, spd: 50, spe: 40 }, catchRate: 45, cost: 3, gen: 3, stage: 1, evolvesTo: 259, evolveLevel: 16, evolveTrigger: "level-up", biome: "Pantano", ability: "Torrente", passive: "Humedad", eggMove: "Terremoto" },
    { id: 387, name: "Turtwig", types: ["Planta"], bst: 318, baseStats: { hp: 55, atk: 68, def: 64, spa: 45, spd: 55, spe: 31 }, catchRate: 45, cost: 3, gen: 4, stage: 1, evolvesTo: 388, evolveLevel: 18, evolveTrigger: "level-up", biome: "Bosque", ability: "Espesura", passive: "Caparazón", eggMove: "Terremoto" },
    { id: 390, name: "Chimchar", types: ["Fuego"], bst: 309, baseStats: { hp: 44, atk: 58, def: 44, spa: 58, spd: 44, spe: 61 }, catchRate: 45, cost: 3, gen: 4, stage: 1, evolvesTo: 391, evolveLevel: 14, evolveTrigger: "level-up", biome: "Montaña", ability: "Mar Llamas", passive: "Puño Férreo", eggMove: "A Bocajarro" },
    { id: 393, name: "Piplup", types: ["Agua"], bst: 314, baseStats: { hp: 53, atk: 51, def: 53, spa: 61, spd: 56, spe: 40 }, catchRate: 45, cost: 3, gen: 4, stage: 1, evolvesTo: 394, evolveLevel: 16, evolveTrigger: "level-up", biome: "Bosque Nevado", ability: "Torrente", passive: "Tenacidad", eggMove: "Rayo Hielo" },
    { id: 447, name: "Riolu", types: ["Lucha"], bst: 285, baseStats: { hp: 40, atk: 70, def: 40, spa: 35, spd: 40, spe: 60 }, catchRate: 75, cost: 3, gen: 4, stage: 1, evolvesTo: 448, evolveLevel: 25, evolveTrigger: "happiness", biome: "Dojo", ability: "Foco Interno", passive: "Justiciero", eggMove: "Puño Bala" },
    { id: 448, name: "Lucario", types: ["Lucha", "Acero"], bst: 525, baseStats: { hp: 70, atk: 110, def: 70, spa: 115, spd: 70, spe: 90 }, catchRate: 45, cost: 5, gen: 4, stage: 3, biome: "Dojo", ability: "Foco Interno", passive: "Adaptable", eggMove: "Psíquico" },
    { id: 495, name: "Snivy", types: ["Planta"], bst: 308, baseStats: { hp: 45, atk: 45, def: 55, spa: 45, spd: 55, spe: 63 }, catchRate: 45, cost: 3, gen: 5, stage: 1, evolvesTo: 496, evolveLevel: 17, evolveTrigger: "level-up", biome: "Jungla", ability: "Espesura", passive: "Respondón", eggMove: "Pulso Dragón" },
    { id: 498, name: "Tepig", types: ["Fuego"], bst: 308, baseStats: { hp: 65, atk: 63, def: 45, spa: 45, spd: 45, spe: 45 }, catchRate: 45, cost: 3, gen: 5, stage: 1, evolvesTo: 499, evolveLevel: 17, evolveTrigger: "level-up", biome: "Tierras Baldías", ability: "Mar Llamas", passive: "Sebo", eggMove: "Terremoto" },
    { id: 501, name: "Oshawott", types: ["Agua"], bst: 308, baseStats: { hp: 55, atk: 55, def: 45, spa: 63, spd: 45, spe: 45 }, catchRate: 45, cost: 3, gen: 5, stage: 1, evolvesTo: 502, evolveLevel: 17, evolveTrigger: "level-up", biome: "Playa", ability: "Torrente", passive: "Cortante", eggMove: "Tijera X" },
    { id: 650, name: "Chespin", types: ["Planta"], bst: 313, baseStats: { hp: 56, atk: 61, def: 65, spa: 48, spd: 45, spe: 38 }, catchRate: 45, cost: 3, gen: 6, stage: 1, evolvesTo: 651, evolveLevel: 16, evolveTrigger: "level-up", biome: "Bosque", ability: "Espesura", passive: "Antibalas", eggMove: "Demolición" },
    { id: 653, name: "Fennekin", types: ["Fuego"], bst: 307, baseStats: { hp: 40, atk: 45, def: 40, spa: 62, spd: 60, spe: 60 }, catchRate: 45, cost: 3, gen: 6, stage: 1, evolvesTo: 654, evolveLevel: 16, evolveTrigger: "level-up", biome: "Templo", ability: "Mar Llamas", passive: "Prestidigitador", eggMove: "Psíquico" },
    { id: 656, name: "Froakie", types: ["Agua"], bst: 314, baseStats: { hp: 41, atk: 56, def: 40, spa: 62, spd: 44, spe: 71 }, catchRate: 45, cost: 3, gen: 6, stage: 1, evolvesTo: 657, evolveLevel: 16, evolveTrigger: "level-up", biome: "Lago", ability: "Torrente", passive: "Mutatipo", eggMove: "Rayo Hielo" },
    { id: 722, name: "Rowlet", types: ["Planta", "Volador"], bst: 320, baseStats: { hp: 68, atk: 55, def: 55, spa: 50, spd: 50, spe: 42 }, catchRate: 45, cost: 3, gen: 7, stage: 1, evolvesTo: 723, evolveLevel: 17, evolveTrigger: "level-up", biome: "Bosque", ability: "Espesura", passive: "Remoto", eggMove: "Bola Sombra" },
    { id: 725, name: "Litten", types: ["Fuego"], bst: 320, baseStats: { hp: 45, atk: 65, def: 40, spa: 60, spd: 40, spe: 70 }, catchRate: 45, cost: 3, gen: 7, stage: 1, evolvesTo: 726, evolveLevel: 17, evolveTrigger: "level-up", biome: "Suburbios", ability: "Mar Llamas", passive: "Intimidación", eggMove: "Triturar" },
    { id: 728, name: "Popplio", types: ["Agua"], bst: 320, baseStats: { hp: 50, atk: 54, def: 54, spa: 66, spd: 56, spe: 40 }, catchRate: 45, cost: 3, gen: 7, stage: 1, evolvesTo: 729, evolveLevel: 17, evolveTrigger: "level-up", biome: "Playa", ability: "Torrente", passive: "Voz Fluida", eggMove: "Fuerza Lunar" },
    { id: 810, name: "Grookey", types: ["Planta"], bst: 310, baseStats: { hp: 50, atk: 65, def: 50, spa: 40, spd: 40, spe: 65 }, catchRate: 45, cost: 3, gen: 8, stage: 1, evolvesTo: 811, evolveLevel: 16, evolveTrigger: "level-up", biome: "Jungla", ability: "Espesura", passive: "Herbogénesis", eggMove: "Terremoto" },
    { id: 813, name: "Scorbunny", types: ["Fuego"], bst: 310, baseStats: { hp: 50, atk: 71, def: 40, spa: 40, spd: 40, spe: 69 }, catchRate: 45, cost: 3, gen: 8, stage: 1, evolvesTo: 814, evolveLevel: 16, evolveTrigger: "level-up", biome: "Metrópolis", ability: "Mar Llamas", passive: "Líbero", eggMove: "A Bocajarro" },
    { id: 816, name: "Sobble", types: ["Agua"], bst: 310, baseStats: { hp: 50, atk: 40, def: 40, spa: 70, spd: 40, spe: 70 }, catchRate: 45, cost: 3, gen: 8, stage: 1, evolvesTo: 817, evolveLevel: 16, evolveTrigger: "level-up", biome: "Río", ability: "Torrente", passive: "Francotirador", eggMove: "Rayo Hielo" },
    { id: 906, name: "Sprigatito", types: ["Planta"], bst: 310, baseStats: { hp: 40, atk: 61, def: 54, spa: 45, spd: 45, spe: 65 }, catchRate: 45, cost: 3, gen: 9, stage: 1, evolvesTo: 907, evolveLevel: 16, evolveTrigger: "level-up", biome: "Prado Florido", ability: "Espesura", passive: "Mutatipo", eggMove: "Carantoña" },
    { id: 909, name: "Fuecoco", types: ["Fuego"], bst: 310, baseStats: { hp: 67, atk: 45, def: 59, spa: 63, spd: 40, spe: 36 }, catchRate: 45, cost: 3, gen: 9, stage: 1, evolvesTo: 910, evolveLevel: 16, evolveTrigger: "level-up", biome: "Volcán", ability: "Mar Llamas", passive: "Ignorante", eggMove: "Bola Sombra" },
    { id: 912, name: "Quaxly", types: ["Agua"], bst: 310, baseStats: { hp: 55, atk: 65, def: 45, spa: 50, spd: 45, spe: 50 }, catchRate: 45, cost: 3, gen: 9, stage: 1, evolvesTo: 913, evolveLevel: 16, evolveTrigger: "level-up", biome: "Playa", ability: "Torrente", passive: "Autoestima", eggMove: "Pájaro Osado" },
    { id: 718, name: "Zygarde", types: ["Dragón", "Tierra"], bst: 600, baseStats: { hp: 108, atk: 100, def: 121, spa: 81, spd: 95, spe: 95 }, catchRate: 3, cost: 8, gen: 6, stage: 3, biome: "Cueva", ability: "Rompeaura", passive: "Agrupamiento", eggMove: "Terremoto" },
    { id: 717, name: "Yveltal", types: ["Siniestro", "Volador"], bst: 680, baseStats: { hp: 126, atk: 131, def: 95, spa: 131, spd: 98, spe: 99 }, catchRate: 45, cost: 8, gen: 6, stage: 3, biome: "Abismo", ability: "Aura Oscura", passive: "Robo Vital", eggMove: "Onda Certera" },
    { id: 800, name: "Necrozma", types: ["Psíquico", "Dragón"], bst: 680, baseStats: { hp: 97, atk: 107, def: 101, spa: 127, spd: 89, spe: 79 }, catchRate: 45, cost: 8, gen: 7, stage: 3, biome: "Espacio Exterior", ability: "Armadura Prisma", passive: "Neurofuerza", eggMove: "Lanzallamas" },
    { id: 493, name: "Arceus", types: ["Normal"], bst: 720, baseStats: { hp: 120, atk: 120, def: 120, spa: 120, spd: 120, spe: 120 }, catchRate: 3, cost: 9, gen: 4, stage: 3, biome: "Núcleo Cristalino", ability: "Multitipo", passive: "Reflejo Inverso", eggMove: "Fuerza Lunar" }
  ];

  // Tabla curada de balance por especie (coste 1-9, BST realista, etapa y catchRate oficial)
  const COST_9_IDS = new Set([150, 382, 383, 384, 493, 888, 890, 898, 1007, 1008]);
  const COST_8_IDS = new Set([249, 250, 386, 483, 484, 487, 643, 644, 646, 716, 717, 718, 791, 792, 800, 801, 802, 889, 1024]);
  const COST_7_IDS = new Set([
    151, 251, 380, 381, 385, 485, 486, 488, 490, 491, 492, 494,
    645, 647, 648, 649, 719, 720, 721, 785, 786, 787, 788,
    794, 795, 796, 797, 798, 804, 806, 807, 809,
    892, 893, 894, 895, 896, 897, 905,
    987, 991, 1002, 1004, 1005, 1006, 1009, 1010, 1017, 1020, 1021, 1022, 1023, 1025
  ]);
  const COST_6_SUB_IDS = new Set([
    144, 145, 146, 243, 244, 245, 377, 378, 379, 480, 481, 482, 489,
    638, 639, 640, 641, 642, 772, 773, 789, 790, 793, 799, 803, 805, 808, 891,
    984, 985, 986, 988, 989, 990, 992, 993, 994, 995, 1001, 1003, 1014, 1015, 1016
  ]);
  const COST_6_PSEUDO_FINAL_IDS = new Set([
    149, 248, 289, 373, 376, 445, 635, 637, 706, 784, 887, 964, 979, 983, 998, 1000, 1018
  ]);
  const COST_5_PSEUDO_LINE_IDS = new Set([
    147, 148, 246, 247, 371, 372, 374, 375, 443, 444, 633, 634, 704, 705, 782, 783, 885, 886, 996, 997
  ]);
  const STARTER_FINAL_IDS = new Set([
    3, 6, 9, 154, 157, 160, 254, 257, 260, 389, 392, 395, 497, 500, 503,
    652, 655, 658, 724, 727, 730, 812, 815, 818, 908, 911, 914
  ]);
  const COST_5_POWER_IDS = new Set([
    59, 65, 94, 130, 131, 142, 143, 212, 214, 230, 242, 282, 306, 330, 350,
    442, 448, 462, 464, 466, 467, 468, 472, 473, 474, 475, 479,
    530, 534, 553, 555, 571, 598, 609, 612, 620, 625, 636, 681, 701, 748, 778,
    823, 858, 861, 884, 936, 937, 959, 977, 999
  ]);
  const STARTER_MID_IDS = new Set([
    2, 5, 8, 153, 156, 159, 253, 256, 259, 388, 391, 394, 496, 499, 502,
    651, 654, 657, 723, 726, 729, 811, 814, 817, 907, 910, 913
  ]);
  const COST_4_IDS = new Set([
    26, 93, 123, 134, 135, 136, 196, 197, 470, 471, 700, 36, 62, 68, 76, 80, 91, 103, 112, 115, 121, 127,
    181, 186, 199, 208, 227, 229, 232, 233, 272, 286, 308, 319, 323, 334, 359, 365, 398, 405, 407, 423,
    424, 428, 430, 450, 452, 454, 461, 469, 476, 477, 478, 508, 537, 545, 560, 567, 579, 589, 593, 596,
    604, 615, 623, 628, 630, 663, 671, 680, 691, 697, 709, 715, 745, 750, 752, 758, 763, 768, 776, 781,
    820, 839, 844, 855, 862, 869, 871, 873, 879, 882, 923, 934, 945, 954, 962, 966, 968, 970, 972, 975, 980, 982
  ]);
  const COST_3_BASE_IDS = new Set([
    ...STARTER_IDS,
    25, 63, 92, 129, 133, 179, 280, 304, 328, 349, 403, 447, 529, 551, 570, 597, 607, 610, 624, 679, 703, 747, 821, 856, 859, 935, 957
  ]);
  const COST_1_IDS = new Set([
    10, 11, 13, 14, 19, 132, 161, 165, 167, 172, 173, 174, 175, 187, 191, 201, 225, 235,
    261, 263, 265, 266, 268, 283, 290, 293, 300, 327, 351, 370, 399, 401, 412, 415, 417, 441,
    504, 509, 540, 664, 665, 734, 736, 746, 771, 819, 824, 872, 915, 917, 919
  ]);

  const PSEUDO_BASE_IDS = new Set([147, 246, 371, 374, 443, 633, 704, 782, 885, 996]);
  const PSEUDO_MID_IDS = new Set([148, 247, 372, 375, 444, 634, 705, 783, 886, 997]);

  function inferGen(id) {
    if (id <= 151) return 1;
    if (id <= 251) return 2;
    if (id <= 386) return 3;
    if (id <= 493) return 4;
    if (id <= 649) return 5;
    if (id <= 721) return 6;
    if (id <= 809) return 7;
    if (id <= 905) return 8;
    return 9;
  }

  function inferCost(bst, id) {
    if (COST_9_IDS.has(id)) return 9;
    if (COST_8_IDS.has(id)) return 8;
    if (COST_7_IDS.has(id)) return 7;
    if (COST_6_SUB_IDS.has(id) || COST_6_PSEUDO_FINAL_IDS.has(id)) return 6;
    if (COST_5_PSEUDO_LINE_IDS.has(id) || STARTER_FINAL_IDS.has(id) || COST_5_POWER_IDS.has(id)) return 5;
    if (STARTER_MID_IDS.has(id) || COST_4_IDS.has(id)) return 4;
    if (COST_3_BASE_IDS.has(id)) return 3;
    if (COST_1_IDS.has(id)) return 1;
    if (bst >= 680) return 9;
    if (bst >= 600) return 6;
    if (bst >= 520) return 5;
    if (bst >= 460) return 4;
    if (bst >= 380) return 3;
    if (bst < 275) return 1;
    return 2;
  }

  function inferStage(bst, id = 0) {
    if (COST_9_IDS.has(id) || COST_8_IDS.has(id) || COST_7_IDS.has(id) || COST_6_SUB_IDS.has(id) || COST_6_PSEUDO_FINAL_IDS.has(id) || STARTER_FINAL_IDS.has(id) || COST_5_POWER_IDS.has(id)) return 3;
    if (PSEUDO_MID_IDS.has(id) || STARTER_MID_IDS.has(id)) return 2;
    if (PSEUDO_BASE_IDS.has(id) || COST_3_BASE_IDS.has(id) || COST_1_IDS.has(id)) return 1;
    if (bst < 360) return 1;
    if (bst < 465) return 2;
    return 3;
  }

  function inferCatchRate(id, cost, stage) {
    if (COST_9_IDS.has(id) || COST_8_IDS.has(id)) return 3;
    if (COST_7_IDS.has(id)) return 15;
    if (COST_6_SUB_IDS.has(id)) return 30;
    if (COST_6_PSEUDO_FINAL_IDS.has(id) || COST_5_PSEUDO_LINE_IDS.has(id)) return 45;
    if (STARTER_IDS.includes(id) || STARTER_MID_IDS.has(id) || STARTER_FINAL_IDS.has(id)) return 45;
    if (cost >= 5 || stage >= 3) return 45;
    if (cost === 4 || stage === 2) return 90;
    if (cost === 3) return 120;
    if (cost === 1) return 235;
    return 190;
  }

  function inferSpeciesBalance(id, types = ["Normal"], realBst = null) {
    let bst = Number.isFinite(realBst) && realBst >= 180 ? Math.round(realBst) : null;
    if (bst === null) {
      if (COST_9_IDS.has(id)) bst = id === 493 ? 720 : 680;
      else if (COST_8_IDS.has(id)) bst = (id === 718 || id === 801 || id === 802 || id === 1024) ? 600 : 680;
      else if (COST_7_IDS.has(id)) bst = id === 486 ? 670 : 590;
      else if (COST_6_SUB_IDS.has(id)) bst = 570;
      else if (COST_6_PSEUDO_FINAL_IDS.has(id)) bst = 600;
      else if (PSEUDO_MID_IDS.has(id)) bst = 415;
      else if (PSEUDO_BASE_IDS.has(id)) bst = 300;
      else if (STARTER_FINAL_IDS.has(id)) bst = 530;
      else if (COST_5_POWER_IDS.has(id)) bst = 525;
      else if (STARTER_MID_IDS.has(id)) bst = 405;
      else if (COST_4_IDS.has(id)) bst = 475;
      else if (COST_3_BASE_IDS.has(id)) bst = 315;
      else if (COST_1_IDS.has(id)) bst = 245 + (id % 5) * 18;
      else bst = 330 + ((id * 29) % 135);
    }
    const cost = inferCost(bst, id);
    const stage = inferStage(bst, id);
    const catchRate = inferCatchRate(id, cost, stage);
    return { bst, cost, stage, catchRate };
  }

  function normalizeSpeciesBalance(sp) {
    if (!sp || !sp.id) return sp;
    const seed = SEED_POKEMON.find(s => s.id === sp.id);
    if (seed) {
      return {
        ...seed,
        ...sp,
        bst: seed.bst,
        baseStats: sp.baseStats || seed.baseStats,
        catchRate: Number.isFinite(sp.catchRate) ? sp.catchRate : seed.catchRate,
        cost: seed.cost,
        stage: seed.stage,
        ability: sp.ability && sp.ability !== "Instinto Abisal" ? sp.ability : seed.ability,
        passive: sp.passive && sp.passive !== "Adaptabilidad" ? sp.passive : seed.passive
      };
    }
    const hasRealBst = !!(sp.baseStats && sp.bst >= 180);
    const bal = inferSpeciesBalance(sp.id, sp.types, hasRealBst ? sp.bst : null);
    const finalBst = hasRealBst ? sp.bst : bal.bst;
    return {
      ...sp,
      bst: finalBst,
      cost: Math.max(bal.cost, inferCost(finalBst, sp.id)),
      stage: bal.stage,
      catchRate: Number.isFinite(sp.catchRate) ? sp.catchRate : bal.catchRate,
      passive: sp.passive === "Adaptabilidad" ? "Espíritu Firme" : (sp.passive || "Espíritu Firme")
    };
  }

  function getEffectiveCost(sp, unlockedEntry) {
    const base = Math.max(1, Number(sp?.cost) || 3);
    const red = Math.max(0, Math.min(2, Number(unlockedEntry?.costReduced) || 0));
    return Math.max(1, base - red);
  }

  function getInferredBaseStats(species) {
    if (species && species.baseStats && species.baseStats.hp) return species.baseStats;
    const total = Math.max(200, Number(species?.bst) || 330);
    const types = (species && species.types) || ["Normal"];
    const w = { hp: 1.0, atk: 1.0, def: 1.0, spa: 1.0, spd: 1.0, spe: 1.0 };
    if (types.some(t => ["Lucha", "Tierra", "Roca", "Bicho", "Acero"].includes(t))) { w.atk += 0.2; w.def += 0.14; w.spa -= 0.12; }
    if (types.some(t => ["Psíquico", "Fantasma", "Hada", "Eléctrico", "Hielo", "Fuego"].includes(t))) { w.spa += 0.2; w.spd += 0.1; w.atk -= 0.1; }
    if (types.some(t => ["Volador", "Eléctrico", "Siniestro", "Dragón"].includes(t))) { w.spe += 0.18; }
    if (types.some(t => ["Agua", "Planta", "Veneno", "Normal"].includes(t))) { w.hp += 0.14; w.spd += 0.08; }
    const sumW = w.hp + w.atk + w.def + w.spa + w.spd + w.spe;
    return {
      hp: Math.max(25, Math.round((total * w.hp) / sumW)),
      atk: Math.max(25, Math.round((total * w.atk) / sumW)),
      def: Math.max(25, Math.round((total * w.def) / sumW)),
      spa: Math.max(25, Math.round((total * w.spa) / sumW)),
      spd: Math.max(25, Math.round((total * w.spd) / sumW)),
      spe: Math.max(25, Math.round((total * w.spe) / sumW))
    };
  }


  function getSpriteUrl(id, shiny = false) {
    return shiny
      ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${id}.png`
      : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
  }

  function getBackSpriteUrl(id, shiny = false) {
    return shiny
      ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/shiny/${id}.png`
      : `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${id}.png`;
  }

  function getShinyMeta(tier) {
    const t = Math.max(0, Math.min(3, Math.floor(Number(tier) || 0)));
    if (t === 1) {
      return { tier: 1, stars: "★", color: "#fde047", cls: "shiny-t1", useShinySprite: true, filter: "none" };
    }
    if (t === 2) {
      return { tier: 2, stars: "★★", color: "#38bdf8", cls: "shiny-t2", useShinySprite: true, filter: "hue-rotate(155deg) saturate(1.25)" };
    }
    if (t === 3) {
      return { tier: 3, stars: "★★★", color: "#ef4444", cls: "shiny-t3", useShinySprite: true, filter: "hue-rotate(305deg) saturate(1.4)" };
    }
    return { tier: 0, stars: "", color: "", cls: "", useShinySprite: false, filter: "none" };
  }

  // Learnsets curados por nivel y evolución (más generador determinista para las 1.025 especies)
  const CURATED_LEARNSETS = {
    1: [{ level: 1, name: "Placaje" }, { level: 3, name: "Látigo Cepa" }, { level: 9, name: "Ácido" }, { level: 13, name: "Hoja Afilada" }, { level: 18, name: "Drenadoras" }, { level: 24, name: "Gigadrenado" }, { level: 30, name: "Bomba Lodo" }, { level: 38, name: "Energibola" }, { level: 44, name: "Síntesis" }],
    2: [{ level: 1, name: "Látigo Cepa" }, { level: 16, name: "Hoja Afilada", onEvolve: true }, { level: 22, name: "Gigadrenado" }, { level: 30, name: "Bomba Lodo" }, { level: 40, name: "Energibola" }],
    3: [{ level: 1, name: "Gigadrenado" }, { level: 32, name: "Bomba Lodo", onEvolve: true }, { level: 40, name: "Energibola" }, { level: 48, name: "Tierra Viva" }],
    4: [{ level: 1, name: "Placaje" }, { level: 4, name: "Ascuas" }, { level: 10, name: "Ataque Rápido" }, { level: 14, name: "Colmillo Ígneo" }, { level: 20, name: "Furia Dragón" }, { level: 28, name: "Lanzallamas" }, { level: 38, name: "Garra Dragón" }, { level: 48, name: "Envite Ígneo" }],
    5: [{ level: 1, name: "Colmillo Ígneo" }, { level: 16, name: "Furia Dragón", onEvolve: true }, { level: 26, name: "Lanzallamas" }, { level: 36, name: "Danza Dragón" }],
    6: [{ level: 1, name: "Lanzallamas" }, { level: 36, name: "Tajo Aéreo", onEvolve: true }, { level: 44, name: "Pulso Dragón" }, { level: 54, name: "Envite Ígneo" }],
    7: [{ level: 1, name: "Placaje" }, { level: 4, name: "Pistola Agua" }, { level: 10, name: "Mordisco" }, { level: 14, name: "Hidropulso" }, { level: 22, name: "Cascada" }, { level: 30, name: "Surf" }, { level: 40, name: "Rayo Hielo" }, { level: 48, name: "Foco Resplandor" }],
    8: [{ level: 1, name: "Hidropulso" }, { level: 16, name: "Cascada", onEvolve: true }, { level: 28, name: "Surf" }, { level: 38, name: "Rayo Hielo" }],
    9: [{ level: 1, name: "Surf" }, { level: 36, name: "Foco Resplandor", onEvolve: true }, { level: 44, name: "Esfera Aural" }, { level: 52, name: "Rayo Hielo" }],
    25: [{ level: 1, name: "Impactrueno" }, { level: 4, name: "Ataque Rápido" }, { level: 12, name: "Chispa" }, { level: 18, name: "Onda Trueno" }, { level: 28, name: "Rayo" }, { level: 40, name: "Placaje Eléctrico" }],
    26: [{ level: 1, name: "Rayo", onEvolve: true }, { level: 20, name: "Onda Trueno" }, { level: 34, name: "Placaje Eléctrico" }, { level: 44, name: "Maquinación" }],
    92: [{ level: 1, name: "Ácido" }, { level: 5, name: "Sombra Vil" }, { level: 12, name: "Hipnosis" }, { level: 20, name: "Garra Umbría" }, { level: 28, name: "Bola Sombra" }, { level: 36, name: "Bomba Lodo" }],
    93: [{ level: 1, name: "Garra Umbría" }, { level: 25, name: "Bola Sombra", onEvolve: true }, { level: 34, name: "Bomba Lodo" }, { level: 44, name: "Maldición" }],
    94: [{ level: 1, name: "Bola Sombra", onEvolve: true }, { level: 32, name: "Bomba Lodo" }, { level: 42, name: "Maquinación" }, { level: 50, name: "Onda Certera" }],
    447: [{ level: 1, name: "Placaje" }, { level: 5, name: "Ultrapuño" }, { level: 12, name: "Corpulencia" }, { level: 20, name: "Demolición" }, { level: 28, name: "Esfera Aural" }],
    448: [{ level: 1, name: "Demolición" }, { level: 25, name: "Esfera Aural", onEvolve: true }, { level: 34, name: "Puño Bala" }, { level: 42, name: "A Bocajarro" }, { level: 50, name: "Danza Espada" }],
    718: [{ level: 1, name: "Dragoaliento" }, { level: 15, name: "Disparo Lodo" }, { level: 30, name: "Danza Dragón" }, { level: 45, name: "Mil Flechas" }, { level: 55, name: "Garra Dragón" }, { level: 65, name: "Terremoto" }, { level: 75, name: "Enfado" }],
    717: [{ level: 1, name: "Tajo Umbrío" }, { level: 25, name: "Pulso Umbrío" }, { level: 40, name: "Ala Mortífera" }, { level: 55, name: "Onda Certera" }, { level: 65, name: "Respiro" }],
    800: [{ level: 1, name: "Psicorrayo" }, { level: 30, name: "Pulso Dragón" }, { level: 50, name: "Paz Mental" }, { level: 65, name: "Láser Prisma" }, { level: 80, name: "Meteoro Draco" }],
    493: [{ level: 1, name: "Velocidad Extrema" }, { level: 40, name: "Recuperación" }, { level: 60, name: "Danza Espada" }, { level: 80, name: "Sentencia" }, { level: 90, name: "Fuerza Lunar" }]
  };

  function getLearnsetForSpecies(speciesOrTypes) {
    const isObj = speciesOrTypes && typeof speciesOrTypes === "object" && !Array.isArray(speciesOrTypes);
    const id = isObj ? speciesOrTypes.id : null;
    if (id && CURATED_LEARNSETS[id]) {
      return CURATED_LEARNSETS[id].map(e => ({ ...e, move: getMoveByName(e.name) })).filter(e => e.move);
    }
    const types = isObj ? (speciesOrTypes.types || ["Normal"]) : (Array.isArray(speciesOrTypes) ? speciesOrTypes : ["Normal"]);
    const stage = isObj ? (speciesOrTypes.stage || 1) : 1;
    const t1 = types[0] || "Normal";
    const t2 = types[1] && types[1] !== t1 ? types[1] : null;
    const p1 = MOVES_BY_TYPE[t1] || MOVES_BY_TYPE.Normal;
    const p2 = t2 ? (MOVES_BY_TYPE[t2] || MOVES_BY_TYPE.Normal) : null;
    const entries = [];
    const seen = new Set();
    const push = (level, mv, onEvolve = false) => {
      if (!mv || seen.has(mv.name)) return;
      seen.add(mv.name);
      entries.push({ level, name: mv.name, onEvolve, move: { ...mv } });
    };
    push(1, MOVES_BY_TYPE.Normal[0]);
    push(1, p1[0]);
    if (p2) push(8, p2[0]);
    else push(8, MOVES_BY_TYPE.Normal[1]);
    if (p1[1]) push(stage >= 2 ? 12 : 14, p1[1], stage === 2);
    if (p2 && p2[1]) push(19, p2[1]);
    else push(19, MOVES_BY_TYPE.Normal[2]);
    if (p1[2]) push(26, p1[2], stage === 3);
    if (p1[3]) push(34, p1[3]);
    if (p2 && p2[2]) push(40, p2[2]);
    else push(40, MOVES_BY_TYPE.Normal[4]);
    if (p1[4]) push(48, p1[4]);
    if (p1[5]) push(56, p1[5]);
    return entries.sort((a, b) => a.level - b.level);
  }

  function getEligibleStartMoves(baseSpecies, unlockedSpecialMoves = []) {
    const baseMoves = baseSpecies
      ? getLearnsetForSpecies(baseSpecies).filter(e => e.level <= 5)
      : [];
    const unlocked = Array.isArray(unlockedSpecialMoves)
      ? Array.from(new Set(unlockedSpecialMoves.filter(Boolean)))
      : [];
    const allowedNames = new Set([
      ...baseMoves.map(e => e.name).filter(Boolean),
      ...unlocked
    ]);
    return { baseMoves, unlocked, allowedNames };
  }

  function buildDefaultMoves(types, level = 5, specialMovesArg = null, species = null) {
    const learnset = getLearnsetForSpecies(species || types);
    const unlocked = learnset.filter(e => e.level <= level).map(e => e.move);
    const selected = [];
    const addMove = (mv) => {
      if (!mv || selected.some(s => s.name === mv.name)) return;
      selected.push({ ...mv, pp: mv.maxPp });
    };

    // Tomar los últimos movimientos más fuertes aprendidos hasta este nivel (dejando hueco para STAB)
    const specials = Array.isArray(specialMovesArg)
      ? specialMovesArg.filter(Boolean)
      : (specialMovesArg ? [specialMovesArg] : []);
    const specMoves = specials.map(n => getMoveByName(n)).filter(Boolean);
    const maxSpecials = Math.min(2, specMoves.length);

    const recentLearned = unlocked.slice().reverse();
    // Priorizar el movimiento STAB más fuerte aprendido
    const t1 = (types && types[0]) || "Normal";
    const t2 = (types && types[1]) || null;
    const bestStab1 = recentLearned.find(m => m.type === t1 && m.power > 0);
    if (bestStab1) addMove(bestStab1);
    if (t2 && t2 !== t1) {
      const bestStab2 = recentLearned.find(m => m.type === t2 && m.power > 0);
      if (bestStab2) addMove(bestStab2);
    }

    // Añadir movimientos especiales desbloqueados (hasta 2 en el set inicial)
    for (let i = 0; i < maxSpecials; i++) {
      addMove(specMoves[i]);
    }

    // Completar hasta 4 con el resto de movimientos del learnset
    for (const mv of recentLearned) {
      if (selected.length >= 4) break;
      addMove(mv);
    }
    if (selected.length < 3) {
      const p1 = MOVES_BY_TYPE[t1] || MOVES_BY_TYPE.Normal;
      addMove(p1[0]);
      addMove(MOVES_BY_TYPE.Normal[1]);
    }
    return selected.slice(0, 4);
  }

  // Carga híbrida: 44 especies base inmediatas + descarga/caché de los 1.025 desde PokéAPI
  async function loadFullPokedex(onProgress) {
    const map = new Map();
    SEED_POKEMON.forEach(p => map.set(p.id, normalizeSpeciesBalance({ ...p })));

    const cacheKey = "pokeabyss_dex_1025_v3";
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const arr = JSON.parse(cached);
        arr.forEach(p => {
          if (!map.has(p.id)) map.set(p.id, normalizeSpeciesBalance(p));
        });
        if (onProgress) onProgress(100, `1.025 especies cargadas desde caché local`);
        return Array.from(map.values()).sort((a, b) => a.id - b.id);
      }
    } catch (_) {}

    try {
      if (onProgress) onProgress(20, "Descargando listado 1.025 especies de PokéAPI...");
      const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=1025");
      const data = await res.json();
      const results = data.results || [];
      const generated = [];
      // Obtener los tipos REALES de los 1.025 Pokémon con solo 18 peticiones a PokéAPI
      if (onProgress) onProgress(45, "Cargando tipos reales de los 1.025 Pokémon...");
      const typeMap = {};
      const enTypes = Object.keys(TYPE_EN_TO_ES);
      await Promise.all(enTypes.map(async enT => {
        try {
          const tRes = await fetch(`https://pokeapi.co/api/v2/type/${enT}`);
          if (!tRes.ok) return;
          const tData = await tRes.json();
          const esT = TYPE_EN_TO_ES[enT];
          (tData.pokemon || []).forEach(pEntry => {
            const m = (pEntry.pokemon?.url || "").match(/\/pokemon\/(\d+)\//);
            if (!m) return;
            const pid = parseInt(m[1], 10);
            if (pid < 1 || pid > 1025) return;
            if (!typeMap[pid]) typeMap[pid] = [];
            typeMap[pid][pEntry.slot - 1] = esT;
          });
        } catch (_) {}
      }));

      results.forEach((entry, idx) => {
        const id = idx + 1;
        if (map.has(id)) {
          generated.push(map.get(id));
          return;
        }
        const rawName = entry.name.charAt(0).toUpperCase() + entry.name.slice(1).replace(/-/g, " ");
        const realTypes = (typeMap[id] || []).filter(Boolean);
        const types = realTypes.length ? realTypes : ["Normal"];
        const t1 = types[0];
        const bal = inferSpeciesBalance(id, types, null);
        const biomeObj = BIOMES[id % 28];
        const sp = {
          id,
          name: rawName,
          types,
          bst: bal.bst,
          cost: bal.cost,
          catchRate: bal.catchRate,
          gen: inferGen(id),
          stage: bal.stage,
          evolvesTo: null,
          biome: biomeObj.name,
          ability: "Instinto Abisal",
          passive: "Espíritu Firme",
          eggMove: (MOVES_BY_TYPE[t1] || MOVES_BY_TYPE.Normal).slice(-1)[0].name
        };
        map.set(id, sp);
        generated.push(sp);
      });
      try {
        localStorage.setItem(cacheKey, JSON.stringify(generated));
      } catch (_) {}
      if (onProgress) onProgress(100, "1.025 Pokémon sincronizados y listos");
    } catch (_) {
      if (onProgress) onProgress(100, "Modo offline: catálogo base activo");
    }

    return Array.from(map.values()).sort((a, b) => a.id - b.id);
  }

  // Comprueba (y cachea) si una especie es forma base (no evolución) vía PokéAPI
  const _baseFormCacheKey = "pokeabyss_base_forms_v1";
  let _baseFormCache = {};
  try { _baseFormCache = JSON.parse(localStorage.getItem(_baseFormCacheKey) || "{}"); } catch (_) {}

  async function isBaseSpecies(sp) {
    if (!sp) return false;
    const id = Number(sp.id);
    if (!Number.isFinite(id) || id <= 0) return false;
    if (_baseIdMap[id] !== undefined) return Number(_baseIdMap[id]) === id;
    if (STARTER_IDS.includes(id)) return true;
    if (_fallbackParentMap[id]) return false;
    const baseId = await resolveBaseId(id);
    return baseId === id;
  }

  function isBaseSpeciesSync(spOrId) {
    const id = Number(spOrId && typeof spOrId === "object" ? spOrId.id : spOrId);
    if (!Number.isFinite(id) || id <= 0) return false;
    if (_baseIdMap[id] !== undefined) return Number(_baseIdMap[id]) === id;
    if (STARTER_IDS.includes(id)) return true;
    if (_fallbackParentMap[id]) return false;
    if (_baseFormCache[id] !== undefined) return !!_baseFormCache[id];
    if (STARTER_MID_IDS.has(id) || STARTER_FINAL_IDS.has(id) || PSEUDO_MID_IDS.has(id) || COST_6_PSEUDO_FINAL_IDS.has(id)) {
      return false;
    }
    return true;
  }


  // 4 movimientos especiales por Pokémon (inspirados en Egg Moves de PokéRogue + fallback por tipo)
  const CURATED_SPECIAL_MOVES = {
    1:   ["Gigadrenado", "Tierra Viva", "Bomba Lodo", "Drenadoras"],
    4:   ["Furia Dragón", "Beso Drenaje", "Tierra Viva", "Velo Sagrado"],
    7:   ["Hidropulso", "Esfera Aural", "Rayo Hielo", "Coraza Trampa"],
    25:  ["Placaje Eléctrico", "Surf", "Vuelo", "Deseo"],
    133: ["Vozarrón", "Beso Drenaje", "Maldición", "Deseo"],
    150: ["Psicoonda", "Esfera Aural", "Paz Mental", "Recuperación"],
    252: ["Hoja Aguda", "Fuerza Bruta", "Danza Espada", "Pulso Dragón"],
    255: ["Envite Ígneo", "Patada Salto Alta", "Danza Espada", "Pájaro Osado"],
    258: ["Cascada", "Terremoto", "Avalancha", "Coraza Trampa"],
    448: ["Esfera Aural", "Velocidad Extrema", "Puño Meteoro", "Danza Espada"],
    493: ["Sentencia", "Recuperación", "Danza Espada", "Velocidad Extrema"],
    717: ["Ala Mortífera", "Pulso Umbrío", "Onda Certera", "Respiro"],
    800: ["Láser Prisma", "Meteoro Draco", "Paz Mental", "Sol Matinal"],
    906: ["Truco Floral", "Tajo Umbrío", "Ida y Vuelta", "Púa Tóxica"],
    909: ["Canto Ardiente", "Bola Sombra", "Relajo", "Tierra Viva"],
    912: ["Danza Acuática", "A Bocajarro", "Pájaro Osado", "Danza Espada"]
  };

  function getSpecialMoves(sp) {
    if (!sp) return ["Placaje", "Ataque Rápido", "Protección", "Descanso"];
    if (Array.isArray(sp.specialMoves) && sp.specialMoves.length === 4) return sp.specialMoves;
    if (CURATED_SPECIAL_MOVES[sp.id]) return [...CURATED_SPECIAL_MOVES[sp.id]];
    const out = [];
    const pushUnique = (name) => {
      if (name && !out.includes(name) && out.length < 4) out.push(name);
    };
    if (sp.eggMove) pushUnique(sp.eggMove);
    const types = Array.isArray(sp.types) && sp.types.length ? sp.types : ["Normal"];
    types.forEach(t => {
      const list = MOVES_BY_TYPE[t] || MOVES_BY_TYPE.Normal || [];
      for (let i = list.length - 1; i >= 0; i--) {
        pushUnique(list[i].name);
        if (out.length >= 4) break;
      }
    });
    const extras = ["Danza Espada", "Paz Mental", "Recuperación", "Protección", "Foco Energía", "Deseo"];
    for (const ex of extras) {
      if (out.length >= 4) break;
      pushUnique(ex);
    }
    return out.slice(0, 4);
  }


  // Cache y consulta de cadenas de evolución por nivel vía PokéAPI
  // Cache y consulta robusta de cadenas de evolución (v2 evita nulos envenenados por fallos de red)
  const _evoCacheKey = "pokeabyss_evo_info_v3";
  let _evoCache = {};
  try { _evoCache = JSON.parse(localStorage.getItem(_evoCacheKey) || "{}"); } catch (_) {}

  const FALLBACK_EVO_MAP = {
    // Gen 1
    1: { evolvesTo: 2, minLevel: 16, trigger: "level-up" }, 2: { evolvesTo: 3, minLevel: 32, trigger: "level-up" },
    4: { evolvesTo: 5, minLevel: 16, trigger: "level-up" }, 5: { evolvesTo: 6, minLevel: 36, trigger: "level-up" },
    7: { evolvesTo: 8, minLevel: 16, trigger: "level-up" }, 8: { evolvesTo: 9, minLevel: 36, trigger: "level-up" },
    10: { evolvesTo: 11, minLevel: 7, trigger: "level-up" }, 11: { evolvesTo: 12, minLevel: 10, trigger: "level-up" },
    13: { evolvesTo: 14, minLevel: 7, trigger: "level-up" }, 14: { evolvesTo: 15, minLevel: 10, trigger: "level-up" },
    16: { evolvesTo: 17, minLevel: 18, trigger: "level-up" }, 17: { evolvesTo: 18, minLevel: 36, trigger: "level-up" },
    19: { evolvesTo: 20, minLevel: 20, trigger: "level-up" }, 21: { evolvesTo: 22, minLevel: 20, trigger: "level-up" },
    23: { evolvesTo: 24, minLevel: 22, trigger: "level-up" },
    25: { evolvesTo: 26, minLevel: null, trigger: "use-item", itemName: "thunder-stone" },
    27: { evolvesTo: 28, minLevel: 22, trigger: "level-up" },
    37: { evolvesTo: 38, minLevel: null, trigger: "use-item", itemName: "fire-stone" },
    58: { evolvesTo: 59, minLevel: null, trigger: "use-item", itemName: "fire-stone" },
    63: { evolvesTo: 64, minLevel: 16, trigger: "level-up" },
    64: { evolvesTo: 65, minLevel: null, trigger: "trade", itemName: "linking-cord" },
    66: { evolvesTo: 67, minLevel: 28, trigger: "level-up" },
    67: { evolvesTo: 68, minLevel: null, trigger: "trade", itemName: "linking-cord" },
    74: { evolvesTo: 75, minLevel: 25, trigger: "level-up" },
    75: { evolvesTo: 76, minLevel: null, trigger: "trade", itemName: "linking-cord" },
    92: { evolvesTo: 93, minLevel: 25, trigger: "level-up" },
    93: { evolvesTo: 94, minLevel: null, trigger: "trade", itemName: "linking-cord" },
    95: { evolvesTo: 208, minLevel: null, trigger: "trade", itemName: "metal-coat" },
    112: { evolvesTo: 464, minLevel: null, trigger: "trade", itemName: "protector" },
    117: { evolvesTo: 230, minLevel: null, trigger: "trade", itemName: "dragon-scale" },
    123: { evolvesTo: 212, minLevel: null, trigger: "trade", itemName: "metal-coat" },
    125: { evolvesTo: 466, minLevel: null, trigger: "trade", itemName: "electirizer" },
    126: { evolvesTo: 467, minLevel: null, trigger: "trade", itemName: "magmarizer" },
    129: { evolvesTo: 130, minLevel: 20, trigger: "level-up" },
    133: {
      evolvesTo: 134, minLevel: null, trigger: "use-item", itemName: "water-stone",
      branches: [
        { evolvesTo: 134, trigger: "use-item", itemName: "water-stone" },
        { evolvesTo: 135, trigger: "use-item", itemName: "thunder-stone" },
        { evolvesTo: 136, trigger: "use-item", itemName: "fire-stone" },
        { evolvesTo: 470, trigger: "use-item", itemName: "leaf-stone" },
        { evolvesTo: 471, trigger: "use-item", itemName: "ice-stone" }
      ]
    },
    137: { evolvesTo: 233, minLevel: null, trigger: "trade", itemName: "up-grade" },
    147: { evolvesTo: 148, minLevel: 30, trigger: "level-up" },
    148: { evolvesTo: 149, minLevel: 55, trigger: "level-up" },
    207: { evolvesTo: 472, minLevel: null, trigger: "use-item", itemName: "razor-fang" },
    215: { evolvesTo: 461, minLevel: null, trigger: "use-item", itemName: "razor-claw" },
    233: { evolvesTo: 474, minLevel: null, trigger: "trade", itemName: "dubious-disc" },
    349: { evolvesTo: 350, minLevel: null, trigger: "trade", itemName: "prism-scale" },
    356: { evolvesTo: 477, minLevel: null, trigger: "trade", itemName: "reaper-cloth" },
    440: { evolvesTo: 113, minLevel: null, trigger: "use-item", itemName: "oval-stone" },
    682: { evolvesTo: 683, minLevel: null, trigger: "trade", itemName: "sachet" },
    684: { evolvesTo: 685, minLevel: null, trigger: "trade", itemName: "whipped-dream" },
    840: {
      evolvesTo: 841, minLevel: null, trigger: "use-item", itemName: "tart-apple",
      branches: [
        { evolvesTo: 841, trigger: "use-item", itemName: "tart-apple" },
        { evolvesTo: 842, trigger: "use-item", itemName: "sweet-apple" }
      ]
    },
    854: { evolvesTo: 855, minLevel: null, trigger: "use-item", itemName: "cracked-pot" },
    // Gen 2
    152: { evolvesTo: 153, minLevel: 16, trigger: "level-up" }, 153: { evolvesTo: 154, minLevel: 32, trigger: "level-up" },
    155: { evolvesTo: 156, minLevel: 14, trigger: "level-up" }, 156: { evolvesTo: 157, minLevel: 36, trigger: "level-up" },
    158: { evolvesTo: 159, minLevel: 18, trigger: "level-up" }, 159: { evolvesTo: 160, minLevel: 30, trigger: "level-up" },
    // Gen 3
    252: { evolvesTo: 253, minLevel: 16, trigger: "level-up" }, 253: { evolvesTo: 254, minLevel: 36, trigger: "level-up" },
    255: { evolvesTo: 256, minLevel: 16, trigger: "level-up" }, 256: { evolvesTo: 257, minLevel: 36, trigger: "level-up" },
    258: { evolvesTo: 259, minLevel: 16, trigger: "level-up" }, 259: { evolvesTo: 260, minLevel: 36, trigger: "level-up" },
    // Gen 4
    387: { evolvesTo: 388, minLevel: 18, trigger: "level-up" }, 388: { evolvesTo: 389, minLevel: 32, trigger: "level-up" },
    390: { evolvesTo: 391, minLevel: 14, trigger: "level-up" }, 391: { evolvesTo: 392, minLevel: 36, trigger: "level-up" },
    393: { evolvesTo: 394, minLevel: 16, trigger: "level-up" }, 394: { evolvesTo: 395, minLevel: 36, trigger: "level-up" },
    447: { evolvesTo: 448, minLevel: 25, trigger: "happiness" },
    // Gen 5
    495: { evolvesTo: 496, minLevel: 17, trigger: "level-up" }, 496: { evolvesTo: 497, minLevel: 36, trigger: "level-up" },
    498: { evolvesTo: 499, minLevel: 17, trigger: "level-up" }, 499: { evolvesTo: 500, minLevel: 36, trigger: "level-up" },
    501: { evolvesTo: 502, minLevel: 17, trigger: "level-up" }, 502: { evolvesTo: 503, minLevel: 36, trigger: "level-up" },
    // Gen 6
    650: { evolvesTo: 651, minLevel: 16, trigger: "level-up" }, 651: { evolvesTo: 652, minLevel: 36, trigger: "level-up" },
    653: { evolvesTo: 654, minLevel: 16, trigger: "level-up" }, 654: { evolvesTo: 655, minLevel: 36, trigger: "level-up" },
    656: { evolvesTo: 657, minLevel: 16, trigger: "level-up" }, 657: { evolvesTo: 658, minLevel: 36, trigger: "level-up" },
    // Gen 7
    722: { evolvesTo: 723, minLevel: 17, trigger: "level-up" }, 723: { evolvesTo: 724, minLevel: 34, trigger: "level-up" },
    725: { evolvesTo: 726, minLevel: 17, trigger: "level-up" }, 726: { evolvesTo: 727, minLevel: 34, trigger: "level-up" },
    728: { evolvesTo: 729, minLevel: 17, trigger: "level-up" }, 729: { evolvesTo: 730, minLevel: 34, trigger: "level-up" },
    // Gen 8
    810: { evolvesTo: 811, minLevel: 16, trigger: "level-up" }, 811: { evolvesTo: 812, minLevel: 35, trigger: "level-up" },
    813: { evolvesTo: 814, minLevel: 16, trigger: "level-up" }, 814: { evolvesTo: 815, minLevel: 35, trigger: "level-up" },
    816: { evolvesTo: 817, minLevel: 16, trigger: "level-up" }, 817: { evolvesTo: 818, minLevel: 35, trigger: "level-up" },
    // Gen 9
    906: { evolvesTo: 907, minLevel: 16, trigger: "level-up" }, 907: { evolvesTo: 908, minLevel: 36, trigger: "level-up" },
    909: { evolvesTo: 910, minLevel: 16, trigger: "level-up" }, 910: { evolvesTo: 911, minLevel: 36, trigger: "level-up" },
    912: { evolvesTo: 913, minLevel: 16, trigger: "level-up" }, 913: { evolvesTo: 914, minLevel: 36, trigger: "level-up" }
  };

  // Mapa id -> baseId (cacheado en localStorage; respaldo con FALLBACK_EVO_MAP y SEED_POKEMON invertidos)
  const _fallbackParentMap = {};
  Object.entries(FALLBACK_EVO_MAP).forEach(([fromId, info]) => {
    if (info && info.evolvesTo) {
      _fallbackParentMap[Number(info.evolvesTo)] = Number(fromId);
    }
  });
  SEED_POKEMON.forEach(sp => {
    if (sp && typeof sp.evolvesTo === "number" && !_fallbackParentMap[sp.evolvesTo]) {
      _fallbackParentMap[sp.evolvesTo] = Number(sp.id);
    }
  });

  const _baseIdMapKey = "pokeabyss_base_id_map_v1";
  let _baseIdMap = {};
  try { _baseIdMap = JSON.parse(localStorage.getItem(_baseIdMapKey) || "{}"); } catch (_) {}
  const _baseIdPending = new Map();

  function _saveBaseIdMap() {
    try { localStorage.setItem(_baseIdMapKey, JSON.stringify(_baseIdMap)); } catch (_) {}
    try { localStorage.setItem(_baseFormCacheKey, JSON.stringify(_baseFormCache)); } catch (_) {}
  }

  function _extractSpeciesIdFromUrl(url) {
    const m = /\/(\d+)\/?$/.exec(url || "");
    return m ? Number(m[1]) : null;
  }

  function getBaseId(id) {
    const num = Number(id);
    if (!Number.isFinite(num) || num <= 0) return id;
    if (_baseIdMap[num] !== undefined) return Number(_baseIdMap[num]);
    let cur = num;
    const visited = new Set([cur]);
    for (let i = 0; i < 5; i++) {
      if (_baseIdMap[cur] !== undefined) return Number(_baseIdMap[cur]);
      const parent = _fallbackParentMap[cur];
      if (!parent || visited.has(parent)) break;
      visited.add(parent);
      cur = parent;
    }
    return cur;
  }

  function registerBaseIdLink(id, baseId) {
    const cid = Number(id);
    const bid = Number(baseId);
    if (!Number.isFinite(cid) || !Number.isFinite(bid) || cid <= 0 || bid <= 0) return;
    _baseIdMap[cid] = bid;
    _baseIdMap[bid] = bid;
    _baseFormCache[cid] = cid === bid;
    _baseFormCache[bid] = true;
    _saveBaseIdMap();
  }

  function hasCachedBaseId(id) {
    const num = Number(id);
    return Number.isFinite(num) && _baseIdMap[num] !== undefined;
  }

  function _cacheChainBaseIds(rootNode) {
    if (!rootNode) return;
    const rootId = _extractSpeciesIdFromUrl(rootNode.species && rootNode.species.url);
    if (!rootId) return;
    let changed = false;
    const walk = (node) => {
      if (!node) return;
      const nid = _extractSpeciesIdFromUrl(node.species && node.species.url);
      if (nid) {
        if (_baseIdMap[nid] !== rootId) {
          _baseIdMap[nid] = rootId;
          changed = true;
        }
        const isB = nid === rootId;
        if (_baseFormCache[nid] !== isB) {
          _baseFormCache[nid] = isB;
          changed = true;
        }
      }
      (node.evolves_to || []).forEach(walk);
    };
    walk(rootNode);
    if (changed) _saveBaseIdMap();
  }

  async function resolveBaseId(id) {
    const num = Number(id);
    if (!Number.isFinite(num) || num <= 0) return id;
    if (_baseIdMap[num] !== undefined) return Number(_baseIdMap[num]);
    if (_baseIdPending.has(num)) return _baseIdPending.get(num);

    const promise = (async () => {
      const chain = [];
      const visited = new Set();
      let cur = num;
      let resolvedBase = null;

      for (let hops = 0; hops < 5; hops++) {
        if (visited.has(cur)) break;
        visited.add(cur);
        chain.push(cur);
        if (_baseIdMap[cur] !== undefined) {
          resolvedBase = Number(_baseIdMap[cur]);
          break;
        }
        try {
          const res = await _fetchWithTimeout(`https://pokeapi.co/api/v2/pokemon-species/${cur}`);
          if (!res.ok) {
            resolvedBase = null;
            break;
          }
          const data = await res.json();
          const prevId = data.evolves_from_species
            ? _extractSpeciesIdFromUrl(data.evolves_from_species.url)
            : null;
          if (!prevId) {
            resolvedBase = cur;
            break;
          }
          cur = prevId;
        } catch (_) {
          resolvedBase = null;
          break;
        }
      }

      if (resolvedBase) {
        chain.forEach(cid => {
          _baseIdMap[cid] = resolvedBase;
          _baseFormCache[cid] = cid === resolvedBase;
        });
        _baseIdMap[resolvedBase] = resolvedBase;
        _baseFormCache[resolvedBase] = true;
        _saveBaseIdMap();
        return resolvedBase;
      }
      return getBaseId(num);
    })().finally(() => {
      _baseIdPending.delete(num);
    });

    _baseIdPending.set(num, promise);
    return promise;
  }

  async function _fetchWithTimeout(url, timeoutMs = 5000) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      return await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function _findEvoInChain(node, targetId) {
    if (!node) return null;
    const idMatch = /\/(\d+)\/?$/.exec((node.species && node.species.url) || "");
    const nodeId = idMatch ? Number(idMatch[1]) : null;
    const nexts = node.evolves_to || [];
    if (nodeId === targetId && nexts.length) {
      // 1) Prioridad: evolución estándar por nivel numérico (sin held_item)
      for (const nxt of nexts) {
        const nxtMatch = /\/(\d+)\/?$/.exec((nxt.species && nxt.species.url) || "");
        const nxtId = nxtMatch ? Number(nxtMatch[1]) : null;
        const det = (nxt.evolution_details || []).find(d => typeof d.min_level === "number" && !d.held_item?.name);
        if (nxtId && det) {
          return { evolvesTo: nxtId, minLevel: det.min_level, trigger: "level-up", itemName: null };
        }
      }
      // 2) Objeto, intercambio o held_item -> guardar itemName exacto de PokéAPI (o linking-cord)
      const itemBranches = [];
      for (const nxt of nexts) {
        const nxtMatch = /\/(\d+)\/?$/.exec((nxt.species && nxt.species.url) || "");
        const nxtId = nxtMatch ? Number(nxtMatch[1]) : null;
        if (!nxtId) continue;
        for (const d of (nxt.evolution_details || [])) {
          const trg = d.trigger?.name;
          if (trg === "use-item" || trg === "trade" || d.held_item?.name) {
            const exactItem = d.item?.name || d.held_item?.name || (trg === "trade" ? "linking-cord" : null);
            if (exactItem && !itemBranches.some(b => b.evolvesTo === nxtId && b.itemName === exactItem)) {
              itemBranches.push({
                evolvesTo: nxtId,
                minLevel: null,
                trigger: trg === "trade" ? "trade" : "use-item",
                itemName: exactItem
              });
            }
          }
        }
      }
      if (itemBranches.length > 0) {
        return { ...itemBranches[0], branches: itemBranches };
      }
      // 3) Nivel especial (amistad, afecto, movimiento, etc.) -> Nv. 25 en roguelike
      for (const nxt of nexts) {
        const nxtMatch = /\/(\d+)\/?$/.exec((nxt.species && nxt.species.url) || "");
        const nxtId = nxtMatch ? Number(nxtMatch[1]) : null;
        const det = (nxt.evolution_details || []).find(d =>
          d.min_happiness != null || d.min_affection != null || d.trigger?.name === "level-up"
        );
        if (nxtId && det) {
          return { evolvesTo: nxtId, minLevel: 25, trigger: "happiness", itemName: null };
        }
      }
      // 4) Fallback seguro si existe rama sin detalles claros
      const firstMatch = /\/(\d+)\/?$/.exec((nexts[0].species && nexts[0].species.url) || "");
      const firstId = firstMatch ? Number(firstMatch[1]) : null;
      return firstId ? { evolvesTo: firstId, minLevel: null, trigger: "use-item", itemName: null } : null;
    }
    for (const child of nexts) {
      const found = _findEvoInChain(child, targetId);
      if (found) return found;
    }
    return null;
  }

  async function getEvolutionInfo(sp) {
    if (!sp || !sp.id) return null;
    // Atajo instantáneo si los datos ya vienen en la especie (para item/trade exigir itemName exacto)
    if (typeof sp.evolvesTo === "number") {
      if (sp.evolveTrigger === "use-item" || sp.evolveTrigger === "trade") {
        const fbInfo = FALLBACK_EVO_MAP[sp.id];
        const exactItem = sp.evolveItem || fbInfo?.itemName || (sp.evolveTrigger === "trade" ? "linking-cord" : null);
        if (exactItem) {
          const branches = sp.evolveBranches || fbInfo?.branches || [{ evolvesTo: sp.evolvesTo, minLevel: null, trigger: sp.evolveTrigger, itemName: exactItem }];
          return { evolvesTo: sp.evolvesTo, minLevel: null, trigger: sp.evolveTrigger, itemName: exactItem, branches };
        }
      } else if (typeof sp.evolveLevel === "number") {
        return { evolvesTo: sp.evolvesTo, minLevel: sp.evolveLevel, trigger: sp.evolveTrigger || "level-up", itemName: null };
      } else if (sp.evolveTrigger === "happiness") {
        return { evolvesTo: sp.evolvesTo, minLevel: 25, trigger: "happiness", itemName: null };
      }
    }
    if (Object.prototype.hasOwnProperty.call(_evoCache, sp.id)) {
      return _evoCache[sp.id];
    }
    let fetchOk = false;
    try {
      const spRes = await _fetchWithTimeout(`https://pokeapi.co/api/v2/pokemon-species/${sp.id}`);
      if (spRes.ok) {
        const spData = await spRes.json();
        const chainUrl = spData.evolution_chain && spData.evolution_chain.url;
        if (chainUrl) {
          const chRes = await _fetchWithTimeout(chainUrl);
          if (chRes.ok) {
            const chData = await chRes.json();
            _cacheChainBaseIds(chData.chain);
            const info = _findEvoInChain(chData.chain, sp.id);
            fetchOk = true;
            _evoCache[sp.id] = info || null;
            try { localStorage.setItem(_evoCacheKey, JSON.stringify(_evoCache)); } catch (_) {}
            return _evoCache[sp.id];
          }
        }
      }
    } catch (_) {}

    const fb = FALLBACK_EVO_MAP[sp.id] || null;
    // Solo persistir si la red respondió correctamente; si falló, usar fallback sin envenenar caché
    if (fetchOk) {
      _evoCache[sp.id] = fb;
      try { localStorage.setItem(_evoCacheKey, JSON.stringify(_evoCache)); } catch (_) {}
    }
    return fb;
  }

  async function fetchSpeciesById(id) {
    try {
      const res = await _fetchWithTimeout(`https://pokeapi.co/api/v2/pokemon/${id}`);
      if (!res.ok) return null;
      const data = await res.json();
      const rawName = data.name || `#${id}`;
      const name = rawName.charAt(0).toUpperCase() + rawName.slice(1).replace(/-/g, " ");
      const types = (data.types || [])
        .sort((a, b) => a.slot - b.slot)
        .map(t => TYPE_EN_TO_ES[t.type?.name] || "Normal");
      const statMap = { hp: "hp", attack: "atk", defense: "def", "special-attack": "spa", "special-defense": "spd", speed: "spe" };
      const baseStats = {};
      (data.stats || []).forEach(s => {
        const k = statMap[s.stat?.name];
        if (k) baseStats[k] = Number(s.base_stat) || 50;
      });
      const hasFullStats = baseStats.hp && baseStats.atk && baseStats.def && baseStats.spa && baseStats.spd && baseStats.spe;
      const realBst = hasFullStats ? (baseStats.hp + baseStats.atk + baseStats.def + baseStats.spa + baseStats.spd + baseStats.spe) : null;
      const finalTypes = types.length ? types : ["Normal"];
      const bal = inferSpeciesBalance(id, finalTypes, realBst);
      const biomeObj = BIOMES[id % 28];
      return normalizeSpeciesBalance({
        id,
        name,
        types: finalTypes,
        bst: bal.bst,
        baseStats: hasFullStats ? baseStats : undefined,
        catchRate: bal.catchRate,
        cost: bal.cost,
        gen: inferGen(id),
        stage: bal.stage,
        evolvesTo: null,
        evolveLevel: null,
        evolveTrigger: null,
        biome: biomeObj.name,
        ability: "Instinto Abisal",
        passive: "Espíritu Firme",
        eggMove: (MOVES_BY_TYPE[finalTypes[0]] || MOVES_BY_TYPE.Normal).slice(-1)[0].name
      });
    } catch (_) {
      return null;
    }
  }

  ns.Catalog = {
    TYPE_COLORS,
    TYPE_EN_TO_ES,
    TYPE_CHART,
    NATURES,
    STAT_SHORT_LABELS,
    getNatureInfo,
    formatNaturePlain,
    formatNatureHtml,
    BIOMES,
    ITEMS,
    TYPE_BOOST_BY_HELD_ID,
    PACTS,
    ACT_BOSSES,
    STORY_DATA,
    TRAINERS,
    RIVAL_FLOORS,
    BIOME_MODIFIERS,
    getHeldItemDef,
    getHeldItemDisplayName,
    getHeldItemInfo,
    getTrainerSpriteUrl,
    getTrainerFallbackSpriteUrl,
    pickTrainerForBiome,
    getEffectiveMaxStack,
    canHoldMore,
    getMonNeededEvoItems,
    RELICS,
    MOVES_BY_TYPE,
    EXTRA_MOVES,
    STARTER_IDS,
    SEED_POKEMON,
    getSpriteUrl,
    getBackSpriteUrl,
    getShinyMeta,
    getMoveByName,
    getLearnsetForSpecies,
    getEligibleStartMoves,
    buildDefaultMoves,
    loadFullPokedex,
    isBaseSpecies,
    isBaseSpeciesSync,
    getBaseId,
    resolveBaseId,
    registerBaseIdLink,
    hasCachedBaseId,
    BASE_ID_MAP: _baseIdMap,
    getSpecialMoves,
    getEvolutionInfo,
    fetchSpeciesById,
    inferCost,
    inferStage,
    inferCatchRate,
    inferSpeciesBalance,
    normalizeSpeciesBalance,
    getEffectiveCost,
    getInferredBaseStats
  };
})(window.PokeAbyss);


/* ----------------------------------------------------------------------------
   [MOTOR MATEMÁTICO DE COMBATE Y CAPTURAS]  (origen: battle-math.js)
   ---------------------------------------------------------------------------- */
window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const { TYPE_CHART, NATURES, TYPE_BOOST_BY_HELD_ID, getInferredBaseStats, inferCatchRate } = ns.Catalog;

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

  function computeStats(species, level, ivs, natureName, shinyTier = 0, relics = [], evs = null, runMods = null) {
    const bs = (species && species.baseStats && species.baseStats.hp) ? species.baseStats : getInferredBaseStats(species);
    const iv = ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 };
    const ev = evs || (species && species.evs) || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
    const shinyBonus = relics.includes("prisma_fortuna") && shinyTier > 0 ? 1 + 0.05 * shinyTier : 1;
    const evioliteBonus = relics.includes("piedra_eterna") && species && species.evolvesTo ? 1.25 : 1;
    const hasAvariciaCurse = !!(runMods && Array.isArray(runMods.curses) && runMods.curses.includes("avaricia"));
    const hasSangrePact = !!(runMods && Array.isArray(runMods.pacts) && runMods.pacts.includes("sangre"));

    let maxHp = Math.floor(((2 * (bs.hp || 55) + (iv.hp || 15) + Math.floor((ev.hp || 0) / 4)) * level) / 100) + level + 10;
    if (hasAvariciaCurse) maxHp = Math.max(1, Math.floor(maxHp * 0.85));
    const calcOther = (key, extraMult = 1) => {
      const baseVal = bs[key] || 55;
      const raw = Math.floor(((2 * baseVal + (iv[key] || 15) + Math.floor((ev[key] || 0) / 4)) * level) / 100) + 5;
      const sangreMult = hasSangrePact && (key === "atk" || key === "spa") ? 1.25 : 1;
      return Math.max(4, Math.floor(raw * getNatureMultiplier(natureName, key) * shinyBonus * extraMult * sangreMult));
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

  function hasTrait(mon, names) {
    if (!mon) return false;
    const list = Array.isArray(names) ? names : [names];
    const ab = mon.ability || "";
    const pa = mon.passiveUnlocked ? (mon.passive || "") : "";
    return list.some(n => ab === n || pa === n);
  }

  let _itemsSuppressed = false;
  function setItemsSuppressed(flag) {
    _itemsSuppressed = !!flag;
  }

  function countHeld(mon, heldId) {
    if (_itemsSuppressed) return 0;
    return ((mon && mon.heldItems) || []).filter(h => h === heldId).length;
  }

  function getBossShieldsRemaining(mon) {
    if (!mon || !mon.bossSegments || mon.bossSegments <= 1) return mon && mon.hp > 0 ? 1 : 0;
    if (mon.hp <= 0) return 0;
    const segHp = mon.maxHp / mon.bossSegments;
    return Math.min(mon.bossSegments, Math.max(1, Math.ceil(mon.hp / segHp)));
  }

  function getFloorLevelProfile(floorNum) {
    const f = Math.max(1, Math.floor(Number(floorNum) || 1));
    let wildLevel;
    if (f <= 100) wildLevel = Math.round(4.4 + f * 0.56);
    else if (f <= 200) wildLevel = Math.round(60 + (f - 100) * 0.24);
    else if (f <= 300) wildLevel = Math.round(84 + (f - 200) * 0.145);
    else wildLevel = 100 + Math.floor((f - 300) * 0.5);

    const trainerLeadLevel = f <= 300 ? Math.min(100, wildLevel + 1) : wildLevel + 1;
    const trainerAceLevel = f <= 300 ? Math.min(100, wildLevel + 2) : wildLevel + 2;
    const trainerPartySize = f <= 40 ? 2 : f <= 120 ? 3 : 4;
    const guardianLevel = f <= 300 ? Math.min(100, wildLevel + (f >= 50 ? 3 : 2)) : wildLevel + 3;
    const anomalyLevel = f <= 300 ? Math.min(100, wildLevel + 3) : wildLevel + 4;

    const biomeEnd = Math.ceil(f / 10) * 10;
    let biomeCap;
    if (biomeEnd === 100) biomeCap = 66;
    else if (biomeEnd === 200) biomeCap = 89;
    else if (biomeEnd === 300) biomeCap = 100;
    else if (biomeEnd > 300) biomeCap = 100 + Math.floor((biomeEnd - 300) * 0.5) + 4;
    else {
      const endWild = biomeEnd <= 100
        ? Math.round(4.4 + biomeEnd * 0.56)
        : biomeEnd <= 200
          ? Math.round(60 + (biomeEnd - 100) * 0.24)
          : Math.round(84 + (biomeEnd - 200) * 0.145);
      biomeCap = Math.min(100, endWild + (biomeEnd >= 50 ? 3 : 2) + 1);
    }

    return {
      floor: f,
      wildLevel,
      trainerLeadLevel,
      trainerAceLevel,
      trainerPartySize,
      guardianLevel,
      anomalyLevel,
      majorBossLevels: { 100: 65, 200: 88, 300: 100 },
      biomeCap
    };
  }

  function getXpForNextLevel(level) {
    const lv = Math.max(1, Math.floor(Number(level) || 1));
    return Math.floor(14 + 0.58 * lv * lv + 12 * lv);
  }

  function calculateBattleExp(mon, enemy, isActive, biomeCap = 100, wildLevel = 5) {
    if (!mon || mon.hp <= 0 || !enemy) return 0;
    const baseExp = Math.floor(((enemy.bst || 350) / 5.5) * enemy.level / 5) + 18;
    let mult = 1.0;
    if (enemy.isBoss) mult *= 1.8;
    else if (enemy.isTrainer) mult *= 1.4;
    if (countHeld(mon, "lucky_egg") > 0) mult *= 1 + 0.3 * countHeld(mon, "lucky_egg");

    const levelDiff = Math.pow((2 * enemy.level + 10) / Math.max(1, enemy.level + mon.level + 10), 1.6);
    let share = isActive ? 1.0 : 0.6;
    if (!isActive && mon.level < wildLevel - 2) {
      share *= Math.min(1.35, 1 + (wildLevel - mon.level - 2) * 0.08);
    }
    if (mon.level >= biomeCap) {
      mult *= 0.08;
    }
    return Math.max(1, Math.floor(baseExp * levelDiff * mult * share));
  }

  function getEffectiveStat(mon, statKey) {
    const baseVal = (mon.stats && mon.stats[statKey]) || 10;
    const stage = Math.max(-6, Math.min(6, (mon.stages && mon.stages[statKey]) || 0));
    let val = Math.floor(baseVal * (STAGE_MULTS[String(stage)] || 1));
    if (statKey === "atk" && mon.status === "brn" && !hasTrait(mon, "Agallas")) val = Math.floor(val * 0.5);
    if (statKey === "atk" && mon.status && hasTrait(mon, "Agallas")) val = Math.floor(val * 1.5);
    if (statKey === "spe" && mon.status === "par") val = Math.floor(val * 0.5);
    if (statKey === "spe" && hasTrait(mon, "Clorofila")) val = Math.floor(val * 1.2);
    if (statKey === "spa" && hasTrait(mon, "Poder Solar")) val = Math.floor(val * 1.2);
    if (statKey === "spe") {
      const scarf = countHeld(mon, "choice_scarf");
      if (scarf > 0) val = Math.floor(val * (1 + 0.35 * scarf));
      if (countHeld(mon, "iron_ball") > 0) val = Math.max(1, Math.floor(val * 0.5));
    }
    if ((statKey === "atk" || statKey === "spa") && mon.id === 25) {
      const lb = countHeld(mon, "light_ball");
      if (lb > 0) val = Math.floor(val * (lb >= 2 ? 2.5 : 2.0));
    }
    if (statKey === "spd") {
      const av = countHeld(mon, "assault_vest");
      if (av > 0) val = Math.floor(val * (1 + 0.4 * av));
    }
    if ((statKey === "def" || statKey === "spd") && mon.evolvesTo) {
      const ev = countHeld(mon, "eviolite");
      if (ev > 0) val = Math.floor(val * (1 + 0.4 * ev));
    }
    if (mon.bossAura === "prism_barrier" && mon.bossPhase === "eclipse") {
      if (statKey === "spe") val = Math.floor(val * 1.25);
      else if (statKey === "def" || statKey === "spd") val = Math.max(1, Math.floor(val * 0.80));
    }
    return Math.max(1, val);
  }

  function getTypeEffectiveness(moveType, defTypes, invertChart = false, defender = null) {
    let mult = 1;
    const groundedByIronBall = moveType === "Tierra" && defender && countHeld(defender, "iron_ball") > 0;
    const row = TYPE_CHART[moveType] || {};
    (defTypes || ["Normal"]).forEach(dt => {
      if (groundedByIronBall && dt === "Volador") return;
      const m = row[dt] !== undefined ? row[dt] : 1;
      mult *= m;
    });
    if (invertChart) {
      if (mult === 0 || mult < 1) return 2;
      if (mult > 1) return 0.5;
    }
    return mult;
  }

  function getAbilityImmunityEffect(defender, moveType) {
    if (!defender || !moveType) return null;
    if (moveType === "Tierra") {
      if (countHeld(defender, "iron_ball") > 0) return null;
      if (countHeld(defender, "air_balloon") > 0) {
        return { immune: true, msg: `¡${defender.name} flota gracias al Globo Helio!` };
      }
      if (hasTrait(defender, "Levitación")) {
        return { immune: true, msg: `¡${defender.name} flota gracias a Levitación!` };
      }
    }
    if (moveType === "Fuego" && hasTrait(defender, "Absorbe Fuego")) {
      return { immune: true, boost: { spa: 1 }, msg: `¡Absorbe Fuego potenció el At.Esp de ${defender.name}!` };
    }
    if (moveType === "Agua" && hasTrait(defender, "Absorbe Agua")) {
      return { immune: true, healPct: 0.25, msg: `¡Absorbe Agua curó a ${defender.name}!` };
    }
    if (moveType === "Eléctrico" && hasTrait(defender, "Pararrayos")) {
      return { immune: true, boost: { spa: 1 }, msg: `¡Pararrayos elevó el At.Esp de ${defender.name}!` };
    }
    if (moveType === "Planta" && hasTrait(defender, "Hervíboro")) {
      return { immune: true, boost: { atk: 1 }, msg: `¡Hervíboro elevó el Ataque de ${defender.name}!` };
    }
    return null;
  }

  function canInflictStatus(defender, status, moveType = null) {
    if (!defender || !status) return { ok: false, reason: "Estado inválido." };
    if (defender.status) return { ok: false, reason: `${defender.name} ya sufre un problema de estado.` };
    const types = defender.types || [];
    if (status === "brn" && types.includes("Fuego")) return { ok: false, reason: `${defender.name} es inmune a quemaduras.` };
    if ((status === "psn" || status === "tox") && (types.includes("Veneno") || types.includes("Acero"))) {
      return { ok: false, reason: `${defender.name} es inmune al envenenamiento.` };
    }
    if (status === "par" && types.includes("Eléctrico")) return { ok: false, reason: `${defender.name} es inmune a la parálisis.` };
    if (status === "par" && moveType === "Eléctrico" && types.includes("Tierra")) {
      return { ok: false, reason: `No afecta a ${defender.name}...` };
    }
    if (status === "frz" && types.includes("Hielo")) return { ok: false, reason: `${defender.name} no puede congelarse.` };
    return { ok: true };
  }

  function checkMoveAccuracy(attacker, defender, move) {
    if (!move || move.sureHit || move.acc === null || move.acc === undefined) return true;
    const baseAcc = Number(move.acc);
    if (!Number.isFinite(baseAcc) || baseAcc <= 0) return true;
    const accStage = Math.max(-6, Math.min(6, (attacker?.stages?.acc) || 0));
    const evaStage = Math.max(-6, Math.min(6, (defender?.stages?.eva) || 0));
    const net = Math.max(-6, Math.min(6, accStage - evaStage));
    const stageMult = net >= 0 ? (3 + net) / 3 : 3 / (3 - net);
    const wideLensMult = 1 + 0.1 * countHeld(attacker, "wide_lens");
    const bpCount = countHeld(defender, "bright_powder");
    const evaItemMult = bpCount > 0 ? Math.pow(0.9, bpCount) : 1;
    const finalAcc = Math.min(100, baseAcc * stageMult * wideLensMult * evaItemMult);
    return Math.random() * 100 < finalAcc;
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
    const bypassed = Math.min(Math.max(Math.floor(Math.log2(leftover / segHp)), 0), segIdx);
    return Math.max(1, Math.floor(currentHp - threshold + segHp * bypassed));
  }

  const CRIT_CHANCES = [1 / 24, 1 / 8, 1 / 2, 1.0];
  const PUNCH_MOVES = new Set(["Ultrapuño", "Puño Bala", "Puño Meteoro", "Puño Trueno", "Puño Fuego", "Puño Hielo", "Puño Dinámico", "Demolición"]);
  const PULSE_MOVES = new Set(["Esfera Aural", "Pulso Dragón", "Pulso Umbrío", "Hidropulso"]);
  const SLASH_MOVES = new Set(["Hoja Afilada", "Hoja Aguda", "Tajo Aéreo", "Tajo Umbrío", "Tijera X", "Garra Dragón", "Garra Umbría", "Danza Acuática"]);

  function calculateDamage(attacker, defender, move, context = {}) {
    if (move.cat === "status" || !move.power) {
      return { damage: 0, effectiveness: 1, crit: false, sheerForceApplied: false, focusBandSaved: false };
    }

    // Inmunidades por habilidad/pasiva
    const abImm = getAbilityImmunityEffect(defender, move.type);
    if (abImm && abImm.immune) {
      return { damage: 0, effectiveness: 0, crit: false, abilityImmune: abImm };
    }

    let eff = getTypeEffectiveness(move.type, defender.types, !!context.invertTypes, defender);
    const relics = context.relics || [];
    if (relics.includes("fragmento_vacio")) {
      if (context.attackerIsPlayer && eff > 1) eff *= 1.25;
      if (!context.attackerIsPlayer && eff > 0 && eff < 1) eff = 1.0;
    }

    if (eff === 0) return { damage: 0, effectiveness: 0, crit: false };

    const atkKey = move.cat === "physical" ? "atk" : "spa";
    const defKey = move.cat === "physical" ? "def" : "spd";

    // Etapas de crítico oficiales (Gen 6–9) + Caparazón
    const critStage = Math.min(3, Math.max(0, (move.critStage || 0) + (attacker.focusEnergy ? 2 : 0) + countHeld(attacker, "scope_lens")));
    const immuneToCrit = hasTrait(defender, ["Caparazón", "Armadura Batalla"]);
    const crit = !immuneToCrit && (Math.random() < CRIT_CHANCES[critStage]);

    // Crítico oficial + Ignorante
    const atkIgnoresDef = hasTrait(attacker, "Ignorante");
    const defIgnoresAtk = hasTrait(defender, "Ignorante");
    const rawAtkStage = defIgnoresAtk ? 0 : ((attacker.stages && attacker.stages[atkKey]) || 0);
    const rawDefStage = atkIgnoresDef ? 0 : ((defender.stages && defender.stages[defKey]) || 0);
    const effAtkStage = crit && rawAtkStage < 0 ? 0 : Math.max(-6, Math.min(6, rawAtkStage));
    const effDefStage = crit && rawDefStage > 0 ? 0 : Math.max(-6, Math.min(6, rawDefStage));

    let atkStat = Math.max(1, Math.floor((attacker.stats[atkKey] || 10) * (STAGE_MULTS[String(effAtkStage)] || 1)));
    let defStat = Math.max(1, Math.floor((defender.stats[defKey] || 10) * (STAGE_MULTS[String(effDefStage)] || 1)));
    if (atkKey === "spa" && hasTrait(attacker, "Poder Solar")) atkStat = Math.floor(atkStat * 1.2);
    if (atkKey === "atk" && attacker.status && hasTrait(attacker, "Agallas")) atkStat = Math.floor(atkStat * 1.5);
    if (attacker.id === 25) {
      const lb = countHeld(attacker, "light_ball");
      if (lb > 0) atkStat = Math.floor(atkStat * (lb >= 2 ? 2.5 : 2.0));
    }
    if (defender.evolvesTo) {
      const evCount = countHeld(defender, "eviolite");
      if (evCount > 0) defStat = Math.floor(defStat * (1 + 0.4 * evCount));
    }
    if (defKey === "spd") {
      const avCount = countHeld(defender, "assault_vest");
      if (avCount > 0) defStat = Math.floor(defStat * (1 + 0.4 * avCount));
    }
    if (defender.bossAura === "prism_barrier" && defender.bossPhase === "eclipse") {
      defStat = Math.max(1, Math.floor(defStat * 0.80));
    }

    const hasStab = (attacker.types || []).includes(move.type);
    const stab = hasStab ? (hasTrait(attacker, "Adaptable") ? 2.0 : 1.5) : 1.0;

    let itemMult = 1.0;
    const loCount = countHeld(attacker, "life_orb");
    if (loCount > 0) itemMult *= 1 + 0.3 * loCount;
    const cbCount = countHeld(attacker, "choice_band");
    if (move.cat === "physical" && cbCount > 0) itemMult *= 1 + 0.35 * cbCount;
    const csCount = countHeld(attacker, "choice_specs");
    if (move.cat === "special" && csCount > 0) itemMult *= 1 + 0.35 * csCount;
    const mbCount = countHeld(attacker, "muscle_band");
    if (move.cat === "physical" && mbCount > 0) itemMult *= 1 + 0.1 * mbCount;
    const wgCount = countHeld(attacker, "wise_glasses");
    if (move.cat === "special" && wgCount > 0) itemMult *= 1 + 0.1 * wgCount;
    const ebCount = countHeld(attacker, "expert_belt");
    if (eff > 1 && ebCount > 0) itemMult *= 1 + 0.2 * ebCount;
    const metCount = countHeld(attacker, "metronome");
    if (metCount > 0 && (attacker._metronomeStreak || 0) > 0) {
      itemMult *= 1 + Math.min(1.0, 0.2 * attacker._metronomeStreak) * metCount;
    }
    // 18 potenciadores específicos por tipo (+20% solo si move.type === item.boostType)
    if (TYPE_BOOST_BY_HELD_ID) {
      Object.entries(TYPE_BOOST_BY_HELD_ID).forEach(([hid, bType]) => {
        if (bType === move.type) {
          const cnt = countHeld(attacker, hid);
          if (cnt > 0) itemMult *= 1 + 0.2 * cnt;
        }
      });
    }
    // Compatibilidad con partidas antiguas que tuvieran "type_boost"
    if (stab > 1) {
      const legacyCnt = countHeld(attacker, "type_boost");
      if (legacyCnt > 0) itemMult *= 1 + 0.2 * legacyCnt;
    }
    if (!context.attackerIsPlayer && Array.isArray(context.curses) && context.curses.includes("coleccionista")) {
      itemMult *= 1.15;
    }
    if (context.weather === "sun") {
      if (move.type === "Fuego") itemMult *= 1.25;
      else if (move.type === "Agua") itemMult *= 0.75;
    } else if (context.weather === "rain") {
      if (move.type === "Agua") itemMult *= 1.25;
      else if (move.type === "Fuego") itemMult *= 0.75;
    } else if (context.weather === "sand" && move.cat === "special" && (defender.types || []).includes("Roca")) {
      itemMult *= 0.8;
    } else if (context.weather === "hail" && move.cat === "physical" && (defender.types || []).includes("Hielo")) {
      itemMult *= 0.85;
    }
    if (context.attackerIsPlayer && relics.includes("estandarte_esp") && context.partyTypes) {
      const sameTypeCount = context.partyTypes.filter(t => t === move.type).length;
      if (sameTypeCount >= 3) itemMult *= 1.2;
    }

    // Habilidades/Pasivas ofensivas y defensivas
    const hpLow = attacker.hp <= Math.floor(attacker.maxHp / 3);
    if (hpLow && move.type === "Planta" && hasTrait(attacker, "Espesura")) itemMult *= 1.5;
    if (hpLow && move.type === "Fuego" && hasTrait(attacker, "Mar Llamas")) itemMult *= 1.5;
    if (hpLow && move.type === "Agua" && hasTrait(attacker, "Torrente")) itemMult *= 1.5;
    if (hpLow && move.type === "Bicho" && hasTrait(attacker, "Enjambre")) itemMult *= 1.5;
    if (move.type === "Fuego" && hasTrait(attacker, "Sequía")) itemMult *= 1.25;
    if ((move.type === "Fuego" || move.type === "Hielo") && hasTrait(defender, "Sebo")) itemMult *= 0.5;
    if (PUNCH_MOVES.has(move.name) && hasTrait(attacker, "Puño Férreo")) itemMult *= 1.2;
    if (PULSE_MOVES.has(move.name) && hasTrait(attacker, "Megadisparador")) itemMult *= 1.25;
    if (SLASH_MOVES.has(move.name) && hasTrait(attacker, "Cortante")) itemMult *= 1.25;

    let sheerForceApplied = false;
    const hasSecondary = !!(move.effect || move.flinchChance || move.targetDrop || move.boostChance);
    if (hasSecondary && hasTrait(attacker, "Potencia Bruta")) {
      itemMult *= 1.3;
      sheerForceApplied = true;
    }

    // Aura Oscura de Yveltal (+33% Siniestro, +20% Ala Mortífera en último escudo)
    if (move.type === "Siniestro" && (attacker.bossAura === "dark_aura" || defender.bossAura === "dark_aura" || hasTrait(attacker, "Aura Oscura"))) {
      itemMult *= 1.33;
    }
    if (attacker.bossAura === "dark_aura" && move.name === "Ala Mortífera" && getBossShieldsRemaining(attacker) === 1) {
      itemMult *= 1.20;
    }
    // Armadura Prisma de Necrozma (-25% supereficaz solo en Estado Luz; se desactiva en Eclipse)
    const necroInEclipse = defender.bossAura === "prism_barrier" && defender.bossPhase === "eclipse";
    if (!necroInEclipse && eff > 1 && (defender.bossAura === "prism_barrier" || hasTrait(defender, "Armadura Prisma"))) {
      itemMult *= 0.75;
    }
    // Modo Desesperación de Anti-Arceus (+20% Sentencia, +20% daño recibido)
    if (attacker.desperationMode && move.name === "Sentencia") {
      itemMult *= 1.20;
    }
    if (defender.desperationMode) {
      itemMult *= 1.20;
    }

    // Fórmula oficial Gen 5–9 con truncamientos en cada paso
    const levelTerm = Math.floor((2 * attacker.level) / 5 + 2);
    let finalDmg = Math.floor(Math.floor((levelTerm * move.power * atkStat) / Math.max(1, defStat)) / 50) + 2;
    if (crit) {
      finalDmg = Math.floor(finalDmg * (hasTrait(attacker, "Francotirador") ? 2.25 : 1.5));
    }
    const roll = 85 + Math.floor(Math.random() * 16); // Entero 85..100
    finalDmg = Math.floor((finalDmg * roll) / 100);
    finalDmg = Math.floor(finalDmg * stab);
    finalDmg = Math.floor(finalDmg * eff);
    if (move.cat === "physical" && attacker.status === "brn" && !hasTrait(attacker, "Agallas")) {
      finalDmg = Math.floor(finalDmg * 0.5);
    }
    finalDmg = Math.max(1, Math.floor(finalDmg * itemMult));

    // Lente Múltiple (golpea 2 veces, el segundo al 35%)
    const multiLensCount = countHeld(attacker, "multi_lens");
    if (multiLensCount > 0) {
      finalDmg = Math.floor(finalDmg * (1 + 0.35 * Math.min(2, multiLensCount)));
    }

    // Aplicar límite por segmentos de escudo si el defensor es Jefe
    if (defender.bossSegments && defender.bossSegments > 1) {
      finalDmg = applyBossSegmentCap(finalDmg, defender.hp, defender.maxHp, defender.bossSegments);
    }

    // Banda Aguante (100% garantizada a 1 PS si estaba lleno, consume 1 copia)
    let focusSashSaved = false;
    let focusBandSaved = false;
    if (finalDmg >= defender.hp && defender.hp === defender.maxHp) {
      if (countHeld(defender, "focus_sash") > 0) {
        finalDmg = defender.hp - 1;
        focusSashSaved = true;
      } else {
        const focusCount = countHeld(defender, "focus_band");
        if (focusCount > 0 && Math.random() < Math.min(0.6, 0.15 * focusCount)) {
          finalDmg = defender.hp - 1;
          focusBandSaved = true;
        }
      }
    }

    return { damage: finalDmg, effectiveness: eff, crit, stab: hasStab, sheerForceApplied, focusSashSaved, focusBandSaved };
  }

  const BALL_MULT_MAP = { pokeball: 1.0, greatball: 1.5, ultraball: 2.0, rogueball: 3.0, masterball: -1 };

  function getBallMultiplier(enemy, ballType, ctx = {}) {
    if (Object.prototype.hasOwnProperty.call(BALL_MULT_MAP, ballType)) {
      return BALL_MULT_MAP[ballType];
    }
    const eTypes = (enemy && enemy.types) || [];
    const eLvl = (enemy && enemy.level) || 1;
    const biomeId = ctx.biome?.id || "";
    const bTypes = ctx.biome?.types || [];
    const turn = ctx.battleTurn || 1;

    switch (ballType) {
      case "netball":
        return (eTypes.includes("Agua") || eTypes.includes("Bicho")) ? 3.5 : 1.0;
      case "diveball":
        return (["playa", "lago", "rio", "pantano", "mar_abierto", "lecho_marino"].includes(biomeId) || bTypes.includes("Agua") || eTypes.includes("Agua")) ? 3.5 : 1.0;
      case "nestball":
        return eLvl < 30 ? Math.max(1.0, Math.min(4.0, (41 - eLvl) / 10)) : 1.0;
      case "repeatball":
        return ctx.alreadyCaught ? 3.5 : 1.0;
      case "timerball":
        return Math.min(4.0, 1 + Math.max(0, turn - 1) * 0.3);
      case "duskball":
        return (["cueva", "cementerio", "cueva_helada", "cueva_hadas", "abismo", "espacio", "suburbios", "ruinas_antiguas", "templo"].includes(biomeId) || bTypes.some(t => t === "Fantasma" || t === "Siniestro")) ? 3.0 : 1.0;
      case "quickball":
        return turn <= 1 ? 5.0 : 1.0;
      case "healball":
        return 1.2;
      default:
        return 1.0;
    }
  }

  function _getCaptureParams(enemy, ballType, dexUnlockedCount = 27, ctx = {}) {
    const ballMult = getBallMultiplier(enemy, ballType, ctx);
    if (ballMult === -1) return { guaranteed: true, a: 255, p: 1, critProb: 0 };

    const catchRate = Number.isFinite(enemy?.catchRate)
      ? Math.max(3, Math.min(255, enemy.catchRate))
      : inferCatchRate(enemy?.id || 0, enemy?.cost || 3, enemy?.stage || 1);
    const statusMult = (enemy?.status === "slp" || enemy?.status === "frz") ? 2.5
      : (enemy?.status ? 1.5 : 1.0);
    const maxHp = Math.max(1, enemy?.maxHp || 1);
    const curHp = Math.max(0, Math.min(maxHp, enemy?.hp ?? maxHp));
    const hpFactor = (3 * maxHp - 2 * curHp) / (3 * maxHp);

    const a = hpFactor * catchRate * ballMult * statusMult;
    if (a >= 255) return { guaranteed: true, a, p: 1, critProb: 0 };

    const b = Math.floor(65536 / Math.pow(255 / Math.max(0.5, a), 0.1875));
    const p = Math.min(1, b / 65536);
    const dexMult = dexUnlockedCount > 600 ? 2.5
      : dexUnlockedCount > 450 ? 2.0
      : dexUnlockedCount > 300 ? 1.5
      : dexUnlockedCount > 150 ? 1.0
      : dexUnlockedCount >= 30 ? 0.5 : 0;
    const critProb = Math.min(0.35, (a * dexMult) / (6 * 255));
    return { guaranteed: false, a, p, critProb };
  }

  // Fórmula oficial Gen 6–9 (PS máx/actual, catchRate real, bola, estado, 4 sacudidas + captura crítica)
  function getCaptureChance(enemy, ballType, dexUnlockedCount = 27, ctx = {}) {
    const { guaranteed, p, critProb } = _getCaptureParams(enemy, ballType, dexUnlockedCount, ctx);
    if (guaranteed) return 1.0;
    const fullProb = critProb * p + (1 - critProb) * Math.pow(p, 4);
    return Math.max(0.01, Math.min(0.999, fullProb));
  }

  function computePokeRogueCapture(enemy, ballType, dexUnlockedCount = 27, ctx = {}) {
    if (ballType === "masterball") {
      return { caught: true, shakes: 3, critical: true, chancePct: 100 };
    }
    const { guaranteed, p, critProb } = _getCaptureParams(enemy, ballType, dexUnlockedCount, ctx);
    const chancePct = guaranteed ? 100 : Math.round(getCaptureChance(enemy, ballType, dexUnlockedCount, ctx) * 100);
    if (guaranteed) return { caught: true, shakes: 3, critical: false, chancePct: 100 };

    const isCritical = Math.random() < critProb;
    if (isCritical) {
      const caught = Math.random() < p;
      return { caught, shakes: caught ? 1 : 0, critical: true, chancePct };
    }

    let passed = 0;
    for (let i = 0; i < 4; i++) {
      if (Math.random() < p) passed++;
      else break;
    }
    const caught = passed === 4;
    return { caught, shakes: caught ? 3 : Math.min(3, passed), critical: false, chancePct };
  }

  ns.BattleMath = {
    getNatureMultiplier,
    computeStats,
    getEffectiveStat,
    getTypeEffectiveness,
    getAbilityImmunityEffect,
    canInflictStatus,
    checkMoveAccuracy,
    hasTrait,
    countHeld,
    getFloorLevelProfile,
    getXpForNextLevel,
    calculateBattleExp,
    applyBossSegmentCap,
    getBossShieldsRemaining,
    setItemsSuppressed,
    calculateDamage,
    getBallMultiplier,
    getCaptureChance,
    computePokeRogueCapture
  };
})(window.PokeAbyss);


/* ----------------------------------------------------------------------------
   [GESTOR DE FASES Y BLOQUEO DE CONSOLA]  (origen: phases.js)
   ---------------------------------------------------------------------------- */
window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  /**
   * Cola secuencial atómica inspirada en PhaseManager de PokéRogue (docs/phases.md).
   * Garantiza que ninguna acción solape animaciones ni permita doble clic durante un turno.
   */
  class PhaseManager {
    constructor(onLockChange) {
      this.queue = [];
      this.current = null;
      this.onLockChange = onLockChange || (() => {});
    }

    get isBusy() {
      return this.current !== null || this.queue.length > 0;
    }

    push(phase) {
      this.queue.push(phase);
      if (!this.current) {
        this._next();
      }
    }

    unshift(phase) {
      this.queue.unshift(phase);
      if (!this.current) {
        this._next();
      }
    }

    clear() {
      this.queue = [];
      this.current = null;
      this.onLockChange(false);
    }

    _next() {
      if (this.queue.length === 0) {
        this.current = null;
        this.onLockChange(false);
        return;
      }
      this.current = this.queue.shift();
      this.onLockChange(true);
      let ended = false;
      const done = () => {
        if (ended) return;
        ended = true;
        this._next();
      };
      try {
        this.current.start(done);
      } catch (err) {
        console.error("Phase error:", this.current.name, err);
        done();
      }
    }
  }

  ns.PhaseManager = PhaseManager;
})(window.PokeAbyss);


/* ----------------------------------------------------------------------------
   [IA, SUERTE, RECOMPENSAS Y PUERTAS]  (origen: ai-rewards.js)
   ---------------------------------------------------------------------------- */
window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const { ITEMS, RELICS, BIOMES, ACT_BOSSES, BIOME_MODIFIERS, canHoldMore, getMonNeededEvoItems } = ns.Catalog;
  const { getTypeEffectiveness, getAbilityImmunityEffect, canInflictStatus, countHeld } = ns.BattleMath;

  function getMatchupScore(candidate, target) {
    let atkScore = 1;
    (candidate.moves || []).forEach(m => {
      if (m.power > 0) {
        const abImm = getAbilityImmunityEffect(target, m.type);
        const eff = abImm ? 0 : getTypeEffectiveness(m.type, target.types);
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

    let usable = (active.moves || []).filter(m => m.pp > 0);
    if (countHeld(active, "assault_vest") > 0) {
      const dmgMoves = usable.filter(m => m.cat !== "status");
      if (dmgMoves.length > 0) usable = dmgMoves;
    }
    if (usable.length === 0) {
      return {
        type: "move",
        move: { name: "Forcejeo", type: "Normal", cat: "physical", power: 50, acc: 100, pp: 99, maxPp: 99, recoil: 0.25 }
      };
    }

    const playerLow = playerMon.hp <= playerMon.maxHp * 0.3;
    let bestMove = usable[0];
    let bestVal = -1;
    usable.forEach(m => {
      let score = 15;
      if (m.power > 0) {
        const abImm = getAbilityImmunityEffect(playerMon, m.type);
        const eff = abImm ? 0 : getTypeEffectiveness(m.type, playerMon.types, invertTypes, playerMon);
        if (eff === 0) {
          score = 1;
        } else {
          const stab = (active.types || []).includes(m.type) ? 1.5 : 1;
          score = m.power * eff * stab * ((m.acc || 100) / 100);
          if ((m.priority || 0) > 0 && playerLow) score *= 1.45;
        }
      } else if (m.healPct && active.hp < active.maxHp * 0.55) {
        score = 88;
      } else if (m.effect) {
        score = canInflictStatus(playerMon, m.effect, m.type).ok ? 68 : 2;
      } else if (m.selfBoost && active.hp > active.maxHp * 0.5) {
        score = 62;
      }
      score *= (0.88 + Math.random() * 0.24);
      if (score > bestVal) {
        bestVal = score;
        bestMove = m;
      }
    });

    return { type: "move", move: bestMove };
  }

  function getLuckInfo(team) {
    const pts = (team || []).reduce((acc, m) => acc + (m?.shinyTier || 0), 0);
    let rank = "D";
    if (pts >= 15) rank = "SSS";
    else if (pts >= 13) rank = "SS";
    else if (pts >= 11) rank = "S";
    else if (pts >= 9) rank = "A+";
    else if (pts >= 7) rank = "A";
    else if (pts >= 6) rank = "B+";
    else if (pts >= 4) rank = "B";
    else if (pts >= 3) rank = "C+";
    else if (pts >= 1) rank = "C";
    const upgradeChance = pts === 0 ? 0.03 : Math.min(0.48, 0.07 + pts * 0.028);
    const shopDiscount = Math.min(0.15, pts * 0.01);
    return { points: pts, rank, upgradeChance, shopDiscount };
  }

  function _getTeamNeededEvoItemIds(team) {
    const set = new Set();
    (team || []).forEach(m => {
      getMonNeededEvoItems(m).forEach(b => {
        if (b && b.evoItemId) set.add(b.evoItemId);
      });
    });
    return set;
  }

  function _isItemEligibleForRun(it, runState, opts = {}) {
    const team = runState?.team || [];
    if (opts.forShop && it.kind === "money") return false;
    if (opts.excludeIds && opts.excludeIds.has(it.id)) return false;
    if (typeof opts.filterFn === "function" && !opts.filterFn(it)) return false;
    if (it.kind === "held") {
      if (it.maxStack !== null && it.maxStack !== undefined) {
        if (!team.some(m => m && canHoldMore(m, it.heldId, runState))) return false;
      }
      if (it.boostType) {
        const matchesTeam = team.some(m => m && (
          (m.types || []).includes(it.boostType) ||
          (m.moves || []).some(mv => mv.type === it.boostType && mv.power > 0)
        ));
        if (!matchesTeam) return false;
      }
      if (it.heldId === "light_ball" && !team.some(m => m && m.id === 25)) return false;
      if (it.heldId === "eviolite" && !team.some(m => m && m.evolvesTo)) return false;
    }
    if (it.kind === "evolve") {
      const needed = _getTeamNeededEvoItemIds(team);
      if (!it.evoItemId || !needed.has(it.evoItemId)) return false;
    }
    return true;
  }

  function _buildRelicCatalog(runState) {
    const ownedRelics = new Set(runState?.relics || []);
    return RELICS
      .filter(r => r.id !== "amulet_coin" && !ownedRelics.has(r.id))
      .map(r => ({
        id: "relic_" + r.id,
        relicId: r.id,
        name: r.name,
        tier: r.tier,
        price: r.tier === "maestro" ? 2100 : r.tier === "rogue" ? 1350 : 950,
        kind: "relic",
        glyph: r.glyph,
        desc: `Reliquia: ${r.desc}`
      }));
  }

  function _computeItemWeight(it, ctx) {
    const { injuredCount, faintedCount, statusCount, lowPpCount, totalBalls, hasPoison } = ctx;
    if (it.kind === "heal") return injuredCount > 0 ? 10 + injuredCount * 12 : 7;
    if (it.kind === "revive") return faintedCount > 0 ? 10 + faintedCount * 20 : 4;
    if (it.kind === "status") return statusCount > 0 ? 10 + statusCount * 14 : 5;
    if (it.kind === "pp") return lowPpCount > 0 ? 8 + lowPpCount * 12 : 6;
    if (it.kind === "ball") return totalBalls < 3 ? 28 : 10;
    if (it.kind === "evolve") return 30;
    if (it.kind === "mint") return 0.7;
    if (it.kind === "relic") return 8;
    if (it.kind === "pack") return Math.random() < 0.14 ? 3 : 0;
    if (it.boostType) return 6.5;
    if (it.heldId === "black_sludge") return hasPoison ? 10 : 2;
    return 10;
  }

  function rollRewardChoices(runState, count = 3, opts = {}) {
    const team = runState?.team || [];
    const bag = runState?.bag || {};
    const weightCtx = {
      injuredCount: team.filter(m => m && m.hp > 0 && m.hp < m.maxHp * 0.65).length,
      faintedCount: team.filter(m => m && m.hp <= 0).length,
      statusCount: team.filter(m => m && m.hp > 0 && !!m.status).length,
      lowPpCount: team.filter(m => m && m.hp > 0 && (m.moves || []).some(mv => mv.pp < mv.maxPp * 0.5)).length,
      totalBalls: ["pokeball", "greatball", "ultraball", "rogueball", "masterball"].reduce((a, k) => a + (bag[k] || 0), 0),
      hasPoison: team.some(m => m && (m.types || []).includes("Veneno"))
    };
    const luck = getLuckInfo(team);
    const fullCatalog = ITEMS.concat(_buildRelicCatalog(runState));

    const tierOrder = ["comun", "raro", "epico", "rogue", "maestro"];
    const baseWeights = { comun: 52, raro: 29, epico: 13, rogue: 4.5, maestro: 1.5 };
    const minTierIdx = opts.minTier ? Math.max(0, tierOrder.indexOf(opts.minTier)) : 0;

    const pickTier = () => {
      const r = Math.random() * 100;
      let acc = 0;
      let chosenIdx = 0;
      for (let i = 0; i < tierOrder.length; i++) {
        acc += baseWeights[tierOrder[i]];
        if (r <= acc) { chosenIdx = i; break; }
      }
      if (chosenIdx < minTierIdx) chosenIdx = minTierIdx;
      let upgradedSteps = 0;
      if (chosenIdx < tierOrder.length - 1 && Math.random() < luck.upgradeChance) {
        chosenIdx++;
        upgradedSteps++;
        if (chosenIdx < tierOrder.length - 1 && Math.random() < luck.upgradeChance * 0.45) {
          chosenIdx++;
          upgradedSteps++;
        }
      }
      return { tier: tierOrder[chosenIdx], upgradedSteps };
    };

    const chosen = [];
    const usedIds = new Set(opts.excludeIds ? Array.from(opts.excludeIds) : []);
    let guard = 0;
    while (chosen.length < count && guard < 120) {
      guard++;
      const { tier, upgradedSteps } = pickTier();
      const pool = fullCatalog.filter(it => it.tier === tier && !usedIds.has(it.id) && _isItemEligibleForRun(it, runState, { ...opts, excludeIds: usedIds }));
      if (pool.length === 0) continue;

      const weighted = pool.map(it => ({ item: it, w: _computeItemWeight(it, weightCtx) })).filter(x => x.w > 0);
      if (weighted.length === 0) continue;
      const sumW = weighted.reduce((a, b) => a + b.w, 0);
      let roll = Math.random() * sumW;
      let picked = weighted[0].item;
      for (const entry of weighted) {
        roll -= entry.w;
        if (roll <= 0) { picked = entry.item; break; }
      }
      usedIds.add(picked.id);
      chosen.push({
        ...picked,
        upgradedSteps,
        upgradedByLuck: upgradedSteps > 0
      });
    }
    return chosen;
  }

  function generateWildDrop(runState) {
    if (Math.random() >= 0.30) return null;
    const pool = ITEMS.filter(it =>
      it.tier === "comun" &&
      it.kind !== "money" &&
      (["ball", "heal", "pp", "status", "bag_item"].includes(it.kind) || ["sitrus_berry", "lum_berry"].includes(it.heldId)) &&
      _isItemEligibleForRun(it, runState, {})
    );
    if (!pool.length) return null;
    return { ...pool[Math.floor(Math.random() * pool.length)] };
  }

  function generateMerchantStock(runState) {
    const stock = [];
    const usedIds = new Set();
    const pushItem = (it) => {
      if (!it || usedIds.has(it.id)) return false;
      usedIds.add(it.id);
      stock.push({ ...it, upgradedSteps: 0, upgradedByLuck: false });
      return true;
    };
    const pickRandom = (arr) => arr.length ? arr[Math.floor(Math.random() * arr.length)] : null;

    // 1) Mínimo 1 objeto competitivo elegible (respetando maxStack)
    const compPool = ITEMS.filter(it => it.kind === "held" && it.isCompetitive && _isItemEligibleForRun(it, runState, { forShop: true, excludeIds: usedIds }));
    pushItem(pickRandom(compPool));

    // 2) Mínimo 1 objeto evolutivo necesario si algún Pokémon del equipo lo requiere
    const neededEvo = _getTeamNeededEvoItemIds(runState?.team || []);
    let hasEvoSlot = false;
    if (neededEvo.size > 0) {
      const evoPool = ITEMS.filter(it => it.kind === "evolve" && neededEvo.has(it.evoItemId) && !usedIds.has(it.id));
      hasEvoSlot = pushItem(pickRandom(evoPool));
    }

    // 3) Mínimo 1 vitamina, chapa o menta
    const trainPool = ITEMS.filter(it => ["vitamin", "iv_cap", "mint"].includes(it.kind) && _isItemEligibleForRun(it, runState, { forShop: true, excludeIds: usedIds }));
    pushItem(pickRandom(trainPool));

    // 4) Mínimo 1 reliquia no obtenida
    const relPool = _buildRelicCatalog(runState).filter(it => !usedIds.has(it.id));
    pushItem(pickRandom(relPool));

    // Rellenar hasta 7 artículos (8 si apareció un objeto evolutivo necesario)
    const targetCount = hasEvoSlot ? 8 : 7;
    const filler = rollRewardChoices(runState, Math.max(0, targetCount - stock.length), { forShop: true, excludeIds: usedIds });
    filler.forEach(it => pushItem(it));
    return stock;
  }

  // Generador de Mapa vertical ramificado estilo Slay the Spire (9 filas de biomas obligatorias antes del Jefe de Acto)
  function generateActMap(actNum = 1) {
    const bossTemplate = ACT_BOSSES[((actNum - 1) % 3) + 1] || ACT_BOSSES[1];
    const boss = { ...bossTemplate, act: actNum, floor: actNum * 100 };
    const biomePool = BIOMES.filter(b => actNum >= 2 || !b.endgameOnly);
    const specialTypes = ["shop", "camp", "pact", "chest", "shiny_room", "mystery", "tutor", "elite", "tcg_altar", "purify_fountain", "mastery_station"];
    const totalRows = 19; // 0..16 (even=9 biomas, odd=especiales), 17=pre-jefe especial, 18=jefe
    const rows = [];
    const nodesById = {};
    let lastBiomeIds = new Set();
    let sawElite = false;
    let sawNovelSpecial = false;
    const novelPool = ["mystery", "tutor", "tcg_altar", "purify_fountain", "mastery_station"];

    const pickBiomeModifier = (biome) => {
      if (!Array.isArray(BIOME_MODIFIERS) || !BIOME_MODIFIERS.length) return null;
      if (Math.random() >= 0.62) return null;
      if (biome && biome.weather && Math.random() < 0.45) {
        const wMod = BIOME_MODIFIERS.find(m => m.weather === biome.weather);
        if (wMod) return { ...wMod };
      }
      const nonWeather = BIOME_MODIFIERS.filter(m => !m.weather);
      const pool = nonWeather.length ? nonWeather : BIOME_MODIFIERS;
      return { ...pool[Math.floor(Math.random() * pool.length)] };
    };

    const makeXPositions = (count) => {
      if (count === 1) return [50];
      if (count === 2) return [30 + Math.round((Math.random() - 0.5) * 8), 70 + Math.round((Math.random() - 0.5) * 8)];
      return [
        20 + Math.round((Math.random() - 0.5) * 6),
        50 + Math.round((Math.random() - 0.5) * 6),
        80 + Math.round((Math.random() - 0.5) * 6)
      ];
    };

    for (let r = 0; r < totalRows; r++) {
      const rowNodes = [];
      if (r === totalRows - 1) {
        const node = {
          id: `r${r}_n0`,
          row: r,
          col: 0,
          type: "boss",
          bossInfo: boss,
          xPct: 50,
          edges: []
        };
        rowNodes.push(node);
        nodesById[node.id] = node;
      } else if (r % 2 === 0) {
        // Fila de Bioma obligatoria (9 biomas: biomeIndex 0..8)
        const biomeIndex = r / 2;
        const count = Math.random() < 0.55 ? 3 : 2;
        const xs = makeXPositions(count);
        let candidates = biomePool.filter(b => !lastBiomeIds.has(b.id));
        if (candidates.length < count) candidates = [...biomePool];
        const shuffled = [...candidates].sort(() => Math.random() - 0.5);
        const picks = shuffled.slice(0, count);
        lastBiomeIds = new Set(picks.map(b => b.id));
        picks.forEach((b, idx) => {
          const node = {
            id: `r${r}_n${idx}`,
            row: r,
            col: idx,
            type: "biome",
            biomeIndex,
            biome: b,
            modifier: pickBiomeModifier(b),
            xPct: xs[idx],
            edges: []
          };
          rowNodes.push(node);
          nodesById[node.id] = node;
        });
      } else {
        // Fila de nodos especiales entre biomas (11 tipos distintos)
        const count = r === totalRows - 2 ? 3 : (Math.random() < 0.55 ? 3 : 2);
        const xs = makeXPositions(count);
        let picks;
        if (r === totalRows - 2) {
          // Antes del jefe de acto asegurar Campamento + Tienda + Pacto/Fuente/Cofre
          const thirdPool = ["pact", "purify_fountain", "chest"];
          const third = thirdPool[Math.floor(Math.random() * thirdPool.length)];
          picks = ["camp", "shop", third].sort(() => Math.random() - 0.5);
        } else {
          const pool = [...specialTypes].sort(() => Math.random() - 0.5);
          picks = pool.slice(0, count);
          if (r === 1 && !picks.includes("camp") && !picks.includes("chest")) {
            picks[0] = Math.random() < 0.5 ? "camp" : "chest";
          } else if (r === 3 && !picks.includes("pact")) {
            picks[0] = "pact";
          } else if (r === 5 && !picks.includes("shop")) {
            picks[0] = "shop";
          } else if (r === 7 && !sawElite && !picks.includes("elite")) {
            picks[0] = "elite";
          } else if (r === 9 && !picks.includes("pact")) {
            picks[0] = "pact";
          } else if (r === 11 && !sawNovelSpecial && !picks.some(t => novelPool.includes(t))) {
            picks[0] = novelPool[Math.floor(Math.random() * novelPool.length)];
          } else if (r === 13 && !sawElite && !picks.includes("elite")) {
            picks[0] = "elite";
          }
          if (picks.includes("elite")) sawElite = true;
          if (picks.some(t => novelPool.includes(t))) sawNovelSpecial = true;
        }
        picks.forEach((spType, idx) => {
          const node = {
            id: `r${r}_n${idx}`,
            row: r,
            col: idx,
            type: spType,
            xPct: xs[idx],
            edges: []
          };
          rowNodes.push(node);
          nodesById[node.id] = node;
        });
      }
      rows.push(rowNodes);
    }

    // Conectar filas adyacentes evitando cruces y garantizando conectividad completa hasta el Jefe
    for (let r = 0; r < totalRows - 1; r++) {
      const curRow = rows[r];
      const nextRow = rows[r + 1];
      if (nextRow.length === 1) {
        curRow.forEach(n => { n.edges = [nextRow[0].id]; });
        continue;
      }
      const inDeg = new Map(nextRow.map(n => [n.id, 0]));
      curRow.forEach((node, i) => {
        const mapped = Math.round((i / Math.max(1, curRow.length - 1)) * (nextRow.length - 1));
        const primary = nextRow[mapped];
        node.edges.push(primary.id);
        inDeg.set(primary.id, (inDeg.get(primary.id) || 0) + 1);

        // Posible ramificación adicional hacia vecino adyacente
        const neighbors = [];
        if (mapped - 1 >= 0) neighbors.push(nextRow[mapped - 1]);
        if (mapped + 1 < nextRow.length) neighbors.push(nextRow[mapped + 1]);
        if (neighbors.length && Math.random() < 0.65) {
          const extra = neighbors[Math.floor(Math.random() * neighbors.length)];
          if (!node.edges.includes(extra.id)) {
            node.edges.push(extra.id);
            inDeg.set(extra.id, (inDeg.get(extra.id) || 0) + 1);
          }
        }
      });
      // Garantizar que ningún nodo de la siguiente fila quede inalcanzable
      nextRow.forEach(target => {
        if ((inDeg.get(target.id) || 0) === 0) {
          let best = curRow[0];
          let bestDist = Infinity;
          curRow.forEach(src => {
            const d = Math.abs(src.xPct - target.xPct);
            if (d < bestDist) { bestDist = d; best = src; }
          });
          if (!best.edges.includes(target.id)) best.edges.push(target.id);
          inDeg.set(target.id, 1);
        }
      });
    }

    return {
      act: actNum,
      boss,
      rows,
      nodesById,
      currentNodeId: null,
      visitedNodeIds: [],
      visitedEdges: [],
      biomesCompleted: 0,
      awaitingSelection: true
    };
  }

  function generateThreeDoors(runState, combatOnly = false) {
    const floor = runState.floor;
    const doors = [];

    doors.push({
      id: "wild",
      title: "Sendero Salvaje",
      hint: "Captura y experiencia",
      style: "forest",
      biome: runState.biome
    });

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
    generateWildDrop,
    generateMerchantStock,
    generateActMap,
    generateThreeDoors,
    generateNextBiomeDoors,
    RELICS
  };
})(window.PokeAbyss);


/* ----------------------------------------------------------------------------
   [RENDERER CANVAS Y HUD DE COMBATE]  (origen: battle-hud.js)
   ---------------------------------------------------------------------------- */
window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const { TYPE_COLORS, TYPE_EN_TO_ES, PACTS, getHeldItemInfo, getSpriteUrl, getBackSpriteUrl, getShinyMeta } = ns.Catalog;
  const { getTypeEffectiveness, countHeld, getBossShieldsRemaining } = ns.BattleMath;

  class BattleRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.images = {};
      this.sprites = { player: null, enemy: null, trainer: null };
      this.spriteBounds = { player: null, enemy: null, trainer: null };
      this.spriteTiers = { player: 0, enemy: 0 };
      this._trainerRequestedUrl = null;
      this._showingTrainerSprite = false;
      this.animState = {
        shakePlayer: 0,
        shakeEnemy: 0,
        particles: [],
        projectiles: [],
        effects: [],
        videoEffects: [],
        ballProgress: 0,
        ballActive: false,
        enemyAlpha: 1,
        playerAlpha: 1,
        cameraZoom: 1,
        cameraShake: 0,
        flashTimer: 0,
        flashAlpha: 0,
        flashColor: "#ffffff",
        glitchTimer: 0,
        playerLunge: 0,
        enemyLunge: 0,
        hitFlashPlayer: 0,
        hitFlashEnemy: 0,
        lastArchetype: null,
        lastIntensity: 1,
        lastFrameTs: 0
      };
      this.MAX_PARTICLES = 90;
      this._lastCoords = { pX: 400, pFootY: 436, eX: 595, eFootY: 254, eSize: 176, pSize: 196, scaleX: 1, scaleY: 1 };
      this._vfxVideoCache = {};
      this._bossVideoCache = {};
      this._activeBossVideoKey = null;
      this._vfxTintCanvas = null;
      this._vfxTintCtx = null;
      this._preloadPromise = null;
    }

    _preloadOptionalAssets(onProgress) {
      return this.preloadAllAssets(onProgress);
    }

    preloadAllAssets(onProgress) {
      if (this._preloadPromise) return this._preloadPromise;
      const files = [
        "portada.jpg", "route_fork_bg.png", "shop_bg.png",
        "biomes_1.png", "biomes_2.png", "biomes_3.png", "biomes_4.png",
        "special_roms.png", "boss_yveltal.png", "boss_necrozma.png", "boss_antiarceus.png", "sprite_antiarceus.png",
        "card-back.jpg", "pack-basic.png", "pack-elite.png", "pack-master.png", "tcg_altar_bg.png"
      ];
      const total = files.length;
      let done = 0;

      this._preloadPromise = Promise.all(files.map(f => new Promise(resolve => {
        let settled = false;
        const finish = (img) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (img) this.images[f] = img;
          done++;
          if (onProgress) onProgress(done, total, f);
          resolve();
        };
        const timer = setTimeout(() => finish(null), 8000);
        const img = new Image();
        img.onload = () => {
          if (typeof img.decode === "function") {
            img.decode().catch(() => {}).finally(() => finish(img));
          } else {
            finish(img);
          }
        };
        img.onerror = () => finish(null);
        img.src = "assets/" + f;
      }))).then(() => this.images);

      // Precarga silenciosa y no bloqueante de los vídeos VFX subidos en vfx/
      this._preloadKnownVfxVideos();

      return this._preloadPromise;
    }

    _buildVfxCandidates(key) {
      return [
        `vfx/${key}.mp4`,
        `vfx/${key}.webm`,
        `assets/vfx/${key}.webm`,
        `assets/vfx/${key}.mp4`,
        `assets/${key}.mp4`
      ];
    }

    _preloadKnownVfxVideos() {
      const moveKeys = ["vfx_flame", "vfx_water_jet", "vfx_lightning"];
      const bossKeys = ["boss_yveltal", "boss_antiarceus"];
      moveKeys.forEach(k => {
        this._getOrProbeVideo(this._vfxVideoCache, k, this._buildVfxCandidates(k), { loop: false });
      });
      bossKeys.forEach(k => {
        this._getOrProbeVideo(this._bossVideoCache, k, this._buildVfxCandidates(k), { loop: true });
      });
    }

    _measureSpriteBounds(img) {
      const fallback = { bottomPadRatio: 0.24, centerOffsetX: 0 };
      if (!img || !img.naturalWidth || !img.naturalHeight) return fallback;
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0);
        const data = g.getImageData(0, 0, w, h).data;
        let minX = w, maxX = -1, maxY = -1;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 10) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxY < 0 || maxX < minX) return fallback;
        const bottomPadRatio = (h - 1 - maxY) / h;
        const centerOffsetX = (((minX + maxX) / 2) - (w / 2)) / w;
        return { bottomPadRatio, centerOffsetX };
      } catch (_) {
        return fallback;
      }
    }

    _loadTrainerSprite(trainerUrl, fallbackUrl = "") {
      if (!trainerUrl) {
        this.sprites.trainer = null;
        this.spriteBounds.trainer = null;
        this._trainerRequestedUrl = null;
        return;
      }
      if (this._trainerRequestedUrl === trainerUrl && this.sprites.trainer) {
        return;
      }
      this._trainerRequestedUrl = trainerUrl;
      this.sprites.trainer = null;
      this.spriteBounds.trainer = null;

      const tryLoad = (url, nextFallback) => {
        if (!url) return;
        const imgT = new Image();
        // NO usar crossOrigin="anonymous" en entrenadores para evitar bloqueos CORS de play.pokemonshowdown.com
        imgT.onload = () => {
          if (this._trainerRequestedUrl !== trainerUrl) return;
          this.sprites.trainer = imgT;
          this.spriteBounds.trainer = this._measureSpriteBounds(imgT);
        };
        imgT.onerror = () => {
          console.warn("[BattleRenderer] Error al cargar sprite de entrenador:", url);
          if (this._trainerRequestedUrl !== trainerUrl) return;
          if (nextFallback && nextFallback !== url) {
            tryLoad(nextFallback, "");
          } else {
            this.sprites.trainer = null;
            this.spriteBounds.trainer = null;
          }
        };
        imgT.src = url;
      };

      tryLoad(trainerUrl, fallbackUrl);
    }

    setBattleSprites(playerMon, enemyMon, opts = {}) {
      this.spriteBounds.player = null;
      this.spriteBounds.enemy = null;
      this.spriteTiers.player = playerMon ? (playerMon.shinyTier || 0) : 0;
      const hasTrainerUrl = !!(opts && opts.trainerSpriteUrl);
      const keepTrainer = !!(opts && opts.keepTrainer);
      this.spriteTiers.enemy = (!enemyMon && hasTrainerUrl) ? 0 : (enemyMon ? (enemyMon.shinyTier || 0) : 0);
      this._showingTrainerSprite = !!(!enemyMon && hasTrainerUrl);

      if (hasTrainerUrl) {
        this._loadTrainerSprite(opts.trainerSpriteUrl, opts.trainerFallbackUrl || "");
      } else if (!keepTrainer) {
        this.sprites.trainer = null;
        this.spriteBounds.trainer = null;
        this._trainerRequestedUrl = null;
      }

      if (playerMon) {
        const imgP = new Image();
        imgP.crossOrigin = "anonymous";
        imgP.onload = () => {
          this.sprites.player = imgP;
          this.spriteBounds.player = this._measureSpriteBounds(imgP);
        };
        imgP.onerror = () => {
          const fallback = new Image();
          fallback.crossOrigin = "anonymous";
          fallback.src = getSpriteUrl(playerMon.id, playerMon.shinyTier > 0);
          fallback.onload = () => {
            this.sprites.player = fallback;
            this.spriteBounds.player = this._measureSpriteBounds(fallback);
          };
        };
        imgP.src = getBackSpriteUrl(playerMon.id, playerMon.shinyTier > 0);
      } else {
        this.sprites.player = null;
      }

      if (enemyMon) {
        if (enemyMon.customSprite) {
          const fname = enemyMon.customSprite.split("/").pop();
          const cached = fname ? this.images[fname] : null;
          if (cached && cached.naturalWidth > 0) {
            this.sprites.enemy = cached;
            this.spriteBounds.enemy = this._measureSpriteBounds(cached);
          } else {
            const imgE = new Image();
            if (/^https?:\/\//i.test(enemyMon.customSprite)) imgE.crossOrigin = "anonymous";
            imgE.onload = () => {
              this.sprites.enemy = imgE;
              this.spriteBounds.enemy = this._measureSpriteBounds(imgE);
            };
            imgE.src = enemyMon.customSprite;
          }
        } else {
          const imgE = new Image();
          imgE.crossOrigin = "anonymous";
          imgE.onload = () => {
            this.sprites.enemy = imgE;
            this.spriteBounds.enemy = this._measureSpriteBounds(imgE);
          };
          imgE.src = getSpriteUrl(enemyMon.id, enemyMon.shinyTier > 0);
        }
      } else {
        this.sprites.enemy = null;
      }
      this.animState.enemyAlpha = 1;
      this.animState.playerAlpha = 1;
    }

    _normalizeMoveType(rawType) {
      const s = String(rawType || "normal")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
      const map = {
        normal: "normal",
        fuego: "fire", fire: "fire",
        agua: "water", water: "water",
        planta: "grass", grass: "grass",
        electrico: "electric", electric: "electric",
        hielo: "ice", ice: "ice",
        lucha: "fighting", fighting: "fighting",
        veneno: "poison", poison: "poison",
        tierra: "ground", ground: "ground",
        volador: "flying", flying: "flying",
        psiquico: "psychic", psychic: "psychic",
        bicho: "bug", bug: "bug",
        roca: "rock", rock: "rock",
        fantasma: "ghost", ghost: "ghost",
        dragon: "dragon",
        siniestro: "dark", dark: "dark",
        acero: "steel", steel: "steel",
        hada: "fairy", fairy: "fairy"
      };
      return map[s] || "normal";
    }

    _getTypeColor(rawType) {
      if (rawType && TYPE_COLORS[rawType]) return TYPE_COLORS[rawType];
      const norm = this._normalizeMoveType(rawType);
      const esKey = TYPE_EN_TO_ES[norm];
      return (esKey && TYPE_COLORS[esKey]) || "#fbbf24";
    }

    _slugifyMoveId(move) {
      const raw = (move && (move.id || move.name)) || "";
      return String(raw)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");
    }

    _hexToRgba(hex, alpha = 1) {
      const a = Math.max(0, Math.min(1, alpha));
      if (typeof hex === "string" && hex.startsWith("#")) {
        const clean = hex.slice(1);
        if (clean.length === 3) {
          const r = parseInt(clean[0] + clean[0], 16);
          const g = parseInt(clean[1] + clean[1], 16);
          const b = parseInt(clean[2] + clean[2], 16);
          return `rgba(${r},${g},${b},${a})`;
        }
        if (clean.length === 6) {
          const r = parseInt(clean.slice(0, 2), 16);
          const g = parseInt(clean.slice(2, 4), 16);
          const b = parseInt(clean.slice(4, 6), 16);
          return `rgba(${r},${g},${b},${a})`;
        }
      }
      return `rgba(255,255,255,${a})`;
    }

    _classifyMoveVfx(move) {
      const m = move || {};
      const normType = this._normalizeMoveType(m.type);
      const cat = String(m.cat || m.category || "physical").toLowerCase().trim();
      const normName = String(m.id || m.name || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

      // 1) Drain / absorción (flujo inverso defensor -> atacante)
      if ((Number(m.drain) || 0) > 0 || (cat !== "status" && /(dren|absor|chupa|agotar|siphon|drain|leech|absorb|giga_drain|mega_drain|oblivion|mortifer)/.test(normName))) {
        return "drain";
      }
      // 2) Estado / buff / cura
      if (cat === "status" || m.isHeal || m.isSelfMove) {
        return "status";
      }
      // 3) Llamas / fuego (incluye Ascuas, Lanzallamas, Colmillo Ígneo, Envite Ígneo, etc.) o aliento ígneo
      if (normType === "fire" || (cat === "special" && normType !== "water" && normType !== "ice" && /(llama|aliento|ascua|ardiente|fuego|llamarada|inciner|sofoco|erupcion|igne|ember|flame|fire|breath|inferno|flare)/.test(normName))) {
        return "flame";
      }
      // 4) Torrente de agua especial
      if (normType === "water" && cat === "special") {
        return "water_jet";
      }
      // 5) Rayos / arcos eléctricos
      if (normType === "electric") {
        return "lightning";
      }
      // 6) Escarcha / cristales de hielo
      if (normType === "ice") {
        return "ice";
      }
      // 7) Terremoto / rocas
      if (normType === "ground" || normType === "rock") {
        return "quake";
      }
      // 8) Tajos / cortes / garras / colmillos / alas físicas
      if (cat === "physical" && /(corte|cort|garra|tajo|colmillo|ala|hoja|tijera|mordis|tritur|picadura|pua|zarp|espada|cuchill|aereo|cuerno|picot|slash|claw|cut|fang|bite|crunch|wing|blade|razor|scissor|aerial)/.test(normName)) {
        return "slash";
      }
      // 9) Haz / orbe especial genérico
      if (cat === "special") {
        return "beam";
      }
      // 10) Embestida física genérica
      return "tackle";
    }

    _getOrProbeVideo(cache, cacheKey, candidates, options = {}) {
      if (cache[cacheKey]) return cache[cacheKey];
      const entry = { status: "loading", video: null, src: null };
      cache[cacheKey] = entry;

      if (!candidates || !candidates.length || typeof document === "undefined" || typeof document.createElement !== "function") {
        entry.status = "missing";
        return entry;
      }

      const loop = !!options.loop;
      let video;
      try {
        video = document.createElement("video");
      } catch (_) {
        entry.status = "missing";
        return entry;
      }
      if (!video || typeof video.addEventListener !== "function") {
        entry.status = "missing";
        return entry;
      }

      video.muted = true;
      video.playsInline = true;
      video.loop = loop;
      video.preload = "auto";
      if (typeof video.setAttribute === "function") {
        try {
          video.setAttribute("muted", "");
          video.setAttribute("playsinline", "");
        } catch (_) {}
      }
      entry.video = video;

      let idx = 0;
      const cleanup = () => {
        if (typeof video.removeEventListener === "function") {
          video.removeEventListener("loadeddata", onReady);
          video.removeEventListener("canplay", onReady);
          video.removeEventListener("error", onError);
        }
      };
      const onReady = () => {
        if (entry.status === "ready") return;
        entry.status = "ready";
        entry.src = candidates[idx];
        cleanup();
        if (loop && typeof video.play === "function") {
          try {
            const p = video.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } catch (_) {}
        }
      };
      const onError = () => {
        idx++;
        if (idx >= candidates.length) {
          entry.status = "missing";
          entry.video = null;
          cleanup();
          return;
        }
        try {
          video.src = candidates[idx];
          if (typeof video.load === "function") video.load();
        } catch (_) {
          onError();
        }
      };

      video.addEventListener("loadeddata", onReady);
      video.addEventListener("canplay", onReady);
      video.addEventListener("error", onError);

      try {
        video.src = candidates[0];
        if (typeof video.load === "function") video.load();
        if (video.readyState >= 2) onReady();
      } catch (_) {
        onError();
      }
      return entry;
    }

    _resolveMoveVfxVideo(archetype, moveSlug) {
      if (moveSlug) {
        const customKey = `move_${moveSlug}`;
        const customEntry = this._getOrProbeVideo(
          this._vfxVideoCache,
          customKey,
          this._buildVfxCandidates(customKey),
          { loop: false }
        );
        if (customEntry && customEntry.status === "ready" && customEntry.video) {
          return { entry: customEntry, tintable: false, isCustom: true };
        }
      }
      const archKey = `vfx_${archetype}`;
      const archEntry = this._getOrProbeVideo(
        this._vfxVideoCache,
        archKey,
        this._buildVfxCandidates(archKey),
        { loop: false }
      );
      if (archEntry && archEntry.status === "ready" && archEntry.video) {
        const tintable = ["slash", "beam", "drain", "status", "tackle"].includes(archetype);
        return { entry: archEntry, tintable, isCustom: false };
      }
      return null;
    }

    _pauseActiveBossVideo() {
      const prevKey = this._activeBossVideoKey;
      if (!prevKey) return;
      const prev = this._bossVideoCache && this._bossVideoCache[prevKey];
      if (prev && prev.video && typeof prev.video.pause === "function") {
        try { prev.video.pause(); } catch (_) {}
      }
      this._activeBossVideoKey = null;
    }

    _getBossLoopVideo(bossKey) {
      if (!bossKey) {
        this._pauseActiveBossVideo();
        return null;
      }
      if (this._activeBossVideoKey && this._activeBossVideoKey !== bossKey) {
        this._pauseActiveBossVideo();
      }
      const entry = this._getOrProbeVideo(
        this._bossVideoCache,
        bossKey,
        this._buildVfxCandidates(bossKey),
        { loop: true }
      );
      this._activeBossVideoKey = bossKey;
      if (entry && entry.status === "ready" && entry.video) {
        if (entry.video.paused && typeof entry.video.play === "function") {
          try {
            const p = entry.video.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } catch (_) {}
        }
        return entry.video;
      }
      return null;
    }

    _drawVideoWithScreenAndTint(ctx, video, dx, dy, dw, dh, tintColor = null, alpha = 1) {
      if (!video) return;
      if (video.readyState !== undefined && video.readyState < 2) return;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      if (tintColor && typeof document !== "undefined" && typeof document.createElement === "function") {
        let usedOffscreen = false;
        try {
          const ow = Math.max(16, Math.min(512, Math.round(dw)));
          const oh = Math.max(16, Math.min(512, Math.round(dh)));
          if (!this._vfxTintCanvas) {
            this._vfxTintCanvas = document.createElement("canvas");
            this._vfxTintCtx = this._vfxTintCanvas.getContext ? this._vfxTintCanvas.getContext("2d") : null;
          }
          const tc = this._vfxTintCanvas;
          const tctx = this._vfxTintCtx;
          if (tc && tctx) {
            if (tc.width !== ow) tc.width = ow;
            if (tc.height !== oh) tc.height = oh;
            tctx.save();
            tctx.globalCompositeOperation = "source-over";
            tctx.clearRect(0, 0, ow, oh);
            tctx.drawImage(video, 0, 0, ow, oh);
            tctx.globalCompositeOperation = "source-atop";
            tctx.globalAlpha = 0.55;
            tctx.fillStyle = tintColor;
            tctx.fillRect(0, 0, ow, oh);
            tctx.restore();
            ctx.drawImage(tc, dx, dy, dw, dh);
            usedOffscreen = true;
          }
        } catch (_) {
          usedOffscreen = false;
        }
        if (!usedOffscreen) {
          ctx.drawImage(video, dx, dy, dw, dh);
          this._drawSoftGlow(ctx, dx + dw * 0.5, dy + dh * 0.5, Math.max(dw, dh) * 0.45, tintColor, alpha * 0.42, false);
        }
      } else {
        ctx.drawImage(video, dx, dy, dw, dh);
      }
      ctx.restore();
    }

    _drawSoftGlow(ctx, x, y, r, color, alpha = 1, coreWhite = true) {
      const rad = Math.max(1, r);
      const a = Math.max(0, Math.min(1, alpha));
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      if (coreWhite) {
        g.addColorStop(0, `rgba(255,255,255,${a})`);
        g.addColorStop(0.28, this._hexToRgba(color, a * 0.85));
        g.addColorStop(0.65, this._hexToRgba(color, a * 0.32));
        g.addColorStop(1, this._hexToRgba(color, 0));
      } else {
        g.addColorStop(0, this._hexToRgba(color, a * 0.9));
        g.addColorStop(0.5, this._hexToRgba(color, a * 0.38));
        g.addColorStop(1, this._hexToRgba(color, 0));
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    _buildLightningBolt(x1, y1, x2, y2, displace, depth = 4) {
      const subdivide = (ax, ay, bx, by, disp, d) => {
        if (d <= 0) return [{ x: ax, y: ay }, { x: bx, y: by }];
        const mx = (ax + bx) * 0.5 + (Math.random() - 0.5) * disp;
        const my = (ay + by) * 0.5 + (Math.random() - 0.5) * disp;
        const left = subdivide(ax, ay, mx, my, disp * 0.52, d - 1);
        const right = subdivide(mx, my, bx, by, disp * 0.52, d - 1);
        return left.slice(0, -1).concat(right);
      };
      const main = subdivide(x1, y1, x2, y2, displace, depth);
      const forks = [];
      const forkCount = 2 + (Math.random() < 0.6 ? 1 : 0);
      for (let i = 0; i < forkCount; i++) {
        const idx = 2 + Math.floor(Math.random() * Math.max(1, main.length - 5));
        const origin = main[idx];
        if (!origin) continue;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const ang = Math.atan2(dy, dx) + (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.5);
        const len = (Math.hypot(dx, dy) || 120) * (0.22 + Math.random() * 0.22);
        const ex = origin.x + Math.cos(ang) * len;
        const ey = origin.y + Math.sin(ang) * len;
        forks.push(subdivide(origin.x, origin.y, ex, ey, displace * 0.45, Math.max(2, depth - 1)));
      }
      return { main, forks };
    }

    _spawnParticle(p) {
      const list = this.animState.particles;
      if (list.length >= this.MAX_PARTICLES) {
        const dropIdx = list.findIndex(x => x.kind !== "ring");
        list.splice(dropIdx !== -1 ? dropIdx : 0, 1);
      }
      list.push(p);
    }

    _getNeonAccent(moveType, crit = false, effectiveness = 1) {
      if (crit) return "#fde047";
      if (effectiveness > 1) return "#67e8f9";
      if (moveType === "Siniestro" || moveType === "Fantasma" || moveType === "Psíquico" || moveType === "Veneno") return "#c084fc";
      if (moveType === "Fuego" || moveType === "Lucha" || moveType === "Eléctrico") return "#fde047";
      if (moveType === "Agua" || moveType === "Hielo" || moveType === "Volador") return "#67e8f9";
      return "#fef08a";
    }

    _spawnImpactBurst(cx, cy, color, accent, options = {}) {
      const s = this._lastCoords.scaleY || 1;
      const crit = !!options.crit;
      const superEff = (options.effectiveness || 1) > 1;
      const powerScale = Math.max(0.6, Math.min(1.6, Number(options.intensity) || 1));
      const mult = (crit ? 1.32 : 1) * (superEff ? 1.14 : 1) * powerScale;

      // Destello radial suave en el centro del impacto
      this._spawnParticle({
        x: cx, y: cy, vx: 0, vy: 0,
        size: 18 * s * mult, endSize: 64 * s * mult,
        life: 0.24, maxLife: 0.24,
        color, kind: "plume", angle: 0, spin: 0
      });

      // Anillo expansivo (doble anillo en crítico o supereficaz)
      this._spawnParticle({
        x: cx, y: cy, vx: 0, vy: 0,
        size: 14 * s * powerScale, endSize: (crit || superEff ? 128 : 92) * s * powerScale,
        life: 0.42, maxLife: 0.42,
        color, kind: "ring", angle: 0, spin: 0
      });
      if (crit || superEff) {
        this._spawnParticle({
          x: cx, y: cy, vx: 0, vy: 0,
          size: 8 * s * powerScale, endSize: 162 * s * powerScale,
          life: 0.56, maxLife: 0.56,
          color: accent, kind: "ring", angle: 0, spin: 0
        });
      }

      // Chispas direccionales
      const sparkCount = Math.min(22, Math.round((crit ? 16 : superEff ? 13 : 10) * Math.max(0.7, Math.min(1.3, powerScale))));
      for (let i = 0; i < sparkCount; i++) {
        const ang = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.45;
        const spd = (145 + Math.random() * 205) * s * mult;
        this._spawnParticle({
          x: cx, y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: (7 + Math.random() * 8) * s * Math.min(1.35, powerScale),
          endSize: 0,
          life: 0.28 + Math.random() * 0.22,
          maxLife: 0.50,
          color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? color : accent,
          kind: "spark",
          angle: ang,
          spin: 0
        });
      }

      // Fragmentos luminosos en críticos o supereficaces
      if (crit || superEff) {
        const shardCount = crit ? 8 : 5;
        for (let i = 0; i < shardCount; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = (120 + Math.random() * 170) * s * Math.min(1.35, powerScale);
          this._spawnParticle({
            x: cx, y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 45 * s,
            size: (6 + Math.random() * 6) * s * Math.min(1.3, powerScale),
            endSize: 1 * s,
            life: 0.42 + Math.random() * 0.28,
            maxLife: 0.70,
            color: i % 2 === 0 ? accent : color,
            kind: "shard",
            angle: ang,
            spin: (Math.random() - 0.5) * 9
          });
        }
      }
    }

    triggerAttackFx(moveType, targetIsEnemy, options = {}) {
      const mType = (options.move && options.move.type) || moveType || "Normal";
      const moveObj = options.move
        ? {
            ...options.move,
            type: mType,
            cat: options.move.cat || options.move.category || options.cat || "physical",
            isHeal: options.isHeal !== undefined ? options.isHeal : !!options.move.healPct,
            isSelfMove: options.isSelfMove !== undefined ? options.isSelfMove : !!(options.move.healPct || options.move.focusEnergy || options.move.selfBoost)
          }
        : {
            type: mType,
            cat: options.cat || "physical",
            power: options.power,
            isHeal: !!options.isHeal,
            isSelfMove: !!options.isSelfMove
          };

      const crit = !!options.crit;
      const eff = options.effectiveness !== undefined ? options.effectiveness : 1;
      const power = Number(moveObj.power) || 60;
      const intensity = Math.max(0.6, Math.min(1.6, power / 80));
      const color = this._getTypeColor(mType);
      const accent = this._getNeonAccent(TYPE_EN_TO_ES[this._normalizeMoveType(mType)] || mType, crit, eff);
      const archetype = this._classifyMoveVfx(moveObj);
      const moveSlug = this._slugifyMoveId(moveObj);

      this.animState.lastArchetype = archetype;
      this.animState.lastIntensity = intensity;

      const c = this._lastCoords;
      const s = c.scaleY || 1;
      const eCx = c.eX;
      const eCy = c.eFootY - (c.eSize || 176) * 0.42;
      const pCx = c.pX;
      const pCy = c.pFootY - (c.pSize || 196) * 0.44;
      const targetEnemy = !!targetIsEnemy;
      const atkCx = targetEnemy ? pCx : eCx;
      const atkCy = targetEnemy ? pCy : eCy;
      const atkFootY = targetEnemy ? c.pFootY : c.eFootY;
      const tgtCx = targetEnemy ? eCx : pCx;
      const tgtCy = targetEnemy ? eCy : pCy;
      const tgtFootY = targetEnemy ? c.eFootY : c.pFootY;

      const triggerHitReaction = (shakeBase, flashBase, lunge = false) => {
        if (lunge) {
          if (targetEnemy) this.animState.playerLunge = 1;
          else this.animState.enemyLunge = 1;
        }
        const hitShake = Math.round((crit ? shakeBase * 1.4 : shakeBase) * Math.max(0.8, Math.min(1.3, intensity)));
        if (targetEnemy) {
          this.animState.shakeEnemy = Math.max(this.animState.shakeEnemy, hitShake);
          this.animState.hitFlashEnemy = 1;
        } else {
          this.animState.shakePlayer = Math.max(this.animState.shakePlayer, hitShake);
          this.animState.hitFlashPlayer = 1;
        }
        if (crit || eff > 1) {
          this.animState.cameraShake = Math.max(this.animState.cameraShake, crit ? 18 : Math.round(11 * Math.min(1.3, intensity)));
          this.animState.flashAlpha = Math.max(this.animState.flashAlpha, crit ? 0.36 : flashBase);
          this.animState.flashColor = crit ? "#fef08a" : color;
        } else {
          this.animState.cameraShake = Math.max(this.animState.cameraShake, Math.round(5 * intensity));
        }
      };

      // Intentar reproducir vídeo real reutilizable (assets/vfx/move_<id>.webm o vfx_<archetype>.webm)
      const videoMatch = this._resolveMoveVfxVideo(archetype, moveSlug);
      if (videoMatch && videoMatch.entry && videoMatch.entry.video) {
        const vid = videoMatch.entry.video;
        try { vid.currentTime = 0; } catch (_) {}
        if (typeof vid.play === "function") {
          try {
            const p = vid.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } catch (_) {}
        }
        const isDirectional = archetype === "flame" || archetype === "water_jet" || archetype === "beam" || archetype === "lightning" || archetype === "drain";
        const fromX = archetype === "drain" ? tgtCx : atkCx;
        const fromY = archetype === "drain" ? tgtCy : atkCy;
        const toX = archetype === "drain" ? atkCx : tgtCx;
        const toY = archetype === "drain" ? atkCy : tgtCy;
        const focusOnSelf = archetype === "status" && !!(moveObj.isHeal || moveObj.isSelfMove);
        const vidLife = archetype === "status"
          ? 1.2
          : Math.max(1.35, Math.min(1.85, 1.35 + (intensity - 0.6) * 0.45));
        for (let vi = this.animState.videoEffects.length - 1; vi >= 0; vi--) {
          if (this.animState.videoEffects[vi].video === vid) {
            this.animState.videoEffects.splice(vi, 1);
          }
        }
        this.animState.videoEffects.push({
          video: vid,
          archetype,
          fromX, fromY, toX, toY,
          cx: focusOnSelf ? atkCx : tgtCx,
          cy: focusOnSelf ? atkCy : tgtCy,
          directional: isDirectional,
          angle: Math.atan2(toY - fromY, toX - fromX),
          dist: Math.max(120 * s, Math.hypot(toX - fromX, toY - fromY)),
          intensity,
          tintColor: videoMatch.tintable ? (moveObj.isHeal ? "#4ade80" : color) : null,
          life: vidLife,
          maxLife: vidLife
        });
        if (archetype !== "status") {
          const shouldLunge = archetype === "slash" || archetype === "tackle" || (archetype === "flame" && moveObj.cat === "physical");
          triggerHitReaction(14, 0.20, shouldLunge);
        }
        return;
      }

      // Fallback procedimental orgánico por arquetipo (sin cuadrados ni círculos planos)
      if (archetype === "drain") {
        // Flujo inverso: DEL defensor HACIA el atacante
        this.animState.effects.push({
          kind: "drain_stream",
          fromX: tgtCx, fromY: tgtCy,
          toX: atkCx, toY: atkCy,
          color, accent: "#4ade80",
          intensity,
          life: 0.78, maxLife: 0.78,
          seed: Math.random() * 10
        });
        const wispCount = Math.round(12 * intensity);
        for (let i = 0; i < wispCount; i++) {
          const ang = Math.random() * Math.PI * 2;
          const dist = (24 + Math.random() * 34) * s;
          this._spawnParticle({
            x: tgtCx + Math.cos(ang) * dist,
            y: tgtCy + Math.sin(ang) * dist,
            vx: (atkCx - tgtCx) * 1.4 + (Math.random() - 0.5) * 40 * s,
            vy: (atkCy - tgtCy) * 1.4 + (Math.random() - 0.5) * 40 * s,
            size: (6 + Math.random() * 6) * s * Math.min(1.25, intensity),
            endSize: 1.5 * s,
            life: 0.52 + Math.random() * 0.24,
            maxLife: 0.76,
            color: i % 3 === 0 ? "#bbf7d0" : color,
            kind: "orb", angle: 0, spin: 0
          });
        }
        triggerHitReaction(10, 0.16, false);
        return;
      }

      if (archetype === "status") {
        const focusOnSelf = !!(moveObj.isHeal || moveObj.isSelfMove);
        const fxX = focusOnSelf ? atkCx : tgtCx;
        const fxBaseY = focusOnSelf ? atkFootY : tgtFootY;
        const fxColor = moveObj.isHeal ? "#4ade80" : color;
        const fxAccent = moveObj.isHeal ? "#fef08a" : accent;
        this.animState.effects.push({
          kind: "status_spiral",
          x: fxX, footY: fxBaseY,
          color: fxColor, accent: fxAccent,
          intensity,
          life: 0.76, maxLife: 0.76
        });
        for (let r = 0; r < 2; r++) {
          this._spawnParticle({
            x: fxX, y: fxBaseY - (18 + r * 32) * s,
            vx: 0, vy: -95 * s,
            size: (44 + r * 14) * s, endSize: (78 + r * 16) * s,
            life: 0.56 + r * 0.14, maxLife: 0.70,
            color: r === 0 ? fxColor : fxAccent,
            kind: "ring", angle: 0, spin: 0
          });
        }
        for (let i = 0; i < 12; i++) {
          const ox = fxX + (Math.random() - 0.5) * 96 * (c.scaleX || 1);
          const oy = fxBaseY - Math.random() * 64 * s;
          this._spawnParticle({
            x: ox, y: oy,
            vx: (Math.random() - 0.5) * 32 * s,
            vy: -(75 + Math.random() * 90) * s,
            size: (5 + Math.random() * 5) * s,
            endSize: 0.8 * s,
            life: 0.55 + Math.random() * 0.35,
            maxLife: 0.90,
            color: i % 2 === 0 ? fxColor : fxAccent,
            kind: "orb", angle: 0, spin: 0
          });
        }
        return;
      }

      if (archetype === "flame") {
        this.animState.effects.push({
          kind: "flame_jet",
          fromX: atkCx, fromY: atkCy,
          toX: tgtCx, toY: tgtCy,
          color: "#ef4444", accent: "#fde047",
          intensity,
          life: 0.62, maxLife: 0.62,
          seed: Math.random() * 10
        });
        const plumeCount = Math.round(14 * intensity);
        for (let i = 0; i < plumeCount; i++) {
          const frac = i / Math.max(1, plumeCount - 1);
          const px = atkCx + (tgtCx - atkCx) * (0.28 + frac * 0.78) + (Math.random() - 0.5) * 28 * s * intensity;
          const py = atkCy + (tgtCy - atkCy) * (0.28 + frac * 0.78) + (Math.random() - 0.5) * 24 * s * intensity;
          this._spawnParticle({
            x: px, y: py,
            vx: (Math.random() - 0.5) * 55 * s,
            vy: -(55 + Math.random() * 85) * s * intensity,
            size: (14 + Math.random() * 16) * s * intensity,
            endSize: (34 + Math.random() * 20) * s * intensity,
            life: 0.38 + Math.random() * 0.24,
            maxLife: 0.62,
            color: i % 3 === 0 ? "#fde047" : i % 2 === 0 ? "#f97316" : "#ef4444",
            kind: "plume", angle: 0, spin: 0
          });
        }
        this._spawnImpactBurst(tgtCx, tgtCy, "#f97316", "#fde047", { crit, effectiveness: eff, intensity });
        triggerHitReaction(13, 0.20, moveObj.cat === "physical");
        return;
      }

      if (archetype === "water_jet") {
        this.animState.effects.push({
          kind: "water_jet",
          fromX: atkCx, fromY: atkCy,
          toX: tgtCx, toY: tgtCy,
          color: "#0ea5e9", accent: "#67e8f9",
          intensity,
          life: 0.58, maxLife: 0.58,
          seed: Math.random() * 10
        });
        const dropCount = Math.round(14 * intensity);
        for (let i = 0; i < dropCount; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = (110 + Math.random() * 190) * s * intensity;
          this._spawnParticle({
            x: tgtCx + (Math.random() - 0.5) * 24 * s,
            y: tgtCy + (Math.random() - 0.5) * 20 * s,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 65 * s,
            size: (6 + Math.random() * 6) * s * Math.min(1.3, intensity),
            endSize: 2 * s,
            life: 0.36 + Math.random() * 0.22,
            maxLife: 0.58,
            color: i % 3 === 0 ? "#e0f2fe" : i % 2 === 0 ? "#67e8f9" : "#3b82f6",
            kind: "droplet", angle: ang, spin: 0
          });
        }
        this._spawnImpactBurst(tgtCx, tgtCy, "#38bdf8", "#e0f2fe", { crit, effectiveness: eff, intensity });
        triggerHitReaction(13, 0.18, false);
        return;
      }

      if (archetype === "lightning") {
        const bolt = this._buildLightningBolt(atkCx, atkCy, tgtCx, tgtCy, 64 * s * intensity, 4);
        this.animState.effects.push({
          kind: "lightning_bolt",
          fromX: atkCx, fromY: atkCy,
          toX: tgtCx, toY: tgtCy,
          color: "#facc15", accent: "#e0f2fe",
          intensity,
          bolt,
          regenAccum: 0,
          life: 0.38, maxLife: 0.38
        });
        this._spawnImpactBurst(tgtCx, tgtCy, "#facc15", "#ffffff", { crit, effectiveness: eff, intensity });
        this.animState.flashAlpha = Math.max(this.animState.flashAlpha, (crit ? 0.42 : 0.24) * Math.min(1.25, intensity));
        this.animState.flashColor = "#fef9c3";
        triggerHitReaction(16, 0.28, false);
        return;
      }

      if (archetype === "ice") {
        this.animState.effects.push({
          kind: "ice_gust",
          fromX: atkCx, fromY: atkCy,
          toX: tgtCx, toY: tgtCy,
          color: "#38bdf8", accent: "#e0f2fe",
          intensity,
          life: 0.62, maxLife: 0.62,
          seed: Math.random() * 10
        });
        const crystCount = Math.round(12 * intensity);
        for (let i = 0; i < crystCount; i++) {
          const frac = i / Math.max(1, crystCount - 1);
          const ox = atkCx + (tgtCx - atkCx) * (0.35 + frac * 0.65) + (Math.random() - 0.5) * 44 * s;
          const oy = atkCy + (tgtCy - atkCy) * (0.35 + frac * 0.65) + (Math.random() - 0.5) * 40 * s;
          this._spawnParticle({
            x: ox, y: oy,
            vx: (tgtCx - atkCx) * 0.25 + (Math.random() - 0.5) * 90 * s,
            vy: (Math.random() - 0.5) * 90 * s - 24 * s,
            size: (9 + Math.random() * 9) * s * Math.min(1.3, intensity),
            endSize: 2 * s,
            life: 0.46 + Math.random() * 0.28,
            maxLife: 0.74,
            color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#bae6fd" : "#38bdf8",
            kind: "crystal",
            angle: Math.random() * Math.PI,
            spin: (Math.random() - 0.5) * 6
          });
        }
        this._spawnImpactBurst(tgtCx, tgtCy, "#7dd3fc", "#ffffff", { crit, effectiveness: eff, intensity });
        triggerHitReaction(13, 0.20, false);
        return;
      }

      if (archetype === "quake") {
        this.animState.effects.push({
          kind: "quake_wave",
          x: tgtCx, y: tgtFootY,
          color, accent: "#fde68a",
          intensity,
          life: 0.68, maxLife: 0.68
        });
        const rockCount = Math.min(14, Math.max(8, Math.round(9 * intensity)));
        for (let i = 0; i < rockCount; i++) {
          const spread = (Math.random() - 0.5) * 140 * (c.scaleX || 1) * Math.min(1.25, intensity);
          this._spawnParticle({
            x: tgtCx + spread * 0.4,
            y: tgtFootY - 6 * s,
            vx: spread * 1.15,
            vy: -(190 + Math.random() * 140) * s * Math.min(1.3, intensity),
            size: (8 + Math.random() * 9) * s * Math.min(1.25, intensity),
            endSize: (6 + Math.random() * 5) * s,
            life: 0.58 + Math.random() * 0.26,
            maxLife: 0.84,
            color: i % 3 === 0 ? "#d6b384" : i % 2 === 0 ? color : "#78532a",
            kind: "rock",
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 8
          });
        }
        for (let i = 0; i < 6; i++) {
          this._spawnParticle({
            x: tgtCx + (Math.random() - 0.5) * 110 * s,
            y: tgtFootY - 8 * s,
            vx: (Math.random() - 0.5) * 70 * s,
            vy: -(35 + Math.random() * 45) * s,
            size: (20 + Math.random() * 16) * s * intensity,
            endSize: (46 + Math.random() * 20) * s * intensity,
            life: 0.52 + Math.random() * 0.20,
            maxLife: 0.72,
            color: "#b89b6e",
            kind: "plume", angle: 0, spin: 0
          });
        }
        this.animState.cameraShake = Math.max(this.animState.cameraShake, Math.round(14 * intensity));
        triggerHitReaction(16, 0.16, false);
        return;
      }

      if (archetype === "slash") {
        const slashCount = crit ? 3 : power >= 85 ? 3 : 2;
        for (let i = 0; i < slashCount; i++) {
          const baseAng = (targetEnemy ? -0.55 : 0.55) + (i - (slashCount - 1) / 2) * 0.42;
          this._spawnParticle({
            x: tgtCx + (i - 0.5) * 14 * s,
            y: tgtCy + (i - 0.5) * 12 * s,
            vx: 0, vy: 0,
            size: (68 + i * 12) * s * intensity * (crit ? 1.18 : 1),
            endSize: (96 + i * 14) * s * intensity * (crit ? 1.22 : 1),
            life: 0.28 + i * 0.05,
            maxLife: 0.38,
            color: i === 0 ? "#ffffff" : i === 1 ? color : accent,
            kind: "slash",
            angle: baseAng,
            spin: (targetEnemy ? 2.4 : -2.4)
          });
        }
        this._spawnImpactBurst(tgtCx, tgtCy, color, accent, { crit, effectiveness: eff, intensity });
        triggerHitReaction(14, 0.22, true);
        return;
      }

      if (archetype === "beam") {
        const isBeam = power >= 80 || crit;
        // Anillo y brillo de carga en el atacante
        this._spawnParticle({
          x: atkCx, y: atkCy, vx: 0, vy: 0,
          size: 46 * s * Math.min(1.3, intensity), endSize: 10 * s,
          life: 0.22, maxLife: 0.22,
          color: accent, kind: "ring", angle: 0, spin: 0
        });
        this.animState.projectiles.push({
          fromX: atkCx, fromY: atkCy,
          toX: tgtCx, toY: tgtCy,
          progress: 0,
          speed: isBeam ? 4.4 : 3.4,
          color,
          trailColor: accent,
          style: isBeam ? "beam" : "orb",
          intensity,
          crit,
          effectiveness: eff,
          targetIsEnemy: targetEnemy
        });
        if (crit || eff > 1) {
          this.animState.cameraShake = Math.max(this.animState.cameraShake, crit ? 10 : 7);
          this.animState.flashAlpha = Math.max(this.animState.flashAlpha, crit ? 0.24 : 0.14);
          this.animState.flashColor = crit ? "#fef08a" : color;
        }
        return;
      }

      // 10) TACKLE: embestida física + onda de impacto + chispas del tipo
      this._spawnImpactBurst(tgtCx, tgtCy, color, accent, { crit, effectiveness: eff, intensity });
      triggerHitReaction(14, 0.20, true);
    }

    triggerShieldBreakFx(color = "#fef08a", glitch = false) {
      const col = color || "#fef08a";
      this.animState.cameraShake = Math.max(this.animState.cameraShake, 18);
      this.animState.flashTimer = 10;
      this.animState.flashAlpha = Math.max(this.animState.flashAlpha, 0.52);
      this.animState.flashColor = col;
      if (glitch) {
        this.animState.glitchTimer = Math.max(this.animState.glitchTimer || 0, 16);
      }
      // Explosión de doble anillo + fragmentos en la posición del jefe
      const c = this._lastCoords;
      const s = c.scaleY || 1;
      const cx = c.eX;
      const cy = c.eFootY - (c.eSize || 196) * 0.42;
      this._spawnParticle({
        x: cx, y: cy, vx: 0, vy: 0,
        size: 18 * s, endSize: 170 * s,
        life: 0.52, maxLife: 0.52,
        color: col, kind: "ring", angle: 0, spin: 0
      });
      this._spawnParticle({
        x: cx, y: cy, vx: 0, vy: 0,
        size: 10 * s, endSize: 225 * s,
        life: 0.68, maxLife: 0.68,
        color: "#ffffff", kind: "ring", angle: 0, spin: 0
      });
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.25;
        const spd = (170 + Math.random() * 210) * s;
        this._spawnParticle({
          x: cx, y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: (7 + Math.random() * 6) * s,
          endSize: 1 * s,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.70,
          color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? col : "#67e8f9",
          kind: i % 2 === 0 ? "shard" : "spark",
          angle: ang,
          spin: (Math.random() - 0.5) * 10
        });
      }
    }

    triggerGlitchFx(frames = 12) {
      this.animState.glitchTimer = Math.max(this.animState.glitchTimer || 0, frames);
    }

    _drawBossVortex(ctx, eX, eFootY, bossCenterY, scaleX, scaleY, t, bossAura, activeEnemy) {
      let bossKey = null;
      if (bossAura === "dark_aura") bossKey = "boss_yveltal";
      else if (bossAura === "prism_barrier") bossKey = (activeEnemy && activeEnemy.bossPhase === "eclipse") ? "boss_necrozma_eclipse" : "boss_necrozma_light";
      else if (bossAura === "inverse_reflex") bossKey = "boss_antiarceus";

      const bossVideo = this._getBossLoopVideo(bossKey);
      if (bossVideo) {
        const vw = Math.round((bossKey === "boss_antiarceus" ? 360 : 320) * scaleX);
        const vh = Math.round((bossKey === "boss_antiarceus" ? 300 : 260) * scaleY);
        const tint = bossKey === "boss_antiarceus"
          ? (this._getTypeColor(activeEnemy && activeEnemy.types && activeEnemy.types[0]) || "#a855f7")
          : null;
        this._drawVideoWithScreenAndTint(ctx, bossVideo, eX - vw * 0.5, bossCenterY - vh * 0.5, vw, vh, tint, 0.92);
        // Pulso sutil en la plataforma para anclar al jefe
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.8);
        const ringColor = bossKey === "boss_yveltal" ? "#dc2626" : bossKey === "boss_necrozma_eclipse" ? "#a855f7" : bossKey === "boss_necrozma_light" ? "#facc15" : (tint || "#22d3ee");
        ctx.strokeStyle = this._hexToRgba(ringColor, 0.36 + pulse * 0.28);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(eX, eFootY, (116 + pulse * 10) * scaleX, (32 + pulse * 4) * scaleY, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (bossAura === "dark_aura") {
        const shieldsLeft = getBossShieldsRemaining(activeEnemy);
        const critical = shieldsLeft === 1;
        const pulse = 0.5 + 0.5 * Math.sin(t * (critical ? 5.6 : 2.8));
        const vortexR = (critical ? 148 : 126) * scaleY;

        // Sombra profunda detrás para resaltar el brillo neón
        ctx.save();
        const darkCore = ctx.createRadialGradient(eX, bossCenterY, 6, eX, bossCenterY, vortexR * 1.15);
        darkCore.addColorStop(0, "rgba(18, 0, 8, 0.72)");
        darkCore.addColorStop(0.6, "rgba(69, 10, 10, 0.34)");
        darkCore.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = darkCore;
        ctx.beginPath();
        ctx.ellipse(eX, bossCenterY, vortexR * 1.18, vortexR * 0.88, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Vórtice carmesí/oscuro giratorio aditivo detrás de Yveltal
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.translate(eX, bossCenterY);
        ctx.scale(1, 0.74);

        const armCount = critical ? 6 : 5;
        const spin = t * (critical ? 2.4 : 1.35);
        for (let i = 0; i < armCount; i++) {
          const baseA = spin + (i * Math.PI * 2) / armCount;
          ctx.strokeStyle = i % 2 === 0
            ? `rgba(220, 38, 38, ${critical ? 0.62 : 0.44})`
            : `rgba(190, 18, 60, ${critical ? 0.5 : 0.32})`;
          ctx.lineWidth = (critical ? 5.5 : 4) * scaleY;
          ctx.beginPath();
          const sx = Math.cos(baseA) * vortexR * 0.16;
          const sy = Math.sin(baseA) * vortexR * 0.16;
          const cx = Math.cos(baseA + 0.95) * vortexR * 0.72;
          const cy = Math.sin(baseA + 0.95) * vortexR * 0.72;
          const ex = Math.cos(baseA + 1.85) * vortexR * 1.02;
          const ey = Math.sin(baseA + 1.85) * vortexR * 1.02;
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(cx, cy, ex, ey);
          ctx.stroke();
        }

        // Anillos elípticos inclinados
        for (let r = 0; r < 2; r++) {
          ctx.save();
          ctx.rotate(t * (r === 0 ? 0.9 : -1.25));
          ctx.strokeStyle = r === 0
            ? `rgba(248, 113, 113, ${0.38 + pulse * 0.25})`
            : `rgba(153, 27, 27, ${0.42 + pulse * 0.22})`;
          ctx.lineWidth = (r === 0 ? 3 : 2.2) * scaleY;
          ctx.beginPath();
          ctx.ellipse(0, 0, vortexR * (0.68 + r * 0.26), vortexR * (0.48 + r * 0.18), 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // Aura en la plataforma + brasas flotantes con brillo radial suave
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const rx = (critical ? 138 : 116) * scaleX * (1 + pulse * 0.08);
        const ry = (critical ? 42 : 34) * scaleY * (1 + pulse * 0.1);
        const grad = ctx.createRadialGradient(eX, eFootY, 8, eX, eFootY, rx);
        grad.addColorStop(0, critical ? `rgba(239, 68, 68, ${0.52 + pulse * 0.25})` : `rgba(185, 28, 28, ${0.36 + pulse * 0.22})`);
        grad.addColorStop(0.55, critical ? `rgba(127, 29, 29, ${0.32 + pulse * 0.18})` : `rgba(69, 10, 10, ${0.22 + pulse * 0.14})`);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(eX, eFootY, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = critical ? `rgba(248, 113, 113, ${0.6 + pulse * 0.35})` : `rgba(220, 38, 38, ${0.32 + pulse * 0.26})`;
        ctx.lineWidth = critical ? 3.5 : 2.2;
        ctx.stroke();

        const emberCount = critical ? 20 : 12;
        for (let i = 0; i < emberCount; i++) {
          const phase = (t * (critical ? 1.15 : 0.65) + i * 0.37) % 1;
          const ex = eX + Math.sin(t * 2.1 + i * 2.4) * (critical ? 102 : 80) * scaleX;
          const ey = eFootY - phase * (critical ? 185 : 140) * scaleY;
          const ea = (1 - phase) * (critical ? 0.88 : 0.60);
          const col = i % 3 === 0 ? "#fecaca" : i % 3 === 1 ? "#ef4444" : "#991b1b";
          this._drawSoftGlow(ctx, ex, ey, (critical ? 9 : 7) * scaleY, col, ea, i % 3 === 0);
        }
        ctx.restore();
      } else if (bossAura === "prism_barrier") {
        const isEclipse = activeEnemy.bossPhase === "eclipse";
        const pulse = 0.5 + 0.5 * Math.sin(t * (isEclipse ? 4.4 : 2.5));
        const haloR = (isEclipse ? 142 : 132) * scaleY;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.translate(eX, bossCenterY);

        if (isEclipse) {
          // Estado Eclipse: vórtice vibrante violeta / cian
          ctx.scale(1, 0.78);
          const spin = t * 2.2;
          for (let i = 0; i < 6; i++) {
            const baseA = spin + (i * Math.PI * 2) / 6;
            ctx.strokeStyle = i % 2 === 0 ? "rgba(168, 85, 247, 0.62)" : "rgba(34, 211, 238, 0.55)";
            ctx.lineWidth = 4.5 * scaleY;
            ctx.beginPath();
            ctx.moveTo(Math.cos(baseA) * haloR * 0.14, Math.sin(baseA) * haloR * 0.14);
            ctx.quadraticCurveTo(
              Math.cos(baseA + 1.0) * haloR * 0.72,
              Math.sin(baseA + 1.0) * haloR * 0.72,
              Math.cos(baseA + 1.95) * haloR * 1.05,
              Math.sin(baseA + 1.95) * haloR * 1.05
            );
            ctx.stroke();
          }
          for (let r = 0; r < 2; r++) {
            ctx.save();
            ctx.rotate(t * (r === 0 ? 1.4 : -1.8));
            ctx.strokeStyle = r === 0 ? `rgba(192, 132, 252, ${0.5 + pulse * 0.35})` : `rgba(103, 232, 249, ${0.46 + pulse * 0.3})`;
            ctx.lineWidth = 2.6 * scaleY;
            ctx.beginPath();
            ctx.ellipse(0, 0, haloR * (0.65 + r * 0.28), haloR * (0.5 + r * 0.2), 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        } else {
          // Estado Luz: halo geométrico dorado con rayos
          const rays = 8;
          ctx.save();
          ctx.rotate(t * 0.55);
          for (let i = 0; i < rays; i++) {
            const a = (i * Math.PI * 2) / rays;
            const len = (i % 2 === 0 ? 1.18 : 0.88) * haloR;
            const spread = 0.085;
            ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${0.34 + pulse * 0.2})` : `rgba(251, 191, 36, ${0.24 + pulse * 0.16})`;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a - spread) * len * 0.45, Math.sin(a - spread) * len * 0.45);
            ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
            ctx.lineTo(Math.cos(a + spread) * len * 0.45, Math.sin(a + spread) * len * 0.45);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();

          // Doble rombo / polígono prismático contrarrotatorio
          for (let poly = 0; poly < 2; poly++) {
            ctx.save();
            ctx.rotate(t * (poly === 0 ? 0.75 : -0.65) + poly * Math.PI / 4);
            const pr = haloR * (0.62 + poly * 0.16);
            ctx.strokeStyle = poly === 0 ? `rgba(254, 240, 138, ${0.62 + pulse * 0.28})` : `rgba(245, 158, 11, ${0.46 + pulse * 0.25})`;
            ctx.lineWidth = (poly === 0 ? 3 : 2) * scaleY;
            ctx.beginPath();
            for (let k = 0; k < 4; k++) {
              const ka = (k * Math.PI) / 2;
              if (k === 0) ctx.moveTo(Math.cos(ka) * pr, Math.sin(ka) * pr);
              else ctx.lineTo(Math.cos(ka) * pr, Math.sin(ka) * pr);
            }
            ctx.closePath();
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();

        // Aura en plataforma + partículas orbitales con brillo radial suave
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const rx = (isEclipse ? 130 : 122) * scaleX * (1 + pulse * 0.07);
        const ry = (isEclipse ? 36 : 34) * scaleY * (1 + pulse * 0.09);
        const grad = ctx.createRadialGradient(eX, eFootY, 8, eX, eFootY, rx);
        if (isEclipse) {
          grad.addColorStop(0, `rgba(147, 51, 234, ${0.48 + pulse * 0.22})`);
          grad.addColorStop(0.55, `rgba(34, 211, 238, ${0.24 + pulse * 0.16})`);
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        } else {
          grad.addColorStop(0, `rgba(253, 224, 71, ${0.48 + pulse * 0.22})`);
          grad.addColorStop(0.55, `rgba(245, 158, 11, ${0.24 + pulse * 0.14})`);
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(eX, eFootY, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isEclipse ? `rgba(192, 132, 252, ${0.55 + pulse * 0.35})` : `rgba(254, 240, 138, ${0.5 + pulse * 0.35})`;
        ctx.lineWidth = isEclipse ? 3 : 2.4;
        ctx.stroke();

        const pCount = isEclipse ? 18 : 16;
        for (let i = 0; i < pCount; i++) {
          const ang = t * (isEclipse ? 2.1 : 1.0) + (i / pCount) * Math.PI * 2;
          const orbitX = eX + Math.cos(ang) * (isEclipse ? 92 : 100) * scaleX;
          const lift = ((t * (isEclipse ? 38 : 26) + i * 19) % 160) * scaleY;
          const py = eFootY - 12 * scaleY - lift;
          const pa = 0.32 + 0.6 * Math.abs(Math.sin(t * (isEclipse ? 4.2 : 2.6) + i));
          const col = isEclipse
            ? (i % 2 === 0 ? "#c084fc" : "#22d3ee")
            : (i % 2 === 0 ? "#fef08a" : "#fbbf24");
          this._drawSoftGlow(ctx, orbitX, py, (isEclipse ? 8.5 : 7.5) * scaleY, col, pa, true);
        }
        ctx.restore();
      } else if (bossAura === "inverse_reflex") {
        const t1 = activeEnemy.types?.[0] || "Siniestro";
        const t2 = activeEnemy.types?.[1] || t1;
        const col1 = TYPE_COLORS[t1] || "#a855f7";
        const col2 = TYPE_COLORS[t2] || "#22d3ee";
        const portalR = 148 * scaleY;

        // Núcleo oscuro abisal estilo portada
        ctx.save();
        const voidGrad = ctx.createRadialGradient(eX, bossCenterY, 8, eX, bossCenterY, portalR * 1.15);
        voidGrad.addColorStop(0, "rgba(8, 2, 22, 0.85)");
        voidGrad.addColorStop(0.55, "rgba(28, 12, 54, 0.42)");
        voidGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = voidGrad;
        ctx.beginPath();
        ctx.ellipse(eX, bossCenterY, portalR * 1.12, portalR * 0.96, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Portal abisal completo con brazos espirales y anillos rúnicos dinámicos según enemy.types
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.translate(eX, bossCenterY);

        const spiralArms = 6;
        for (let i = 0; i < spiralArms; i++) {
          const baseA = t * 1.7 + (i * Math.PI * 2) / spiralArms;
          ctx.strokeStyle = i % 3 === 0 ? col1 : i % 3 === 1 ? col2 : "#fde047";
          ctx.globalAlpha = i % 3 === 2 ? 0.36 : 0.56;
          ctx.lineWidth = (i % 3 === 2 ? 2.5 : 4.2) * scaleY;
          ctx.beginPath();
          ctx.moveTo(Math.cos(baseA) * portalR * 0.14, Math.sin(baseA) * portalR * 0.14);
          ctx.quadraticCurveTo(
            Math.cos(baseA + 0.95) * portalR * 0.72,
            Math.sin(baseA + 0.95) * portalR * 0.72,
            Math.cos(baseA + 1.9) * portalR * 1.04,
            Math.sin(baseA + 1.9) * portalR * 1.04
          );
          ctx.stroke();
        }

        // 3 anillos rúnicos contrarrotatorios
        for (let rIdx = 0; rIdx < 3; rIdx++) {
          ctx.save();
          const spd = rIdx === 0 ? 0.85 : rIdx === 1 ? -1.15 : 0.5;
          ctx.rotate(t * spd + rIdx * 0.7);
          const rx = portalR * (0.58 + rIdx * 0.22);
          const ry = portalR * (0.42 + rIdx * 0.19);
          ctx.strokeStyle = rIdx === 0 ? col1 : rIdx === 1 ? col2 : "#fde047";
          ctx.globalAlpha = rIdx === 2 ? 0.48 : 0.68;
          ctx.lineWidth = (rIdx === 0 ? 3 : 2.2) * scaleY;
          if (typeof ctx.setLineDash === "function") {
            ctx.setLineDash(rIdx === 1 ? [12, 8] : rIdx === 2 ? [6, 10] : []);
          }
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        if (typeof ctx.setLineDash === "function") ctx.setLineDash([]);

        // 18 partículas luminosas orbitando con halo radial suave
        for (let i = 0; i < 18; i++) {
          const ang = t * 1.65 + (i / 18) * Math.PI * 2;
          const ox = Math.cos(ang) * portalR * 0.86;
          const oy = Math.sin(ang) * portalR * 0.42;
          const col = i % 3 === 0 ? col1 : i % 3 === 1 ? col2 : "#fef08a";
          const oa = 0.58 + 0.4 * Math.abs(Math.sin(t * 3 + i));
          this._drawSoftGlow(ctx, ox, oy, 9 * scaleY, col, oa, true);
        }
        ctx.restore();

        // Anillos cromáticos en la plataforma
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          const rp = 0.5 + 0.5 * Math.sin(t * (2.2 + rIdx * 0.9) + rIdx * Math.PI);
          ctx.strokeStyle = rIdx === 0 ? col1 : col2;
          ctx.globalAlpha = 0.45 + rp * 0.35;
          ctx.lineWidth = rIdx === 0 ? 3 : 2;
          ctx.beginPath();
          ctx.ellipse(eX, eFootY, (110 + rIdx * 28 + rp * 12) * scaleX, (28 + rIdx * 8 + rp * 4) * scaleY, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    _updateAndDrawCombatFx(ctx, dt) {
      const s = this._lastCoords.scaleY || 1;
      const vidFx = this.animState.videoEffects || (this.animState.videoEffects = []);
      const fx = this.animState.effects || (this.animState.effects = []);
      const projs = this.animState.projectiles;
      const parts = this.animState.particles;

      if (!vidFx.length && !fx.length && !projs.length && !parts.length) return;

      // 0) Vídeos reales reutilizables (assets/vfx/*.webm/.mp4) con mezcla "screen" + tinte opcional
      for (let i = vidFx.length - 1; i >= 0; i--) {
        const v = vidFx[i];
        v.life -= dt;
        const ended = v.video && v.video.ended;
        if (v.life <= 0 || ended) {
          if (v.video && typeof v.video.pause === "function") {
            try { v.video.pause(); } catch (_) {}
          }
          vidFx.splice(i, 1);
          continue;
        }
        const frac = Math.max(0, Math.min(1, v.life / Math.max(0.001, v.maxLife)));
        const fade = Math.min(1, frac * 3.5);
        if (v.directional) {
          const beamLen = v.dist * Math.max(0.92, Math.min(1.28, 0.85 + v.intensity * 0.25));
          const beamH = Math.max(150 * s, Math.min(310 * s, beamLen * 0.56 * Math.max(0.75, Math.min(1.28, v.intensity))));
          ctx.save();
          ctx.translate(v.fromX, v.fromY);
          ctx.rotate(v.angle);
          this._drawVideoWithScreenAndTint(ctx, v.video, -24 * s, -beamH * 0.5, beamLen + 48 * s, beamH, v.tintColor, fade);
          ctx.restore();
        } else {
          const sz = (v.archetype === "quake" ? 270 : v.archetype === "status" ? 220 : 210) * s * Math.max(0.7, Math.min(1.45, v.intensity));
          this._drawVideoWithScreenAndTint(ctx, v.video, v.cx - sz * 0.5, v.cy - sz * 0.5, sz, sz, v.tintColor, fade);
        }
      }

      if (!fx.length && !projs.length && !parts.length) return;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1) Efectos orgánicos por arquetipo (Bézier, gradientes radiales, rayos recursivos, ondas)
      for (let i = fx.length - 1; i >= 0; i--) {
        const e = fx[i];
        e.life -= dt;
        if (e.life <= 0) {
          fx.splice(i, 1);
          continue;
        }
        const frac = Math.max(0, Math.min(1, e.life / Math.max(0.001, e.maxLife)));
        const prog = 1 - frac;
        const int = Math.max(0.6, Math.min(1.6, e.intensity || 1));

        if (e.kind === "drain_stream") {
          const dx = e.toX - e.fromX;
          const dy = e.toY - e.fromY;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const headP = Math.min(1, prog * 1.45);
          const tailP = Math.max(0, prog * 1.25 - 0.55);

          // 3 zarcillos ondulantes que fluyen DEL defensor HACIA el atacante
          for (let k = 0; k < 3; k++) {
            const side = k === 0 ? 0 : k === 1 ? 1 : -1;
            const amp = (28 + k * 14) * s * int * Math.sin(prog * 9 + k * 2.1 + (e.seed || 0));
            const sx = e.fromX + dx * tailP;
            const sy = e.fromY + dy * tailP;
            const ex = e.fromX + dx * headP;
            const ey = e.fromY + dy * headP;
            const cpx = (sx + ex) * 0.5 + nx * (side * 34 * s + amp);
            const cpy = (sy + ey) * 0.5 + ny * (side * 34 * s + amp);
            ctx.save();
            ctx.globalAlpha = frac * (k === 0 ? 0.85 : 0.62);
            ctx.strokeStyle = k === 0 ? "#bbf7d0" : k === 1 ? e.color : e.accent;
            ctx.lineWidth = (k === 0 ? 7 : 4.5) * s * int * frac;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(cpx, cpy, ex, ey);
            ctx.stroke();
            ctx.restore();
          }

          // Orbe suave viajando hacia el atacante + pulso de curación al llegar
          const bx = e.fromX + dx * headP;
          const by = e.fromY + dy * headP;
          this._drawSoftGlow(ctx, bx, by, 22 * s * int, e.color, frac * 0.9, true);
          if (prog > 0.35) {
            this._drawSoftGlow(ctx, e.toX, e.toY, 48 * s * Math.min(1.25, int) * (prog - 0.25), e.accent, frac * 0.72, false);
          }
        } else if (e.kind === "flame_jet") {
          const dx = e.toX - e.fromX;
          const dy = e.toY - e.fromY;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const reach = Math.min(1, prog * 2.2);
          const tx = e.fromX + dx * reach;
          const ty = e.fromY + dy * reach;

          // Lenguas de fuego en capas (carmesí -> naranja -> dorado -> blanco)
          const layers = [
            { col: "#b91c1c", w: 46, a: 0.52, sway: 32 },
            { col: "#f97316", w: 30, a: 0.74, sway: 22 },
            { col: "#fde047", w: 16, a: 0.90, sway: 12 },
            { col: "#ffffff", w: 7, a: 0.92, sway: 6 }
          ];
          layers.forEach((ly, idx) => {
            const wave = Math.sin(prog * 18 + idx * 1.7 + (e.seed || 0)) * ly.sway * s * int;
            ctx.save();
            ctx.globalAlpha = frac * ly.a;
            ctx.strokeStyle = ly.col;
            ctx.lineWidth = Math.max(2, ly.w * s * int * (0.45 + frac * 0.65));
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(e.fromX, e.fromY);
            ctx.quadraticCurveTo(
              e.fromX + dx * 0.45 * reach + nx * wave,
              e.fromY + dy * 0.45 * reach + ny * wave - 16 * s * int,
              tx,
              ty + Math.cos(prog * 14 + idx) * 8 * s
            );
            ctx.stroke();
            ctx.restore();
          });
          this._drawSoftGlow(ctx, tx, ty, 58 * s * int * (0.7 + frac * 0.4), "#f97316", frac * 0.88, true);
        } else if (e.kind === "water_jet") {
          const dx = e.toX - e.fromX;
          const dy = e.toY - e.fromY;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const reach = Math.min(1, prog * 2.4);
          const tx = e.fromX + dx * reach;
          const ty = e.fromY + dy * reach;

          const layers = [
            { col: "#0284c7", w: 40, a: 0.60, sway: 24 },
            { col: "#38bdf8", w: 26, a: 0.78, sway: -16 },
            { col: "#e0f2fe", w: 12, a: 0.92, sway: 10 }
          ];
          layers.forEach((ly, idx) => {
            const wave = Math.sin(prog * 20 + idx * 2.0 + (e.seed || 0)) * ly.sway * s * int;
            ctx.save();
            ctx.globalAlpha = frac * ly.a;
            ctx.strokeStyle = ly.col;
            ctx.lineWidth = Math.max(2, ly.w * s * int * (0.5 + frac * 0.55));
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(e.fromX, e.fromY);
            ctx.quadraticCurveTo(
              e.fromX + dx * 0.5 * reach + nx * wave,
              e.fromY + dy * 0.5 * reach + ny * wave,
              tx, ty
            );
            ctx.stroke();
            ctx.restore();
          });
          this._drawSoftGlow(ctx, tx, ty, 50 * s * int, "#67e8f9", frac * 0.82, true);
        } else if (e.kind === "lightning_bolt") {
          e.regenAccum = (e.regenAccum || 0) + dt;
          if (e.regenAccum >= 0.065) {
            e.regenAccum = 0;
            e.bolt = this._buildLightningBolt(e.fromX, e.fromY, e.toX, e.toY, 64 * s * int, 4);
          }
          const drawPoly = (pts, col, lw, a) => {
            if (!pts || pts.length < 2) return;
            ctx.save();
            ctx.globalAlpha = a;
            ctx.strokeStyle = col;
            ctx.lineWidth = lw;
            ctx.lineJoin = "round";
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y);
            ctx.stroke();
            ctx.restore();
          };
          if (e.bolt) {
            const flicker = 0.72 + Math.random() * 0.28;
            drawPoly(e.bolt.main, "#facc15", 13 * s * int * frac, frac * 0.48 * flicker);
            drawPoly(e.bolt.main, "#fde047", 6.5 * s * int * frac, frac * 0.82 * flicker);
            drawPoly(e.bolt.main, "#ffffff", 2.8 * s * int, frac * 0.96 * flicker);
            (e.bolt.forks || []).forEach(fp => {
              drawPoly(fp, "#facc15", 4.5 * s * int * frac, frac * 0.52 * flicker);
              drawPoly(fp, "#ffffff", 1.8 * s * int, frac * 0.75 * flicker);
            });
          }
          this._drawSoftGlow(ctx, e.toX, e.toY, 72 * s * int * (0.65 + frac * 0.4), "#fef08a", frac * 0.85, true);
        } else if (e.kind === "ice_gust") {
          const dx = e.toX - e.fromX;
          const dy = e.toY - e.fromY;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const reach = Math.min(1, prog * 2.1);
          for (let k = 0; k < 3; k++) {
            const wave = Math.sin(prog * 10 + k * 2.2 + (e.seed || 0)) * (26 + k * 10) * s * int;
            const ex = e.fromX + dx * reach;
            const ey = e.fromY + dy * reach;
            ctx.save();
            ctx.globalAlpha = frac * (0.48 - k * 0.10);
            ctx.strokeStyle = k === 0 ? "#e0f2fe" : k === 1 ? "#7dd3fc" : "#38bdf8";
            ctx.lineWidth = (18 - k * 4) * s * int * frac;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(e.fromX, e.fromY);
            ctx.quadraticCurveTo(
              e.fromX + dx * 0.48 * reach + nx * wave,
              e.fromY + dy * 0.48 * reach + ny * wave,
              ex, ey
            );
            ctx.stroke();
            ctx.restore();
          }
          this._drawSoftGlow(ctx, e.toX, e.toY, 54 * s * int, "#bae6fd", frac * 0.78, true);
        } else if (e.kind === "quake_wave") {
          for (let r = 0; r < 3; r++) {
            const rp = Math.max(0, Math.min(1, prog * 1.4 - r * 0.18));
            if (rp <= 0) continue;
            const rx = (28 + rp * 145) * s * int;
            const ry = (10 + rp * 44) * s * int;
            ctx.save();
            ctx.globalAlpha = (1 - rp) * 0.78;
            ctx.strokeStyle = r === 0 ? e.accent : e.color;
            ctx.lineWidth = Math.max(1.5, (7.5 - r * 1.8) * (1 - rp) * s);
            ctx.beginPath();
            ctx.ellipse(e.x, e.y, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          this._drawSoftGlow(ctx, e.x, e.y, 70 * s * int * (0.4 + prog * 0.6), e.color, frac * 0.42, false);
        } else if (e.kind === "status_spiral") {
          const lift = prog * 150 * s;
          for (let k = 0; k < 2; k++) {
            const a0 = prog * 7 + k * Math.PI;
            const r = 46 * s * (1 - prog * 0.25);
            const sx = e.x + Math.cos(a0) * r;
            const sy = e.footY - lift * 0.35;
            const cx = e.x + Math.cos(a0 + 2.1) * r * 1.25;
            const cy = e.footY - lift * 0.78;
            const ex = e.x + Math.cos(a0 + 4.1) * r * 0.75;
            const ey = e.footY - lift * 1.18;
            ctx.save();
            ctx.globalAlpha = frac * 0.72;
            ctx.strokeStyle = k === 0 ? e.color : e.accent;
            ctx.lineWidth = 4.5 * s * frac;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(cx, cy, ex, ey);
            ctx.stroke();
            ctx.restore();
          }
          this._drawSoftGlow(ctx, e.x, e.footY - lift * 0.45, 58 * s, e.color, frac * 0.38, false);
        }
      }

      // 2) Proyectiles especiales orgánicos (orbes / haces de energía con gradientes suaves)
      for (let i = projs.length - 1; i >= 0; i--) {
        const pr = projs[i];
        pr.progress += pr.speed * dt;
        const p = Math.min(1, pr.progress);
        const pInt = Math.max(0.6, Math.min(1.6, pr.intensity || 1));
        const arcLift = pr.style === "beam" ? 0 : Math.sin(p * Math.PI) * 28 * s;
        const x = pr.fromX + (pr.toX - pr.fromX) * p;
        const y = pr.fromY + (pr.toY - pr.fromY) * p - arcLift;

        if (pr.style === "beam") {
          const tailP = Math.max(0, p - 0.56);
          const tx = pr.fromX + (pr.toX - pr.fromX) * tailP;
          const ty = pr.fromY + (pr.toY - pr.fromY) * tailP;
          const midX = (tx + x) * 0.5;
          const midY = (ty + y) * 0.5 + Math.sin(p * 24) * 6 * s;
          ctx.save();
          ctx.lineCap = "round";
          ctx.strokeStyle = pr.color;
          ctx.lineWidth = (pr.crit ? 26 : 18) * s * pInt;
          ctx.globalAlpha = 0.54;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.quadraticCurveTo(midX, midY, x, y);
          ctx.stroke();
          ctx.strokeStyle = pr.trailColor;
          ctx.lineWidth = (pr.crit ? 14 : 10) * s * pInt;
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.quadraticCurveTo(midX, midY, x, y);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = (pr.crit ? 7 : 5) * s * pInt;
          ctx.globalAlpha = 0.94;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.quadraticCurveTo(midX, midY, x, y);
          ctx.stroke();
          ctx.restore();
          this._drawSoftGlow(ctx, x, y, 30 * s * pInt, pr.color, 0.92, true);
        } else {
          // Estela de halos radiales suaves + orbe luminoso
          for (let tr = 1; tr <= 3; tr++) {
            const tp = Math.max(0, p - tr * 0.065);
            const tLift = Math.sin(tp * Math.PI) * 28 * s;
            const tx = pr.fromX + (pr.toX - pr.fromX) * tp;
            const ty = pr.fromY + (pr.toY - pr.fromY) * tp - tLift;
            this._drawSoftGlow(ctx, tx, ty, (20 - tr * 3.5) * s * pInt, tr === 1 ? pr.trailColor : pr.color, 0.62 - tr * 0.14, false);
          }
          this._drawSoftGlow(ctx, x, y, 28 * s * pInt, pr.color, 0.95, true);
        }

        // Dejar estela ligera de motas suaves
        if (Math.random() < 0.65) {
          this._spawnParticle({
            x: x + (Math.random() - 0.5) * 14 * s,
            y: y + (Math.random() - 0.5) * 14 * s,
            vx: (Math.random() - 0.5) * 40 * s,
            vy: (Math.random() - 0.5) * 40 * s,
            size: (4.5 + Math.random() * 4) * s,
            endSize: 0.8 * s,
            life: 0.22 + Math.random() * 0.12,
            maxLife: 0.34,
            color: Math.random() < 0.5 ? pr.trailColor : pr.color,
            kind: "orb", angle: 0, spin: 0
          });
        }

        if (pr.progress >= 1) {
          if (pr.targetIsEnemy) {
            this.animState.shakeEnemy = Math.max(this.animState.shakeEnemy, pr.crit ? 20 : 14);
            this.animState.hitFlashEnemy = 1;
          } else {
            this.animState.shakePlayer = Math.max(this.animState.shakePlayer, pr.crit ? 20 : 14);
            this.animState.hitFlashPlayer = 1;
          }
          this.animState.cameraShake = Math.max(this.animState.cameraShake, pr.crit ? 18 : pr.effectiveness > 1 ? 12 : 7);
          this.animState.flashAlpha = Math.max(this.animState.flashAlpha, pr.crit ? 0.36 : pr.effectiveness > 1 ? 0.22 : 0.10);
          this.animState.flashColor = pr.crit ? "#fef08a" : pr.color;
          this._spawnImpactBurst(pr.toX, pr.toY, pr.color, pr.trailColor, { crit: pr.crit, effectiveness: pr.effectiveness, intensity: pInt });
          projs.splice(i, 1);
        }
      }

      // 3) Partículas orgánicas (ring, spark, shard, slash, orb, plume, droplet, crystal, rock)
      for (let i = parts.length - 1; i >= 0; i--) {
        const pt = parts[i];
        pt.life -= dt;
        if (pt.life <= 0) {
          parts.splice(i, 1);
          continue;
        }
        if (pt.kind === "rock" || pt.kind === "droplet") {
          pt.vy += 420 * s * dt;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.angle += (pt.spin || 0) * dt;
        const frac = pt.life / Math.max(0.001, pt.maxLife);
        const prog = 1 - frac;
        const curSize = pt.size + ((pt.endSize !== undefined ? pt.endSize : 0) - pt.size) * prog;

        ctx.globalAlpha = Math.max(0, Math.min(1, frac));
        if (pt.kind === "ring") {
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = Math.max(1, (5.5 * frac + 1) * s);
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, Math.max(1, curSize), Math.max(1, curSize * 0.42), 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (pt.kind === "spark") {
          const len = Math.max(4, curSize * 2.1);
          const dx = Math.cos(pt.angle) * len;
          const dy = Math.sin(pt.angle) * len;
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = Math.max(1.5, 3.2 * frac * s);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(pt.x - dx * 0.5, pt.y - dy * 0.5);
          ctx.lineTo(pt.x + dx * 0.5, pt.y + dy * 0.5);
          ctx.stroke();
        } else if (pt.kind === "shard") {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.angle);
          ctx.fillStyle = pt.color;
          const sz = Math.max(2, curSize);
          ctx.beginPath();
          ctx.moveTo(0, -sz * 1.4);
          ctx.lineTo(sz * 0.75, 0);
          ctx.lineTo(0, sz * 1.4);
          ctx.lineTo(-sz * 0.75, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (pt.kind === "slash") {
          // Media luna afilada con curvas Bézier (extremos puntiagudos)
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.angle);
          const r = Math.max(12, curSize * 0.65);
          const w = Math.max(4, 15 * frac * s);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.moveTo(-r * 0.9, -r * 0.25);
          ctx.quadraticCurveTo(0, -r * 0.75 - w, r * 0.9, -r * 0.25);
          ctx.quadraticCurveTo(0, -r * 0.45 + w * 0.45, -r * 0.9, -r * 0.25);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (pt.kind === "plume") {
          this._drawSoftGlow(ctx, pt.x, pt.y, Math.max(4, curSize), pt.color, frac * 0.72, false);
        } else if (pt.kind === "droplet") {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(Math.atan2(pt.vy, pt.vx) + Math.PI * 0.5);
          const sz = Math.max(2.5, curSize);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.moveTo(0, -sz * 1.5);
          ctx.quadraticCurveTo(sz * 0.95, 0, 0, sz * 0.85);
          ctx.quadraticCurveTo(-sz * 0.95, 0, 0, -sz * 1.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (pt.kind === "crystal") {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.angle);
          const sz = Math.max(3, curSize);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ka = (k * Math.PI) / 3;
            const kr = k % 2 === 0 ? sz * 1.25 : sz * 0.65;
            if (k === 0) ctx.moveTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
            else ctx.lineTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (pt.kind === "rock") {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.angle);
          const sz = Math.max(3, curSize);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.moveTo(0, -sz * 1.15);
          ctx.lineTo(sz * 0.95, -sz * 0.35);
          ctx.lineTo(sz * 0.72, sz * 0.85);
          ctx.lineTo(-sz * 0.65, sz * 0.95);
          ctx.lineTo(-sz * 1.05, -sz * 0.15);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          // "orb": brillo radial suave (sin círculos sólidos planos)
          this._drawSoftGlow(ctx, pt.x, pt.y, Math.max(3.5, curSize * 2.1), pt.color, frac * 0.92, true);
        }
      }

      ctx.restore();
    }

    _drawCoverImage(img, w, h, alignY = 0.5) {
      const ctx = this.ctx;
      const scale = Math.max(w / img.width, h / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = Math.round((w - dw) / 2);
      const dy = Math.round((h - dh) * alignY);
      ctx.drawImage(img, dx, dy, Math.round(dw), Math.round(dh));
    }

    _drawSpecialRoomCell(col, row, w, h, alignY = 0.5) {
      const sheet = this.images["special_roms.png"];
      if (!sheet || !sheet.width || !sheet.height) return false;
      const ctx = this.ctx;
      const cellW = Math.floor(sheet.width / 2);
      const cellH = Math.floor(sheet.height / 2);
      const pad = 18;
      const sx = col * cellW + pad;
      const sy = row * cellH + pad;
      const sw = cellW - pad * 2;
      const sh = cellH - pad * 2;
      const scale = Math.max(w / sw, h / sh);
      const dw = sw * scale;
      const dh = sh * scale;
      const dx = Math.round((w - dw) / 2);
      const dy = Math.round((h - dh) * alignY);
      ctx.drawImage(sheet, sx, sy, sw, sh, dx, dy, Math.round(dw), Math.round(dh));
      return true;
    }

    renderTitle(canvas) {
      const ctx = canvas.getContext("2d");
      const w = canvas.width;
      const h = canvas.height;
      ctx.imageSmoothingEnabled = true;
      if (this.images["portada.jpg"]) {
        const img = this.images["portada.jpg"];
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        const dx = Math.round((w - dw) / 2);
        const dy = Math.round((h - dh) * 0.40);
        ctx.drawImage(img, dx, dy, Math.round(dw), Math.round(dh));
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
      const scaleX = w / 960;
      const scaleY = h / 540;
      ctx.imageSmoothingEnabled = true;
      ctx.clearRect(0, 0, w, h);

      const t = Date.now() / 1000;
      const roomType = sceneMode === "battle" ? (runState.roomType || "wild") : sceneMode;

      const drawRoomBanner = (text, borderColor, bgColor, textColor) => {
        ctx.save();
        const bw = 340, bh = 30;
        const bx = Math.floor((w - bw) / 2);
        const by = 14;
        ctx.fillStyle = bgColor;
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);
        ctx.font = "bold 12px 'Press Start 2P', monospace";
        ctx.fillStyle = textColor;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, w / 2, by + bh / 2 + 1);
        ctx.restore();
      };

      if (sceneMode === "post_biome") {
        if (this._drawSpecialRoomCell(0, 0, w, h, 0.48)) return;
        if (this.images["route_fork_bg.png"]) {
          this._drawCoverImage(this.images["route_fork_bg.png"], w, h, 0.46);
          return;
        }
      }
      if (sceneMode === "doors" && this.images["route_fork_bg.png"]) {
        this._drawCoverImage(this.images["route_fork_bg.png"], w, h, 0.46);
        return;
      }
      if (sceneMode === "shop") {
        if (this.images["shop_bg.png"]) {
          this._drawCoverImage(this.images["shop_bg.png"], w, h, 0.44);
        } else {
          const g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, "#2d1408");
          g.addColorStop(0.55, "#4a2511");
          g.addColorStop(1, "#1c0f0a");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
          // Toldo del mercader
          for (let i = 0; i < 16; i++) {
            ctx.fillStyle = i % 2 === 0 ? "#b45309" : "#78350f";
            ctx.fillRect(i * (w / 16), 0, w / 16 + 1, 56);
          }
          // Mostrador de madera
          ctx.fillStyle = "#5c2d16";
          ctx.fillRect(0, h - 140, w, 140);
          ctx.fillStyle = "#d97706";
          ctx.fillRect(0, h - 140, w, 5);
        }
        // Destellos dorados ambientales sutiles
        ctx.imageSmoothingEnabled = false;
        for (let i = 0; i < 16; i++) {
          const px = ((i * 73 + t * 14) % w);
          const py = 90 + Math.sin(t * 2 + i) * 28 + ((i * 41) % (h - 240));
          ctx.fillStyle = `rgba(251, 191, 36, ${0.18 + 0.35 * Math.abs(Math.sin(t * 2.2 + i))})`;
          ctx.fillRect(px, py, 3, 3);
        }
        return;
      }
      if (sceneMode === "camp") {
        if (!this._drawSpecialRoomCell(0, 1, w, h, 0.56)) {
          const g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, "#0b1124");
          g.addColorStop(0.58, "#1f1c35");
          g.addColorStop(1, "#1c2818");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
        // Brasas flotando sutiles
        const cx = w * 0.49;
        ctx.imageSmoothingEnabled = false;
        for (let i = 0; i < 20; i++) {
          const px = cx + Math.sin(t * 1.8 + i * 1.7) * 145;
          const py = h - ((t * 42 + i * 37) % (h * 0.85));
          ctx.fillStyle = i % 2 === 0 ? "rgba(253,186,116,0.68)" : "rgba(249,115,22,0.58)";
          ctx.fillRect(px, py, 3, 3);
        }
        return;
      }
      if (sceneMode === "shrine") {
        if (!this._drawSpecialRoomCell(1, 1, w, h, 0.46)) {
          const g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, "#0c0726");
          g.addColorStop(0.55, "#23124d");
          g.addColorStop(1, "#110a24");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.imageSmoothingEnabled = false;
        for (let i = 0; i < 18; i++) {
          const px = (i * 67 + t * 12) % w;
          const py = (i * 47 + Math.sin(t + i) * 26) % h;
          ctx.fillStyle = i % 2 === 0 ? "rgba(196,181,253,0.55)" : "rgba(56,189,248,0.55)";
          ctx.fillRect(px, py, 3, 3);
        }
        return;
      }

      const biome = runState.biome;
      let drewSheet = false;

      // Sacudida breve de cámara al romper un escudo de jefe
      ctx.save();
      if (this.animState.cameraShake > 0) {
        const intensity = (this.animState.cameraShake / 14) * 8;
        const cSx = (Math.random() - 0.5) * 2 * intensity * scaleX;
        const cSy = (Math.random() - 0.5) * 2 * intensity * scaleY;
        ctx.translate(cSx, cSy);
        this.animState.cameraShake--;
      }

      const bossCycle = (runState.floor > 0 && runState.floor % 100 === 0) ? ((((runState.floor / 100) - 1) % 3) + 1) : 0;
      if (bossCycle === 1 && this.images["boss_yveltal.png"]) {
        this._drawCoverImage(this.images["boss_yveltal.png"], w, h, 0.48);
        drewSheet = true;
      } else if (bossCycle === 2 && this.images["boss_necrozma.png"]) {
        this._drawCoverImage(this.images["boss_necrozma.png"], w, h, 0.30);
        drewSheet = true;
      } else if (bossCycle === 3 && this.images["boss_antiarceus.png"]) {
        this._drawCoverImage(this.images["boss_antiarceus.png"], w, h, 0.48);
        drewSheet = true;
      } else if (biome && this.images[biome.sheet]) {
        const sheet = this.images[biome.sheet];
        const cellW = Math.floor(sheet.width / 4);
        const cellH = Math.floor(sheet.height / 2);
        // Celdas 1080x468 exactas (2.308:1, igual a 1272x550) => 0% estiramiento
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
        ctx.ellipse(595 * scaleX, 252 * scaleY, 128 * scaleX, 34 * scaleY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.beginPath();
        ctx.ellipse(413 * scaleX, 434 * scaleY, 155 * scaleX, 40 * scaleY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Calcular anclas centradas exactamente sobre cada plataforma antes de aureolas, sprites y FX
      const defaultEnemyAnchor = { x: 595, footY: 254, size: 176 };
      const defaultPlayerAnchor = { x: 400, footY: 436, size: 196 };
      let eAnc = (biome && biome.enemyAnchor) || defaultEnemyAnchor;
      let pAnc = (biome && biome.playerAnchor) || defaultPlayerAnchor;

      if (bossCycle === 1) {
        eAnc = { x: 696, footY: 214, size: 205 };
        pAnc = { x: 288, footY: 466, size: 196 };
      } else if (bossCycle === 2) {
        eAnc = { x: 682, footY: 192, size: 205 };
        pAnc = { x: 278, footY: 466, size: 196 };
      } else if (bossCycle === 3) {
        eAnc = { x: 701, footY: 228, size: 244 };
        pAnc = { x: 326, footY: 464, size: 196 };
      }

      const eX = Math.round(eAnc.x * scaleX);
      const eFootY = Math.round(eAnc.footY * scaleY);
      const pX = Math.round(pAnc.x * scaleX);
      const pFootY = Math.round(pAnc.footY * scaleY);

      const nowMs = Date.now();
      const rawDt = this.animState.lastFrameTs ? (nowMs - this.animState.lastFrameTs) / 1000 : 1 / 60;
      const dt = Math.min(0.05, Math.max(0.008, rawDt));
      this.animState.lastFrameTs = nowMs;
      this._lastCoords = {
        pX, pFootY, eX, eFootY,
        eSize: Math.round((eAnc.size || 176) * scaleY),
        pSize: Math.round((pAnc.size || 196) * scaleY),
        scaleX, scaleY
      };

      // Restaurar renderizado nítido pixel-art para sprites, aureolas y efectos
      ctx.imageSmoothingEnabled = false;

      // Ambientación visual reconocible para salas especiales en combate (Sala Shiny / Anomalía)
      if (sceneMode === "battle" && roomType === "shiny_room") {
        const sg = ctx.createLinearGradient(0, 0, w, h);
        sg.addColorStop(0, "rgba(250,204,21,0.22)");
        sg.addColorStop(0.5, "rgba(236,72,153,0.16)");
        sg.addColorStop(1, "rgba(56,189,248,0.22)");
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, w, h);
        // Aureola dorada centrada bajo el enemigo Shiny
        ctx.save();
        ctx.strokeStyle = "rgba(253,224,71,0.75)";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(eX, eFootY, 120 * scaleX, 34 * scaleY, 0, 0, Math.PI * 2); ctx.stroke();
        // Estrellas/destellos prismáticos
        for (let i = 0; i < 28; i++) {
          const sx = (i * 89 + t * 26) % w;
          const sy = (i * 57 + Math.sin(t * 2 + i) * 24) % h;
          const a = 0.35 + 0.6 * Math.abs(Math.sin(t * 3 + i));
          ctx.fillStyle = i % 3 === 0 ? `rgba(253,224,71,${a})` : i % 3 === 1 ? `rgba(244,114,182,${a})` : `rgba(125,211,252,${a})`;
          ctx.fillRect(sx - 4, sy, 9, 2);
          ctx.fillRect(sx, sy - 4, 2, 9);
        }
        ctx.restore();
        drawRoomBanner("★ SALA SHINY ESPECIAL ★", "#fde047", "rgba(30,18,52,0.88)", "#fef08a");
      } else if (sceneMode === "battle" && roomType === "anomaly") {
        ctx.fillStyle = "rgba(88,28,135,0.24)";
        ctx.fillRect(0, 0, w, h);
        ctx.save();
        for (let y = 0; y < h; y += 10) {
          ctx.fillStyle = (y + Math.floor(t * 30)) % 20 === 0 ? "rgba(217,70,239,0.09)" : "rgba(34,211,238,0.06)";
          ctx.fillRect(0, y, w, 3);
        }
        ctx.restore();
        drawRoomBanner("ANOMALIA DISTORSIONADA", "#e879f9", "rgba(24,6,36,0.9)", "#f5d0fe");
      }

      // Dibujar sprites en combate plantando el píxel inferior real en el centro de cada plataforma
      if (sceneMode === "battle") {
        const activeEnemy = (runState.enemyParty && runState.enemyParty[runState.enemyIdx]) || null;
        const isPreCombatTrainer = !!(runState.preCombat && runState.currentTrainer);
        const es = Math.round((eAnc.size || 176) * scaleY);

        // Entrenador: centrado en fase previa (sin Pokémon rival) o detrás del Pokémon en combate
        if (runState.currentTrainer && this.sprites.trainer) {
          ctx.save();
          ctx.imageSmoothingEnabled = (this.sprites.trainer.naturalWidth >= 256);
          const tb = this.spriteBounds.trainer || { bottomPadRatio: 0.24, centerOffsetX: 0 };
          if (isPreCombatTrainer) {
            ctx.globalAlpha = 1;
            const drawTX = Math.round(eX - es * (0.5 + tb.centerOffsetX));
            const drawTY = Math.round(eFootY - es * (1 - tb.bottomPadRatio));
            ctx.drawImage(this.sprites.trainer, drawTX, drawTY, es, es);
          } else {
            ctx.globalAlpha = 0.85;
            const ts = Math.round(es * 0.80);
            const tX = eX + Math.round(58 * scaleX);
            const tFootY = eFootY - Math.round(28 * scaleY);
            const drawTX = Math.round(tX - ts * (0.5 + tb.centerOffsetX));
            const drawTY = Math.round(tFootY - ts * (1 - tb.bottomPadRatio));
            ctx.drawImage(this.sprites.trainer, drawTX, drawTY, ts, ts);
          }
          ctx.restore();
        }

        const bossAura = (!isPreCombatTrainer && !this._showingTrainerSprite && activeEnemy && activeEnemy.hp > 0) ? (activeEnemy.bossAura || null) : null;
        let bossOffX = 0;
        let bossOffY = 0;
        let bossScale = 1;
        let bossTilt = 0;
        const bossCenterY = eFootY - Math.round(es * 0.42);

        // Movimiento orgánico + vórtice/portal giratorio aditivo DETRÁS del jefe
        if (bossAura === "dark_aura") {
          const critical = getBossShieldsRemaining(activeEnemy) === 1;
          bossOffY = Math.sin(t * 2.2) * 8 * scaleY;
          bossScale = 1 + Math.sin(t * 2.2 + 0.6) * (critical ? 0.04 : 0.028);
          bossTilt = Math.sin(t * 1.4) * (critical ? 0.05 : 0.035);
          this._drawBossVortex(ctx, eX, eFootY, bossCenterY + bossOffY, scaleX, scaleY, t, bossAura, activeEnemy);
        } else if (bossAura === "prism_barrier") {
          const isEclipse = activeEnemy.bossPhase === "eclipse";
          bossScale = 1 + Math.sin(t * (isEclipse ? 3.2 : 2.1)) * (isEclipse ? 0.03 : 0.024);
          if (isEclipse) {
            bossOffX = Math.sin(t * 38) * 2.2 * scaleX;
            bossOffY = Math.cos(t * 45) * 1.8 * scaleY;
          } else {
            bossOffY = Math.sin(t * 1.9) * 5 * scaleY;
          }
          this._drawBossVortex(ctx, eX, eFootY, bossCenterY + bossOffY, scaleX, scaleY, t, bossAura, activeEnemy);
        } else if (bossAura === "inverse_reflex") {
          bossOffY = Math.sin(t * 2.0) * 9 * scaleY;
          bossScale = 1 + Math.sin(t * 2.6) * 0.02;
          this._drawBossVortex(ctx, eX, eFootY, bossCenterY + bossOffY, scaleX, scaleY, t, bossAura, activeEnemy);
        } else {
          this._pauseActiveBossVideo();
        }

        // Decay de embestidas (lunge) y flash blanco de impacto
        const eLunge = this.animState.enemyLunge || 0;
        const pLunge = this.animState.playerLunge || 0;
        const eLungeX = -Math.sin(eLunge * Math.PI) * 38 * scaleX;
        const eLungeY = Math.sin(eLunge * Math.PI) * 18 * scaleY;
        const pLungeX = Math.sin(pLunge * Math.PI) * 42 * scaleX;
        const pLungeY = -Math.sin(pLunge * Math.PI) * 20 * scaleY;
        if (this.animState.enemyLunge > 0) this.animState.enemyLunge = Math.max(0, this.animState.enemyLunge - dt * 4.5);
        if (this.animState.playerLunge > 0) this.animState.playerLunge = Math.max(0, this.animState.playerLunge - dt * 4.5);

        if (!isPreCombatTrainer && this.sprites.enemy && this.animState.enemyAlpha > 0) {
          const sx = this.animState.shakeEnemy > 0 ? (Math.random() - 0.5) * 14 : 0;
          if (this.animState.shakeEnemy > 0) this.animState.shakeEnemy--;
          ctx.save();
          ctx.imageSmoothingEnabled = (this.sprites.enemy.naturalWidth >= 256);
          ctx.globalAlpha = this.animState.enemyAlpha;
          const eShiny = getShinyMeta(this.spriteTiers.enemy);
          if (eShiny.filter !== "none") ctx.filter = eShiny.filter;
          const eb = this.spriteBounds.enemy || { bottomPadRatio: 0.24, centerOffsetX: 0 };
          const drawEX = Math.round(eX - es * (0.5 + eb.centerOffsetX) + sx + bossOffX + eLungeX);
          const drawEY = Math.round(eFootY - es * (1 - eb.bottomPadRatio) + bossOffY + eLungeY);
          const pivotX = drawEX + es * 0.5;
          const pivotY = drawEY + es * 0.5;

          // Destello/glitch sutil para Anti-Arceus al cambiar de tipo o romper escudo
          if (bossAura === "inverse_reflex" && this.animState.glitchTimer > 0) {
            const gStrength = this.animState.glitchTimer / 16;
            const gx = (Math.random() - 0.5) * 18 * gStrength;
            ctx.save();
            ctx.globalAlpha = 0.38 * gStrength;
            ctx.translate(pivotX + gx, pivotY);
            ctx.rotate(bossTilt);
            ctx.scale(bossScale, bossScale);
            ctx.filter = "hue-rotate(140deg) saturate(2.4)";
            ctx.drawImage(this.sprites.enemy, -es * 0.5, -es * 0.5, es, es);
            ctx.restore();
          }

          ctx.translate(pivotX, pivotY);
          if (bossTilt !== 0) ctx.rotate(bossTilt);
          if (bossScale !== 1) ctx.scale(bossScale, bossScale);
          ctx.drawImage(this.sprites.enemy, -es * 0.5, -es * 0.5, es, es);

          // Flash blanco aditivo al recibir golpe (100% CORS-safe)
          if (this.animState.hitFlashEnemy > 0) {
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = Math.min(1, this.animState.hitFlashEnemy * 0.8);
            ctx.filter = "none";
            ctx.drawImage(this.sprites.enemy, -es * 0.5, -es * 0.5, es, es);
            const hGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, es * 0.52);
            hGrad.addColorStop(0, `rgba(255,255,255,${this.animState.hitFlashEnemy * 0.72})`);
            hGrad.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = hGrad;
            ctx.beginPath();
            ctx.arc(0, 0, es * 0.52, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            this.animState.hitFlashEnemy = Math.max(0, this.animState.hitFlashEnemy - dt * 5.2);
          }

          ctx.filter = "none";
          ctx.restore();

          if (bossAura === "inverse_reflex" && this.animState.glitchTimer > 0) {
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            const gAlpha = (this.animState.glitchTimer / 16) * 0.52;
            for (let s = 0; s < 5; s++) {
              const sy = drawEY + Math.random() * es;
              const sh = 3 + Math.random() * 6;
              ctx.fillStyle = s % 2 === 0 ? `rgba(217,70,239,${gAlpha})` : `rgba(34,211,238,${gAlpha})`;
              ctx.fillRect(drawEX - 16 + Math.random() * 32, sy, es + 8, sh);
            }
            ctx.restore();
            this.animState.glitchTimer--;
          }
        }
        ctx.imageSmoothingEnabled = false;

        if (this.sprites.player && this.animState.playerAlpha > 0) {
          const px = this.animState.shakePlayer > 0 ? (Math.random() - 0.5) * 14 : 0;
          if (this.animState.shakePlayer > 0) this.animState.shakePlayer--;
          ctx.save();
          ctx.globalAlpha = this.animState.playerAlpha;
          const pShiny = getShinyMeta(this.spriteTiers.player);
          if (pShiny.filter !== "none") ctx.filter = pShiny.filter;
          const ps = Math.round((pAnc.size || 196) * scaleY);
          const pb = this.spriteBounds.player || { bottomPadRatio: 0.24, centerOffsetX: 0 };
          const drawPX = Math.round(pX - ps * (0.5 + pb.centerOffsetX) + px + pLungeX);
          const drawPY = Math.round(pFootY - ps * (1 - pb.bottomPadRatio) + pLungeY);
          ctx.drawImage(this.sprites.player, drawPX, drawPY, ps, ps);

          // Flash blanco aditivo al recibir golpe (100% CORS-safe)
          if (this.animState.hitFlashPlayer > 0) {
            const pCx = drawPX + ps * 0.5;
            const pCy = drawPY + ps * 0.5;
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha = Math.min(1, this.animState.hitFlashPlayer * 0.8);
            ctx.filter = "none";
            ctx.drawImage(this.sprites.player, drawPX, drawPY, ps, ps);
            const hGrad = ctx.createRadialGradient(pCx, pCy, 2, pCx, pCy, ps * 0.52);
            hGrad.addColorStop(0, `rgba(255,255,255,${this.animState.hitFlashPlayer * 0.72})`);
            hGrad.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = hGrad;
            ctx.beginPath();
            ctx.arc(pCx, pCy, ps * 0.52, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            this.animState.hitFlashPlayer = Math.max(0, this.animState.hitFlashPlayer - dt * 5.2);
          }

          ctx.filter = "none";
          ctx.restore();
        }

        // Proyectiles y partículas aditivas de ataques / ruptura de escudo
        this._updateAndDrawCombatFx(ctx, dt);
      }

      // Restaurar transformación de cameraShake
      ctx.restore();

      // Flash breve por impacto crítico, supereficaz o ruptura de escudo
      if (this.animState.flashTimer > 0 || this.animState.flashAlpha > 0) {
        const timerAlpha = this.animState.flashTimer > 0 ? (this.animState.flashTimer / 10) * 0.42 : 0;
        const fAlpha = Math.max(timerAlpha, this.animState.flashAlpha || 0);
        if (fAlpha > 0.005) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = Math.min(0.65, fAlpha);
          ctx.fillStyle = this.animState.flashColor || "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
        if (this.animState.flashTimer > 0) this.animState.flashTimer--;
        if (this.animState.flashAlpha > 0) this.animState.flashAlpha = Math.max(0, this.animState.flashAlpha - dt * 2.4);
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
      const relicBadges = (runState.relics || []).map(rid => {
        const rel = ns.Catalog.RELICS.find(r => r.id === rid);
        return rel ? `<div class="relic-badge" title="${rel.name}: ${rel.desc}">${rel.glyph}</div>` : "";
      }).join("");
      const curseBadges = (runState.curses || []).map(cid => {
        const p = (PACTS || []).find(x => x.id === cid);
        return p ? `<div class="curse-badge" title="Maldición (${p.name}): ${p.curse}">☠</div>` : "";
      }).join("");
      relicsEl.innerHTML = relicBadges + curseBadges;
    }

    // Tira de objetos equipados del Pokémon activo
    const heldEl = document.getElementById("run-held-strip");
    if (heldEl) {
      const counts = {};
      ((playerMon && playerMon.heldItems) || []).forEach(h => {
        const key = typeof h === "string" ? h : (h?.heldId || h?.id || "");
        if (!key) return;
        counts[key] = (counts[key] || 0) + 1;
      });
      heldEl.innerHTML = Object.entries(counts).map(([hid, cnt]) => {
        const info = getHeldItemInfo(hid);
        if (!info) return "";
        const title = `${info.name}${cnt > 1 ? ` x${cnt}` : ""}${info.desc ? ` — ${info.desc}` : ""}`;
        const imgTag = info.sprite ? `<img src="${info.sprite}" alt="${info.name}" onerror="this.style.display='none'" />` : `<span class="held-hud-glyph">◆</span>`;
        const qtyTag = cnt > 1 ? `<span class="held-hud-qty">x${cnt}</span>` : "";
        return `<div class="held-hud-chip" title="${title.replace(/"/g, "&quot;")}">${imgTag}${qtyTag}</div>`;
      }).join("");
    }

    // HUD superior derecho
    const trEl = document.getElementById("run-hud-tr");
    if (trEl) {
      const roomInBiome = ((runState.floor - 1) % 10) + 1;
      const luck = ns.AIRewards.getLuckInfo(runState.team);
      const prof = ns.BattleMath.getFloorLevelProfile ? ns.BattleMath.getFloorLevelProfile(runState.floor) : { biomeCap: 100 };
      const capLabel = runState.floor <= 300 ? ` · TOPE N.${prof.biomeCap}` : "";
      const actNum = runState.act || Math.max(1, Math.ceil((runState.floor || 1) / 100));
      const modTag = runState.biomeModifier ? ` · ${runState.biomeModifier.icon}` : "";
      const isRivalFloor = Array.isArray(ns.Catalog.RIVAL_FLOORS) && ns.Catalog.RIVAL_FLOORS.includes(runState.floor);
      const rivalTag = isRivalFloor ? ` · <span style="color:#f87171;font-weight:700;">⚔ RIVAL</span>` : "";
      const be = runState.bossEffects || {};
      const bossTags = [];
      if (be.destructionMarkTurns > 0) bossTags.push(`<span title="Marca de Destrucción: curación reducida (${be.destructionMarkTurns}t)">🩸 Marca ${be.destructionMarkTurns}t</span>`);
      if (enemyMon && enemyMon.bossAura === "prism_barrier" && enemyMon.bossPhase === "eclipse") bossTags.push(`<span title="Ultra-Necrozma en Estado Eclipse">🌑 Eclipse</span>`);
      if (be.bossWeather) {
        const wMap = { sun: "☀ Sol", rain: "🌧 Lluvia", sand: "🌪 Arena", hail: "❄ Granizo" };
        bossTags.push(`<span title="Clima impuesto por jefe">${wMap[be.bossWeather] || be.bossWeather}</span>`);
      }
      if (runState.invertTypes) bossTags.push(`<span title="Tabla de tipos invertida${be.invertTurns > 0 ? ` (${be.invertTurns}t)` : ""}">🔄 Inv.${be.invertTurns > 0 ? ` ${be.invertTurns}t` : ""}</span>`);
      if (be.itemsSuppressedTurns > 0) bossTags.push(`<span title="Objetos equipados suprimidos (${be.itemsSuppressedTurns}t)">🚫 Obj. ${be.itemsSuppressedTurns}t</span>`);
      const bossTagHtml = bossTags.length ? `<br /><span class="cyan-text">${bossTags.join(" · ")}</span>` : "";
      const modePrefix = runState.mode === "endless" ? `<span class="gold-text">♾ INFINITO</span> · ` : "";
      trEl.innerHTML = `${modePrefix}ACTO ${actNum} · ${(runState.biome?.name || "ABISMO").toUpperCase()}${modTag} · SALA ${roomInBiome}/10 (PISO ${runState.floor})${rivalTag}${capLabel}<br />` +
        `<span class="gold-text">${runState.money} P</span> · ` +
        `<span class="cyan-text" title="Prob. mejora rareza: ${Math.round((luck.upgradeChance || 0) * 100)}%">SUERTE: ${luck.rank} (${luck.points})</span> ` +
        `<button type="button" class="hud-map-btn" onclick="game.toggleActMapPeek()" title="Ver mapa del acto">🗺 MAPA</button>` +
        bossTagHtml;
    }

    // Placa Rival (oculta durante presentación pre-combate de entrenador)
    const enemyPlate = document.getElementById("enemy-plate");
    const hideEnemyForTrainerIntro = !!(runState.preCombat && runState.currentTrainer);
    if (enemyMon && enemyPlate && !hideEnemyForTrainerIntro) {
      enemyPlate.style.display = "block";
      document.getElementById("enemy-name").textContent = enemyMon.name.toUpperCase();
      document.getElementById("enemy-lvl").textContent = `N.${enemyMon.level}`;
      document.getElementById("enemy-types").innerHTML = formatTypeBadges(enemyMon.types);

      const unlocked = isSpeciesUnlockedFn ? isSpeciesUnlockedFn(enemyMon.id) : false;
      document.getElementById("enemy-caught-icon").style.display = unlocked ? "inline-block" : "none";
      document.getElementById("enemy-new-badge").style.display = (!unlocked && !enemyMon.isTrainer) ? "inline-block" : "none";
      const eShiny = getShinyMeta(enemyMon.shinyTier);
      const eShinyEl = document.getElementById("enemy-shiny-badge");
      if (eShinyEl) {
        eShinyEl.style.display = eShiny.tier > 0 ? "inline-block" : "none";
        eShinyEl.textContent = eShiny.stars;
        eShinyEl.className = "shiny-tag" + (eShiny.cls ? " " + eShiny.cls : "");
      }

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
      const pShiny = getShinyMeta(playerMon.shinyTier);
      const pShinyEl = document.getElementById("player-shiny-badge");
      if (pShinyEl) {
        pShinyEl.style.display = pShiny.tier > 0 ? "inline-block" : "none";
        pShinyEl.textContent = pShiny.stars;
        pShinyEl.className = "shiny-tag" + (pShiny.cls ? " " + pShiny.cls : "");
      }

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
    const hasAssaultVest = countHeld(playerMon, "assault_vest") > 0;
    const hasDmgMove = (playerMon.moves || []).some(mv => mv.cat !== "status" && mv.pp > 0);
    (playerMon.moves || []).forEach((m, idx) => {
      const btn = document.createElement("button");
      btn.className = "action-btn";
      const blockedByVest = hasAssaultVest && hasDmgMove && m.cat === "status";
      btn.disabled = m.pp <= 0 || blockedByVest;
      const eff = m.power > 0 && enemyMon ? getTypeEffectiveness(m.type, enemyMon.types, invertTypes, enemyMon) : 1;
      let effTag = "";
      if (m.power > 0 && enemyMon) {
        if (eff === 0) effTag = `<span class="eff-badge eff-immune">x0</span>`;
        else if (eff > 1) effTag = `<span class="eff-badge eff-super">x${eff}</span>`;
        else if (eff < 1) effTag = `<span class="eff-badge eff-resist">x${eff}</span>`;
      }
      const catTag = m.cat === "physical" ? "FÍS" : m.cat === "special" ? "ESP" : "EST";
      const vestTag = blockedByVest ? ` · <span style="color:#f87171;">Chaleco</span>` : "";
      btn.innerHTML = `<div>${m.name}</div>` +
        `<div class="move-meta"><span style="color:${TYPE_COLORS[m.type] || "#fff"}">${m.type}</span> · ${catTag} · PP ${m.pp}/${m.maxPp} ${effTag}${vestTag}</div>`;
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


/* ----------------------------------------------------------------------------
   [GRIMORIO, HUB DE ALMAS Y SOBRES TCG]  (origen: hub-tcg.js)
   ---------------------------------------------------------------------------- */
window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const { TYPE_COLORS, NATURES, formatNatureHtml, getSpriteUrl, getSpecialMoves, getEffectiveCost, getMoveByName, getLearnsetForSpecies, getEligibleStartMoves, getShinyMeta, getBaseId, isBaseSpeciesSync } = ns.Catalog;

  // Corona piso 300: detecta minY y centro horizontal del 20% superior opaco (técnica _measureSpriteBounds)
  const _crownCacheKey = "pokeabyss_crown_pos_v1";
  let _crownPosCache = {};
  try { _crownPosCache = JSON.parse(localStorage.getItem(_crownCacheKey) || "{}"); } catch (_) {}
  const _crownPending = new Set();
  const CROWN_DEFAULT_POS = { topPct: 14, leftPct: 50 };
  const CROWN_SVG = `<svg viewBox="0 0 14 11" width="14" height="11" aria-hidden="true"><path d="M1 9.5L0.5 2.5L4 5.5L7 1L10 5.5L13.5 2.5L13 9.5Z" fill="#fbbf24" stroke="#78350f" stroke-width="1" stroke-linejoin="round"/><rect x="1.5" y="9" width="11" height="1.5" rx="0.5" fill="#fde047" stroke="#78350f" stroke-width="0.6"/></svg>`;

  function measureSpriteCrownAnchor(img) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return CROWN_DEFAULT_POS;
    try {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0);
      const data = g.getImageData(0, 0, w, h).data;
      let minY = h, maxY = -1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] > 10) {
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxY < 0 || minY >= h) return CROWN_DEFAULT_POS;
      const topBandEnd = Math.min(h - 1, Math.ceil(minY + Math.max(1, maxY - minY + 1) * 0.20));
      let topMinX = w, topMaxX = -1;
      for (let y = minY; y <= topBandEnd; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] > 10) {
            if (x < topMinX) topMinX = x;
            if (x > topMaxX) topMaxX = x;
          }
        }
      }
      const centerX = topMaxX >= topMinX ? (topMinX + topMaxX) / 2 : w / 2;
      const topPct = Math.max(2, Math.min(75, Math.round((minY / h) * 1000) / 10));
      const leftPct = Math.max(18, Math.min(82, Math.round((centerX / w) * 1000) / 10));
      return { topPct, leftPct };
    } catch (_) {
      return CROWN_DEFAULT_POS;
    }
  }

  function requestCrownPos(speciesId, spriteUrl) {
    const id = Number(speciesId);
    if (_crownPosCache[id]) return _crownPosCache[id];
    if (!_crownPending.has(id) && typeof Image !== "undefined") {
      _crownPending.add(id);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const pos = measureSpriteCrownAnchor(img);
        _crownPosCache[id] = pos;
        try { localStorage.setItem(_crownCacheKey, JSON.stringify(_crownPosCache)); } catch (_) {}
        _crownPending.delete(id);
        document.querySelectorAll(`.soul-crown[data-crown-id="${id}"]`).forEach(el => {
          el.style.top = `${pos.topPct}%`;
          el.style.left = `${pos.leftPct}%`;
        });
      };
      img.onerror = () => {
        _crownPending.delete(id);
      };
      img.src = spriteUrl;
    }
    return CROWN_DEFAULT_POS;
  }

  function escapeAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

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
      costDesc: "Predominan costes 1–4",
      odds: {
        normal: 48.0, especial: 37.0, epica: 12.0, fullart: 3.0,
        shiny: 0.8, move: 22.0, passive: 6.0, candies: "2–4", ivBonus: "+1 a 3 IVs"
      }
    },
    elite: {
      tier: "elite",
      name: "Sobre Espectral",
      colorLabel: "Gris · P100–190",
      img: "assets/pack-elite.png",
      accent: "#c084fc",
      costDesc: "Predominan costes 3–6",
      odds: {
        normal: 18.0, especial: 42.0, epica: 30.0, fullart: 10.0,
        shiny: 2.0, move: 38.0, passive: 14.0, candies: "4–7", ivBonus: "+2 a 4 IVs"
      }
    },
    maestro: {
      tier: "maestro",
      name: "Sobre Primordial",
      colorLabel: "Oro · P200+",
      img: "assets/pack-master.png",
      accent: "#fbbf24",
      costDesc: "Predominan costes 5–9",
      odds: {
        normal: 6.0, especial: 22.0, epica: 44.0, fullart: 28.0,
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
    const mode = game.hubMode === "pokedex" ? "pokedex" : "almas";
    const rawFilter = game.hubFilter || "all";
    const filter = (mode === "almas" && rawFilter === "unlocked") ? "all" : rawFilter;
    const rawSearch = (document.getElementById("hub-search-input")?.value || "").trim().toLowerCase();
    const search = rawSearch.replace(/^#/, "");
    const typeFilter = document.getElementById("hub-type-filter")?.value || "all";
    const genFilter = document.getElementById("hub-gen-filter")?.value || "all";

    document.querySelectorAll(".hub-mode-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.mode === mode);
    });
    const unlockedTab = document.querySelector('#soul-filter-tabs .filter-tab[data-filter="unlocked"]');
    if (unlockedTab) unlockedTab.style.display = mode === "almas" ? "none" : "";

    const dexSeenSet = new Set(Array.isArray(meta.dexSeen) ? meta.dexSeen.map(Number) : []);
    const isObtained = (sp) => !!(meta.unlocked[sp.id] || dexSeenSet.has(sp.id));

    if (mode === "almas") {
      const unlockedBaseCount = dex.filter(sp => isBaseSpeciesSync(sp) && !!meta.unlocked[sp.id]).length;
      document.getElementById("hub-collection-count").textContent = `ALMAS: ${unlockedBaseCount}`;
    } else {
      const obtainedCount = dex.filter(isObtained).length;
      document.getElementById("hub-collection-count").textContent = `POKÉDEX: ${obtainedCount} / ${dex.length}`;
    }

    const spireLabel = (meta.endlessUnlocked || meta.maxFloor > 300)
      ? `PISO ${meta.maxFloor} ♾`
      : `PISO ${meta.maxFloor} / 300`;
    document.getElementById("spire-record-label").textContent = spireLabel;
    document.getElementById("spire-fill-bar").style.width = `${Math.min(100, (meta.maxFloor / 300) * 100)}%`;

    const filtered = dex.filter(sp => {
      const baseId = getBaseId(sp.id);
      const baseU = meta.unlocked[baseId];
      const obtained = isObtained(sp);
      if (mode === "almas" && (!isBaseSpeciesSync(sp) || !meta.unlocked[sp.id])) return false;
      const cost = getEffectiveCost(sp, baseU);
      const shinyTier = obtained ? (baseU?.shinyTier || 0) : 0;
      if (filter === "unlocked" && !obtained) return false;
      if (filter === "shiny" && shinyTier <= 0) return false;
      if (filter === "cost12" && (cost < 1 || cost > 2)) return false;
      if (filter === "cost34" && (cost < 3 || cost > 4)) return false;
      if (filter === "cost56" && (cost < 5 || cost > 6)) return false;
      if (filter === "cost79" && cost < 7) return false;
      if (typeFilter !== "all" && !sp.types.includes(typeFilter)) return false;
      if (genFilter !== "all" && String(sp.gen) !== genFilter) return false;
      if (search) {
        const idStr = String(sp.id);
        const padId = idStr.padStart(4, "0");
        if (!sp.name.toLowerCase().includes(search) && !idStr.includes(search) && !padId.includes(search)) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => a.id - b.id);

    const grid = document.getElementById("soul-grid-container");
    if (!filtered.length) {
      grid.innerHTML = `<div class="soul-grid-empty">No hay Pokémon que coincidan con el filtro actual.</div>`;
    } else {
      grid.innerHTML = filtered.map(sp => {
        const baseId = getBaseId(sp.id);
        const baseU = meta.unlocked[baseId];
        const obtained = isObtained(sp);
        const cost = getEffectiveCost(sp, baseU);
        const inTeam = game.selectedTeamIds.includes(sp.id);
        const isSel = game.selectedHubId === sp.id;
        const sm = getShinyMeta(obtained ? (baseU?.shinyTier || 0) : 0);
        const hasPassive = !!(obtained && baseU?.passiveUnlocked);
        const hasAllMoves = !!(obtained && Array.isArray(baseU?.unlockedSpecialMoves) && baseU.unlockedSpecialMoves.length >= 4);
        const hasCrown = !!(obtained && baseU?.cleared300);
        const pipLabel = mode === "pokedex" ? `#${String(sp.id).padStart(4, "0")}` : cost;
        const crownPos = hasCrown ? requestCrownPos(sp.id, getSpriteUrl(sp.id, false)) : null;
        return `<div class="soul-cell ${obtained ? "" : "locked"} ${inTeam ? "in-team" : ""} ${isSel ? "selected" : ""} ${hasAllMoves ? "all-moves" : ""}" onclick="game.selectHubSpecies(${sp.id})">` +
          `<span class="soul-cost-pip">${pipLabel}</span>` +
          `${hasPassive ? `<span class="soul-ha-gem" title="Habilidad Pasiva desbloqueada">◆</span>` : ""}` +
          `${sm.tier > 0 ? `<span class="soul-shiny-pip ${sm.cls}" title="Shiny Tier ${sm.tier}">${sm.stars}</span>` : ""}` +
          `<div class="soul-sprite-box">` +
            `<img loading="lazy" class="${sm.cls}" src="${getSpriteUrl(sp.id, sm.useShinySprite)}" alt="${sp.name}" />` +
            `${hasCrown ? `<span class="soul-crown" data-crown-id="${sp.id}" style="top:${crownPos.topPct}%;left:${crownPos.leftPct}%;" title="Piso 300 superado">${CROWN_SVG}</span>` : ""}` +
          `</div>` +
          `<div class="soul-name-mini">${sp.name}</div>` +
          `</div>`;
      }).join("");
    }

    renderGrimorio(game);
    renderTeamFooter(game);
  }

  function renderGrimorio(game) {
    const sp = game.pokedex.find(p => p.id === game.selectedHubId) || game.pokedex[0];
    if (!sp) return;
    const baseId = getBaseId(sp.id);
    const baseSp = game.pokedex.find(p => p.id === baseId) || sp;
    const uRaw = game.meta.unlocked[baseId];
    const obtained = game._isSpeciesCaught ? game._isSpeciesCaught(sp.id) : !!uRaw;
    const u = obtained ? uRaw : null;
    const isBase = isBaseSpeciesSync(sp);
    const cost = getEffectiveCost(sp, u);

    document.getElementById("grim-dex-num").textContent = `N°${String(sp.id).padStart(4, "0")}`;
    document.getElementById("grim-candies").textContent = `Caramelos: ${u?.candies || 0}`;
    document.getElementById("grim-catches").textContent = `Capturas: ${u?.catches || 0}`;
    document.getElementById("grim-cost-badge").textContent = `Coste: ${cost} pts`;
    document.getElementById("grim-name").textContent = sp.name;
    const mobSelName = document.getElementById("mobile-hub-sel-name");
    if (mobSelName) mobSelName.textContent = sp.name;
    document.getElementById("grim-bst").textContent = `BST: ${sp.bst}`;
    document.getElementById("grim-biome").textContent = sp.biome || "Bosque";
    document.getElementById("grim-ability").textContent = sp.ability || "Espesura";
    document.getElementById("grim-passive").textContent = u?.passiveUnlocked ? `${baseSp.passive || sp.passive} (Activa)` : `??? (Bloq.)`;
    const curNat = u?.nature || "Firme";
    const unlockedNats = (u && Array.isArray(u.unlockedNatures) && u.unlockedNatures.length)
      ? Array.from(new Set([curNat, ...u.unlockedNatures]))
      : [curNat];
    const natEl = document.getElementById("grim-nature");
    if (natEl) {
      natEl.innerHTML = `${formatNatureHtml(curNat)} <span class="nat-count-pill">${unlockedNats.length}/${NATURES.length} ▾</span>`;
      natEl.title = u ? "Pulsa para ver o cambiar entre naturalezas desbloqueadas (desbloquea más con Mentas)." : "Captura esta especie para cambiar su naturaleza.";
    }

    // Selector clicable de hasta 4 movimientos iniciales (especiales desbloqueados + learnset base hasta nivel 5)
    const specialList = getSpecialMoves(baseSp);
    const unlockedArr = (u && Array.isArray(u.unlockedSpecialMoves))
      ? u.unlockedSpecialMoves
      : (u && u.eggUnlocked ? [specialList[0]] : []);
    const { baseMoves, unlocked: eligibleUnlocked, allowedNames } = getEligibleStartMoves(baseSp, unlockedArr);
    const selectedStart = (u && Array.isArray(u.selectedStartMoves))
      ? Array.from(new Set(u.selectedStartMoves.filter(name => allowedNames.has(name)))).slice(0, 4)
      : [];

    const moveCountEl = document.getElementById("grim-moves-count");
    if (moveCountEl) {
      moveCountEl.textContent = selectedStart.length > 0
        ? `${selectedStart.length}/4 · Esp ${eligibleUnlocked.length}/4`
        : `Auto · Esp ${eligibleUnlocked.length}/4`;
    }

    const chipEntries = [];
    const seenMoveNames = new Set();
    eligibleUnlocked.forEach(mvName => {
      if (!mvName || seenMoveNames.has(mvName)) return;
      seenMoveNames.add(mvName);
      chipEntries.push({ name: mvName, isSpecial: true, locked: false, move: getMoveByName(mvName) });
    });
    baseMoves.forEach(entry => {
      const mvName = entry && entry.name;
      if (!mvName || seenMoveNames.has(mvName)) return;
      seenMoveNames.add(mvName);
      chipEntries.push({ name: mvName, isSpecial: false, locked: false, move: entry.move || getMoveByName(mvName), level: entry.level });
    });
    specialList.forEach(mvName => {
      if (!mvName || seenMoveNames.has(mvName)) return;
      seenMoveNames.add(mvName);
      chipEntries.push({ name: mvName, isSpecial: true, locked: true, move: null });
    });

    const eggContainer = document.getElementById("grim-egg-move");
    if (eggContainer) {
      eggContainer.innerHTML = chipEntries.map(item => {
        if (item.locked) {
          return `<button type="button" class="move-chip is-special is-locked" disabled title="Desbloquea este movimiento especial con caramelos o sobres">🔒 ???</button>`;
        }
        const isSel = selectedStart.includes(item.name);
        const mv = item.move;
        const tCol = mv ? (TYPE_COLORS[mv.type] || "#94a3b8") : "#94a3b8";
        const tip = mv
          ? `${item.name} · ${mv.type} · ${mv.power ? `Pot ${mv.power}` : "Estado"} · PP ${mv.maxPp}${item.level ? ` · Nv.${item.level}` : ""}${item.isSpecial ? " · Especial" : ""}`
          : item.name;
        const disabledAttr = !u ? "disabled" : "";
        return `<button type="button" class="move-chip ${item.isSpecial ? "is-special" : ""} ${isSel ? "selected" : ""}" data-base-id="${baseId}" data-move="${escapeAttr(item.name)}" title="${escapeAttr(tip)}" onclick="game.toggleStartMove(Number(this.dataset.baseId), this.dataset.move)" ${disabledAttr}>` +
          `<span class="move-chip-dot" style="background:${tCol}"></span>${item.isSpecial ? "✦ " : ""}${escapeAttr(item.name)}` +
          `</button>`;
      }).join("");
    }

    const sm = getShinyMeta(obtained ? (u?.shinyTier || 0) : 0);
    const showShiny = game.hubShinyPreview && sm.tier > 0;
    const sprImg = document.getElementById("grim-sprite-img");
    sprImg.src = getSpriteUrl(sp.id, showShiny);
    sprImg.classList.remove("shiny-t1", "shiny-t2", "shiny-t3");
    if (showShiny && sm.cls) sprImg.classList.add(sm.cls);
    sprImg.style.filter = obtained ? "" : "brightness(0) invert(0.2)";

    const shinyBtn = document.getElementById("btn-toggle-shiny-view");
    if (shinyBtn) {
      shinyBtn.disabled = !obtained || sm.tier === 0;
      shinyBtn.classList.remove("shiny-t1-text", "shiny-t2-text", "shiny-t3-text");
      if (sm.tier === 0) {
        shinyBtn.textContent = "★ SHINY";
      } else if (showShiny) {
        shinyBtn.textContent = `${sm.stars} SHINY`;
        shinyBtn.classList.add(`${sm.cls}-text`);
      } else {
        shinyBtn.textContent = "NORMAL";
      }
    }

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
    if (!isBase) {
      btnTeam.disabled = true;
      btnTeam.textContent = "SOLO FORMA BASE";
    } else {
      btnTeam.disabled = !u;
      btnTeam.textContent = inTeam ? "- QUITAR" : "+ AL EQUIPO";
    }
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
        const u = game.meta.unlocked[getBaseId(id)];
        const sm = getShinyMeta(u?.shinyTier || 0);
        if (sp) usedPts += getEffectiveCost(sp, u);
        totalLuck += sm.tier;
        html += `<div class="team-slot-box filled" onclick="game.removeTeamIndex(${i})" title="Quitar ${sp?.name || ""}"><img class="${sm.cls}" src="${getSpriteUrl(id, sm.useShinySprite)}" alt="" /></div>`;
      } else {
        html += `<div class="team-slot-box"></div>`;
      }
    }
    slotsEl.innerHTML = html;
    document.getElementById("hub-points-used").textContent = usedPts;
    const luckInfo = ns.AIRewards.getLuckInfo(game.selectedTeamIds.map(id => ({ shinyTier: game.meta.unlocked[getBaseId(id)]?.shinyTier || 0 })));
    const hubLuckEl = document.getElementById("hub-luck-label");
    if (hubLuckEl) {
      hubLuckEl.textContent = `SUERTE: ${luckInfo.rank} (${totalLuck})`;
      const upPct = Math.round((luckInfo.upgradeChance || 0) * 100);
      const discPct = Math.round((luckInfo.shopDiscount || 0) * 100);
      const shinyPct = Math.min(10, 3 + luckInfo.points * 0.4).toFixed(1);
      hubLuckEl.title = `Suerte Shiny ${luckInfo.rank} (${luckInfo.points} pts): ${upPct}% mejora de rareza · -${discPct}% tienda · ${shinyPct}% salvaje shiny`;
    }
    const startBtn = document.getElementById("btn-start-run");
    if (startBtn) startBtn.disabled = game.selectedTeamIds.length === 0;
    const modeWrap = document.getElementById("hub-run-mode-wrap");
    const endlessReady = !!(game.meta && game.meta.endlessUnlocked === true);
    if (!endlessReady) game.selectedRunMode = "story";
    const curMode = endlessReady && game.selectedRunMode === "endless" ? "endless" : "story";
    if (modeWrap) modeWrap.style.display = endlessReady ? "inline-flex" : "none";
    const btnStory = document.getElementById("btn-mode-story");
    const btnEndless = document.getElementById("btn-mode-endless");
    if (btnStory) btnStory.classList.toggle("active", curMode === "story");
    if (btnEndless) btnEndless.classList.toggle("active", curMode === "endless");
    if (startBtn) {
      startBtn.textContent = curMode === "endless" ? "♾ MODO INFINITO ▶" : "CRUZAR EL PORTAL ▶";
    }
  }

  function renderOddsTab() {
    const tiers = ["basico", "elite", "maestro"];
    const rows = [
      ["Normal (Coste 1–2)",   t => `${PACK_META[t].odds.normal.toFixed(1)}%`],
      ["Especial (Coste 3–4)", t => `${PACK_META[t].odds.especial.toFixed(1)}%`],
      ["Épica (Coste 5–6)",    t => `${PACK_META[t].odds.epica.toFixed(1)}%`],
      ["Full Art (Coste 7+)",  t => `${PACK_META[t].odds.fullart.toFixed(1)}%`],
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
                ${PACK_META[t].name}<br/><span class="odds-tier-sub">${PACK_META[t].colorLabel} · ${PACK_META[t].costDesc || ""}</span>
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
          • La rareza de la carta se asigna directamente según el <strong>coste del Pokémon base</strong> (1–2 Normal · 3–4 Especial · 5–6 Épica · 7+ Full Art).<br/>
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

    const isHighBurst = (c.rarity === "fullart" || c.shinyTier > 0);
    const burstCount = isHighBurst ? 24 : (c.rarity === "epica" ? 14 : 0);
    const burstClass = isHighBurst ? "burst-fullart" : "burst-epica";
    const particlesHtml = (c.flipped && burstCount > 0)
      ? `<div class="tcg-burst-layer ${burstClass}">${Array.from({ length: burstCount }, (_, i) => `<i style="--i:${i};--angle:${(i * (360 / burstCount)).toFixed(2)}deg;--dist:${isHighBurst ? (190 + (i % 3) * 32) : (165 + (i % 2) * 28)}px;"></i>`).join("")}</div>`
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

  function attachCardTiltHandlers(game) {
    const c = game.currentTcgCard;
    if (!c || !c.flipped) return;
    if (c.rarity !== "fullart" && !(c.shinyTier > 0)) return;
    const stageEl = document.querySelector(".tcg-card-stage");
    if (!stageEl || stageEl._tiltBound) return;
    stageEl._tiltBound = true;

    const resetTilt = () => {
      stageEl.style.setProperty("--tilt-x", "0deg");
      stageEl.style.setProperty("--tilt-y", "0deg");
      stageEl.style.setProperty("--holo-x", "50%");
      stageEl.style.setProperty("--holo-y", "50%");
      stageEl.classList.remove("is-tilting");
    };

    stageEl.addEventListener("pointermove", (e) => {
      const rect = stageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const tiltY = ((px - 0.5) * 18).toFixed(2);
      const tiltX = ((0.5 - py) * 16).toFixed(2);
      stageEl.style.setProperty("--tilt-x", `${tiltX}deg`);
      stageEl.style.setProperty("--tilt-y", `${tiltY}deg`);
      stageEl.style.setProperty("--holo-x", `${(px * 100).toFixed(1)}%`);
      stageEl.style.setProperty("--holo-y", `${(py * 100).toFixed(1)}%`);
      stageEl.classList.add("is-tilting");
    });
    stageEl.addEventListener("pointerleave", resetTilt);
    stageEl.addEventListener("pointercancel", resetTilt);
    stageEl.addEventListener("pointerup", resetTilt);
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
      attachCardTiltHandlers(game);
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


/* ----------------------------------------------------------------------------
   [AUTENTICACIÓN LOCAL, SESIÓN PERSISTENTE Y PREFERENCIAS]  (origen: auth.js)
   ---------------------------------------------------------------------------- */
window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const ACCOUNTS_KEY = "pokeabyss_accounts_v1";
  const SESSION_KEY = "pokeabyss_session_v1";
  const PREFS_KEY = "pokeabyss_prefs_v1";
  const LEGACY_META_KEY = "pokeabyss_meta_v3";
  const MIGRATED_KEY = "pokeabyss_meta_migrated_v1";
  const USERNAME_RE = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+$/;

  function _readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function _writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (_) {
      return false;
    }
  }

  function _normalizeUserKey(username) {
    return String(username || "").trim().toLowerCase();
  }

  function _makeSalt() {
    try {
      if (window.crypto && typeof window.crypto.getRandomValues === "function") {
        const bytes = new Uint8Array(12);
        window.crypto.getRandomValues(bytes);
        return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (_) {}
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function _fallbackHash(input) {
    let h1 = 0xdeadbeef ^ input.length;
    let h2 = 0x41c6ce57 ^ input.length;
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return "fb:" + (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }

  async function hashPassword(password, salt) {
    const payload = `${salt}:${String(password || "")}`;
    try {
      if (window.crypto && window.crypto.subtle && typeof TextEncoder !== "undefined") {
        const enc = new TextEncoder().encode(payload);
        const digest = await window.crypto.subtle.digest("SHA-256", enc);
        return "sha256:" + Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (_) {}
    return _fallbackHash(payload);
  }

  function _loadAccounts() {
    const obj = _readJson(ACCOUNTS_KEY, {});
    return (obj && typeof obj === "object" && !Array.isArray(obj)) ? obj : {};
  }

  function _saveAccounts(accounts) {
    _writeJson(ACCOUNTS_KEY, accounts);
  }

  function _saveSession(account, key) {
    const session = {
      key,
      username: account.username,
      loggedInAt: Date.now()
    };
    _writeJson(SESSION_KEY, session);
    return session;
  }

  function _migrateLegacyMetaIfNeeded(session) {
    if (!session || !session.key) return;
    try {
      if (localStorage.getItem(MIGRATED_KEY)) return;
      const legacy = localStorage.getItem(LEGACY_META_KEY);
      if (!legacy) return;
      const targetKey = getMetaStorageKey(session);
      if (!localStorage.getItem(targetKey)) {
        localStorage.setItem(targetKey, legacy);
      }
      localStorage.setItem(MIGRATED_KEY, session.key);
    } catch (_) {}
  }

  function getMetaStorageKey(session) {
    return (session && session.key) ? `${LEGACY_META_KEY}_${session.key}` : LEGACY_META_KEY;
  }

  function getSession() {
    const session = _readJson(SESSION_KEY, null);
    if (!session || !session.key) return null;
    const accounts = _loadAccounts();
    const acc = accounts[session.key];
    if (!acc) {
      logout();
      return null;
    }
    const valid = {
      key: session.key,
      username: acc.username,
      loggedInAt: session.loggedInAt || Date.now()
    };
    _migrateLegacyMetaIfNeeded(valid);
    return valid;
  }

  function _validateUsername(raw) {
    const username = String(raw || "").trim();
    if (username.length < 3 || username.length > 20) {
      return { ok: false, error: "El usuario debe tener entre 3 y 20 caracteres." };
    }
    if (!USERNAME_RE.test(username)) {
      return { ok: false, error: "Solo letras, números, guión (-) o guión bajo (_), sin espacios." };
    }
    return { ok: true, username, key: _normalizeUserKey(username) };
  }

  async function register(username, password, confirmPassword) {
    const v = _validateUsername(username);
    if (!v.ok) return { ok: false, error: v.error };
    const pass = String(password || "");
    if (pass.length < 4) {
      return { ok: false, error: "La contraseña debe tener al menos 4 caracteres." };
    }
    if (pass !== String(confirmPassword || "")) {
      return { ok: false, error: "Las contraseñas no coinciden." };
    }
    const accounts = _loadAccounts();
    if (accounts[v.key]) {
      return { ok: false, error: "Ese nombre de entrenador ya está registrado." };
    }
    const salt = _makeSalt();
    const passwordHash = await hashPassword(pass, salt);
    accounts[v.key] = {
      username: v.username,
      passwordHash,
      salt,
      createdAt: Date.now()
    };
    _saveAccounts(accounts);
    const session = _saveSession(accounts[v.key], v.key);
    _migrateLegacyMetaIfNeeded(session);
    return { ok: true, session };
  }

  async function login(username, password) {
    const v = _validateUsername(username);
    if (!v.ok) return { ok: false, error: v.error };
    const pass = String(password || "");
    if (pass.length < 4) {
      return { ok: false, error: "La contraseña debe tener al menos 4 caracteres." };
    }
    const accounts = _loadAccounts();
    const acc = accounts[v.key];
    if (!acc) {
      return { ok: false, error: "No existe ninguna cuenta con ese usuario." };
    }
    const computed = await hashPassword(pass, acc.salt);
    if (computed !== acc.passwordHash) {
      return { ok: false, error: "Contraseña incorrecta." };
    }
    const session = _saveSession(acc, v.key);
    _migrateLegacyMetaIfNeeded(session);
    return { ok: true, session };
  }

  function logout() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function loadPrefs() {
    const defaults = {
      soundEnabled: true,
      musicVolumePct: 44,
      sfxVolumePct: 70,
      battleSpeed: 1,
      showCombatLog: true,
      showLevelUpMsgs: true,
      showSecondaryMsgs: true
    };
    const saved = _readJson(PREFS_KEY, null);
    if (!saved || typeof saved !== "object") return defaults;
    const vol = Number(saved.musicVolumePct);
    const sfxVol = Number(saved.sfxVolumePct);
    const spd = Number(saved.battleSpeed);
    const validSpeed = [1, 1.5, 2].includes(spd) ? spd : 1;
    return {
      soundEnabled: typeof saved.soundEnabled === "boolean" ? saved.soundEnabled : true,
      musicVolumePct: Number.isFinite(vol) ? Math.max(0, Math.min(100, Math.round(vol))) : 44,
      sfxVolumePct: Number.isFinite(sfxVol) ? Math.max(0, Math.min(100, Math.round(sfxVol))) : 70,
      battleSpeed: validSpeed,
      showCombatLog: typeof saved.showCombatLog === "boolean" ? saved.showCombatLog : true,
      showLevelUpMsgs: typeof saved.showLevelUpMsgs === "boolean" ? saved.showLevelUpMsgs : true,
      showSecondaryMsgs: typeof saved.showSecondaryMsgs === "boolean" ? saved.showSecondaryMsgs : true
    };
  }

  function savePrefs(prefs) {
    const curr = loadPrefs();
    const spd = Number(prefs?.battleSpeed);
    const next = {
      soundEnabled: typeof prefs?.soundEnabled === "boolean" ? prefs.soundEnabled : curr.soundEnabled,
      musicVolumePct: Number.isFinite(Number(prefs?.musicVolumePct))
        ? Math.max(0, Math.min(100, Math.round(Number(prefs.musicVolumePct))))
        : curr.musicVolumePct,
      sfxVolumePct: Number.isFinite(Number(prefs?.sfxVolumePct))
        ? Math.max(0, Math.min(100, Math.round(Number(prefs.sfxVolumePct))))
        : curr.sfxVolumePct,
      battleSpeed: [1, 1.5, 2].includes(spd) ? spd : curr.battleSpeed,
      showCombatLog: typeof prefs?.showCombatLog === "boolean" ? prefs.showCombatLog : curr.showCombatLog,
      showLevelUpMsgs: typeof prefs?.showLevelUpMsgs === "boolean" ? prefs.showLevelUpMsgs : curr.showLevelUpMsgs,
      showSecondaryMsgs: typeof prefs?.showSecondaryMsgs === "boolean" ? prefs.showSecondaryMsgs : curr.showSecondaryMsgs
    };
    _writeJson(PREFS_KEY, next);
    return next;
  }

  ns.Auth = {
    getSession,
    register,
    login,
    logout,
    getMetaStorageKey,
    loadPrefs,
    savePrefs
  };
})(window.PokeAbyss);


/* ----------------------------------------------------------------------------
   [CLASE PRINCIPAL PokeAbyssGame Y BUCLE DE JUEGO]  (origen: main.js)
   ---------------------------------------------------------------------------- */
window.PokeAbyss = window.PokeAbyss || {};

(function (ns) {
  const { TYPE_COLORS, BIOMES, ITEMS, RELICS, PACTS, ACT_BOSSES, STORY_DATA, TRAINERS, RIVAL_FLOORS, BIOME_MODIFIERS, STARTER_IDS, SEED_POKEMON, NATURES, STAT_SHORT_LABELS, getNatureInfo, formatNatureHtml, formatNaturePlain, getHeldItemDef, getHeldItemDisplayName, getHeldItemInfo, getTrainerSpriteUrl, getTrainerFallbackSpriteUrl, pickTrainerForBiome, getEffectiveMaxStack, canHoldMore, getMonNeededEvoItems, getSpriteUrl, buildDefaultMoves, loadFullPokedex, isBaseSpecies, isBaseSpeciesSync, getBaseId, resolveBaseId, registerBaseIdLink, hasCachedBaseId, getMoveByName, getShinyMeta, getSpecialMoves, getEvolutionInfo, fetchSpeciesById, getEffectiveCost, getLearnsetForSpecies, getEligibleStartMoves } = ns.Catalog;
  const { computeStats, calculateDamage, computePokeRogueCapture, getBallMultiplier, getCaptureChance, getFloorLevelProfile, getXpForNextLevel, calculateBattleExp, canInflictStatus, checkMoveAccuracy, hasTrait, countHeld, getAbilityImmunityEffect, getBossShieldsRemaining, setItemsSuppressed } = ns.BattleMath;
  const { PhaseManager } = ns.PhaseManager ? ns : { PhaseManager: ns.PhaseManager };
  const { chooseEnemyAction, getLuckInfo, rollRewardChoices, generateWildDrop, generateMerchantStock, generateActMap, generateThreeDoors, generateNextBiomeDoors } = ns.AIRewards;
  const { BattleRenderer, updateBattleHUD, renderMoveButtons } = ns.BattleHUD;
  const { renderHub, renderTcgScreen } = ns.HubTCG;

  class PokeAbyssGame {
    constructor() {
      const prefs = ns.Auth ? ns.Auth.loadPrefs() : { soundEnabled: true, musicVolumePct: 44, sfxVolumePct: 70 };
      this.pokedex = [...SEED_POKEMON];
      this.currentSession = null;
      this.bootComplete = false;
      this.authMode = "login";
      this._optionsOpen = false;
      this._optionsKbIdx = 0;
      this._storyOpen = false;
      this._storySlideIdx = 0;
      this._endingOpen = false;
      this._endingKbIdx = 0;
      this._tutorialActive = false;
      this._tutorialStepIdx = 0;
      this._tutorialPreviewMap = null;
      this._tutorialMapPreview = false;
      this._startTutorialAfterLogin = false;
      this.selectedRunMode = "story";
      this._tutorialResizeBound = () => {
        if (this._tutorialActive) this._renderTutorialStep();
      };
      this._consoleSubmenu = "main";
      this._lastConsoleMainIdx = 0;
      this._lastPreCombatIdx = 0;
      this._lastMoveIdx = 0;
      this._lastBagRootIdx = 0;
      this._lastBagSubIdx = 0;
      this._lastBallsIdx = 0;
      this._bagOutOfBattle = false;
      this._mapOpen = false;
      this._mapPeekOnly = false;
      this._oobBagOpen = false;

      this.meta = this._createDefaultMeta();
      this.selectedHubId = 1;
      this.selectedTeamIds = [1, 4, 7];
      this.hubMode = "almas";
      this.hubFilter = "all";
      this.hubShinyPreview = true;
      this.hubIvMode = false;
      this.soundEnabled = prefs.soundEnabled;
      this.musicVolumePct = prefs.musicVolumePct;
      this.sfxVolumePct = Number.isFinite(prefs.sfxVolumePct) ? prefs.sfxVolumePct : 70;
      this.battleSpeed = [1, 1.5, 2].includes(Number(prefs.battleSpeed)) ? Number(prefs.battleSpeed) : 1;
      this.showCombatLog = typeof prefs.showCombatLog === "boolean" ? prefs.showCombatLog : true;
      this.showLevelUpMsgs = typeof prefs.showLevelUpMsgs === "boolean" ? prefs.showLevelUpMsgs : true;
      this.showSecondaryMsgs = typeof prefs.showSecondaryMsgs === "boolean" ? prefs.showSecondaryMsgs : true;
      this._combatLogFilter = "all";
      this._combatLogDrawerOpen = false;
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
      this._evoState = null;
      this._evoChecking = false;
      this._pendingMoveLearns = [];
      this._moveLearnState = null;
      this._moveLearnKbIdx = 0;

      this._syncSoundUI();
      this._syncCombatPrefsUI();
      this._init();
    }

    _defaultUnlockedEntry(overrides = {}) {
      const nature = overrides.nature || "Firme";
      const unlockedNatures = Array.from(new Set([
        nature,
        ...(Array.isArray(overrides.unlockedNatures) ? overrides.unlockedNatures.filter(n => NATURES.some(x => x.name === n)) : [])
      ]));
      return {
        catches: 1,
        candies: 0,
        shinyTier: 0,
        nature,
        unlockedNatures,
        passiveUnlocked: false,
        eggUnlocked: false,
        unlockedSpecialMoves: [],
        selectedStartMoves: [],
        costReduced: 0,
        cleared300: false,
        ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 },
        ...overrides,
        nature,
        unlockedNatures
      };
    }

    _normalizeUnlockedEntry(raw, baseSp = null) {
      const src = raw && typeof raw === "object" ? raw : {};
      const clampIv = (v) => {
        const n = Number(v);
        return Number.isFinite(n) ? Math.max(0, Math.min(31, Math.round(n))) : 15;
      };
      const rawIvs = src.ivs && typeof src.ivs === "object" ? src.ivs : {};
      const ivs = {
        hp: clampIv(rawIvs.hp),
        atk: clampIv(rawIvs.atk),
        def: clampIv(rawIvs.def),
        spa: clampIv(rawIvs.spa),
        spd: clampIv(rawIvs.spd),
        spe: clampIv(rawIvs.spe)
      };
      const specList = baseSp ? getSpecialMoves(baseSp) : [];
      let unlockedSpecialMoves = [];
      if (Array.isArray(src.unlockedSpecialMoves)) {
        unlockedSpecialMoves = Array.from(new Set(src.unlockedSpecialMoves.filter(Boolean))).slice(0, 4);
      } else if (src.eggUnlocked && specList.length) {
        unlockedSpecialMoves = [specList[0]];
      }
      let selectedStartMoves = Array.isArray(src.selectedStartMoves)
        ? Array.from(new Set(src.selectedStartMoves.filter(Boolean)))
        : [];
      if (baseSp) {
        const { allowedNames } = getEligibleStartMoves(baseSp, unlockedSpecialMoves);
        selectedStartMoves = selectedStartMoves.filter(name => allowedNames.has(name));
      }
      selectedStartMoves = selectedStartMoves.slice(0, 4);
      const validNatNames = new Set(NATURES.map(n => n.name));
      const nature = (src.nature && validNatNames.has(src.nature)) ? src.nature : "Firme";
      const unlockedNatures = Array.from(new Set([
        nature,
        ...(Array.isArray(src.unlockedNatures) ? src.unlockedNatures.filter(n => validNatNames.has(n)) : [])
      ]));
      return {
        catches: Math.max(0, Math.floor(Number(src.catches) || 0)),
        candies: Math.max(0, Math.floor(Number(src.candies) || 0)),
        shinyTier: Math.max(0, Math.min(3, Math.floor(Number(src.shinyTier) || 0))),
        nature,
        unlockedNatures,
        passiveUnlocked: !!src.passiveUnlocked,
        eggUnlocked: unlockedSpecialMoves.length > 0 || !!src.eggUnlocked,
        unlockedSpecialMoves,
        selectedStartMoves,
        costReduced: Math.max(0, Math.min(2, Math.floor(Number(src.costReduced) || 0))),
        cleared300: !!src.cleared300,
        ivs
      };
    }

    _mergeUnlockedEntry(target, incoming) {
      target.catches = (Number(target.catches) || 0) + (Number(incoming.catches) || 0);
      target.candies = (Number(target.candies) || 0) + (Number(incoming.candies) || 0);
      target.shinyTier = Math.max(target.shinyTier || 0, incoming.shinyTier || 0);
      target.costReduced = Math.min(2, Math.max(target.costReduced || 0, incoming.costReduced || 0));
      target.passiveUnlocked = !!(target.passiveUnlocked || incoming.passiveUnlocked);
      target.cleared300 = !!(target.cleared300 || incoming.cleared300);
      const tIvs = target.ivs || (target.ivs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 });
      const iIvs = incoming.ivs || {};
      ["hp", "atk", "def", "spa", "spd", "spe"].forEach(k => {
        tIvs[k] = Math.max(Number(tIvs[k]) || 0, Number(iIvs[k]) || 0);
      });
      const mergedMoves = Array.from(new Set([
        ...(Array.isArray(target.unlockedSpecialMoves) ? target.unlockedSpecialMoves : []),
        ...(Array.isArray(incoming.unlockedSpecialMoves) ? incoming.unlockedSpecialMoves : [])
      ].filter(Boolean))).slice(0, 4);
      target.unlockedSpecialMoves = mergedMoves;
      target.eggUnlocked = mergedMoves.length > 0 || !!(target.eggUnlocked || incoming.eggUnlocked);
      if (!Array.isArray(target.selectedStartMoves) || target.selectedStartMoves.length === 0) {
        target.selectedStartMoves = Array.isArray(incoming.selectedStartMoves) ? incoming.selectedStartMoves.slice(0, 4) : [];
      }
      if (!target.nature && incoming.nature) target.nature = incoming.nature;
      target.unlockedNatures = Array.from(new Set([
        ...(target.nature ? [target.nature] : []),
        ...(Array.isArray(target.unlockedNatures) ? target.unlockedNatures : []),
        ...(incoming.nature ? [incoming.nature] : []),
        ...(Array.isArray(incoming.unlockedNatures) ? incoming.unlockedNatures : [])
      ].filter(Boolean)));
      return target;
    }

    _markDexSeen(id) {
      const num = Number(id);
      if (!Number.isFinite(num) || num <= 0 || !this.meta) return;
      if (!Array.isArray(this.meta.dexSeen)) this.meta.dexSeen = [];
      if (!this.meta.dexSeen.includes(num)) {
        this.meta.dexSeen.push(num);
      }
    }

    _isSpeciesCaught(id) {
      const num = Number(id);
      if (!Number.isFinite(num) || num <= 0 || !this.meta) return false;
      if (this.meta.unlocked && this.meta.unlocked[num]) return true;
      return Array.isArray(this.meta.dexSeen) && this.meta.dexSeen.includes(num);
    }

    _unifyUnlockedMap(rawUnlocked, existingDexSeen = []) {
      const dexSet = new Set(STARTER_IDS);
      if (Array.isArray(existingDexSeen)) {
        existingDexSeen.forEach(x => {
          const n = Number(x);
          if (Number.isFinite(n) && n > 0) dexSet.add(n);
        });
      }
      const entries = Object.entries(rawUnlocked || {})
        .map(([k, v]) => ({ origId: Number(k), raw: v }))
        .filter(e => Number.isFinite(e.origId) && e.origId > 0 && e.raw && typeof e.raw === "object");

      // Procesar primero formas base para que su naturaleza y selectedStartMoves prevalezcan
      const sorted = entries.sort((a, b) => {
        const aIsBase = a.origId === getBaseId(a.origId) ? 0 : 1;
        const bIsBase = b.origId === getBaseId(b.origId) ? 0 : 1;
        if (aIsBase !== bIsBase) return aIsBase - bIsBase;
        return a.origId - b.origId;
      });

      const unified = {};
      let migrated = false;
      const findSp = (id) => (this.pokedex && this.pokedex.find(p => p.id === id)) || SEED_POKEMON.find(p => p.id === id) || null;

      sorted.forEach(({ origId, raw }) => {
        const baseId = getBaseId(origId);
        dexSet.add(origId);
        dexSet.add(baseId);
        if (origId !== baseId) migrated = true;
        const norm = this._normalizeUnlockedEntry(raw, findSp(baseId));
        if (!unified[baseId]) {
          unified[baseId] = norm;
        } else {
          this._mergeUnlockedEntry(unified[baseId], norm);
        }
      });

      return {
        unlocked: unified,
        dexSeen: Array.from(dexSet).sort((a, b) => a - b),
        migrated
      };
    }

    _createDefaultMeta() {
      const fallback = {
        maxFloor: 1,
        packs: 1,
        packsByTier: { basico: 1, elite: 0, maestro: 0 },
        tutorialCompleted: false,
        endlessUnlocked: false,
        dexSeen: [...STARTER_IDS],
        unlocked: {}
      };
      STARTER_IDS.forEach(id => {
        fallback.unlocked[id] = this._defaultUnlockedEntry({
          catches: 1,
          candies: 2,
          ivs: { hp: 16, atk: 16, def: 16, spa: 16, spd: 16, spe: 16 }
        });
      });
      return fallback;
    }

    _loadMetaForSession(session) {
      const fallback = this._createDefaultMeta();
      const storageKey = ns.Auth ? ns.Auth.getMetaStorageKey(session) : "pokeabyss_meta_v3";
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          const rawUnlocked = { ...fallback.unlocked, ...(parsed.unlocked || {}) };
          const { unlocked, dexSeen } = this._unifyUnlockedMap(
            rawUnlocked,
            Array.isArray(parsed.dexSeen) ? parsed.dexSeen : []
          );
          const merged = { ...fallback, ...parsed, unlocked, dexSeen };
          if (parsed.tutorialCompleted === undefined) {
            merged.tutorialCompleted = true;
          }
          if (parsed.endlessUnlocked === undefined) {
            merged.endlessUnlocked = !!(Number(merged.maxFloor) >= 300 || Object.values(merged.unlocked || {}).some(u => u && u.cleared300));
          }
          if (!parsed.packsByTier) {
            const existing = Math.max(0, Number(parsed.packs) || 0);
            merged.packsByTier = { basico: existing, elite: 0, maestro: 0 };
          }
          merged.packs = (merged.packsByTier.basico || 0) + (merged.packsByTier.elite || 0) + (merged.packsByTier.maestro || 0);
          return merged;
        }
      } catch (_) {}
      return fallback;
    }

    _loadMeta() {
      return this._loadMetaForSession(this.currentSession);
    }

    _saveMeta() {
      if (this.meta.packsByTier) {
        this.meta.packs = (this.meta.packsByTier.basico || 0) + (this.meta.packsByTier.elite || 0) + (this.meta.packsByTier.maestro || 0);
      }
      const storageKey = ns.Auth ? ns.Auth.getMetaStorageKey(this.currentSession) : "pokeabyss_meta_v3";
      try {
        localStorage.setItem(storageKey, JSON.stringify(this.meta));
      } catch (_) {}
      this._refreshTopBar();
    }

    _syncSoundUI() {
      const label = `SONIDO: ${this.soundEnabled ? "ON" : "OFF"}`;
      const btnSound = document.getElementById("btn-sound");
      const menuSound = document.getElementById("menu-sound-label");
      const bootSound = document.getElementById("boot-sound-btn");
      const optSound = document.getElementById("opt-sound-btn");
      if (btnSound) btnSound.textContent = label;
      if (menuSound) menuSound.textContent = `▶ ${label}`;
      if (bootSound) bootSound.textContent = label;
      if (optSound) optSound.textContent = label;

      const slider = document.getElementById("opt-music-vol");
      const valEl = document.getElementById("opt-music-vol-val");
      if (slider) slider.value = String(this.musicVolumePct);
      if (valEl) valEl.textContent = `${this.musicVolumePct}%`;

      const sfxSlider = document.getElementById("opt-sfx-vol");
      const sfxValEl = document.getElementById("opt-sfx-vol-val");
      if (sfxSlider) sfxSlider.value = String(this.sfxVolumePct);
      if (sfxValEl) sfxValEl.textContent = `${this.sfxVolumePct}%`;
    }

    _delay(baseMs) {
      const spd = Number(this.battleSpeed) || 1;
      return Math.max(110, Math.round(baseMs / spd));
    }

    _syncCombatPrefsUI() {
      const spd = [1, 1.5, 2].includes(Number(this.battleSpeed)) ? Number(this.battleSpeed) : 1;
      const spdLabels = { 1: "1x NORMAL", 1.5: "1.5x RÁPIDO", 2: "2x TURBO" };
      const optSpd = document.getElementById("opt-speed-btn");
      const optLog = document.getElementById("opt-log-btn");
      const optLvl = document.getElementById("opt-lvlmsg-btn");
      const optSec = document.getElementById("opt-secmsg-btn");
      const miniSpd = document.getElementById("btn-battle-speed");
      const miniLog = document.getElementById("combat-log-mini");
      const toggleLogBtn = document.getElementById("btn-toggle-log");
      if (optSpd) optSpd.textContent = spdLabels[spd] || "1x NORMAL";
      if (optLog) optLog.textContent = this.showCombatLog ? "ON" : "OFF";
      if (optLvl) optLvl.textContent = this.showLevelUpMsgs ? "ON" : "OFF";
      if (optSec) optSec.textContent = this.showSecondaryMsgs ? "ON" : "OFF";
      if (miniSpd) miniSpd.textContent = `VEL: ${spd}x`;
      if (miniLog) miniLog.style.display = this.showCombatLog ? "flex" : "none";
      if (toggleLogBtn) toggleLogBtn.style.opacity = this.showCombatLog ? "1" : "0.5";
      if (!this.showCombatLog && this._combatLogDrawerOpen) {
        this._combatLogDrawerOpen = false;
        const dr = document.getElementById("combat-log-drawer");
        if (dr) dr.style.display = "none";
      }
      this._renderCombatLog();
    }

    cycleBattleSpeed() {
      const order = [1, 1.5, 2];
      const idx = order.indexOf(Number(this.battleSpeed));
      this.battleSpeed = order[(idx + 1) % order.length];
      if (ns.Auth) ns.Auth.savePrefs({ battleSpeed: this.battleSpeed });
      this._syncCombatPrefsUI();
    }

    toggleCombatLogOption() {
      this.showCombatLog = !this.showCombatLog;
      if (ns.Auth) ns.Auth.savePrefs({ showCombatLog: this.showCombatLog });
      this._syncCombatPrefsUI();
    }

    toggleLevelUpMsgsOption() {
      this.showLevelUpMsgs = !this.showLevelUpMsgs;
      if (ns.Auth) ns.Auth.savePrefs({ showLevelUpMsgs: this.showLevelUpMsgs });
      this._syncCombatPrefsUI();
    }

    toggleSecondaryMsgsOption() {
      this.showSecondaryMsgs = !this.showSecondaryMsgs;
      if (ns.Auth) ns.Auth.savePrefs({ showSecondaryMsgs: this.showSecondaryMsgs });
      this._syncCombatPrefsUI();
    }

    toggleCombatLogDrawer() {
      if (!this.showCombatLog) {
        this.showCombatLog = true;
        if (ns.Auth) ns.Auth.savePrefs({ showCombatLog: true });
      }
      this._combatLogDrawerOpen = !this._combatLogDrawerOpen;
      const dr = document.getElementById("combat-log-drawer");
      if (dr) dr.style.display = this._combatLogDrawerOpen ? "flex" : "none";
      this._syncCombatPrefsUI();
    }

    setCombatLogFilter(filter) {
      this._combatLogFilter = filter || "all";
      document.querySelectorAll("#combat-log-filters .log-chip").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.logf === this._combatLogFilter);
      });
      this._renderCombatLog();
    }

    _logBattle(text, category = "action") {
      if (!text) return;
      if (!this.run) return;
      if (!Array.isArray(this.run.combatLog)) this.run.combatLog = [];
      this.run.combatLog.push({
        floor: this.run.floor || 1,
        text: String(text),
        category: category || "action"
      });
      if (this.run.combatLog.length > 100) {
        this.run.combatLog.splice(0, this.run.combatLog.length - 100);
      }
      this._renderCombatLog();
    }

    _renderCombatLog() {
      const miniEl = document.getElementById("combat-log-mini");
      const drawerEl = document.getElementById("combat-log-drawer-list");
      const entries = (this.run && Array.isArray(this.run.combatLog)) ? this.run.combatLog : [];
      const visible = entries.filter(e => {
        if (e.category === "levelup" && !this.showLevelUpMsgs) return false;
        if (e.category === "minor" && !this.showSecondaryMsgs) return false;
        return true;
      });
      if (miniEl && this.showCombatLog) {
        const last = visible.slice(-2);
        miniEl.innerHTML = last.map(e =>
          `<div class="combat-log-mini-line log-entry log-${e.category}">P${e.floor} · ${e.text}</div>`
        ).join("");
      }
      if (drawerEl && this._combatLogDrawerOpen) {
        const f = this._combatLogFilter || "all";
        const catMap = {
          attack: new Set(["action", "damage", "crit", "super", "resist", "immune", "miss", "faint", "boss"]),
          status: new Set(["status", "minor"]),
          item: new Set(["item", "capture"]),
          exp: new Set(["exp", "levelup"])
        };
        const filtered = f === "all" ? visible : visible.filter(e => catMap[f] && catMap[f].has(e.category));
        drawerEl.innerHTML = filtered.length
          ? filtered.map(e => `<div class="log-entry log-${e.category}"><strong>[P${e.floor}]</strong> ${e.text}</div>`).join("")
          : `<div class="log-entry log-minor">Sin mensajes para este filtro todavía.</div>`;
        drawerEl.scrollTop = drawerEl.scrollHeight;
      }
    }

    _updateBootAudioHint() {
      const hint = document.getElementById("boot-audio-hint");
      if (!hint) return;
      const bootActive = document.getElementById("boot-auth-overlay")?.classList.contains("active");
      const m = window.MENU_MUSIC;
      const show = !!(bootActive && this.soundEnabled && m && m.wantMenuMusic && m._autoplayBlocked && !m.playing);
      hint.style.display = show ? "inline-flex" : "none";
    }

    _setBootView(viewName) {
      const views = {
        loading: document.getElementById("boot-loading-view"),
        welcome: document.getElementById("boot-welcome-view"),
        auth: document.getElementById("boot-auth-view")
      };
      Object.entries(views).forEach(([k, el]) => {
        if (el) el.style.display = (k === viewName) ? "flex" : "none";
      });
    }

    _setBootChip(id, label, done) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = `${done ? "✓" : "○"} ${label}`;
      el.classList.toggle("done", !!done);
    }

    async _init() {
      this._refreshTopBar();
      this._syncSoundUI();
      this._setBootView("loading");

      if (window.MENU_MUSIC) {
        window.MENU_MUSIC.setVolume((this.musicVolumePct / 100) * 0.5);
        window.MENU_MUSIC.onStateChange = () => this._updateBootAudioHint();
      }
      if (window.SFX_PLAYER) {
        window.SFX_PLAYER.setVolume(this.sfxVolumePct / 100);
      }

      const progress = { images: 0, music: 0, fonts: 0, dex: 0 };
      const renderProgress = (statusText) => {
        const pct = Math.round(
          progress.images * 45 +
          progress.music * 20 +
          progress.fonts * 10 +
          progress.dex * 25
        );
        const fill = document.getElementById("boot-progress-fill");
        const pctEl = document.getElementById("boot-pct-text");
        const txtEl = document.getElementById("boot-status-text");
        if (fill) fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
        if (pctEl) pctEl.textContent = `${Math.max(0, Math.min(100, pct))}%`;
        if (txtEl && statusText) txtEl.textContent = statusText;
      };

      renderProgress("Cargando imágenes, música, fuentes y Pokédex...");

      const imagesPromise = this.renderer.preloadAllAssets((done, total, file) => {
        progress.images = total ? done / total : 1;
        if (done >= total) this._setBootChip("boot-chip-images", "IMÁGENES", true);
        renderProgress(`Cargando imágenes (${done}/${total}): ${file}`);
      });

      const audioState = { m: 0, s: 0 };
      const updateAudioProgress = (label) => {
        progress.music = audioState.m * 0.55 + audioState.s * 0.45;
        if (progress.music >= 1) this._setBootChip("boot-chip-music", "MÚSICA", true);
        renderProgress(label);
      };

      const musicPromise = window.MENU_MUSIC
        ? window.MENU_MUSIC.preloadAll((done, total) => {
            audioState.m = total ? done / total : 1;
            updateAudioProgress(`Cargando música (${done}/${total})...`);
          })
        : Promise.resolve().then(() => {
            audioState.m = 1;
            updateAudioProgress("Música lista...");
          });

      const sfxPromise = window.SFX_PLAYER
        ? window.SFX_PLAYER.preloadAll((done, total) => {
            audioState.s = total ? done / total : 1;
            updateAudioProgress(`Cargando efectos SFX (${done}/${total})...`);
          })
        : Promise.resolve().then(() => {
            audioState.s = 1;
            updateAudioProgress("Efectos SFX listos...");
          });

      const fontsPromise = Promise.race([
        (document.fonts && document.fonts.ready) ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
        new Promise(r => setTimeout(r, 2500))
      ]).then(() => {
        progress.fonts = 1;
        this._setBootChip("boot-chip-fonts", "FUENTES", true);
        renderProgress("Fuentes retro listas...");
      });

      const dexPromise = loadFullPokedex((pct, msg) => {
        progress.dex = Math.max(0, Math.min(1, (Number(pct) || 0) / 100));
        const fill = document.getElementById("dex-loader-fill");
        const txt = document.getElementById("dex-loader-text");
        if (fill) fill.style.width = pct + "%";
        if (txt) txt.textContent = msg;
        if (progress.dex >= 1) this._setBootChip("boot-chip-dex", "POKÉDEX", true);
        renderProgress(msg || "Sincronizando Pokédex...");
      }).then(list => {
        this.pokedex = list;
        progress.dex = 1;
        this._setBootChip("boot-chip-dex", "POKÉDEX", true);
        renderProgress("Pokédex sincronizada...");
        return list;
      });

      await Promise.all([imagesPromise, musicPromise, sfxPromise, fontsPromise, dexPromise]);

      progress.images = 1;
      progress.music = 1;
      progress.fonts = 1;
      progress.dex = 1;
      this._setBootChip("boot-chip-images", "IMÁGENES", true);
      this._setBootChip("boot-chip-music", "MÚSICA", true);
      this._setBootChip("boot-chip-fonts", "FUENTES", true);
      this._setBootChip("boot-chip-dex", "POKÉDEX", true);
      renderProgress("¡Todo listo!");

      this.bootComplete = true;
      this.renderer.renderTitle(document.getElementById("title-canvas"));
      this._startAnimLoop();

      if (window.MENU_MUSIC && typeof window.MENU_MUSIC.preloadBossTracksBackground === "function") {
        window.MENU_MUSIC.preloadBossTracksBackground();
      }

      const savedSession = ns.Auth ? ns.Auth.getSession() : null;
      if (savedSession) {
        const welcomeName = document.getElementById("boot-welcome-name");
        if (welcomeName) welcomeName.textContent = savedSession.username;
        this._setBootView("welcome");
        if (window.MENU_MUSIC) window.MENU_MUSIC.syncScreen("screen-auth");
        this._updateBootAudioHint();
        await new Promise(r => setTimeout(r, 500));
        this._enterAuthenticatedSession(savedSession);
      } else {
        this._showAuthScreen("login");
      }
    }

    _showAuthScreen(mode = "login") {
      const overlay = document.getElementById("boot-auth-overlay");
      if (overlay) {
        overlay.classList.add("active");
        overlay.style.display = "";
      }
      this._setBootView("auth");
      this.setAuthTab(mode);
      const userEl = document.getElementById("auth-username");
      const passEl = document.getElementById("auth-password");
      const confEl = document.getElementById("auth-confirm");
      if (passEl) passEl.value = "";
      if (confEl) confEl.value = "";
      this._setAuthError("");
      this._syncAmbientBackdrop("title");
      if (window.MENU_MUSIC) window.MENU_MUSIC.syncScreen("screen-auth");
      this._updateBootAudioHint();
      setTimeout(() => { if (userEl) userEl.focus(); }, 60);
    }

    _setAuthError(msg) {
      const el = document.getElementById("auth-error");
      if (!el) return;
      if (!msg) {
        el.textContent = "";
        el.style.display = "none";
      } else {
        el.textContent = msg;
        el.style.display = "block";
      }
    }

    setAuthTab(mode) {
      this.authMode = mode === "register" ? "register" : "login";
      const isReg = this.authMode === "register";
      document.getElementById("auth-tab-login")?.classList.toggle("active", !isReg);
      document.getElementById("auth-tab-register")?.classList.toggle("active", isReg);
      const confirmWrap = document.getElementById("auth-confirm-wrap");
      const confirmInput = document.getElementById("auth-confirm");
      const submitBtn = document.getElementById("auth-submit-btn");
      if (confirmWrap) confirmWrap.style.display = isReg ? "flex" : "none";
      if (confirmInput) confirmInput.required = isReg;
      if (submitBtn) submitBtn.textContent = isReg ? "CREAR CUENTA Y ENTRAR ▶" : "ENTRAR AL ABISMO ▶";
      this._setAuthError("");
    }

    async submitAuthForm(e) {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      if (!ns.Auth) return;
      const username = document.getElementById("auth-username")?.value || "";
      const password = document.getElementById("auth-password")?.value || "";
      const confirm = document.getElementById("auth-confirm")?.value || "";
      const submitBtn = document.getElementById("auth-submit-btn");
      if (submitBtn) submitBtn.disabled = true;
      this._setAuthError("");

      try {
        const res = this.authMode === "register"
          ? await ns.Auth.register(username, password, confirm)
          : await ns.Auth.login(username, password);
        if (!res.ok) {
          this._setAuthError(res.error || "No se pudo iniciar sesión.");
          return;
        }
        if (this.authMode === "register") {
          this._startTutorialAfterLogin = true;
          if (this.meta) this.meta.tutorialCompleted = false;
          console.log("[Tutorial] registro correcto -> marcado _startTutorialAfterLogin = true y tutorialCompleted = false");
        }
        this._playSfx("ding", { volume: 0.42 });
        this._enterAuthenticatedSession(res.session);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    }

    _enterAuthenticatedSession(session) {
      this.currentSession = session;
      this.meta = this._loadMetaForSession(session);
      if (this._startTutorialAfterLogin === true) {
        this.meta.tutorialCompleted = false;
        this._saveMeta();
      }
      const unlockedIds = Object.keys(this.meta.unlocked || {})
        .map(Number)
        .filter(n => Number.isFinite(n) && isBaseSpeciesSync(n));
      const defaults = [1, 4, 7].filter(id => this.meta.unlocked[id] && isBaseSpeciesSync(id));
      if (defaults.length) {
        this.selectedTeamIds = defaults;
      } else {
        this.selectedTeamIds = [];
        let pts = 0;
        for (const id of unlockedIds) {
          const sp = this.pokedex.find(p => p.id === id);
          const u = this.meta.unlocked[id];
          const c = getEffectiveCost(sp, u);
          if (this.selectedTeamIds.length < 3 && pts + c <= 10) {
            this.selectedTeamIds.push(id);
            pts += c;
          }
        }
      }
      this.selectedHubId = this.selectedTeamIds[0] || unlockedIds[0] || 1;
      this._reconcileUnlockedBaseIds();

      const badge = document.getElementById("top-user-badge");
      if (badge) {
        badge.textContent = `👤 ${session.username}`;
        badge.title = `Sesión iniciada como ${session.username}`;
        badge.style.display = "inline-block";
      }

      const overlay = document.getElementById("boot-auth-overlay");
      if (overlay) {
        overlay.classList.remove("active");
        overlay.style.display = "none";
      }
      this._updateBootAudioHint();
      this._refreshTopBar();
      this._syncSandboxAccess();

      const shouldAutoTutorial = (this._startTutorialAfterLogin === true || this.meta.tutorialCompleted === false);
      if (shouldAutoTutorial) {
        console.log("[Tutorial] preparando disparo automático en #screen-hub", {
          startFlag: this._startTutorialAfterLogin,
          tutorialCompleted: this.meta.tutorialCompleted
        });
        this._switchScreen("screen-hub");
        renderHub(this);
        setTimeout(() => {
          console.log("[Tutorial] ejecutando startTutorial() tras 250ms");
          this.startTutorial();
        }, 250);
      } else {
        this._switchScreen("screen-title");
        this.renderer.renderTitle(document.getElementById("title-canvas"));
      }
    }

    setSelectedRunMode(mode) {
      this.selectedRunMode = (mode === "endless" && this.meta && this.meta.endlessUnlocked === true) ? "endless" : "story";
      renderHub(this);
      this._refreshTopBar();
    }

    _getStoryPrologueSlides() {
      const titles = [
        "LA GRIETA DEL ABISMO",
        "GUARDIANES DEL SELLO",
        "ALMAS EN CARTAS TCG",
        "LA CORONA DEL PISO 300"
      ];
      return (STORY_DATA.intro || []).map((text, i) => ({
        title: titles[i] || `PRÓLOGO ${i + 1}`,
        text
      }));
    }

    openStoryPrologue() {
      if (this._optionsOpen) this.closeOptionsMenu();
      const overlay = document.getElementById("story-overlay");
      if (!overlay) return false;
      this._storyOpen = true;
      this._storySlideIdx = 0;
      overlay.style.display = "flex";
      this._renderStorySlide();
      return true;
    }

    _renderStorySlide() {
      const slides = this._getStoryPrologueSlides();
      if (!slides.length) return;
      const idx = Math.max(0, Math.min(slides.length - 1, this._storySlideIdx || 0));
      this._storySlideIdx = idx;
      const slide = slides[idx];
      const badgeEl = document.getElementById("story-step-badge");
      const titleEl = document.getElementById("story-title");
      const bodyEl = document.getElementById("story-body");
      const dotsEl = document.getElementById("story-dots");
      const prevBtn = document.getElementById("story-prev-btn");
      const nextBtn = document.getElementById("story-next-btn");
      if (badgeEl) badgeEl.textContent = `PRÓLOGO ${idx + 1} / ${slides.length}`;
      if (titleEl) titleEl.textContent = slide.title;
      if (bodyEl) bodyEl.textContent = slide.text;
      if (dotsEl) {
        dotsEl.innerHTML = slides.map((_, i) =>
          `<span class="tutorial-dot ${i === idx ? "active" : (i < idx ? "done" : "")}"></span>`
        ).join("");
      }
      if (prevBtn) prevBtn.disabled = idx === 0;
      if (nextBtn) nextBtn.textContent = idx === slides.length - 1 ? "CERRAR ✓" : "SIGUIENTE ▶";
    }

    nextStorySlide() {
      if (!this._storyOpen) return;
      const total = this._getStoryPrologueSlides().length;
      if (this._storySlideIdx + 1 >= total) {
        this.closeStoryPrologue();
        return;
      }
      this._storySlideIdx++;
      this._renderStorySlide();
    }

    prevStorySlide() {
      if (!this._storyOpen || this._storySlideIdx <= 0) return;
      this._storySlideIdx--;
      this._renderStorySlide();
    }

    closeStoryPrologue() {
      this._storyOpen = false;
      const overlay = document.getElementById("story-overlay");
      if (overlay) overlay.style.display = "none";
      this._refreshKbFocus();
    }

    _getTutorialSteps() {
      const intro = STORY_DATA.intro || [];
      const legendHtml = `
        <div class="tutorial-node-legend">
          <div class="tutorial-node-item"><strong>🗺 Bioma:</strong> 10 pisos con modificadores (clima, oro extra, peligro, shiny, tensión o nido).</div>
          <div class="tutorial-node-item"><strong>🏮 Tienda:</strong> Objetos competitivos, evolutivos, mentas, reliquias y servicios (purificar, reciclar, recordar).</div>
          <div class="tutorial-node-item"><strong>🔥 Campamento:</strong> Descansar (cura PS/PP/Frasco) o Entrenar tu equipo.</div>
          <div class="tutorial-node-item"><strong>🩸 Santuario / Pacto:</strong> Ventajas muy fuertes a cambio de maldiciones purificables en el Mercader.</div>
          <div class="tutorial-node-item"><strong>🧰 Cofre:</strong> Reliquia o botín valioso sin combate.</div>
          <div class="tutorial-node-item"><strong>✨ Sala Shiny:</strong> Encuentro garantizado con un Pokémon Shiny.</div>
          <div class="tutorial-node-item"><strong>❓ Evento:</strong> Decisión aleatoria con tesoro, objetos o riesgo.</div>
          <div class="tutorial-node-item"><strong>⚒ Tutor / Forja:</strong> Mejora movimientos o potencia a tus Pokémon.</div>
          <div class="tutorial-node-item"><strong>👑 Élite:</strong> Combate difícil con reliquia garantizada y recompensa rara+.</div>
          <div class="tutorial-node-item"><strong>🃏 Altar TCG:</strong> Consigue sobres TCG extra para tu colección.</div>
          <div class="tutorial-node-item"><strong>⛲ Fuente de Purificación:</strong> Limpia maldiciones activas de los Pactos.</div>
          <div class="tutorial-node-item"><strong>⭐ Estación de Maestría:</strong> Otorga Caramelos y mejoras permanentes.</div>
        </div>`;
      const loreVideoHtml = `
        <div class="tutorial-lore-video-wrap">
          <video
            id="tutorial-lore-video"
            class="tutorial-lore-video"
            src="vfx/video_lore.mp4"
            poster="assets/portada.jpg"
            controls
            playsinline
            preload="auto"
          ></video>
        </div>
        <div class="tutorial-lore-hint">Puedes activar sonido, pausar o avanzar cuando quieras.</div>`;
      return [
        {
          target: null,
          screen: "hub",
          mobileTab: "almas",
          isVideo: true,
          videoSrc: "vfx/video_lore.mp4",
          fallbackText: intro.join(" "),
          title: "EL LORE DE POKÉABYSS",
          body: loreVideoHtml
        },
        {
          target: "#hub-mode-toggle",
          screen: "hub",
          mobileTab: "almas",
          title: "HUB: ALMAS VS POKÉDEX",
          body: "Alterna entre <strong>ALMAS</strong> y <strong>POKÉDEX</strong>. En <strong>ALMAS</strong> solo aparecen formas <strong>base desbloqueadas</strong> (sus evoluciones mejoran directamente al base); en <strong>POKÉDEX</strong> puedes consultar las <strong>1.025</strong> especies."
        },
        {
          target: "#soul-grid-container",
          screen: "hub",
          mobileTab: "almas",
          title: "INDICADORES Y SHINIES",
          body: "En cada casilla verás: <strong>◆ cristalito</strong> (habilidad oculta desbloqueada), <strong>brillo dorado</strong> (4/4 mov. especiales), <strong>👑 corona</strong> (Piso 300 superado) y los <strong>3 tiers Shiny</strong> (Normal, Raro y Épico) que aumentan tu Suerte."
        },
        {
          target: ".grimorio-panel",
          screen: "hub",
          mobileTab: "grimorio",
          title: "EL GRIMORIO",
          body: "Consulta y mejora a tu Pokémon base: gasta <strong>Caramelos</strong> (pasivas, mov. esp., coste -1), revisa <strong>IVs</strong>, cambia <strong>naturalezas</strong> (empiezan bloqueadas y se desbloquean con <strong>Mentas</strong>: <span style='color:#4ade80;'>verde sube</span> / <span style='color:#f87171;'>rojo baja</span>) y elige sus <strong>movimientos iniciales</strong> (nivel ≤5 + especiales desbloqueados)."
        },
        {
          target: "#hub-team-slots",
          screen: "hub",
          mobileTab: "almas",
          extraHighlight: "#top-luck-badge",
          title: "EQUIPO Y SUERTE SHINY",
          body: "Arma tu equipo inicial sin superar el límite de <strong>10 puntos</strong>. Cada Pokémon Shiny suma puntos a tu <strong>Suerte Shiny</strong> (mira el indicador brillante arriba), mejorando rareza de recompensas, descuentos en tienda y aparición de shinies."
        },
        {
          target: "#tcg-stage-area",
          screen: "tcg",
          title: "SOBRES TCG",
          body: "Sirven para <strong>desbloquear Pokémon</strong>, <strong>fusionar IVs</strong> y ganar <strong>caramelos, movimientos especiales y pasivas</strong>. Se consiguen <strong>cada 10 pisos</strong> y en <strong>Altares TCG</strong>. La rareza depende del <strong>coste del Pokémon</strong> (1–2 Normal, 3–4 Especial, 5–6 Épica, 7+ Full Art). ¡<strong>Desliza</strong> la parte superior para abrir el sobre y gira la carta!"
        },
        {
          target: ".act-map-parchment",
          screen: "map_preview",
          title: "MAPA VERTICAL POR ACTOS",
          body: "Cada Acto tiene <strong>9 filas obligatorias de biomas</strong> antes del jefe. Elige tu camino siguiendo las <strong>líneas discontinuas</strong> intercalando salas especiales. Durante la partida podrás consultarlo cuando quieras con <strong>🗺 MAPA</strong>."
        },
        {
          target: null,
          screen: "map_preview",
          isWide: true,
          title: "LEYENDA DE NODOS DEL MAPA",
          body: `Conoce qué significa cada nodo en tu descenso:${legendHtml}`
        },
        {
          target: null,
          screen: "hub",
          mobileTab: "almas",
          title: "COMBATE Y PRE-COMBATE",
          body: "Al entrar a un piso nuevo puedes <strong>cambiar de Pokémon antes de luchar</strong> (sin ver aún al primer Pokémon del entrenador) o usar la <strong>Mochila fuera de combate</strong> sin gastar turno. Pulsa <strong>⚔ LUCHAR</strong> para ir directo a tus movimientos. Para <strong>capturar</strong>, bajar PS y aplicar estados (dormir/paralizar) sube mucho la probabilidad. Consulta tus <strong>Reliquias</strong> y <strong>Objetos equipados</strong> arriba a la izquierda."
        },
        {
          target: "#btn-start-run",
          screen: "hub",
          mobileTab: "almas",
          title: "FINAL (PISO 300) Y MODO INFINITO",
          body: "Al derrotar a <strong>Anti-Arceus en el Piso 300</strong> verás el final de la historia, ganarás la <strong>corona P300</strong> y desbloquearás el <strong>Modo Infinito</strong> (sin límite de Actos). Repite esta guía con <strong>? TUTORIAL</strong> o desde <strong>⚙ OPCIONES → VER TUTORIAL</strong>."
        }
      ];
    }

    _stopTutorialLoreVideo() {
      const vid = document.getElementById("tutorial-lore-video");
      if (vid && typeof vid.pause === "function") {
        try {
          vid.pause();
          vid.currentTime = 0;
        } catch (_) {}
      }
    }

    _clearTutorialHighlights() {
      document.querySelectorAll(".tutorial-extra-highlight").forEach(el => {
        el.classList.remove("tutorial-extra-highlight");
      });
    }

    startTutorial(opts = {}) {
      const force = !!(opts && opts.force);
      const overlay = document.getElementById("tutorial-overlay");
      if (!overlay) {
        console.log("[Tutorial] ERROR: no se encontró #tutorial-overlay en el DOM");
        return false;
      }
      if (!force && this.meta && this.meta.tutorialCompleted === true) {
        console.log("[Tutorial] omitido (tutorialCompleted === true y force !== true)");
        return false;
      }

      this._startTutorialAfterLogin = false;
      if (this._optionsOpen) this.closeOptionsMenu();
      if (this._storyOpen) this.closeStoryPrologue();

      // Asegurar que el Hub está visible si existen las referencias principales
      const hubEl = document.getElementById("screen-hub");
      if (hubEl && !hubEl.classList.contains("active") && this.currentSession) {
        this._switchScreen("screen-hub");
        renderHub(this);
      }

      this._tutorialActive = true;
      this._tutorialStepIdx = 0;
      this._tutorialPreviewMap = null;
      this._tutorialMapPreview = false;
      overlay.style.display = "flex";
      window.removeEventListener("resize", this._tutorialResizeBound);
      window.addEventListener("resize", this._tutorialResizeBound);
      console.log("[Tutorial] inicio", { force, stepIdx: 0, totalSteps: this._getTutorialSteps().length });
      this._renderTutorialStep();
      return true;
    }

    _renderTutorialStep() {
      const overlay = document.getElementById("tutorial-overlay");
      const spotlight = document.getElementById("tutorial-spotlight");
      const card = document.getElementById("tutorial-card");
      if (!overlay || !card) {
        console.log("[Tutorial] ERROR: faltan elementos #tutorial-overlay o #tutorial-card");
        return;
      }

      this._stopTutorialLoreVideo();
      this._clearTutorialHighlights();

      const steps = this._getTutorialSteps();
      const idx = Math.max(0, Math.min(steps.length - 1, this._tutorialStepIdx || 0));
      this._tutorialStepIdx = idx;
      const step = steps[idx];

      // Cambiar pantalla o vista previa según el paso actual
      if (step.screen === "tcg") {
        if (this._mapOpen) this.hideMapOverlay();
        this._tutorialMapPreview = false;
        this._switchScreen("screen-tcg");
        renderTcgScreen(this);
      } else if (step.screen === "map_preview") {
        if (this.run) {
          this.openActMap(true);
        } else {
          if (!this._tutorialPreviewMap) this._tutorialPreviewMap = generateActMap(1);
          this._tutorialMapPreview = true;
          this.openActMap(true, this._tutorialPreviewMap);
        }
      } else if (step.screen === "hub") {
        if (this._mapOpen || this._tutorialMapPreview) {
          this.hideMapOverlay();
          this._tutorialMapPreview = false;
        }
        const hubEl = document.getElementById("screen-hub");
        if (hubEl && !hubEl.classList.contains("active")) {
          this._switchScreen("screen-hub");
          renderHub(this);
        }
        if (step.mobileTab && typeof this.setMobileHubTab === "function") {
          this.setMobileHubTab(step.mobileTab);
        }
      }

      if (step.extraHighlight) {
        const extraEl = document.querySelector(step.extraHighlight);
        if (extraEl) extraEl.classList.add("tutorial-extra-highlight");
      }

      const badgeEl = document.getElementById("tutorial-step-badge");
      const titleEl = document.getElementById("tutorial-title");
      const bodyEl = document.getElementById("tutorial-body");
      const dotsEl = document.getElementById("tutorial-dots");
      const prevBtn = document.getElementById("tutorial-prev-btn");
      const nextBtn = document.getElementById("tutorial-next-btn");

      card.classList.toggle("is-prologue", !!step.isPrologue);
      card.classList.toggle("is-wide", !!step.isWide);
      card.classList.toggle("is-video", !!step.isVideo);

      if (badgeEl) badgeEl.textContent = `Paso ${idx + 1} / ${steps.length}`;
      if (titleEl) titleEl.textContent = step.title;
      if (bodyEl) bodyEl.innerHTML = step.body;
      if (step.isVideo && bodyEl) {
        const vid = document.getElementById("tutorial-lore-video");
        if (vid) {
          vid.onerror = () => {
            if (step.fallbackText && bodyEl) bodyEl.textContent = step.fallbackText;
          };
          if (typeof vid.play === "function") {
            try {
              vid.muted = false;
              const p = vid.play();
              if (p && typeof p.catch === "function") {
                p.catch(() => {
                  try {
                    vid.muted = true;
                    const p2 = vid.play();
                    if (p2 && typeof p2.catch === "function") p2.catch(() => {});
                  } catch (_) {}
                });
              }
            } catch (_) {}
          }
        }
      }
      if (dotsEl) {
        dotsEl.innerHTML = steps.map((_, i) =>
          `<span class="tutorial-dot ${i === idx ? "active" : (i < idx ? "done" : "")}"></span>`
        ).join("");
      }
      if (prevBtn) {
        prevBtn.textContent = "◀ ANTERIOR";
        prevBtn.disabled = idx === 0;
      }
      if (nextBtn) nextBtn.textContent = idx === steps.length - 1 ? "FINALIZAR ✓" : "SIGUIENTE ▶";

      console.log(`[Tutorial] paso ${idx + 1}/${steps.length}: ${step.title}`, { screen: step.screen || "hub", target: step.target || "centro" });

      // Fallback seguro: si target no existe o tiene width/height === 0, mostrar tarjeta centrada sin foco roto
      const targetEl = step.target ? document.querySelector(step.target) : null;
      const rect = (targetEl && typeof targetEl.getBoundingClientRect === "function")
        ? targetEl.getBoundingClientRect()
        : null;
      const hasValidTarget = !!(targetEl && rect && rect.width > 0 && rect.height > 0);

      if (!hasValidTarget) {
        console.log("[Tutorial] target no visible o ausente -> fallback tarjeta centrada", { target: step.target || null });
        if (spotlight) spotlight.style.display = "none";
        overlay.classList.remove("has-spotlight");
        card.classList.add("is-centered");
        card.style.top = "";
        card.style.left = "";
        card.style.transform = "";
        return;
      }

      const pad = 6;
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 720;
      const sLeft = Math.max(4, Math.round(rect.left - pad));
      const sTop = Math.max(4, Math.round(rect.top - pad));
      const sWidth = Math.max(24, Math.min(vw - sLeft - 4, Math.round(rect.width + pad * 2)));
      const sHeight = Math.max(24, Math.min(vh - sTop - 4, Math.round(rect.height + pad * 2)));

      if (spotlight) {
        spotlight.style.display = "block";
        spotlight.style.left = `${sLeft}px`;
        spotlight.style.top = `${sTop}px`;
        spotlight.style.width = `${sWidth}px`;
        spotlight.style.height = `${sHeight}px`;
      }
      overlay.classList.add("has-spotlight");

      // Posicionar la tarjeta cerca del spotlight si hay espacio; si no, centrarla de forma segura
      const cardRect = typeof card.getBoundingClientRect === "function"
        ? card.getBoundingClientRect()
        : { width: 420, height: 220 };
      const cw = Math.min(vw - 24, cardRect.width > 0 ? cardRect.width : 420);
      const ch = Math.min(vh - 28, cardRect.height > 0 ? cardRect.height : 220);

      const spaceBelow = vh - (sTop + sHeight);
      const spaceAbove = sTop;
      const spaceRight = vw - (sLeft + sWidth);
      const spaceLeft = sLeft;

      let cTop = null;
      let cLeft = Math.round(Math.max(12, Math.min(vw - cw - 12, sLeft + sWidth / 2 - cw / 2)));

      if (spaceBelow >= ch + 18) {
        cTop = Math.round(sTop + sHeight + 12);
      } else if (spaceAbove >= ch + 18) {
        cTop = Math.round(sTop - ch - 12);
      } else if (spaceRight >= cw + 20) {
        cLeft = Math.round(sLeft + sWidth + 12);
        cTop = Math.round(Math.max(12, Math.min(vh - ch - 12, sTop + sHeight / 2 - ch / 2)));
      } else if (spaceLeft >= cw + 20) {
        cLeft = Math.round(sLeft - cw - 12);
        cTop = Math.round(Math.max(12, Math.min(vh - ch - 12, sTop + sHeight / 2 - ch / 2)));
      }

      if (cTop === null) {
        card.classList.add("is-centered");
        card.style.top = "";
        card.style.left = "";
        card.style.transform = "";
      } else {
        card.classList.remove("is-centered");
        card.style.left = `${Math.max(12, Math.min(vw - cw - 12, cLeft))}px`;
        card.style.top = `${Math.max(12, Math.min(vh - ch - 12, cTop))}px`;
        card.style.transform = "none";
      }
    }

    nextTutorialStep() {
      if (!this._tutorialActive) return;
      const total = this._getTutorialSteps().length;
      if (this._tutorialStepIdx + 1 >= total) {
        this.finishTutorial("completed");
        return;
      }
      this._tutorialStepIdx++;
      console.log(`[Tutorial] avanzar -> paso ${this._tutorialStepIdx + 1}/${total}`);
      this._renderTutorialStep();
    }

    prevTutorialStep() {
      if (!this._tutorialActive || this._tutorialStepIdx <= 0) return;
      this._tutorialStepIdx--;
      console.log(`[Tutorial] retroceder -> paso ${this._tutorialStepIdx + 1}`);
      this._renderTutorialStep();
    }

    skipTutorial() {
      console.log(`[Tutorial] salto solicitado en paso ${(this._tutorialStepIdx || 0) + 1}`);
      this.finishTutorial("skipped");
    }

    finishTutorial(reason = "completed") {
      this._stopTutorialLoreVideo();
      this._clearTutorialHighlights();
      const overlay = document.getElementById("tutorial-overlay");
      const spotlight = document.getElementById("tutorial-spotlight");
      if (overlay) {
        overlay.style.display = "none";
        overlay.classList.remove("has-spotlight");
      }
      if (spotlight) spotlight.style.display = "none";
      const card = document.getElementById("tutorial-card");
      if (card) {
        card.classList.remove("is-prologue");
        card.classList.remove("is-wide");
        card.classList.remove("is-video");
      }
      this._tutorialActive = false;
      this._startTutorialAfterLogin = false;
      this._tutorialPreviewMap = null;
      this._tutorialMapPreview = false;
      window.removeEventListener("resize", this._tutorialResizeBound);
      this.hideMapOverlay();
      if (this.meta) {
        this.meta.tutorialCompleted = true;
        if (this.currentSession) this._saveMeta();
      }
      if (this.currentSession) {
        this._switchScreen("screen-hub");
        renderHub(this);
      }
      console.log(`[Tutorial] fin (${reason})`);
      this._refreshKbFocus();
    }

    _isSandboxAllowed() {
      if (!this.currentSession) return false;
      const key = String(this.currentSession.key || this.currentSession.username || "").trim().toLowerCase();
      return key === "hugo";
    }

    _syncSandboxAccess() {
      const allowed = this._isSandboxAllowed();
      const sbBar = document.getElementById("sandbox-bar");
      const sbBtn = document.getElementById("opt-sandbox-btn");
      if (!allowed && sbBar && sbBar.classList.contains("open")) {
        sbBar.classList.remove("open");
        applyFixedStageScale();
      }
      if (sbBtn) {
        sbBtn.style.display = allowed ? "" : "none";
        const isOpen = !!(sbBar && sbBar.classList.contains("open"));
        sbBtn.textContent = isOpen ? "⚙ SANDBOX: ON" : "⚙ SANDBOX";
      }
    }

    openOptionsMenu() {
      if (!this.currentSession) return;
      this._optionsOpen = true;
      this._optionsKbIdx = 0;
      const overlay = document.getElementById("options-overlay");
      if (!overlay) return;

      const unlockedCount = Object.keys(this.meta.unlocked || {}).length;
      const optUser = document.getElementById("opt-username");
      const optFloor = document.getElementById("opt-max-floor");
      const optSouls = document.getElementById("opt-souls");
      const optPacks = document.getElementById("opt-packs");
      const topPack = document.getElementById("top-pack-count");
      const optLogoutUser = document.getElementById("opt-logout-user");
      const optGoTitle = document.getElementById("opt-go-title-btn");
      const optOpenHub = document.getElementById("opt-open-hub-btn");
      const optOpenTcg = document.getElementById("opt-open-tcg-btn");
      if (optUser) optUser.textContent = this.currentSession.username;
      if (optLogoutUser) optLogoutUser.textContent = this.currentSession.username;
      if (optFloor) optFloor.textContent = String(this.meta.maxFloor || 1);
      if (optSouls) optSouls.textContent = `${unlockedCount} / ${this.pokedex.length}`;
      if (optPacks) optPacks.textContent = String(this.meta.packs || 0);
      if (topPack) topPack.textContent = String(this.meta.packs || 0);

      const onTitle = !!document.getElementById("screen-title")?.classList.contains("active");
      const onHub = !!document.getElementById("screen-hub")?.classList.contains("active");
      const onTcg = !!document.getElementById("screen-tcg")?.classList.contains("active");
      if (optGoTitle) optGoTitle.disabled = onTitle;
      if (optOpenHub) optOpenHub.disabled = onHub;
      if (optOpenTcg) optOpenTcg.disabled = onTcg;

      this.cancelLogout();
      this._syncSoundUI();
      this._syncCombatPrefsUI();
      this._syncSandboxAccess();
      overlay.style.display = "flex";
      this._refreshKbFocus();
    }

    closeOptionsMenu() {
      this._optionsOpen = false;
      const overlay = document.getElementById("options-overlay");
      if (overlay) overlay.style.display = "none";
      this.cancelLogout();
      this._refreshKbFocus();
    }

    toggleOptionsMenu() {
      if (!this.currentSession) return;
      if (this._optionsOpen) this.closeOptionsMenu();
      else this.openOptionsMenu();
    }

    setMusicVolume(pct) {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      this.musicVolumePct = clamped;
      const valEl = document.getElementById("opt-music-vol-val");
      if (valEl) valEl.textContent = `${clamped}%`;
      if (window.MENU_MUSIC) {
        window.MENU_MUSIC.setVolume((clamped / 100) * 0.5);
      }
      if (ns.Auth) ns.Auth.savePrefs({ musicVolumePct: clamped });
    }

    setSfxVolume(pct) {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      this.sfxVolumePct = clamped;
      const valEl = document.getElementById("opt-sfx-vol-val");
      if (valEl) valEl.textContent = `${clamped}%`;
      if (window.SFX_PLAYER) {
        window.SFX_PLAYER.setVolume(clamped / 100);
      }
      if (ns.Auth) ns.Auth.savePrefs({ sfxVolumePct: clamped });
    }

    requestLogout() {
      const box = document.getElementById("opt-logout-confirm");
      const warn = document.getElementById("opt-logout-warn");
      const btn = document.getElementById("opt-logout-btn");
      if (box) box.style.display = "flex";
      if (warn) warn.style.display = this.run ? "block" : "none";
      if (btn) btn.style.display = "none";
      this._optionsKbIdx = 0;
      this._refreshKbFocus();
    }

    cancelLogout() {
      const box = document.getElementById("opt-logout-confirm");
      const btn = document.getElementById("opt-logout-btn");
      if (box) box.style.display = "none";
      if (btn) btn.style.display = "";
    }

    confirmLogout() {
      if (this.currentSession) this._saveMeta();
      if (ns.Auth) ns.Auth.logout();
      this._optionsOpen = false;
      const optEl = document.getElementById("options-overlay");
      if (optEl) optEl.style.display = "none";
      this.cancelLogout();

      // Cerrar cualquier overlay abierto de la partida
      ["party-screen-overlay", "party-action-menu", "pokemon-summary-overlay", "arena-overlay", "map-overlay", "oob-bag-overlay", "move-learn-overlay", "combat-log-drawer", "tutorial-overlay", "story-overlay", "ending-overlay"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
      });
      this._stopTutorialLoreVideo();
      this._clearTutorialHighlights();
      this._tutorialActive = false;
      this._tutorialPreviewMap = null;
      this._tutorialMapPreview = false;
      this._storyOpen = false;
      this._endingOpen = false;
      this._startTutorialAfterLogin = false;
      window.removeEventListener("resize", this._tutorialResizeBound);
      this._summaryState = null;
      this._partyActionTarget = null;
      this._partyForced = false;
      this._activeItemPick = null;
      this._mapOpen = false;
      this._mapPeekOnly = false;
      this._oobBagOpen = false;
      this._consoleSubmenu = "main";
      this._pendingMoveLearns = [];
      this._moveLearnState = null;
      this._combatLogDrawerOpen = false;

      this._clearEvolutionState();
      setItemsSuppressed(false);
      this.phases.clear();
      this.run = null;
      this.currentSession = null;
      this.selectedTeamIds = [];

      document.getElementById("sandbox-bar")?.classList.remove("open");
      this._syncSandboxAccess();
      applyFixedStageScale();

      const badge = document.getElementById("top-user-badge");
      if (badge) {
        badge.textContent = "";
        badge.style.display = "none";
      }

      document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
      if (window.syncTitleVideo) window.syncTitleVideo("screen-auth");
      this._refreshTopBar();
      this._showAuthScreen("login");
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
      const topPack = document.getElementById("top-pack-count");
      if (topPack) topPack.textContent = String(this.meta.packs || 0);
      const menuPack = document.getElementById("menu-pack-badge");
      if (menuPack) menuPack.textContent = String(this.meta.packs || 0);
      const statsPill = document.getElementById("title-stats-pill");
      if (statsPill) {
        const floorSuffix = (this.meta.endlessUnlocked || this.meta.maxFloor > 300) ? " ♾" : " / 300";
        statsPill.innerHTML = `PISO MÁXIMO: ${this.meta.maxFloor}${floorSuffix}<br />ALMAS: ${unlockedCount} / ${this.pokedex.length}<br />SOBRES TCG: ${this.meta.packs}`;
      }
      const luck = getLuckInfo(this.selectedTeamIds.map(id => ({ shinyTier: this.meta.unlocked[getBaseId(id)]?.shinyTier || 0 })));
      const luckBadge = document.getElementById("top-luck-badge");
      if (luckBadge) {
        luckBadge.textContent = `SUERTE: ${luck.rank} (${luck.points})`;
        const upPct = Math.round((luck.upgradeChance || 0) * 100);
        const discPct = Math.round((luck.shopDiscount || 0) * 100);
        const shinyPct = Math.min(10, 3 + luck.points * 0.4).toFixed(1);
        luckBadge.title = `Suerte Shiny ${luck.rank} (${luck.points} pts): ${upPct}% mejora de rareza · -${discPct}% tienda · ${shinyPct}% salvaje shiny`;
      }
      document.getElementById("btn-continue").disabled = !this.run;
    }

    _playSfx(name, opts = {}) {
      if (!this.soundEnabled) return;
      if (window.SFX_PLAYER && typeof window.SFX_PLAYER.play === "function") {
        window.SFX_PLAYER.play(name, opts);
      } else {
        this._beep(opts.fallbackFreq || 520, 0.06);
      }
    }

    _syncAmbientBackdrop(mode, biome = null, floorNum = 0) {
      const el = document.getElementById("abyss-ambient-bg");
      if (!el) return;
      el.classList.remove("mode-title", "mode-tcg", "mode-battle");
      if (mode === "title") {
        el.classList.add("mode-title");
        el.style.setProperty("--ambient-sky", "#25134f");
        el.style.setProperty("--ambient-ground", "#0a0616");
        el.style.setProperty("--ambient-img", 'url("assets/portada.jpg")');
      } else if (mode === "tcg") {
        el.classList.add("mode-tcg");
        el.style.setProperty("--ambient-sky", "#122940");
        el.style.setProperty("--ambient-ground", "#090716");
        el.style.setProperty("--ambient-img", 'url("assets/tcg_altar_bg.png")');
      } else if (mode === "battle") {
        el.classList.add("mode-battle");
        let sky = (biome && biome.sky) || "#1b1136";
        let ground = (biome && biome.ground) || "#0a0616";
        let imgUrl = 'url("assets/portada.jpg")';
        const bossCycle = (floorNum > 0 && floorNum % 100 === 0) ? ((((floorNum / 100) - 1) % 3) + 1) : 0;
        if (bossCycle === 1) {
          sky = "#3b0a18"; ground = "#14040a"; imgUrl = 'url("assets/boss_yveltal.png")';
        } else if (bossCycle === 2) {
          sky = "#1f1244"; ground = "#2d1a08"; imgUrl = 'url("assets/boss_necrozma.png")';
        } else if (bossCycle === 3) {
          sky = "#2a0e38"; ground = "#0c0716"; imgUrl = 'url("assets/boss_antiarceus.png")';
        }
        el.style.setProperty("--ambient-sky", sky);
        el.style.setProperty("--ambient-ground", ground);
        el.style.setProperty("--ambient-img", imgUrl);
      } else {
        el.classList.add("mode-title");
        el.style.setProperty("--ambient-sky", "#1c103b");
        el.style.setProperty("--ambient-ground", "#0a0616");
        el.style.setProperty("--ambient-img", 'url("assets/portada.jpg")');
      }
    }

    _setArenaOverlayMode(modeClass = "") {
      const ov = document.getElementById("arena-overlay");
      if (!ov) return;
      ov.classList.remove("mode-shop", "mode-doors", "mode-post-biome", "mode-camp", "mode-shrine", "mode-rewards", "mode-pact", "mode-chest", "mode-special");
      if (modeClass) ov.classList.add(modeClass);
      const hideHud = ["mode-shop", "mode-doors", "mode-post-biome", "mode-camp", "mode-shrine", "mode-pact", "mode-chest", "mode-special"].includes(modeClass);
      const tl = document.querySelector(".run-hud-tl");
      const tr = document.getElementById("run-hud-tr");
      if (tl) tl.style.display = hideHud ? "none" : "";
      if (tr) tr.style.display = hideHud ? "none" : "";
      if (hideHud) {
        const ep = document.getElementById("enemy-plate");
        const pp = document.getElementById("player-plate");
        if (ep) ep.style.display = "none";
        if (pp) pp.style.display = "none";
      }
    }

    _switchScreen(screenId) {
      document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
      document.getElementById(screenId).classList.add("active");
      if (screenId === "screen-title") this._syncAmbientBackdrop("title");
      else if (screenId === "screen-tcg") this._syncAmbientBackdrop("tcg");
      else if (screenId === "screen-run") this._syncAmbientBackdrop("battle", this.run?.biome, this.run?.floor || 0);
      else this._syncAmbientBackdrop("hub");
      if (window.MENU_MUSIC) window.MENU_MUSIC.syncScreen(screenId);
      if (window.syncTitleVideo) window.syncTitleVideo(screenId);
    }

    _clearEvolutionState() {
      if (this._evoState) {
        clearTimeout(this._evoState.timer);
        clearInterval(this._evoState.swapTimer);
        this._evoState = null;
      }
      this._evoChecking = false;
      this._moveLearnState = null;
      this._pendingMoveLearns = [];
      const el = document.getElementById("evolution-overlay");
      if (el) el.style.display = "none";
      const ml = document.getElementById("move-learn-overlay");
      if (ml) ml.style.display = "none";
    }

    hideMapOverlay() {
      const mapEl = document.getElementById("map-overlay");
      if (mapEl) mapEl.style.display = "none";
      const bagEl = document.getElementById("oob-bag-overlay");
      if (bagEl) bagEl.style.display = "none";
      this._mapOpen = false;
      this._mapPeekOnly = false;
      this._oobBagOpen = false;
    }

    _hideNarrativeOverlays() {
      const storyEl = document.getElementById("story-overlay");
      if (storyEl) storyEl.style.display = "none";
      const endEl = document.getElementById("ending-overlay");
      if (endEl) endEl.style.display = "none";
      this._storyOpen = false;
      this._endingOpen = false;
    }

    goTitle() {
      if (!this.currentSession) return;
      this.hideMapOverlay();
      this._hideNarrativeOverlays();
      setItemsSuppressed(false);
      this._clearEvolutionState();
      this._playSfx("ding", { volume: 0.42 });
      this._switchScreen("screen-title");
      this.renderer.renderTitle(document.getElementById("title-canvas"));
    }

    openHub() {
      if (!this.currentSession) return;
      this.hideMapOverlay();
      this._hideNarrativeOverlays();
      setItemsSuppressed(false);
      this._clearEvolutionState();
      this._playSfx("ding", { volume: 0.42 });
      this._switchScreen("screen-hub");
      renderHub(this);
    }

    openTcg() {
      if (!this.currentSession) return;
      this.hideMapOverlay();
      this._hideNarrativeOverlays();
      setItemsSuppressed(false);
      this._clearEvolutionState();
      this._playSfx("ding", { volume: 0.42 });
      this._switchScreen("screen-tcg");
      renderTcgScreen(this);
    }

    toggleSound() {
      this.soundEnabled = !this.soundEnabled;
      this._syncSoundUI();
      if (ns.Auth) ns.Auth.savePrefs({ soundEnabled: this.soundEnabled });
      if (window.MENU_MUSIC) window.MENU_MUSIC.syncMute();
      this._updateBootAudioHint();
    }

    toggleSandbox() {
      if (!this.currentSession || !this._isSandboxAllowed()) return;
      document.getElementById("sandbox-bar").classList.toggle("open");
      this._syncSandboxAccess();
      applyFixedStageScale();
    }

    // HUB ACTIONS
    _reconcileUnlockedBaseIds() {
      const pendingIds = Object.keys(this.meta.unlocked || {})
        .map(Number)
        .filter(n => Number.isFinite(n) && n > 0 && !STARTER_IDS.includes(n) && !hasCachedBaseId(n));
      if (!pendingIds.length) return;
      Promise.allSettled(pendingIds.map(id => resolveBaseId(id))).then(() => {
        if (!this.meta || !this.meta.unlocked) return;
        const { unlocked, dexSeen, migrated } = this._unifyUnlockedMap(this.meta.unlocked, this.meta.dexSeen);
        if (migrated) {
          this.meta.unlocked = unlocked;
          this.meta.dexSeen = dexSeen;
          this.selectedTeamIds = this.selectedTeamIds
            .map(id => getBaseId(id))
            .filter((id, i, arr) => arr.indexOf(id) === i && !!this.meta.unlocked[id] && isBaseSpeciesSync(id));
          if (!this._isSpeciesCaught(this.selectedHubId)) {
            this.selectedHubId = this.selectedTeamIds[0] || Number(Object.keys(this.meta.unlocked)[0]) || 1;
          }
          this._saveMeta();
          if (document.getElementById("screen-hub")?.classList.contains("active")) {
            renderHub(this);
          }
        }
      }).catch(() => {});
    }

    setHubMode(mode) {
      const next = mode === "pokedex" ? "pokedex" : "almas";
      if (this.hubMode === next) return;
      this.hubMode = next;
      if (next === "almas" && this.hubFilter === "unlocked") {
        this.hubFilter = "all";
        document.querySelectorAll(".filter-tab").forEach(b => b.classList.toggle("active", b.dataset.filter === "all"));
      }
      if (next === "almas") {
        const curBase = getBaseId(this.selectedHubId);
        if (!isBaseSpeciesSync(this.selectedHubId) || !this.meta.unlocked[this.selectedHubId]) {
          if (this.meta.unlocked[curBase] && isBaseSpeciesSync(curBase)) {
            this.selectedHubId = curBase;
          } else {
            const firstUnlocked = this.pokedex.find(p => isBaseSpeciesSync(p) && this.meta.unlocked[p.id]);
            this.selectedHubId = this.selectedTeamIds[0] || (firstUnlocked && firstUnlocked.id) || 1;
          }
        }
      }
      this._playSfx("ding", { volume: 0.38 });
      renderHub(this);
    }

    renderSoulGrid() {
      renderHub(this);
    }

    toggleStartMove(baseId, moveName) {
      const bid = Number(baseId);
      const u = this.meta.unlocked[bid];
      if (!u || !moveName) return;
      const mv = getMoveByName(moveName);
      if (!mv) return;
      const baseSp = this.pokedex.find(p => p.id === bid) || SEED_POKEMON.find(p => p.id === bid) || { id: bid, types: ["Normal"] };
      const specList = getSpecialMoves(baseSp);
      const unlockedSpec = Array.isArray(u.unlockedSpecialMoves)
        ? u.unlockedSpecialMoves
        : (u.eggUnlocked ? [specList[0]] : []);
      const { allowedNames } = getEligibleStartMoves(baseSp, unlockedSpec);
      if (!allowedNames.has(moveName)) return;

      u.selectedStartMoves = Array.isArray(u.selectedStartMoves)
        ? Array.from(new Set(u.selectedStartMoves.filter(name => allowedNames.has(name)))).slice(0, 4)
        : [];
      const idx = u.selectedStartMoves.indexOf(moveName);
      if (idx !== -1) {
        u.selectedStartMoves.splice(idx, 1);
      } else if (u.selectedStartMoves.length < 4) {
        u.selectedStartMoves.push(moveName);
      } else {
        this._beep(220, 0.06);
        return;
      }
      this._playSfx("ding", { volume: 0.35 });
      this._saveMeta();
      renderHub(this);
    }

    setHubFilter(f) {
      this.hubFilter = f;
      document.querySelectorAll(".filter-tab").forEach(b => b.classList.toggle("active", b.dataset.filter === f));
      renderHub(this);
    }

    setMobileHubTab(tab) {
      const next = tab === "grimorio" ? "grimorio" : "almas";
      const hub = document.getElementById("screen-hub");
      if (hub) hub.classList.toggle("mob-tab-grimorio", next === "grimorio");
      document.querySelectorAll(".mobile-hub-tab").forEach(b => {
        b.classList.toggle("active", b.dataset.mobTab === next);
      });
      this._playSfx("ding", { volume: 0.35 });
    }

    selectHubSpecies(id) {
      this._playSfx("ding", { volume: 0.42 });
      const wasSelected = this.selectedHubId === id;
      this.selectedHubId = id;
      renderHub(this);
      if (wasSelected && window.innerWidth <= 900 && window.innerHeight > window.innerWidth) {
        this.setMobileHubTab("grimorio");
      }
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
      this.openNatureSelector();
    }

    openNatureSelector() {
      if (!this._isSpeciesCaught(this.selectedHubId)) return;
      const baseId = getBaseId(this.selectedHubId);
      const u = this.meta.unlocked[baseId];
      if (!u) return;
      const sp = this.pokedex.find(p => p.id === baseId) || SEED_POKEMON.find(p => p.id === baseId) || { name: `#${baseId}` };
      const curNat = u.nature || "Firme";
      const unlockedSet = new Set([curNat, ...(Array.isArray(u.unlockedNatures) ? u.unlockedNatures : [])]);
      u.unlockedNatures = Array.from(unlockedSet);

      let el = document.getElementById("nature-selector-overlay");
      if (!el) {
        el = document.createElement("div");
        el.id = "nature-selector-overlay";
        el.className = "nature-selector-overlay";
        el.addEventListener("click", (ev) => {
          if (ev.target === el) this.closeNatureSelector();
        });
        (document.getElementById("app") || document.body).appendChild(el);
      }
      const unlockedList = NATURES.filter(n => unlockedSet.has(n.name));
      const lockedList = NATURES.filter(n => !unlockedSet.has(n.name));
      const renderBtn = (n, isUnlocked) => {
        const active = n.name === curNat;
        return `<button type="button" class="nature-opt-btn ${active ? "is-active" : ""} ${isUnlocked ? "" : "is-locked"}" ${isUnlocked ? `onclick="game.selectUnlockedNature(${baseId}, '${n.name}')"` : "disabled"} title="${isUnlocked ? formatNaturePlain(n.name) : `Bloqueada · Desbloquéala con Menta ${n.name}`}">` +
          `<span class="nat-opt-name">${isUnlocked ? (active ? "✔ " : "") : "🔒 "}${n.name}</span>` +
          `<span class="nat-opt-stats">${n.up && n.down ? `<span class="nat-up">+${STAT_SHORT_LABELS[n.up]}</span> <span class="nat-down">-${STAT_SHORT_LABELS[n.down]}</span>` : `<span class="nat-neutral">Neutra</span>`}</span>` +
          `</button>`;
      };
      el.style.display = "flex";
      el.innerHTML = `
        <div class="nature-selector-modal">
          <div class="nature-modal-head">
            <span>NATURALEZAS DE ${String(sp.name || "").toUpperCase()} (${unlockedList.length}/${NATURES.length})</span>
            <button type="button" class="px-btn sm" onclick="game.closeNatureSelector()">✕</button>
          </div>
          <div class="nature-section-label">Desbloqueadas</div>
          <div class="nature-grid">${unlockedList.map(n => renderBtn(n, true)).join("")}</div>
          <div class="nature-section-label">Bloqueadas (usa una Menta en una run para desbloquear)</div>
          <div class="nature-grid">${lockedList.map(n => renderBtn(n, false)).join("")}</div>
        </div>`;
    }

    selectUnlockedNature(baseId, natureName) {
      const bid = Number(baseId);
      const u = this.meta.unlocked[bid];
      if (!u) return;
      const curNat = u.nature || "Firme";
      const unlockedSet = new Set([curNat, ...(Array.isArray(u.unlockedNatures) ? u.unlockedNatures : [])]);
      if (!unlockedSet.has(natureName)) return;
      u.nature = natureName;
      u.unlockedNatures = Array.from(unlockedSet);
      this._playSfx("ding", { volume: 0.38 });
      this._saveMeta();
      this.closeNatureSelector();
      renderHub(this);
    }

    closeNatureSelector() {
      const el = document.getElementById("nature-selector-overlay");
      if (el) el.style.display = "none";
      this._refreshKbFocus();
    }

    buyMastery(kind) {
      if (!this._isSpeciesCaught(this.selectedHubId)) return;
      const baseId = getBaseId(this.selectedHubId);
      const u = this.meta.unlocked[baseId];
      if (!u) return;
      const baseSp = this.pokedex.find(p => p.id === baseId) || SEED_POKEMON.find(p => p.id === baseId);
      if (kind === "passive" && !u.passiveUnlocked && u.candies >= 5) {
        u.candies -= 5; u.passiveUnlocked = true;
      } else if (kind === "egg" && u.candies >= 4) {
        const list = getSpecialMoves(baseSp);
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
        if (getEffectiveCost(baseSp, u) > 1) {
          u.candies -= 6; u.costReduced = Math.min(2, (u.costReduced || 0) + 1);
        }
      }
      this._playSfx("stat_up", { volume: 0.78 });
      this._saveMeta();
      renderHub(this);
    }

    toggleSelectedInTeam() {
      const id = this.selectedHubId;
      if (!isBaseSpeciesSync(id) || !this.meta.unlocked[id]) return;
      const idx = this.selectedTeamIds.indexOf(id);
      if (idx !== -1) {
        this.selectedTeamIds.splice(idx, 1);
      } else if (this.selectedTeamIds.length < 6) {
        const sp = this.pokedex.find(p => p.id === id);
        const u = this.meta.unlocked[id];
        const cost = getEffectiveCost(sp, u);
        const used = this.selectedTeamIds.reduce((acc, tid) => {
          const tsp = this.pokedex.find(p => p.id === tid);
          const tu = this.meta.unlocked[getBaseId(tid)];
          return acc + getEffectiveCost(tsp, tu);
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
      const pool = this.pokedex.filter(p => isBaseSpeciesSync(p) && this.meta.unlocked[p.id]);
      for (const sp of pool) {
        const u = this.meta.unlocked[sp.id];
        const c = getEffectiveCost(sp, u);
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
      this._playSfx("item_major", { volume: 0.85, duckBgm: 0.30, duckMs: 2600 });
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
      if (isShiny) {
        this._playSfx("shiny", { volume: 1.0, duckBgm: 0.14, duckMs: 4200 });
        const follow = (rarity === "epica" || rarity === "fullart") ? "caught" : "item_major";
        setTimeout(() => {
          this._playSfx(follow, { volume: 0.92, duckBgm: 0.14, duckMs: 3600 });
        }, 420);
        return;
      }
      if (rarity === "fullart") {
        this._playSfx("caught", { volume: 0.95, duckBgm: 0.14, duckMs: 3900 });
      } else if (rarity === "epica") {
        this._playSfx("item_major", { volume: 0.90, duckBgm: 0.22, duckMs: 2800 });
      } else if (rarity === "especial") {
        this._playSfx("item_found", { volume: 0.82, duckBgm: 0.42, duckMs: 1800 });
      } else {
        this._playSfx("ding", { volume: 0.65, rate: 1.05 });
      }
    }

    // TCG PACK OPENING (1 carta por sobre, cortar deslizando, carta real TCGdex, 4 mov. especiales 1 a 1)
    setTcgTab(tab) {
      this.tcgTab = tab;
      this._playSfx("ding", { volume: 0.42 });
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
      this._playSfx("ding", { volume: 0.42 });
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

      // Empezar a precargar imagen real de TCGdex en paralelo según la rareza asignada
      this._fetchTcgdexImage(card.species, card.rarity).then(url => {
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

    _classifyTcgdexCard(detail) {
      if (!detail || typeof detail !== "object") return { tier: "normal", rank: 0, exact: false };
      const r = String(detail.rarity || "").trim().toLowerCase();
      const v = detail.variants || {};

      // Orden de mayor a menor rareza para evitar colisiones (ej. "shiny ultra rare" -> fullart)
      if (
        r.includes("special illustration rare") ||
        r.includes("illustration rare") ||
        r.includes("hyper rare") ||
        r.includes("secret rare") ||
        r.includes("full art") ||
        r.includes("shiny ultra rare") ||
        r.includes("crown")
      ) {
        return { tier: "fullart", rank: 3, exact: true };
      }
      if (
        r.includes("ultra rare") ||
        r.includes("double rare") ||
        r.includes("rare holo ex") ||
        r.includes("ace spec") ||
        r.includes("shiny") ||
        /\b(vmax|vstar|gx|ex|v)\b/.test(r)
      ) {
        return { tier: "epica", rank: 2, exact: true };
      }
      if (r.includes("common") || r.includes("uncommon")) {
        return { tier: "normal", rank: 0, exact: true };
      }
      if (r.includes("rare") || r.includes("holo") || r.includes("reverse")) {
        return { tier: "especial", rank: 1, exact: true };
      }
      // Si falta rarity o no es estándar, apoyarse en variants
      if (v.normal === true && !v.holo) {
        return { tier: "normal", rank: 0, exact: true };
      }
      if (v.holo === true || v.reverse === true) {
        return { tier: "especial", rank: 1, exact: true };
      }
      return { tier: "normal", rank: 0, exact: false };
    }

    async _fetchTcgdexImage(species, rarity = "normal") {
      if (!species) return null;
      const rar = ["normal", "especial", "epica", "fullart"].includes(rarity) ? rarity : "normal";
      const rankMap = { normal: 0, especial: 1, epica: 2, fullart: 3 };
      const targetRank = rankMap[rar];
      const key = `${species.id}_${rar}`;
      if (this._tcgdexCache[key] !== undefined) return this._tcgdexCache[key];

      const cleanName = encodeURIComponent(species.name.replace(/\s*\(.*\)/, "").trim());
      for (const lang of ["es", "en"]) {
        try {
          const res = await fetch(`https://api.tcgdex.net/v2/${lang}/cards?name=${cleanName}`);
          if (!res.ok) continue;
          const list = await res.json();
          if (!Array.isArray(list)) continue;
          const withImg = list.filter(c => c && c.image && c.id);
          if (!withImg.length) continue;

          // Muestrear aleatoriamente hasta 10 candidatos y consultar su rarity/variants real
          const shuffled = [...withImg].sort(() => Math.random() - 0.5);
          const sample = shuffled.slice(0, Math.min(shuffled.length, 10));
          const settled = await Promise.allSettled(
            sample.map(brief =>
              fetch(`https://api.tcgdex.net/v2/${lang}/cards/${encodeURIComponent(brief.id)}`)
                .then(r => (r.ok ? r.json() : null))
                .then(detail => (detail ? { brief, detail, cls: this._classifyTcgdexCard(detail) } : null))
            )
          );

          const detailed = settled
            .filter(s => s.status === "fulfilled" && s.value && s.value.brief?.image)
            .map(s => s.value);

          let chosenBrief = null;
          if (detailed.length) {
            const exactMatches = detailed.filter(d => d.cls.rank === targetRank && d.cls.exact);
            if (exactMatches.length) {
              chosenBrief = exactMatches[Math.floor(Math.random() * exactMatches.length)].brief;
            } else {
              const sameRank = detailed.filter(d => d.cls.rank === targetRank);
              if (sameRank.length) {
                chosenBrief = sameRank[Math.floor(Math.random() * sameRank.length)].brief;
              } else {
                // Ningún candidato coincide exacto: elegir el más cercano por rango de rareza
                const minDist = Math.min(...detailed.map(d => Math.abs(d.cls.rank - targetRank)));
                const closest = detailed.filter(d => Math.abs(d.cls.rank - targetRank) === minDist);
                chosenBrief = closest[Math.floor(Math.random() * closest.length)].brief;
              }
            }
          } else {
            chosenBrief = sample[Math.floor(Math.random() * sample.length)];
          }

          if (chosenBrief && chosenBrief.image) {
            const imgBase = String(chosenBrief.image);
            const url = /\.(webp|png|jpe?g)$/i.test(imgBase) ? imgBase : `${imgBase}/high.webp`;
            this._tcgdexCache[key] = url;
            return url;
          }
        } catch (_) {}
      }
      this._tcgdexCache[key] = null;
      return null;
    }

    async _generateOneTcgCard(packType = "basico") {
      // Pesos por franja de coste según sobre (todos los sobres pueden sacar costes 7+)
      const ODDS = {
        basico:  { costWeights: { normal: 0.48, especial: 0.37, epica: 0.12, fullart: 0.03 }, shiny: 0.008, move: 0.22, passive: 0.06, cMin: 2, cMax: 4 },
        elite:   { costWeights: { normal: 0.18, especial: 0.42, epica: 0.30, fullart: 0.10 }, shiny: 0.020, move: 0.38, passive: 0.14, cMin: 4, cMax: 7 },
        maestro: { costWeights: { normal: 0.06, especial: 0.22, epica: 0.44, fullart: 0.28 }, shiny: 0.045, move: 0.58, passive: 0.28, cMin: 6, cMax: 10 }
      };
      const cfg = ODDS[packType] || ODDS.basico;
      const rollIv = () => Math.floor(Math.random() * 32);

      const getCostTier = (costVal) => {
        const c = Number(costVal) || 1;
        if (c >= 7) return "fullart";
        if (c >= 5) return "epica";
        if (c >= 3) return "especial";
        return "normal";
      };

      // 1) Elegir primero el Pokémon base (incluye legendarios/míticos de fase única) según los pesos de coste del sobre
      let basePool = this.pokedex.filter(p => isBaseSpeciesSync(p));
      if (!basePool.length) basePool = this.pokedex.filter(p => p.stage === 1);
      if (!basePool.length) basePool = [...this.pokedex];

      const buckets = {
        normal: basePool.filter(p => getCostTier(p.cost) === "normal"),
        especial: basePool.filter(p => getCostTier(p.cost) === "especial"),
        epica: basePool.filter(p => getCostTier(p.cost) === "epica"),
        fullart: basePool.filter(p => getCostTier(p.cost) === "fullart")
      };

      const availTiers = Object.keys(buckets).filter(t => buckets[t].length > 0);
      let pool = basePool;
      if (availTiers.length) {
        const totalW = availTiers.reduce((acc, t) => acc + (cfg.costWeights[t] || 0), 0);
        let roll = Math.random() * (totalW > 0 ? totalW : availTiers.length);
        let pickedTier = availTiers[availTiers.length - 1];
        for (const t of availTiers) {
          roll -= totalW > 0 ? (cfg.costWeights[t] || 0) : 1;
          if (roll <= 0) { pickedTier = t; break; }
        }
        pool = buckets[pickedTier];
      }

      let sp = pool[Math.floor(Math.random() * pool.length)] || this.pokedex[0];
      for (let tries = 0; tries < 6; tries++) {
        const trySp = pool[Math.floor(Math.random() * pool.length)] || sp;
        if (await isBaseSpecies(trySp)) { sp = trySp; break; }
      }

      // 2) Asignar rarity directamente según sp.cost
      const rarity = getCostTier(sp.cost);

      const shinyTier = Math.random() < cfg.shiny ? (rarity === "fullart" ? 2 : 1) : 0;
      const ivs = { hp: rollIv(), atk: rollIv(), def: rollIv(), spa: rollIv(), spd: rollIv(), spe: rollIv() };
      const baseId = await resolveBaseId(sp.id);
      const baseSp = this.pokedex.find(p => p.id === baseId) || sp;
      this._markDexSeen(sp.id);
      this._markDexSeen(baseId);
      const specialList = getSpecialMoves(baseSp);
      const rewards = [];
      const candiesGain = cfg.cMin + Math.floor(Math.random() * (cfg.cMax - cfg.cMin + 1));

      const existing = this.meta.unlocked[baseId];
      let finalIvs = { ...ivs };

      if (!existing) {
        const unlockedSpecialMoves = [];
        if (Math.random() < cfg.move) unlockedSpecialMoves.push(specialList[0]);
        const passiveUnlocked = Math.random() < cfg.passive || rarity === "fullart";
        this.meta.unlocked[baseId] = {
          catches: 1,
          candies: candiesGain,
          shinyTier,
          nature: NATURES[Math.floor(Math.random() * NATURES.length)].name,
          passiveUnlocked,
          eggUnlocked: unlockedSpecialMoves.length > 0,
          unlockedSpecialMoves,
          selectedStartMoves: [],
          costReduced: 0,
          cleared300: false,
          ivs: finalIvs
        };
        rewards.push({ text: "★ ESPECIE DESBLOQUEADA", cls: "rw-new" });
        if (unlockedSpecialMoves.length) {
          rewards.push({ text: `MOV. ESP: ${unlockedSpecialMoves[0]} (1/4)`, cls: "rw-move" });
        }
        if (passiveUnlocked) {
          rewards.push({ text: `PASIVA: ${baseSp.passive || sp.passive || "Activa"}`, cls: "rw-passive" });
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
        this._playSfx("stat_up", { rate: 1.35, volume: 0.28 });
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
    _getRunMods() {
      return {
        pacts: (this.run && Array.isArray(this.run.pacts)) ? this.run.pacts : [],
        curses: (this.run && Array.isArray(this.run.curses)) ? this.run.curses : []
      };
    }

    _recomputeMonStats(mon, preserveHpDelta = true) {
      if (!mon) return;
      const prevMax = mon.maxHp || 1;
      const relics = this.run ? (this.run.relics || []) : [];
      const st = computeStats(mon, mon.level, mon.ivs, mon.nature, mon.shinyTier, relics, mon.evs, this._getRunMods());
      mon.stats = st;
      mon.maxHp = st.maxHp;
      if (mon.hp > 0) {
        if (preserveHpDelta && st.maxHp > prevMax) {
          mon.hp = Math.min(mon.maxHp, mon.hp + (st.maxHp - prevMax));
        } else {
          mon.hp = Math.min(mon.maxHp, mon.hp);
        }
      }
    }

    _pickEnemyHeldItems(isMajorBoss, isBoss, isTrainer, types = []) {
      const held = [];
      const typeMap = {
        Normal: "silk_scarf", Fuego: "charcoal", Agua: "mystic_water", Planta: "miracle_seed",
        Eléctrico: "magnet", Hielo: "never_melt_ice", Lucha: "black_belt", Veneno: "poison_barb",
        Tierra: "soft_sand", Volador: "sharp_beak", Psíquico: "twisted_spoon", Bicho: "silver_powder",
        Roca: "hard_stone", Fantasma: "spell_tag", Dragón: "dragon_fang", Siniestro: "black_glasses",
        Acero: "metal_coat", Hada: "fairy_feather"
      };
      const primaryBooster = typeMap[types[0]] || "sitrus_berry";
      if (isMajorBoss) {
        held.push(Math.random() < 0.5 ? "leftovers" : "sitrus_berry");
        held.push(primaryBooster);
      } else if (isBoss) {
        held.push(Math.random() < 0.45 ? primaryBooster : (Math.random() < 0.5 ? "sitrus_berry" : "lum_berry"));
      } else if (isTrainer && Math.random() < 0.35) {
        const pool = ["sitrus_berry", "lum_berry", primaryBooster, "muscle_band", "wise_glasses"];
        held.push(pool[Math.floor(Math.random() * pool.length)]);
      }
      return held;
    }

    _createBattler(species, level, isEnemy = false, overrides = {}) {
      const baseId = getBaseId(species.id);
      const u = !isEnemy ? this.meta.unlocked[baseId] : null;
      const shinyTier = overrides.shinyTier !== undefined ? overrides.shinyTier : (u?.shinyTier || 0);
      const nature = u?.nature || NATURES[Math.floor(Math.random() * NATURES.length)].name;
      const ivs = u?.ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 };
      const relics = this.run ? this.run.relics : [];
      const evs = overrides.evs || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
      const stats = computeStats(species, level, ivs, nature, shinyTier, isEnemy ? [] : relics, evs, isEnemy ? null : this._getRunMods());
      const maxHp = Math.floor(stats.maxHp * (overrides.hpMult || 1));

      const baseSp = (this.pokedex && this.pokedex.find(p => p.id === baseId))
        || SEED_POKEMON.find(p => p.id === baseId)
        || species;
      const unlockedSpecials = (!isEnemy && u)
        ? (Array.isArray(u.unlockedSpecialMoves) && u.unlockedSpecialMoves.length
            ? [...u.unlockedSpecialMoves]
            : (u.eggUnlocked && (baseSp.eggMove || species.eggMove) ? [baseSp.eggMove || species.eggMove] : []))
        : [];
      const eligibleStartNames = (!isEnemy && u)
        ? getEligibleStartMoves(baseSp, unlockedSpecials).allowedNames
        : null;
      const validStartMoves = (!isEnemy && u && Array.isArray(u.selectedStartMoves))
        ? Array.from(new Set(u.selectedStartMoves.filter(name => eligibleStartNames.has(name)))).slice(0, 4)
        : [];
      const chosenStartMoves = validStartMoves
        .map(name => getMoveByName(name))
        .filter(Boolean)
        .map(mv => ({ ...mv, pp: mv.maxPp }));
      const initialMoves = chosenStartMoves.length > 0
        ? chosenStartMoves
        : buildDefaultMoves(overrides.types || species.types, level, unlockedSpecials.length ? unlockedSpecials : null, species);
      const monTypes = overrides.types || [...species.types];
      const isMajorBoss = !!(overrides.isMajorBoss || (isEnemy && overrides.isBoss && this.run && [100, 200, 300].includes(this.run.floor)));
      const enemyHeld = Array.isArray(overrides.heldItems)
        ? [...overrides.heldItems]
        : (isEnemy ? this._pickEnemyHeldItems(isMajorBoss, !!overrides.isBoss, !!overrides.isTrainer, monTypes) : []);
      const mon = {
        uid: Math.random().toString(36).slice(2, 9),
        id: species.id,
        baseId,
        name: overrides.name || species.name,
        types: monTypes,
        bst: species.bst,
        baseStats: species.baseStats ? { ...species.baseStats } : undefined,
        catchRate: Number.isFinite(overrides.catchRate) ? overrides.catchRate : (Number.isFinite(species.catchRate) ? species.catchRate : undefined),
        stage: species.stage || 1,
        ability: species.ability || "Instinto Abisal",
        passive: species.passive || "Espíritu Firme",
        passiveUnlocked: !isEnemy && !!(u && u.passiveUnlocked),
        eggMove: species.eggMove || null,
        unlockedSpecialMoves: unlockedSpecials,
        evolvesTo: species.evolvesTo || null,
        evolveLevel: typeof species.evolveLevel === "number" ? species.evolveLevel : null,
        evolveTrigger: species.evolveTrigger || null,
        evolveItem: species.evolveItem || null,
        evolveBranches: species.evolveBranches || null,
        _canItemEvolve: species.evolveTrigger === "use-item" || species.evolveTrigger === "trade",
        _evoCheckPending: false,
        _evoCancelledAtLevel: null,
        _evoChainDepth: 0,
        _tempShinyBonus: 0,
        _lastMoveName: null,
        _metronomeStreak: 0,
        level,
        shinyTier,
        nature,
        ivs,
        evs,
        stats: { ...stats, maxHp },
        maxHp,
        hp: maxHp,
        xp: 0,
        nextXp: getXpForNextLevel(level),
        status: null,
        sleepTurns: 0,
        toxCounter: 0,
        focusEnergy: false,
        stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0 },
        heldItems: enemyHeld,
        moves: initialMoves,
        isBoss: !!overrides.isBoss,
        isTrainer: !!overrides.isTrainer,
        bossSegments: overrides.bossSegments || 1,
        bossAura: overrides.bossAura || null,
        bossPhase: overrides.bossPhase || null,
        phaseTurnCounter: overrides.phaseTurnCounter || 0,
        _phaseCycleLen: overrides._phaseCycleLen || 3,
        eclipseUnlocked: !!overrides.eclipseUnlocked,
        desperationMode: !!overrides.desperationMode,
        _triggeredShields: overrides._triggeredShields || {},
        customSprite: overrides.customSprite || null,
        firstTurnActive: true
      };

      if (!isEnemy && (!mon.evolvesTo || (mon._canItemEvolve && !mon.evolveItem))) {
        getEvolutionInfo(species).then(info => {
          if (info && info.evolvesTo && mon.id === species.id) {
            mon.evolvesTo = info.evolvesTo;
            mon.evolveLevel = info.minLevel;
            mon.evolveTrigger = info.trigger || "level-up";
            mon.evolveItem = info.itemName || null;
            mon.evolveBranches = Array.isArray(info.branches) ? info.branches : (info.itemName ? [{ evolvesTo: info.evolvesTo, trigger: info.trigger || "use-item", itemName: info.itemName }] : null);
            mon._canItemEvolve = info.trigger === "use-item" || info.trigger === "trade";
          }
        }).catch(() => {});
      }

      return mon;
    }

    startNewRun(modeOverride = null) {
      if (this.selectedTeamIds.length === 0) return;
      this.phases.clear();
      this._clearEvolutionState();
      this._hideNarrativeOverlays();
      const endlessAllowed = !!(this.meta && this.meta.endlessUnlocked === true);
      const requestedMode = modeOverride || this.selectedRunMode || "story";
      const runMode = (requestedMode === "endless" && endlessAllowed) ? "endless" : "story";
      const startBiome = BIOMES[0];
      const actMap = generateActMap(1);
      this.run = {
        mode: runMode,
        shownActIntros: {},
        floor: 1,
        act: 1,
        actMap,
        money: 650,
        biome: startBiome,
        relics: [],
        pacts: [],
        curses: [],
        stackLimitBonuses: {},
        nextCampNoRest: false,
        inMapSpecial: false,
        inMapSpecialBattle: false,
        battleTurn: 1,
        preCombat: false,
        currentTrainer: null,
        biomeModifier: null,
        bag: {
          pokeball: 5, greatball: 0, ultraball: 0, rogueball: 0, masterball: 0,
          netball: 0, diveball: 0, nestball: 0, repeatball: 0,
          timerball: 0, duskball: 0, quickball: 0, healball: 0,
          potion: 3, superpotion: 0, hyperpotion: 0, maxpotion: 0,
          ether: 1, elixir: 0, revive: 0, maxrevive: 0, fullheal: 1,
          x_attack: 0, x_defense: 0, x_speed: 0
        },
        bagPotionCharges: 2,
        bagPotionMax: 2,
        rewardRerollCount: 0,
        campActionsLeft: 1,
        shopStock: null,
        shopFloor: -1,
        shopRestockCount: 0,
        team: [],
        activeIdx: 0,
        enemyParty: [],
        enemyIdx: 0,
        invertTypes: false,
        lastShopFloor: -10,
        inPostBiomeSpecial: false,
        combatLog: []
      };
      this._combatLogDrawerOpen = false;
      const logDr = document.getElementById("combat-log-drawer");
      if (logDr) logDr.style.display = "none";
      this.run.team = this.selectedTeamIds.map(id => {
        const sp = this.pokedex.find(p => p.id === id) || this.pokedex[0];
        return this._createBattler(sp, 5, false);
      });
      this._switchScreen("screen-run");
      this._refreshTopBar();
      this.openActMap(false);
    }

    continueRun() {
      if (!this.run) return;
      setItemsSuppressed((this.run.bossEffects?.itemsSuppressedTurns || 0) > 0);
      this._switchScreen("screen-run");
    }

    _resetBossEffects() {
      setItemsSuppressed(false);
      if (!this.run) return;
      this.run.invertTypes = false;
      this.run.bossEffects = {
        destructionMarkTurns: 0,
        yveltalTurnCounter: 0,
        bossWeather: null,
        invertTurns: 0,
        itemsSuppressedTurns: 0
      };
    }

    _getActiveWeather() {
      return (this.run && this.run.bossEffects && this.run.bossEffects.bossWeather)
        || this.run?.biomeModifier?.weather
        || this.run?.biome?.weather
        || null;
    }

    _getPlayerHealMult() {
      if (!this.run) return 1.0;
      const marked = (this.run.bossEffects?.destructionMarkTurns || 0) > 0;
      return marked ? 0.5 : 1.0;
    }

    _handleBossShieldBreaks(boss, prevSegs, nextSegs, player, extraNotes = []) {
      if (!boss || !boss.bossSegments || boss.bossSegments <= 1 || nextSegs >= prevSegs) return;
      if (!boss._triggeredShields) boss._triggeredShields = {};
      if (!this.run.bossEffects) this._resetBossEffects();
      const be = this.run.bossEffects;
      const aura = boss.bossAura;
      const flashCol = aura === "dark_aura" ? "#dc2626"
        : aura === "prism_barrier" ? (boss.bossPhase === "eclipse" ? "#a855f7" : "#facc15")
        : "#e879f9";
      if (this.renderer && typeof this.renderer.triggerShieldBreakFx === "function") {
        this.renderer.triggerShieldBreakFx(flashCol, aura === "inverse_reflex");
      }
      this._playSfx("stat_down", { volume: 0.80, rate: 0.78 });

      for (let seg = prevSegs; seg > nextSegs; seg--) {
        if (boss._triggeredShields[seg]) continue;
        boss._triggeredShields[seg] = true;

        if (aura === "dark_aura") {
          be.destructionMarkTurns = 2;
          const msg = seg === 2
            ? "¡Marca de Destrucción! Curación reducida 2 turnos y Ala Mortífera +20%."
            : "¡Marca de Destrucción! Tu curación queda reducida durante 2 turnos.";
          extraNotes.push(msg);
          this._logBattle(msg, "boss");
        } else if (aura === "prism_barrier") {
          const half = Math.floor(boss.bossSegments / 2);
          if (!boss.eclipseUnlocked && nextSegs <= half) {
            boss.eclipseUnlocked = true;
            boss.bossPhase = "eclipse";
            boss.phaseTurnCounter = 0;
            boss._phaseCycleLen = 2 + Math.floor(Math.random() * 2);
            const msg = "¡La luz de Necrozma se apaga... entra en Eclipse!";
            extraNotes.push(msg);
            this._logBattle(msg, "boss");
          }
        } else if (aura === "inverse_reflex") {
          if (seg === 6) {
            const weathers = [
              { id: "sun", label: "Sol intenso" },
              { id: "rain", label: "Lluvia intensa" },
              { id: "sand", label: "Tormenta de Arena" },
              { id: "hail", label: "Granizo" }
            ];
            const pick = weathers[Math.floor(Math.random() * weathers.length)];
            be.bossWeather = pick.id;
            const msg = `¡Ruptura de Realidad! Anti-Arceus invoca ${pick.label}.`;
            extraNotes.push(msg);
            this._logBattle(msg, "boss");
          } else if (seg === 5) {
            this.run.invertTypes = true;
            be.invertTurns = 3;
            const msg = "¡Ruptura de Realidad! ¡La tabla de tipos se invierte 3 turnos!";
            extraNotes.push(msg);
            this._logBattle(msg, "boss");
          } else if (seg === 4) {
            be.itemsSuppressedTurns = 3;
            setItemsSuppressed(true);
            const msg = "¡Ruptura de Realidad! ¡Objetos equipados suprimidos 3 turnos!";
            extraNotes.push(msg);
            this._logBattle(msg, "boss");
          } else if (seg === 3) {
            const copied = [];
            if (player && player.stages) {
              Object.entries(player.stages).forEach(([k, v]) => {
                if (v > 0) {
                  boss.stages[k] = Math.min(6, Math.max(boss.stages[k] || 0, v));
                  copied.push(`${k.toUpperCase()} +${v}`);
                }
              });
            }
            const msg = copied.length
              ? `¡Ruptura de Realidad! Anti-Arceus copió tus subidas (${copied.join(", ")}).`
              : "¡Ruptura de Realidad! Anti-Arceus intenta copiar tus subidas, pero no tienes mejoras.";
            extraNotes.push(msg);
            this._logBattle(msg, "boss");
          } else if (seg === 2) {
            boss.desperationMode = true;
            const msg = "¡Ruptura de Realidad! Anti-Arceus desata su desesperación (+20% Sentencia, +20% daño recibido).";
            extraNotes.push(msg);
            this._logBattle(msg, "boss");
          }
        }
      }
    }

    _enterFloor(floorNum, mode = "wild") {
      this.run.floor = floorNum;
      if (floorNum > this.meta.maxFloor) {
        this.meta.maxFloor = floorNum;
        this._saveMeta();
      }
      this.sceneMode = "battle";
      this.run.roomType = mode;
      this._resetBossEffects();
      this.run.battleTurn = 1;
      this.run.preCombat = true;
      this.run.currentTrainer = null;
      this.hideMapOverlay();
      document.getElementById("arena-overlay").style.display = "none";
      this._setArenaOverlayMode("");

      // Resetear etapas de combate y racha de Metrónomo al entrar a sala (PS/PP se mantienen)
      this.run.team.forEach(m => {
        m.stages = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0 };
        m.focusEnergy = false;
        m.toxCounter = 0;
        m.firstTurnActive = true;
        m._lastMoveName = null;
        m._metronomeStreak = 0;
        if (m.hp > 0 && this.run.relics.includes("pacto_abismo")) {
          m.hp = Math.max(1, m.hp - Math.floor(m.maxHp * 0.15));
        }
      });

      const prof = getFloorLevelProfile(floorNum);
      const bMod = this.run.biomeModifier || null;
      const lvlBonus = Number(bMod?.levelBonus) || 0;
      const lvl = prof.wildLevel + lvlBonus;
      const extraShield = (this.run.curses || []).includes("vacio") ? 1 : 0;

      const resolveAceSpecies = (ids, fallbackType = null) => {
        if (Array.isArray(ids) && ids.length) {
          const found = ids.map(id => this.pokedex.find(p => p.id === id)).filter(Boolean);
          if (found.length) return found[Math.floor(Math.random() * found.length)];
        }
        if (fallbackType) {
          const byType = this.pokedex.filter(p => (p.types || []).includes(fallbackType) && p.stage >= 2);
          if (byType.length) return byType[Math.floor(Math.random() * byType.length)];
        }
        return this._pickBiomeSpecies(floorNum, 2);
      };

      const pickByType = (ty, minStage = 1) => {
        const pool = this.pokedex.filter(p => (p.types || []).includes(ty) && (p.stage || 1) >= minStage && (p.cost || 3) <= (floorNum < 40 ? 5 : 8));
        if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
        return this._pickBiomeSpecies(floorNum, minStage);
      };

      const isMilestone100 = floorNum > 0 && floorNum % 100 === 0 && !this.run.inMapSpecialBattle;
      const milestoneCycle = isMilestone100 ? ((((floorNum / 100) - 1) % 3) + 1) : 0;
      const extraCycles = floorNum > 300 ? Math.floor((floorNum - 1) / 300) : 0;
      const scaledBossLevel = (baseLvl) => floorNum <= 300
        ? baseLvl + lvlBonus
        : Math.max(100, prof.wildLevel + 6 + Math.floor((floorNum - 300) / 50)) + lvlBonus;

      if (milestoneCycle === 1) {
        this.run.biome = BIOMES.find(b => b.id === "abismo") || this.run.biome;
        const yv = this.pokedex.find(p => p.id === 717) || this.pokedex[0];
        const escortPoolIds = [198, 228, 629, 261, 41, 215];
        let escortCandidates = escortPoolIds.map(id => this.pokedex.find(p => p.id === id)).filter(Boolean);
        if (escortCandidates.length < 2) {
          const fallback = this.pokedex.filter(p => p.id !== 717 && (p.types || []).some(t => t === "Siniestro" || t === "Volador") && (p.stage || 1) === 1);
          escortCandidates = [...escortCandidates, ...fallback];
        }
        const chosenEscorts = [];
        for (let i = 0; i < 2; i++) {
          const pool = escortCandidates.filter(c => !chosenEscorts.some(ch => ch.id === c.id));
          const sp = (pool.length ? pool : escortCandidates)[Math.floor(Math.random() * (pool.length ? pool.length : escortCandidates.length))] || this.pokedex[0];
          chosenEscorts.push(sp);
        }
        const yvLvl = scaledBossLevel(prof.majorBossLevels[100]);
        const minionLvl = Math.max(15, Math.round(yvLvl * 0.72));
        const escorts = chosenEscorts.map(sp => this._createBattler(sp, minionLvl, true, {
          isTrainer: true,
          hpMult: 0.75 + extraCycles * 0.15
        }));
        const yveltalBoss = this._createBattler(yv, yvLvl, true, {
          name: "Yveltal Abisal",
          types: ["Siniestro", "Volador"],
          isBoss: true,
          isMajorBoss: true,
          isTrainer: true,
          hpMult: 2.0 + extraCycles * 0.35,
          bossSegments: 4 + Math.min(2, extraCycles),
          bossAura: "dark_aura",
          _triggeredShields: {}
        });
        this.run.enemyParty = [...escorts, yveltalBoss];
      } else if (milestoneCycle === 2) {
        this.run.biome = BIOMES.find(b => b.id === "espacio") || this.run.biome;
        const nec = this.pokedex.find(p => p.id === 800) || this.pokedex[0];
        this.run.enemyParty = [this._createBattler(nec, scaledBossLevel(prof.majorBossLevels[200]), true, {
          name: "Ultra-Necrozma Eclipse",
          types: ["Psíquico", "Dragón"],
          isBoss: true,
          isMajorBoss: true,
          isTrainer: true,
          hpMult: 2.3 + extraCycles * 0.35,
          bossSegments: 5 + Math.min(2, extraCycles),
          bossAura: "prism_barrier",
          bossPhase: "light",
          phaseTurnCounter: 0,
          _phaseCycleLen: 3,
          eclipseUnlocked: false,
          _triggeredShields: {}
        })];
      } else if (milestoneCycle === 3) {
        this.run.biome = BIOMES.find(b => b.id === "nucleo_cristalino") || this.run.biome;
        const arc = this.pokedex.find(p => p.id === 493) || this.pokedex[0];
        this.run.enemyParty = [this._createBattler(arc, scaledBossLevel(prof.majorBossLevels[300]), true, {
          name: "Anti-Arceus",
          types: ["Siniestro", "Fantasma"],
          isBoss: true,
          isMajorBoss: true,
          isTrainer: true,
          hpMult: 2.7 + extraCycles * 0.35,
          bossSegments: 6 + Math.min(2, extraCycles),
          bossAura: "inverse_reflex",
          customSprite: "assets/sprite_antiarceus.png",
          desperationMode: false,
          _triggeredShields: {}
        })];
      } else if (mode === "rival" || (Array.isArray(RIVAL_FLOORS) && RIVAL_FLOORS.includes(floorNum))) {
        const trainer = pickTrainerForBiome("rival", this.run.biome);
        this.run.currentTrainer = trainer;
        this.run.roomType = "trainer";
        const count = floorNum >= 120 ? 5 : floorNum >= 50 ? 4 : 3;
        const party = [];
        for (let i = 0; i < count; i++) {
          const isAce = i === count - 1;
          const sp = isAce ? resolveAceSpecies(trainer.aceIds) : this._pickBiomeSpecies(floorNum, floorNum >= 30 ? 2 : 1);
          const monLvl = (isAce ? prof.trainerAceLevel : prof.trainerLeadLevel) + lvlBonus;
          party.push(this._createBattler(sp, monLvl, true, {
            isTrainer: true,
            isBoss: isAce,
            bossSegments: isAce ? 2 + extraShield : 0,
            heldItems: this._pickEnemyHeldItems(floorNum, isAce)
          }));
        }
        this.run.enemyParty = party;
      } else if (mode === "elite") {
        const trainer = pickTrainerForBiome("elite", this.run.biome);
        this.run.currentTrainer = trainer;
        const count = floorNum >= 100 ? 5 : 4;
        const party = [];
        const usedIds = new Set();
        for (let i = 0; i < count; i++) {
          const isAce = i === count - 1;
          let sp = null;
          if (Array.isArray(trainer.aceIds)) {
            const avail = trainer.aceIds.map(id => this.pokedex.find(p => p.id === id)).filter(p => p && !usedIds.has(p.id));
            if (avail.length) sp = avail[Math.floor(Math.random() * avail.length)];
          }
          if (!sp) sp = this._pickBiomeSpecies(floorNum, 2);
          usedIds.add(sp.id);
          const monLvl = (isAce ? prof.anomalyLevel : Math.max(prof.trainerAceLevel, prof.guardianLevel - 1)) + lvlBonus;
          party.push(this._createBattler(sp, monLvl, true, {
            isTrainer: true,
            isBoss: isAce,
            hpMult: isAce ? 1.55 : 1.15,
            bossSegments: isAce ? 2 + extraShield : 0,
            heldItems: this._pickEnemyHeldItems(floorNum, true)
          }));
        }
        this.run.enemyParty = party;
      } else if (mode === "anomaly") {
        this.run.invertTypes = false;
        const sp = this.pokedex[Math.floor(Math.random() * this.pokedex.length)];
        this.run.enemyParty = [this._createBattler(sp, prof.anomalyLevel + lvlBonus, true, { name: "Anomalía MissingNo. 0x00", isBoss: true, isTrainer: true, hpMult: 1.8, bossSegments: 3 })];
      } else if (mode === "shiny_room") {
        const sp = this._pickBiomeSpecies(floorNum);
        const shinyTier = Math.random() < 0.25 ? 2 : 1;
        this.run.enemyParty = [this._createBattler(sp, lvl, true, { shinyTier })];
      } else if (mode === "leader" || (floorNum % 10 === 0 && !this.run.inMapSpecialBattle)) {
        const trainer = pickTrainerForBiome("leader", this.run.biome);
        this.run.currentTrainer = trainer;
        const count = floorNum >= 50 ? 4 : 3;
        const pType = trainer.type || (this.run.biome?.types?.[0]) || "Normal";
        const party = [];
        const usedIds = new Set();
        for (let i = 0; i < count; i++) {
          const isAce = i === count - 1;
          let sp = isAce
            ? resolveAceSpecies(trainer.aceIds, pType)
            : pickByType(pType, floorNum >= 40 ? 2 : 1);
          if (usedIds.has(sp.id)) sp = this._pickBiomeSpecies(floorNum, isAce ? 2 : 1);
          usedIds.add(sp.id);
          const monLvl = (isAce ? prof.guardianLevel : prof.trainerAceLevel) + lvlBonus;
          party.push(this._createBattler(sp, monLvl, true, {
            isTrainer: true,
            isBoss: isAce,
            hpMult: isAce ? (floorNum < 50 ? 1.4 : 1.65) : 1.0,
            bossSegments: isAce ? (floorNum < 50 ? 2 : 3) + extraShield : 0,
            heldItems: this._pickEnemyHeldItems(floorNum, isAce)
          }));
        }
        this.run.enemyParty = party;
      } else if (mode === "trainer") {
        const trainer = pickTrainerForBiome("regular", this.run.biome);
        this.run.currentTrainer = trainer;
        const party = [];
        for (let i = 0; i < prof.trainerPartySize; i++) {
          const sp = this._pickBiomeSpecies(floorNum, i === prof.trainerPartySize - 1 && floorNum >= 30 ? 2 : 1);
          const monLvl = (i === prof.trainerPartySize - 1 ? prof.trainerAceLevel : prof.trainerLeadLevel) + lvlBonus;
          party.push(this._createBattler(sp, monLvl, true, { isTrainer: true }));
        }
        this.run.enemyParty = party;
      } else {
        const sp = this._pickBiomeSpecies(floorNum);
        const luck = getLuckInfo(this.run.team);
        const shinyMult = Number(bMod?.shinyMult) || 1;
        const shinyRate = Math.min(0.25, (0.03 + (luck.points || 0) * 0.004) * shinyMult);
        const shinyTier = Math.random() < shinyRate ? (Math.random() < 0.15 ? 2 : 1) : 0;
        this.run.enemyParty = [this._createBattler(sp, lvl, true, { shinyTier })];
      }

      this.run.enemyIdx = 0;
      if (!this.run.team[this.run.activeIdx] || this.run.team[this.run.activeIdx].hp <= 0) {
        const firstAlive = this.run.team.findIndex(m => m.hp > 0);
        if (firstAlive !== -1) this.run.activeIdx = firstAlive;
      }
      const enemy = this.run.enemyParty[0];
      const player = this._getActivePlayer();
      const trainer = this.run.currentTrainer;

      this._syncAmbientBackdrop("battle", this.run.biome, floorNum);
      if (window.MENU_MUSIC && typeof window.MENU_MUSIC.syncBattleMusic === "function") {
        window.MENU_MUSIC.syncBattleMusic(floorNum);
      }

      if ((floorNum === 1 || floorNum === 101 || floorNum === 201) && this.run.mode !== "endless") {
        const introAct = floorNum === 1 ? 1 : floorNum === 101 ? 2 : 3;
        if (!this.run.shownActIntros) this.run.shownActIntros = {};
        if (!this.run.shownActIntros[introAct] && STORY_DATA.actIntros[introAct]) {
          this.run.shownActIntros[introAct] = true;
          this._logBattle(STORY_DATA.actIntros[introAct], "boss");
        }
      }

      if (trainer) {
        this.renderer.setBattleSprites(player, null, this._getTrainerSpriteOpts(trainer, false));
        updateBattleHUD(this.run, enemy, player, id => this._isSpeciesCaught(id));
        const introMsg = `¡${trainer.name} te desafía! (${this.run.enemyParty.length} Pokémon)`;
        this._setDialog(introMsg, `«${trainer.intro}»`);
        this._logBattle(introMsg, trainer.tier === "elite" || trainer.tier === "leader" || trainer.tier === "rival" ? "boss" : "action");
      } else {
        this.renderer.setBattleSprites(player, enemy);
        updateBattleHUD(this.run, enemy, player, id => this._isSpeciesCaught(id));
        if (enemy && enemy.shinyTier > 0) {
          setTimeout(() => this._playSfx("shiny", { volume: 0.95 }), 220);
        }
        const bossEntryLine = milestoneCycle ? (STORY_DATA.bossLines[milestoneCycle * 100]?.entry || "") : "";
        let introMsg;
        let introSub;
        if (milestoneCycle === 1 && this.run.enemyParty.length > 1) {
          introMsg = `¡Los escoltas abisales de Yveltal bloquean el piso ${floorNum}! (${enemy.name})`;
          introSub = "Derrota a sus 2 escoltas antes de enfrentar a Yveltal Abisal.";
          if (bossEntryLine) this._logBattle(bossEntryLine, "boss");
        } else if (milestoneCycle === 2 && bossEntryLine) {
          introMsg = bossEntryLine;
          introSub = `Piso ${floorNum} · Ultra-Necrozma Eclipse · Armadura Prisma activa`;
        } else if (milestoneCycle === 3 && bossEntryLine) {
          introMsg = bossEntryLine;
          introSub = `Piso ${floorNum} · Anti-Arceus · Trono Inverso · ${enemy.bossSegments} Escudos`;
        } else {
          introMsg = enemy.isBoss
            ? `¡Una presencia oscura bloquea el piso ${floorNum}: ${enemy.name}!`
            : `¡Un ${enemy.name} salvaje apareció en ${this.run.biome.name}!`;
          introSub = mode === "anomaly" ? "⚠ Anomalía activa: Reglas de tipos estándar" : (bMod ? `${bMod.icon} ${bMod.label}: ${bMod.desc}` : `Prepárate antes de combatir con ${player.name}.`);
        }
        this._setDialog(introMsg, introSub);
        this._logBattle(introMsg, (enemy.isBoss || isMilestone100) ? "boss" : "action");
      }
      this._showPreCombatCommands();
    }

    _getTrainerSpriteOpts(trainer, keepTrainer = false) {
      if (!trainer) return undefined;
      return {
        trainerSpriteUrl: getTrainerSpriteUrl(trainer),
        trainerFallbackUrl: getTrainerFallbackSpriteUrl(trainer),
        keepTrainer: !!keepTrainer
      };
    }

    _pickBiomeSpecies(floor, minStage = 1) {
      const maxStage = floor <= 20 ? 1 : floor <= 50 ? 2 : 3;
      const effMinStage = Math.min(minStage, maxStage);
      const maxCost = floor <= 20 ? 3 : floor <= 50 ? 4 : floor <= 100 ? 5 : floor <= 200 ? 7 : 8;
      const bTypes = this.run.biome.types || [];
      let pool = this.pokedex.filter(p =>
        p.stage >= effMinStage &&
        p.stage <= maxStage &&
        p.cost <= maxCost &&
        p.types.some(t => bTypes.includes(t))
      );
      if (pool.length === 0) {
        pool = this.pokedex.filter(p => p.stage <= maxStage && p.cost <= maxCost);
      }
      if (pool.length === 0) pool = this.pokedex.filter(p => p.cost <= 5);
      return pool[Math.floor(Math.random() * pool.length)] || this.pokedex[0];
    }

    _getActivePlayer() {
      return this.run && this.run.team ? this.run.team[this.run.activeIdx] : null;
    }

    _setDialog(main, sub = "") {
      const dt = document.getElementById("dialog-text");
      const len = String(main || "").length;
      dt.textContent = main;
      dt.classList.toggle("is-long", len > 40 && len <= 78);
      dt.classList.toggle("is-xlong", len > 78);
      dt.title = len > 40 ? String(main) : "";
      document.getElementById("dialog-sub").textContent = sub;
    }

    _setConsoleLocked(locked) {
      this._consoleLocked = locked;
      document.querySelectorAll("#console-actions button").forEach(b => { b.disabled = locked; });
    }

    _canCaptureEnemy(enemy) {
      if (!enemy || enemy.isTrainer) return { ok: false, reason: "Combate de entrenador" };
      if (enemy.isBoss && enemy.bossSegments > 1) {
        const lastThreshold = Math.ceil(enemy.maxHp / enemy.bossSegments);
        if (enemy.hp > lastThreshold) {
          return { ok: false, reason: "Rompe escudos (último tramo)" };
        }
      }
      return { ok: true, reason: "" };
    }

    _showPreCombatCommands() {
      const player = this._getActivePlayer();
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      if (player && player.hp <= 0 && this.run.team.some(m => m.hp > 0)) {
        this.openPartyMenu(true, { isPreCombatSwitch: true });
        return;
      }
      this._consoleSubmenu = "precombat";
      this._bagOutOfBattle = true;
      updateBattleHUD(this.run, enemy, player, id => this._isSpeciesCaught(id));
      const box = document.getElementById("console-actions");
      box.className = "console-actions";
      box.innerHTML = `
        <button class="action-btn" onclick="game._lastPreCombatIdx=0; game.startPreCombatBattle()"><div>⚔ LUCHAR</div><div class="move-meta">${this.run.currentTrainer ? "Empezar combate" : "Entrar al turno 1"}</div></button>
        <button class="action-btn" onclick="game._lastPreCombatIdx=1; game.openPreCombatParty()"><div>◉ CAMBIAR POKÉMON</div><div class="move-meta">Cambio libre</div></button>
        <button class="action-btn" onclick="game._lastPreCombatIdx=2; game.openBagMenu('root', true)"><div>🎒 MOCHILA</div><div class="move-meta">Sin gastar turno</div></button>
      `;
      this._consoleKbIdx = Math.max(0, Math.min(2, this._lastPreCombatIdx || 0));
      this._refreshKbFocus();
    }

    openPreCombatParty() {
      if (this._consoleLocked) return;
      this.openPartyMenu(false, { isPreCombatSwitch: true });
    }

    startPreCombatBattle() {
      if (!this.run) return;
      this.run.preCombat = false;
      this._bagOutOfBattle = false;
      const player = this._getActivePlayer();
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      const trainer = this.run.currentTrainer;

      // Habilidades de entrada (Intimidación) ahora que ambos Pokémon están en pista
      if (player && enemy && hasTrait(player, "Intimidación")) {
        enemy.stages.atk = Math.max(-6, (enemy.stages.atk || 0) - 1);
        this._logBattle(`¡Intimidación de ${player.name} bajó el Ataque de ${enemy.name}!`, "status");
      }
      if (player && enemy && hasTrait(enemy, "Intimidación")) {
        player.stages.atk = Math.max(-6, (player.stages.atk || 0) - 1);
        this._logBattle(`¡Intimidación de ${enemy.name} bajó el Ataque de ${player.name}!`, "status");
      }

      this.renderer.setBattleSprites(player, enemy, trainer ? this._getTrainerSpriteOpts(trainer, true) : undefined);
      updateBattleHUD(this.run, enemy, player, id => this._isSpeciesCaught(id));
      if (trainer && enemy) {
        if (enemy.shinyTier > 0) setTimeout(() => this._playSfx("shiny", { volume: 0.95 }), 220);
        const sendMsg = `¡${trainer.name} envía a ${enemy.name}!`;
        this._setDialog(sendMsg, `¿Qué debería hacer ${player.name}?`);
        this._logBattle(sendMsg, "action");
      } else if (player) {
        this._setDialog(`¿Qué debería hacer ${player.name}?`, this.run.biomeModifier ? `${this.run.biomeModifier.icon} ${this.run.biomeModifier.label}` : "");
      }
      this.openMovesMenu();
    }

    _showMainCommands() {
      const player = this._getActivePlayer();
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      if (player && player.hp <= 0 && this.run.team.some(m => m.hp > 0)) {
        this.openPartyMenu(true);
        return;
      }
      this._consoleSubmenu = "main";
      this._bagOutOfBattle = false;
      updateBattleHUD(this.run, enemy, player, id => this._isSpeciesCaught(id));
      const box = document.getElementById("console-actions");
      box.className = "console-actions";
      const cap = this._canCaptureEnemy(enemy);
      box.innerHTML = `
        <button class="action-btn" onclick="game._lastConsoleMainIdx=0; game.openMovesMenu()"><div>⚔ LUCHAR</div><div class="move-meta">Elegir ataque</div></button>
        <button class="action-btn" onclick="game._lastConsoleMainIdx=1; game.openBagMenu('root', false)"><div>🎒 MOCHILA</div><div class="move-meta">Pociones y objetos</div></button>
        <button class="action-btn" onclick="game._lastConsoleMainIdx=2; game.openPartyMenu()"><div>◉ POKÉMON</div><div class="move-meta">Cambiar aliado</div></button>
        <button class="action-btn" onclick="game._lastConsoleMainIdx=3; game.openBallsMenu()" ${enemy?.isTrainer ? "disabled" : ""}><div>◓ CAPTURAR</div><div class="move-meta">${cap.ok ? "Elegir Poké Ball" : cap.reason}</div></button>
      `;
      this._consoleKbIdx = Math.max(0, Math.min(3, this._lastConsoleMainIdx || 0));
      this._refreshKbFocus();
    }

    openMovesMenu() {
      if (this._consoleLocked) return;
      this._consoleSubmenu = "moves";
      const player = this._getActivePlayer();
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      const box = document.getElementById("console-actions");
      box.className = "console-actions";
      renderMoveButtons(box, player, enemy, this.run.invertTypes, moveIdx => {
        this._lastMoveIdx = moveIdx;
        this._queueTurnWithPlayerMove(moveIdx);
      }, () => this._showMainCommands());
      const moveCount = (player && Array.isArray(player.moves)) ? player.moves.length : 0;
      const rawIdx = Math.max(0, this._lastMoveIdx || 0);
      this._consoleKbIdx = moveCount > 0 ? Math.min(rawIdx, moveCount - 1) : 0;
      this._refreshKbFocus();
    }

    _getScaledPotionInfo() {
      const f = this.run ? this.run.floor : 1;
      if (f >= 70) return { key: "maxpotion", name: "Poción Máxima", pct: 1.0 };
      if (f >= 35) return { key: "hyperpotion", name: "Hiperpoción", pct: 0.75 };
      if (f >= 15) return { key: "superpotion", name: "Superpoción", pct: 0.50 };
      return { key: "potion", name: "Poción", pct: 0.25 };
    }

    openBagMenu(tab = "root", outOfBattle = this._bagOutOfBattle) {
      if (this._consoleLocked) return;
      this._bagOutOfBattle = !!outOfBattle;
      this._consoleSubmenu = tab === "root" ? "bag" : "bag_sub";
      const box = document.getElementById("console-actions");
      const bag = this.run.bag || {};
      const pInfo = this._getScaledPotionInfo();
      const charges = this.run.bagPotionCharges ?? 0;
      const maxCharges = this.run.bagPotionMax ?? 2;

      const healKeys = ["potion", "superpotion", "hyperpotion", "maxpotion", "revive", "maxrevive", "fullheal"];
      const battleKeys = outOfBattle ? ["ether", "elixir"] : ["ether", "elixir", "x_attack", "x_defense", "x_speed"];
      const ballKeys = ["pokeball", "greatball", "ultraball", "rogueball", "masterball", "netball", "diveball", "nestball", "repeatball", "timerball", "duskball", "quickball", "healball"];

      const countOf = keys => keys.reduce((acc, k) => acc + (bag[k] || 0), 0);

      if (tab === "root") {
        box.className = "console-actions";
        const healTotal = charges + countOf(healKeys);
        const battleTotal = countOf(battleKeys);
        const ballTotal = countOf(ballKeys);
        const backAction = outOfBattle ? "game._showPreCombatCommands()" : "game._showMainCommands()";
        if (outOfBattle) {
          box.innerHTML = `
            <button class="action-btn" onclick="game._lastBagRootIdx=0; game.openBagMenu('heal', true)"><div>🧪 CURACIÓN</div><div class="move-meta">${healTotal} disp. · Gratis</div></button>
            <button class="action-btn" onclick="game._lastBagRootIdx=1; game.openBagMenu('battle', true)"><div>⚡ PP / RESTAURAR</div><div class="move-meta">${battleTotal} disp. · Gratis</div></button>
            <button class="action-btn" onclick="${backAction}"><div>↩ VOLVER</div><div class="move-meta">Al pre-combate</div></button>
          `;
        } else {
          box.innerHTML = `
            <button class="action-btn" onclick="game._lastBagRootIdx=0; game.openBagMenu('heal', false)"><div>🧪 CURACIÓN</div><div class="move-meta">${healTotal} disp.</div></button>
            <button class="action-btn" onclick="game._lastBagRootIdx=1; game.openBagMenu('battle', false)"><div>⚡ PP / COMBATE</div><div class="move-meta">${battleTotal} disp.</div></button>
            <button class="action-btn" onclick="game._lastBagRootIdx=2; game.openBallsMenu()"><div>◓ POKÉ BALLS</div><div class="move-meta">${ballTotal} disp.</div></button>
            <button class="action-btn" onclick="${backAction}"><div>↩ VOLVER</div></button>
          `;
        }
        this._consoleKbIdx = Math.max(0, this._lastBagRootIdx || 0);
        this._refreshKbFocus();
        return;
      }

      const defs = {
        potion:      { name: "Poción",          meta: "25% PS",       fn: () => this.useBagConsumable("potion", outOfBattle) },
        superpotion: { name: "Superpoción",     meta: "50% PS",       fn: () => this.useBagConsumable("superpotion", outOfBattle) },
        hyperpotion: { name: "Hiperpoción",     meta: "75% PS",       fn: () => this.useBagConsumable("hyperpotion", outOfBattle) },
        maxpotion:   { name: "Poción Máxima",   meta: "100% PS",      fn: () => this.useBagConsumable("maxpotion", outOfBattle) },
        revive:      { name: "Revivir",         meta: "Revive 50%",   fn: () => this.useBagConsumable("revive", outOfBattle) },
        maxrevive:   { name: "Revivir Máx.",    meta: "Revive 100%",  fn: () => this.useBagConsumable("maxrevive", outOfBattle) },
        fullheal:    { name: "Cura Total",      meta: "Cura estado",  fn: () => this.useBagConsumable("fullheal", outOfBattle) },
        ether:       { name: "Éter",            meta: "+10 PP",       fn: () => this.useBagConsumable("ether", outOfBattle) },
        elixir:      { name: "Elixir",          meta: "PP al 100%",   fn: () => this.useBagConsumable("elixir", outOfBattle) },
        x_attack:    { name: "Ataque X",        meta: "+2 Atq/At.E",  fn: () => this.useXItem("x_attack") },
        x_defense:   { name: "Defensa X",       meta: "+2 Def/Df.E",  fn: () => this.useXItem("x_defense") },
        x_speed:     { name: "Velocidad X",     meta: "+2 Vel",       fn: () => this.useXItem("x_speed") }
      };

      const entries = [];
      if (tab === "heal") {
        if (charges > 0) {
          entries.push({ label: pInfo.name, meta: `Frasco ${charges}/${maxCharges}`, fn: () => this.useScaledBagPotion(outOfBattle) });
        }
        healKeys.forEach(k => {
          if ((bag[k] || 0) > 0 && defs[k]) {
            entries.push({ label: `${defs[k].name} x${bag[k]}`, meta: defs[k].meta, fn: defs[k].fn });
          }
        });
      } else if (tab === "battle") {
        battleKeys.forEach(k => {
          if ((bag[k] || 0) > 0 && defs[k]) {
            entries.push({ label: `${defs[k].name} x${bag[k]}`, meta: defs[k].meta, fn: defs[k].fn });
          }
        });
      }

      box.className = "console-actions grid-bag";
      const emptyMsg = entries.length === 0
        ? `<div class="action-btn" style="opacity:0.6; pointer-events:none;"><div>Sin objetos</div><div class="move-meta">Vacío</div></div>`
        : "";
      box.innerHTML = entries.map((e, idx) =>
        `<button class="action-btn" id="bag-act-${idx}"><div>${e.label}</div><div class="move-meta">${e.meta}</div></button>`
      ).join("") + emptyMsg + `<button class="action-btn" onclick="game.openBagMenu('root', ${outOfBattle ? "true" : "false"})"><div>↩ VOLVER</div></button>`;

      entries.forEach((e, idx) => {
        const el = document.getElementById(`bag-act-${idx}`);
        if (el) el.onclick = () => { this._lastBagSubIdx = idx; e.fn(); };
      });
      this._consoleKbIdx = Math.max(0, this._lastBagSubIdx || 0);
      this._refreshKbFocus();
    }

    useBagConsumable(bagKey, outOfBattle = false) {
      if (this._consoleLocked) return;
      if ((this.run.bag[bagKey] || 0) <= 0) {
        this._setDialog("No te quedan unidades de ese objeto.");
        return;
      }
      const map = {
        potion:      { kind: "bag_heal",   bagKey, name: "Poción",         healPct: 0.25 },
        superpotion: { kind: "bag_heal",   bagKey, name: "Superpoción",    healPct: 0.50 },
        hyperpotion: { kind: "bag_heal",   bagKey, name: "Hiperpoción",    healPct: 0.75 },
        maxpotion:   { kind: "bag_heal",   bagKey, name: "Poción Máxima",  healPct: 1.0 },
        revive:      { kind: "bag_revive", bagKey, name: "Revivir",        healPct: 0.50 },
        maxrevive:   { kind: "bag_revive", bagKey, name: "Revivir Máximo", healPct: 1.0 },
        fullheal:    { kind: "bag_status", bagKey, name: "Cura Total" },
        ether:       { kind: "bag_ether",  bagKey, name: "Éter",           ppAmt: 10 },
        elixir:      { kind: "bag_elixir", bagKey, name: "Elixir",         ppAmt: 99 }
      };
      const item = map[bagKey];
      if (!item) return;
      this.openPartyMenu(false, {
        item,
        isBagAction: true,
        outOfBattle: !!outOfBattle,
        onDone: () => outOfBattle ? this.openBagMenu("root", true) : this._showMainCommands(),
        onCancel: () => outOfBattle ? this.openBagMenu("root", true) : this.openBagMenu("root", false)
      });
    }

    useXItem(bagKey) {
      if (this._consoleLocked) return;
      if ((this.run.bag[bagKey] || 0) <= 0) {
        this._setDialog("No te quedan unidades de ese objeto.");
        return;
      }
      const player = this._getActivePlayer();
      if (!player || player.hp <= 0) return;
      const spec = {
        x_attack:  { name: "Ataque X",    stats: ["atk", "spa"], label: "Ataque y At.Esp" },
        x_defense: { name: "Defensa X",   stats: ["def", "spd"], label: "Defensa y Def.Esp" },
        x_speed:   { name: "Velocidad X", stats: ["spe"],        label: "Velocidad" }
      }[bagKey];
      if (!spec) return;

      this.run.bag[bagKey]--;
      this._showMainCommands();
      this._consoleLocked = true;
      this.phases.push({
        name: "PlayerItemPhase",
        start: done => {
          spec.stats.forEach(sk => this._applyStageChange(player, sk, 2));
          this._playSfx("ding", { volume: 0.65 });
          const msg = `¡Usaste ${spec.name} en ${player.name}! Subió mucho su ${spec.label}.`;
          this._setDialog(msg);
          this._logBattle(msg, "item");
          updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
          setTimeout(done, this._delay(900));
        }
      });
      this._queueEnemyResponseOnly();
    }

    openPartyMenu(forced = false, itemMode = null) {
      if (this._consoleLocked && !forced && !itemMode) return;
      const overlay = document.getElementById("party-screen-overlay");
      if (!overlay) return;
      overlay.style.display = "flex";
      const isPreSwitch = !!(itemMode && itemMode.isPreCombatSwitch);
      this._partyPreCombat = isPreSwitch;
      const realItemMode = (itemMode && itemMode.item) ? itemMode : null;
      itemMode = realItemMode;
      this._activeItemPick = realItemMode;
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

        const isReviveMode = itemMode && (itemMode.item.kind === "revive" || itemMode.item.kind === "bag_revive");
        let badgeText = isFainted ? "DEBILITADO" : isActive ? "EN COMBATE" : "";
        if (itemMode) {
          const it = itemMode.item;
          if (isFainted) {
            badgeText = isReviveMode ? "DEBILITADO (REVIVIR)" : "DEBILITADO";
          } else if (it.kind === "held" && it.heldId) {
            const cur = ((m.heldItems) || []).filter(h => h === it.heldId).length;
            const max = getEffectiveMaxStack(it.heldId, this.run);
            badgeText = cur >= max ? `MÁX (${cur}/${max})` : (Number.isFinite(max) ? `${cur}/${max} · ${m.heldItems.length} obj.` : `${m.heldItems.length} obj.`);
          } else if (it.kind === "evolve") {
            const compat = getMonNeededEvoItems(m).some(b => !it.evoItemId || b.evoItemId === it.evoItemId);
            badgeText = compat ? "COMPATIBLE ★" : "NO COMPATIBLE";
          } else if (it.kind === "mint") {
            badgeText = formatNaturePlain(m.nature || "Neutra");
          } else if (m.status) {
            badgeText = `ESTADO: ${m.status.toUpperCase()}`;
          } else if (m.heldItems?.length) {
            badgeText = `${m.heldItems.length} obj.`;
          } else {
            badgeText = "";
          }
        }

        slotsHtml += `
          <div class="hgss-slot ${isFainted ? "fainted" : ""} ${isActive ? "active-slot" : ""}" data-party-idx="${i}" onclick="game.openPartyActionMenu(${i})">
            <div class="hgss-ball-sprite">
              <img class="${getShinyMeta(m.shinyTier).cls}" src="${getSpriteUrl(m.id, getShinyMeta(m.shinyTier).useShinySprite)}" alt="${m.name}" />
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
      const exitLabel = itemMode ? ((itemMode.isBagAction || itemMode.onCancel) ? "VOLVER" : "OMITIR") : "SALIR";
      const storeBtn = (itemMode && !itemMode.isBagAction && itemMode.item.bagKey)
        ? `<button class="hgss-store-btn" onclick="game.storeActiveItemInBag()">🎒 GUARDAR EN MOCHILA</button>`
        : "";
      overlay.innerHTML = `
        <div class="hgss-party-grid">${slotsHtml}</div>
        <div class="hgss-footer">
          <div class="hgss-dialog">${msg}</div>
          ${storeBtn}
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
        const it = itemMode.item;
        const k = it.kind;
        const isRevive = k === "revive" || k === "bag_revive";
        const isHeal = k === "bag_potion" || k === "bag_heal" || k === "heal";
        const isStatus = k === "bag_status" || k === "status";
        const isPp = k === "bag_ether" || k === "bag_elixir" || k === "pp";
        if (k === "evolve") primaryLabel = "EVOLUCIONAR";
        else if (k === "mint") primaryLabel = "USAR MENTA";
        else if (isRevive) primaryLabel = "REVIVIR";
        else if (isHeal) primaryLabel = "CURAR";
        else if (isStatus) primaryLabel = "CURAR ESTADO";
        else if (isPp) primaryLabel = "RESTAURAR PP";
        else primaryLabel = "DAR OBJETO";

        if (isRevive) {
          primaryDisabled = !isFainted;
        } else if (isHeal) {
          primaryDisabled = isFainted || m.hp >= m.maxHp;
        } else if (isStatus) {
          primaryDisabled = isFainted || !m.status;
        } else if (isPp) {
          primaryDisabled = isFainted || !(m.moves || []).some(mv => mv.pp < mv.maxPp);
        } else if (k === "held" && it.heldId) {
          primaryDisabled = isFainted || !canHoldMore(m, it.heldId, this.run);
        } else if (k === "evolve") {
          const compat = getMonNeededEvoItems(m).some(b => !it.evoItemId || b.evoItemId === it.evoItemId);
          primaryDisabled = isFainted || !compat;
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
      } else if (this._partyPreCombat) {
        this._partyPreCombat = false;
        this.switchPlayerPokemon(teamIdx, true, true);
      } else {
        this.switchPlayerPokemon(teamIdx, this._partyForced);
      }
    }

    selectPartyTargetForItem(targetIdx) {
      const ctx = this._activeItemPick;
      if (!ctx) return;
      const target = this.run.team[targetIdx];
      if (!target) return;

      const k = ctx.item.kind;
      const finishBagItem = (fn) => {
        this._activeItemPick = null;
        const overlay = document.getElementById("party-screen-overlay");
        if (overlay) overlay.style.display = "none";
        if (ctx.outOfBattle) {
          fn();
          updateBattleHUD(this.run, this.run.enemyParty?.[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
          if (typeof ctx.onDone === "function") ctx.onDone();
          this._refreshKbFocus();
          return;
        }
        this._consoleLocked = true;
        this.phases.push({
          name: "PlayerItemPhase",
          start: done => {
            fn();
            updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
            setTimeout(done, this._delay(950));
          }
        });
        this._queueEnemyResponseOnly();
      };

      if (k === "bag_potion") {
        if (target.hp <= 0) { this._setDialog(`${target.name} está debilitado y no puede usar una poción.`); return; }
        if (target.hp >= target.maxHp) { this._setDialog(`${target.name} ya tiene todos sus PS.`); return; }
        if ((this.run.bagPotionCharges ?? 0) <= 0) { this._setDialog("No te quedan cargas de poción."); this.closePartyMenu(); return; }
        const pInfo = this._getScaledPotionInfo();
        const keepChance = this.run.relics.includes("frasco_alquimista") ? 0.30 : 0;
        const savedCharge = Math.random() < keepChance;
        if (!savedCharge) this.run.bagPotionCharges--;
        let healMult = this.run.relics.includes("frasco_alquimista") ? 1.5 : 1.0;
        if (this.run.floor === 100) healMult *= 0.75;
        healMult *= this._getPlayerHealMult();
        const amount = Math.max(1, Math.floor(target.maxHp * pInfo.pct * healMult));
        finishBagItem(() => {
          target.hp = Math.min(target.maxHp, target.hp + amount);
          this._playSfx("heal", { volume: 0.80 });
          const msg = `¡Usaste ${pInfo.name} en ${target.name}! Recuperó ${amount} PS (${this.run.bagPotionCharges}/${this.run.bagPotionMax}).`;
          this._setDialog(msg, savedCharge ? "¡Frasco de Alquimista conservó la carga!" : "");
          this._logBattle(msg, "item");
        });
        return;
      }

      if (k === "bag_heal") {
        const bk = ctx.item.bagKey;
        if (target.hp <= 0) { this._setDialog(`${target.name} está debilitado.`); return; }
        if (target.hp >= target.maxHp) { this._setDialog(`${target.name} ya tiene todos sus PS.`); return; }
        if ((this.run.bag[bk] || 0) <= 0) { this._setDialog(`No te quedan unidades de ${ctx.item.name}.`); this.closePartyMenu(); return; }
        const keepChance = this.run.relics.includes("frasco_alquimista") ? 0.30 : 0;
        const saved = Math.random() < keepChance;
        if (!saved) this.run.bag[bk]--;
        let healMult = this.run.relics.includes("frasco_alquimista") ? 1.5 : 1.0;
        if (this.run.floor === 100) healMult *= 0.75;
        healMult *= this._getPlayerHealMult();
        const amount = Math.max(1, Math.floor(target.maxHp * (ctx.item.healPct || 0.25) * healMult));
        finishBagItem(() => {
          target.hp = Math.min(target.maxHp, target.hp + amount);
          this._playSfx("heal", { volume: 0.80 });
          const msg = `¡Usaste ${ctx.item.name} en ${target.name}! Recuperó ${amount} PS (quedan ${this.run.bag[bk]}).`;
          this._setDialog(msg, saved ? "¡Frasco de Alquimista conservó el objeto!" : "");
          this._logBattle(msg, "item");
        });
        return;
      }

      if (k === "bag_revive") {
        const bk = ctx.item.bagKey;
        if (target.hp > 0) { this._setDialog(`${target.name} no está debilitado.`); return; }
        if ((this.run.bag[bk] || 0) <= 0) { this._setDialog(`No te quedan unidades de ${ctx.item.name}.`); this.closePartyMenu(); return; }
        this.run.bag[bk]--;
        const amt = Math.max(1, Math.floor(target.maxHp * (ctx.item.healPct || 0.5)));
        finishBagItem(() => {
          target.hp = amt;
          target.status = null;
          target.sleepTurns = 0;
          this._playSfx("heal", { volume: 0.85 });
          const msg = `¡Usaste ${ctx.item.name} en ${target.name}! Revivió con ${amt} PS (quedan ${this.run.bag[bk]}).`;
          this._setDialog(msg);
          this._logBattle(msg, "item");
        });
        return;
      }

      if (k === "bag_status") {
        const bk = ctx.item.bagKey;
        if (target.hp <= 0) { this._setDialog(`${target.name} está debilitado.`); return; }
        if (!target.status) { this._setDialog(`${target.name} no sufre ningún problema de estado.`); return; }
        if ((this.run.bag[bk] || 0) <= 0) { this._setDialog(`No te quedan unidades de ${ctx.item.name}.`); this.closePartyMenu(); return; }
        this.run.bag[bk]--;
        finishBagItem(() => {
          target.status = null;
          target.sleepTurns = 0;
          this._playSfx("heal", { volume: 0.80 });
          const msg = `¡Usaste ${ctx.item.name} en ${target.name}! Se curó su estado (quedan ${this.run.bag[bk]}).`;
          this._setDialog(msg);
          this._logBattle(msg, "item");
        });
        return;
      }

      if (k === "bag_ether" || k === "bag_elixir") {
        const bk = ctx.item.bagKey || (k === "bag_elixir" ? "elixir" : "ether");
        if (target.hp <= 0) { this._setDialog(`${target.name} está debilitado.`); return; }
        const needsPp = (target.moves || []).some(m => m.pp < m.maxPp);
        if (!needsPp) { this._setDialog(`${target.name} ya tiene todos sus PP al máximo.`); return; }
        if ((this.run.bag[bk] || 0) <= 0) { this._setDialog(`No te quedan unidades de ${ctx.item.name}.`); this.closePartyMenu(); return; }
        const keepChance = this.run.relics.includes("frasco_alquimista") ? 0.30 : 0;
        const saved = Math.random() < keepChance;
        if (!saved) this.run.bag[bk]--;
        const ppAmt = k === "bag_elixir" ? 99 : Math.round((ctx.item.ppAmt || 10) * (this.run.relics.includes("frasco_alquimista") ? 1.5 : 1.0));
        finishBagItem(() => {
          target.moves.forEach(m => { m.pp = Math.min(m.maxPp, m.pp + ppAmt); });
          this._playSfx("heal", { volume: 0.80 });
          const msg = `¡Usaste ${ctx.item.name} en ${target.name}! Sus PP fueron restaurados (quedan ${this.run.bag[bk]}).`;
          this._setDialog(msg, saved ? "¡Frasco de Alquimista conservó el objeto!" : "");
          this._logBattle(msg, "item");
        });
        return;
      }

      this._activeItemPick = null;
      const overlay = document.getElementById("party-screen-overlay");
      if (overlay) overlay.style.display = "none";

      if (k === "evolve") {
        this._playSfx("ding", { volume: 0.48 });
        this._triggerItemEvolution(target, ctx.item, () => {
          if (ctx.onDone) ctx.onDone();
        });
        return;
      }

      this._applyPickedItem(ctx.item, target);
      if (!["status", "heal", "pp", "revive", "candy", "candy_all"].includes(k)) {
        this._playSfx("ding", { volume: 0.42 });
      }
      if (k === "candy") {
        target._evoChainDepth = 0;
        this._runPostLevelProgression(() => {
          if (ctx.onDone) ctx.onDone();
        });
        return;
      }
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
      const natInfo = getNatureInfo(m.nature);
      const statRows = [
        ["hp", "PS", `${Math.max(0, m.hp)} / ${m.maxHp}`, m.maxHp],
        ["atk", "ATQ", stats.atk, stats.atk],
        ["def", "DEF", stats.def, stats.def],
        ["spa", "AT.E", stats.spa, stats.spa],
        ["spd", "DF.E", stats.spd, stats.spd],
        ["spe", "VEL", stats.spe, stats.spe]
      ];
      const TYPE_COLORS = (window.PokeAbyss.Catalog && window.PokeAbyss.Catalog.TYPE_COLORS) || {};
      const typesHtml = (m.types || sp.types || []).map(t =>
        `<span class="type-chip" style="background:${TYPE_COLORS[t] || "#4b5563"}">${t}</span>`
      ).join(" ");

      const heldCounts = {};
      (m.heldItems || []).forEach(h => {
        const key = typeof h === "string" ? h : (h?.heldId || h?.name || "obj");
        heldCounts[key] = (heldCounts[key] || 0) + 1;
      });
      const heldHtml = Object.keys(heldCounts).length
        ? `<div class="summary-held-list">${Object.entries(heldCounts).map(([hid, cnt]) => {
            const info = getHeldItemInfo(hid);
            const title = `${info.name}${cnt > 1 ? ` x${cnt}` : ""}${info.desc ? ` — ${info.desc}` : ""}`.replace(/"/g, "&quot;");
            const img = info.sprite ? `<img src="${info.sprite}" alt="${info.name}" onerror="this.style.display='none'" />` : "";
            const qty = cnt > 1 ? `<span class="summary-held-qty">x${cnt}</span>` : "";
            return `<span class="summary-held-chip" title="${title}">${img}<span>${info.name}</span>${qty}</span>`;
          }).join("")}</div>`
        : "<strong>Ninguno</strong>";

      const statsBody = `
        <div class="summary-stats-grid">
          <div class="summary-info-col">
            <div class="summary-row"><span>Habilidad</span><strong>${m.ability || sp.ability || "—"}</strong></div>
            <div class="summary-row"><span>Pasiva</span><strong>${m.passiveUnlocked ? (m.passive || sp.passive || "Activa") : "Bloqueada"}</strong></div>
            <div class="summary-row"><span>Naturaleza</span><strong>${formatNatureHtml(m.nature || "Neutra")}</strong></div>
            <div class="summary-row"><span>Estado</span><strong>${m.status ? m.status.toUpperCase() : "Saludable"}</strong></div>
            <div class="summary-row summary-row-held"><span>Objetos</span>${heldHtml}</div>
            <div class="summary-row"><span>EXP</span><strong>${m.xp || 0} / ${m.nextXp || 100}</strong></div>
          </div>
          <div class="summary-bars-col">
            ${statRows.map(([k, lbl, val, num]) => {
              const natCls = natInfo && natInfo.up === k ? "nat-up" : (natInfo && natInfo.down === k ? "nat-down" : "");
              return `
              <div class="sum-stat-row">
                <span class="sum-stat-lbl ${natCls}">${lbl}${natCls === "nat-up" ? "▲" : natCls === "nat-down" ? "▼" : ""}</span>
                <div class="sum-stat-track"><div class="sum-stat-fill" style="width:${Math.min(100, Math.round((num / maxStat) * 100))}%"></div></div>
                <span class="sum-stat-val ${natCls}">${val}</span>
              </div>`;
            }).join("")}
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
              <img class="${getShinyMeta(m.shinyTier).cls}" src="${getSpriteUrl(m.id, getShinyMeta(m.shinyTier).useShinySprite)}" alt="${m.name}" />
              <div>
                <div class="summary-mon-name">${m.name.toUpperCase()} ${m.shinyTier > 0 ? `<span class="shiny-tag ${getShinyMeta(m.shinyTier).cls}">${getShinyMeta(m.shinyTier).stars}</span>` : ""} <span class="gold-text">Nv.${m.level}</span></div>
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
        const pick = this._activeItemPick;
        this._activeItemPick = null;
        if (pick.item && pick.item._shopRef) {
          pick.item._shopRef.sold = false;
          const refund = pick.item.price || pick.item._shopRef.finalPrice || pick.item._shopRef.price || 350;
          this.run.money += refund;
          updateBattleHUD(this.run, this.run.enemyParty?.[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
          if (typeof pick.onDone === "function") pick.onDone();
        } else if (typeof pick.onCancel === "function") {
          pick.onCancel();
        } else if (typeof pick.onDone === "function") {
          pick.onDone();
        }
        this._refreshKbFocus();
        return;
      }
      this._partyPreCombat = false;
      if (this.run?.preCombat) this._showPreCombatCommands();
      else this._showMainCommands();
    }

    switchPlayerPokemon(newIdx, freeSwitch = false, preCombatSwitch = false) {
      const chosen = this.run.team[newIdx];
      if (!chosen || chosen.hp <= 0) return;
      const overlay = document.getElementById("party-screen-overlay");
      if (overlay) overlay.style.display = "none";

      const performSwitch = () => {
        const oldPlayer = this.run.team[this.run.activeIdx];
        if (oldPlayer) {
          oldPlayer.toxCounter = 0;
          oldPlayer.focusEnergy = false;
          oldPlayer._lastMoveName = null;
          oldPlayer._metronomeStreak = 0;
        }
        this.run.activeIdx = newIdx;
        const player = this.run.team[this.run.activeIdx];
        player.firstTurnActive = true;
        if (!preCombatSwitch && this.run.relics.includes("pacto_abismo")) {
          player.hp = Math.max(1, player.hp - Math.floor(player.maxHp * 0.15));
        }
        const enemy = this.run.enemyParty[this.run.enemyIdx];
        if (!preCombatSwitch && enemy && hasTrait(player, "Intimidación")) {
          this._applyStageChange(enemy, "atk", -1);
          this._logBattle(`¡Intimidación de ${player.name} bajó el Ataque de ${enemy.name}!`, "status");
        }
        if (preCombatSwitch && this.run.currentTrainer) {
          this.renderer.setBattleSprites(player, null, this._getTrainerSpriteOpts(this.run.currentTrainer, false));
        } else {
          this.renderer.setBattleSprites(player, enemy, this._getTrainerSpriteOpts(this.run.currentTrainer, true));
        }
        updateBattleHUD(this.run, enemy, player, id => this._isSpeciesCaught(id));
        this._setDialog(`¡Adelante, ${player.name}!`);
        this._logBattle(`¡Adelante, ${player.name}!`, "action");
      };

      if (preCombatSwitch) {
        performSwitch();
        this._showPreCombatCommands();
      } else if (freeSwitch) {
        performSwitch();
        this._showMainCommands();
      } else {
        this.phases.push({
          name: "PlayerSwitchPhase",
          start: done => {
            performSwitch();
            setTimeout(done, this._delay(850));
          }
        });
        this._queueEnemyResponseOnly();
      }
    }

    openBallsMenu() {
      if (this._consoleLocked) return;
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      const cap = this._canCaptureEnemy(enemy);
      if (!cap.ok) {
        this._setDialog(`No puedes capturar a ${enemy?.name || "este objetivo"}.`, cap.reason);
        this._logBattle(`Captura bloqueada: ${cap.reason}.`, "minor");
        return;
      }
      this._consoleSubmenu = "balls";
      const box = document.getElementById("console-actions");
      box.className = "console-actions grid-balls";
      const dexCount = Object.keys(this.meta.unlocked || {}).length;
      const capCtx = {
        battleTurn: this.run.battleTurn || 1,
        biome: this.run.biome,
        alreadyCaught: this._isSpeciesCaught(enemy.id)
      };
      const ballDefs = [
        { key: "pokeball",   name: "Poké Ball" },
        { key: "greatball",  name: "Super Ball" },
        { key: "ultraball",  name: "Ultra Ball" },
        { key: "rogueball",  name: "Rogue Ball" },
        { key: "masterball", name: "Master Ball" },
        { key: "nestball",   name: "Nido Ball" },
        { key: "healball",   name: "Sana Ball" },
        { key: "netball",    name: "Malla Ball" },
        { key: "diveball",   name: "Buceo Ball" },
        { key: "repeatball", name: "Acopio Ball" },
        { key: "timerball",  name: "Turno Ball" },
        { key: "duskball",   name: "Ocaso Ball" },
        { key: "quickball",  name: "Veloz Ball" }
      ];
      const avail = ballDefs.filter(b => (this.run.bag[b.key] || 0) > 0);
      if (avail.length === 0) {
        box.innerHTML = `<button class="action-btn" disabled><div>SIN POKÉ BALLS</div><div class="move-meta">Compra en la tienda</div></button>` +
          `<button class="action-btn" onclick="game._showMainCommands()"><div>↩ VOLVER</div></button>`;
        this._setDialog("¡No te quedan Poké Balls en la mochila!");
        this._consoleKbIdx = 0;
        this._refreshKbFocus();
        return;
      }
      box.innerHTML = avail.map((b, idx) => {
        const mult = getBallMultiplier(enemy, b.key, capCtx);
        const multLbl = mult === -1 ? "100%" : `x${Number(mult).toFixed(1)}`;
        const pct = Math.round(getCaptureChance(enemy, b.key, dexCount, capCtx) * 100);
        const qty = this.run.bag[b.key] || 0;
        return `<button class="action-btn" onclick="game._lastBallsIdx=${idx}; game.attemptCapture('${b.key}')"><div>◓ ${b.name} (${qty})</div><div class="move-meta">${multLbl} · ~${pct}%</div></button>`;
      }).join("") + `<button class="action-btn" onclick="game._showMainCommands()"><div>↩ VOLVER</div><div class="move-meta">Cancelar</div></button>`;
      this._setDialog(`Elige una Poké Ball para ${enemy.name}.`, `PS: ${enemy.hp}/${enemy.maxHp}${enemy.status ? " · Estado: " + enemy.status.toUpperCase() : ""} · Turno ${capCtx.battleTurn}`);
      this._consoleKbIdx = Math.max(0, Math.min(avail.length, this._lastBallsIdx || 0));
      this._refreshKbFocus();
    }

    throwDefaultBall() {
      this.openBallsMenu();
    }

    attemptCapture(ballType) {
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      const cap = this._canCaptureEnemy(enemy);
      if (!cap.ok) {
        this._setDialog(`No puedes capturar a ${enemy?.name || "este objetivo"}.`, cap.reason);
        return;
      }
      if ((this.run.bag[ballType] || 0) <= 0) {
        this._setDialog("No tienes ese tipo de Poké Ball.");
        return;
      }
      const ballLabels = {
        pokeball: "Poké Ball", greatball: "Super Ball", ultraball: "Ultra Ball",
        rogueball: "Rogue Ball", masterball: "Master Ball",
        nestball: "Nido Ball", healball: "Sana Ball", netball: "Malla Ball",
        diveball: "Buceo Ball", repeatball: "Acopio Ball", timerball: "Turno Ball",
        duskball: "Ocaso Ball", quickball: "Veloz Ball"
      };
      const ballName = ballLabels[ballType] || ballType.toUpperCase();
      const capCtx = {
        battleTurn: this.run.battleTurn || 1,
        biome: this.run.biome,
        alreadyCaught: this._isSpeciesCaught(enemy.id)
      };
      this.run.bag[ballType]--;

      this.phases.push({
        name: "CapturePhase",
        start: done => {
          const res = computePokeRogueCapture(enemy, ballType, Object.keys(this.meta.unlocked).length, capCtx);
          const throwMsg = `¡Lanzaste una ${ballName}! (${res.chancePct}% prob.)`;
          this._setDialog(throwMsg, res.critical ? "¡Lanzamiento crítico!" : "...");
          this._logBattle(throwMsg + (res.critical ? " [Crítica]" : ""), "capture");
          this._playSfx("ding", { volume: 0.50, rate: 1.15 });

          let step = 0;
          const totalShakes = res.critical ? (res.caught ? 1 : 0) : (res.caught ? 3 : Math.min(3, res.shakes));
          const doShake = () => {
            if (step < totalShakes) {
              step++;
              this._playSfx("ding", { volume: 0.34, rate: 0.9 + step * 0.08 });
              this._setDialog(`¡${ballName} se mueve... (${step})`, res.critical ? "¡Captura crítica en curso!" : "...");
              setTimeout(doShake, this._delay(440));
              return;
            }
            if (res.caught) {
              this._playSfx("caught", { volume: 0.90, duckBgm: 0.16, duckMs: 3600 });
              if (ballType === "healball") {
                enemy.hp = enemy.maxHp;
                enemy.status = null;
                enemy.sleepTurns = 0;
                (enemy.moves || []).forEach(mv => { mv.pp = mv.maxPp; });
              }
              this._registerCaughtPokemon(enemy);
              const okMsg = `¡${enemy.name} ha sido capturado con ${ballName}!${ballType === "healball" ? " (Curado al 100%)" : ""}`;
              this._setDialog(okMsg);
              this._logBattle(okMsg, "capture");
              setTimeout(() => {
                done();
                this._onBattleVictory(true);
              }, this._delay(800));
            } else {
              this._playSfx("stat_down", { volume: 0.50, rate: 1.12 });
              const failMsg = `¡Oh no! ${enemy.name} se ha liberado (${totalShakes} sacudida${totalShakes === 1 ? "" : "s"}).`;
              this._setDialog(failMsg);
              this._logBattle(failMsg, "capture");
              setTimeout(() => {
                done();
                this._queueEnemyResponseOnly();
              }, this._delay(650));
            }
          };
          setTimeout(doShake, this._delay(440));
        }
      });
    }

    _registerCaughtPokemon(enemy) {
      this._markDexSeen(enemy.id);
      const baseId = getBaseId(enemy.id);
      this._markDexSeen(baseId);
      enemy.baseId = baseId;
      const u = this.meta.unlocked[baseId];
      if (!u) {
        this.meta.unlocked[baseId] = this._defaultUnlockedEntry({
          catches: 1,
          candies: 2,
          shinyTier: enemy.shinyTier || 0,
          nature: enemy.nature,
          ivs: { ...(enemy.ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }) }
        });
      } else {
        u.catches++;
        u.candies += 2;
        if ((enemy.shinyTier || 0) > (u.shinyTier || 0)) u.shinyTier = enemy.shinyTier;
        const curIvs = u.ivs || (u.ivs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 });
        const enIvs = enemy.ivs || {};
        ["hp", "atk", "def", "spa", "spd", "spe"].forEach(k => {
          if ((Number(enIvs[k]) || 0) > (Number(curIvs[k]) || 0)) curIvs[k] = Number(enIvs[k]);
        });
      }
      this._saveMeta();

      if (!hasCachedBaseId(enemy.id)) {
        resolveBaseId(enemy.id).then(realBase => {
          if (realBase && realBase !== baseId) {
            enemy.baseId = realBase;
            this._reconcileUnlockedBaseIds();
          }
        }).catch(() => {});
      }

      if (this.run.team.length < 6) {
        if ((this.run.pacts || []).includes("destellante") && (enemy.shinyTier || 0) < 3) {
          enemy.shinyTier = Math.min(3, (enemy.shinyTier || 0) + 1);
          enemy._tempShinyBonus = (enemy._tempShinyBonus || 0) + 1;
        }
        this.run.team.push(enemy);
      }
    }

    useScaledBagPotion(outOfBattle = false) {
      if ((this.run.bagPotionCharges ?? 0) <= 0) {
        this._setDialog("No te quedan cargas de poción. Rellénalas en un Campamento.");
        return;
      }
      const pInfo = this._getScaledPotionInfo();
      this.openPartyMenu(false, {
        item: { kind: "bag_potion", name: pInfo.name },
        isBagAction: true,
        outOfBattle: !!outOfBattle,
        onDone: () => outOfBattle ? this.openBagMenu("root", true) : this._showMainCommands(),
        onCancel: () => outOfBattle ? this.openBagMenu("root", true) : this.openBagMenu("root", false)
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
      this.run.battleTurn = (this.run.battleTurn || 1) + 1;

      const aiAct = chooseEnemyAction(this.run.enemyParty, this.run.enemyIdx, player, this.run.invertTypes);

      // Cambio de Pokémon rival antes de atacar
      if (aiAct.type === "switch") {
        this.phases.push({
          name: "EnemySwitchPhase",
          start: done => {
            this.run.enemyIdx = aiAct.switchIndex;
            const nextEn = this.run.enemyParty[this.run.enemyIdx];
            this.renderer.setBattleSprites(player, nextEn, this._getTrainerSpriteOpts(this.run.currentTrainer, true));
            updateBattleHUD(this.run, nextEn, player, id => this._isSpeciesCaught(id));
            const swMsg = `¡El rival retiró a su Pokémon y envió a ${nextEn.name}!`;
            this._setDialog(swMsg);
            this._logBattle(swMsg, "action");
            setTimeout(done, this._delay(700));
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

      let playerFirst = pPrio !== ePrio ? pPrio > ePrio : (pSpe !== eSpe ? pSpe > eSpe : Math.random() < 0.5);
      if (pPrio === ePrio) {
        const pQc = Math.min(0.4, 0.2 * countHeld(player, "quick_claw"));
        const eQc = Math.min(0.4, 0.2 * countHeld(enemy, "quick_claw"));
        const pTriggered = pQc > 0 && Math.random() < pQc;
        const eTriggered = eQc > 0 && Math.random() < eQc;
        if (pTriggered && !eTriggered && !playerFirst) {
          playerFirst = true;
          this._logBattle(`¡Garra Rápida permitió a ${player.name} atacar primero!`, "item");
        } else if (eTriggered && !pTriggered && playerFirst) {
          playerFirst = false;
          this._logBattle(`¡Garra Rápida permitió a ${enemy.name} atacar primero!`, "item");
        }
      }
      player._flinched = false;
      enemy._flinched = false;
      player._actedThisTurn = false;
      enemy._actedThisTurn = false;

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
      this.run.battleTurn = (this.run.battleTurn || 1) + 1;
      const player = this._getActivePlayer();
      const enemy = this.run.enemyParty[this.run.enemyIdx];
      if (player) { player._flinched = false; player._actedThisTurn = true; }
      if (enemy) { enemy._flinched = false; enemy._actedThisTurn = false; }
      const aiAct = chooseEnemyAction(this.run.enemyParty, this.run.enemyIdx, player, this.run.invertTypes);
      if (aiAct.type === "move") {
        this._pushAttackPhase(enemy, () => this._getActivePlayer(), aiAct.move, false);
      }
      this._pushEndOfTurnPhases();
    }

    _applyStageChange(mon, statKey, delta) {
      if (!mon || !mon.stages || !delta) return 0;
      const effDelta = hasTrait(mon, "Respondón") ? -delta : delta;
      const before = mon.stages[statKey] || 0;
      const after = Math.max(-6, Math.min(6, before + effDelta));
      mon.stages[statKey] = after;
      if (after < 0 && countHeld(mon, "white_herb") > 0) {
        const whIdx = mon.heldItems.indexOf("white_herb");
        if (whIdx !== -1) mon.heldItems.splice(whIdx, 1);
        Object.keys(mon.stages).forEach(k => { if (mon.stages[k] < 0) mon.stages[k] = 0; });
        this._logBattle(`¡Hierba Blanca restauró las características de ${mon.name}!`, "item");
      }
      return (mon.stages[statKey] || 0) - before;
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
          atk._actedThisTurn = true;

          // Retroceso (Flinch)
          if (atk._flinched) {
            atk._flinched = false;
            const msg = `¡${atk.name} retrocedió y no pudo atacar!`;
            this._setDialog(msg);
            this._logBattle(msg, "status");
            setTimeout(done, this._delay(650));
            return;
          }

          // Función que ejecuta el ataque (permite pausa intermedia al despertar/descongelar)
          const executeMove = () => {
            if (atk.status === "par" && Math.random() < 0.25) {
              const msg = `¡${atk.name} está paralizado y no se puede mover!`;
              this._setDialog(msg);
              this._logBattle(msg, "status");
              setTimeout(done, this._delay(650));
              return;
            }

            if (move.pp > 0) move.pp--;

            // Racha de Metrónomo
            if (atk._lastMoveName === move.name) {
              atk._metronomeStreak = Math.min(5, (atk._metronomeStreak || 0) + 1);
            } else {
              atk._lastMoveName = move.name;
              atk._metronomeStreak = 0;
            }

            // Mutatipo / Líbero: cambia al tipo del movimiento usado
            if (hasTrait(atk, ["Mutatipo", "Líbero"]) && move.type && !(atk.types.length === 1 && atk.types[0] === move.type)) {
              atk.types = [move.type];
              this._logBattle(`${atk.name} cambió al tipo ${move.type}.`, "minor");
            }

            // Comprobación oficial de precisión/evasión (excepto auto-buffs/curas)
            const isSelfMove = move.cat === "status" && !move.effect && !move.targetDrop;
            if (!isSelfMove && !checkMoveAccuracy(atk, def, move)) {
              this._beep(180, 0.08);
              const msg = `¡${atk.name} usó ${move.name}, pero falló!`;
              this._setDialog(msg);
              this._logBattle(msg, "miss");
              updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
              setTimeout(done, this._delay(650));
              return;
            }

            if (move.cat === "status") {
              const isHealMove = !!move.healPct;
              const isSelfBuff = !!(move.healPct || move.focusEnergy || move.selfBoost);
              this.renderer.triggerAttackFx(move.type, attackerIsPlayer, {
                move,
                cat: "status",
                isHeal: isHealMove,
                isSelfMove: isSelfBuff
              });
              if (move.healPct) {
                const healMult = attackerIsPlayer ? this._getPlayerHealMult() : 1.0;
                const amt = Math.max(1, Math.floor(atk.maxHp * move.healPct * healMult));
                atk.hp = Math.min(atk.maxHp, atk.hp + amt);
                this._playSfx("heal", { volume: 0.72 });
                const msg = `¡${atk.name} usó ${move.name} y recuperó ${amt} PS!`;
                this._setDialog(msg);
                this._logBattle(msg, "item");
              } else if (move.focusEnergy) {
                atk.focusEnergy = true;
                this._playSfx("stat_up", { volume: 0.75 });
                const msg = `¡${atk.name} usó ${move.name} y se concentra para dar críticos!`;
                this._setDialog(msg);
                this._logBattle(msg, "status");
              } else if (move.selfBoost) {
                Object.entries(move.selfBoost).forEach(([k, v]) => this._applyStageChange(atk, k, v));
                this._playSfx("stat_up", { volume: 0.75 });
                const msg = `¡${atk.name} usó ${move.name} y ajustó sus características!`;
                this._setDialog(msg);
                this._logBattle(msg, "status");
              } else if (move.targetDrop) {
                Object.entries(move.targetDrop).forEach(([k, v]) => this._applyStageChange(def, k, v));
                this._playSfx("stat_down", { volume: 0.68 });
                const msg = `¡${atk.name} usó ${move.name} y debilitó las defensas de ${def.name}!`;
                this._setDialog(msg);
                this._logBattle(msg, "status");
              } else if (move.effect) {
                const chk = canInflictStatus(def, move.effect, move.type);
                if (chk.ok) {
                  def.status = move.effect;
                  if (move.effect === "slp") def.sleepTurns = 1 + Math.floor(Math.random() * 3);
                  if (move.effect === "tox") def.toxCounter = 0;
                  this._playSfx("stat_down", { volume: 0.70 });
                  const msg = `¡${atk.name} usó ${move.name}! ${def.name} sufrió ${move.effect.toUpperCase()}.`;
                  this._setDialog(msg);
                  this._logBattle(msg, "status");
                } else {
                  this._setDialog(`${atk.name} usó ${move.name}.`, chk.reason);
                  this._logBattle(`${atk.name} usó ${move.name}: ${chk.reason}`, "immune");
                }
              } else {
                this._setDialog(`¡${atk.name} usó ${move.name}!`);
                this._logBattle(`${atk.name} usó ${move.name}.`, "action");
              }
              updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
              setTimeout(done, this._delay(700));
              return;
            }

            const partyTypes = this.run.team.flatMap(m => m.types);
            const res = calculateDamage(atk, def, move, {
              attackerIsPlayer,
              invertTypes: this.run.invertTypes,
              relics: this.run.relics,
              curses: this.run.curses || [],
              weather: this._getActiveWeather(),
              partyTypes
            });

            this.renderer.triggerAttackFx(move.type, attackerIsPlayer, {
              move,
              cat: move.cat,
              power: move.power,
              crit: res.crit,
              effectiveness: res.effectiveness
            });
            if (res.abilityImmune) {
              if (res.abilityImmune.boost) {
                Object.entries(res.abilityImmune.boost).forEach(([k, v]) => this._applyStageChange(def, k, v));
              }
              if (res.abilityImmune.healPct) {
                const immMult = attackerIsPlayer ? 1.0 : this._getPlayerHealMult();
                def.hp = Math.min(def.maxHp, def.hp + Math.max(1, Math.floor(def.maxHp * res.abilityImmune.healPct * immMult)));
              }
              this._beep(160, 0.10);
              this._setDialog(`¡${atk.name} usó ${move.name}!`, res.abilityImmune.msg);
              this._logBattle(`${atk.name} usó ${move.name}: ${res.abilityImmune.msg}`, "immune");
              updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
              setTimeout(done, this._delay(750));
              return;
            }

            if (res.effectiveness === 0) {
              this._beep(160, 0.10);
            } else if (res.effectiveness > 1 || res.crit) {
              this._playSfx("hit", { volume: 0.95, rate: 1.0 });
            } else if (res.effectiveness < 1) {
              this._playSfx("hit", { volume: 0.36, rate: 0.66, lowpassHz: 1400 });
            } else {
              this._playSfx("hit", { volume: 0.60, rate: 0.86, lowpassHz: 2500 });
            }
            const extraNotes = [];
            const prevSegs = getBossShieldsRemaining(def);
            const actualDamage = Math.min(def.hp, res.damage);
            def.hp = Math.max(0, def.hp - res.damage);
            const nextSegs = getBossShieldsRemaining(def);
            if (def.bossSegments > 1 && def.hp > 0 && nextSegs < prevSegs) {
              this._handleBossShieldBreaks(def, prevSegs, nextSegs, atk, extraNotes);
            }

            // Descongelar al objetivo si recibe movimiento de tipo Fuego
            if (actualDamage > 0 && def.status === "frz" && move.type === "Fuego") {
              def.status = null;
              this._logBattle(`¡${def.name} se descongeló por el fuego!`, "status");
            }

            if (res.focusSashSaved) {
              const fsIdx = (def.heldItems || []).indexOf("focus_sash");
              if (fsIdx !== -1) def.heldItems.splice(fsIdx, 1);
              extraNotes.push("¡Resistió con Banda Aguante!");
              this._logBattle(`¡Banda Aguante permitió a ${def.name} resistir a 1 PS!`, "item");
            } else if (res.focusBandSaved) {
              extraNotes.push("¡Resistió con Banda Focus!");
              this._logBattle(`¡${def.name} resistió a 1 PS con Banda Focus!`, "item");
            }

            // Globo Helio explota al recibir daño directo
            if (actualDamage > 0 && countHeld(def, "air_balloon") > 0) {
              const abIdx = def.heldItems.indexOf("air_balloon");
              if (abIdx !== -1) def.heldItems.splice(abIdx, 1);
              extraNotes.push("¡Globo Helio explotó!");
              this._logBattle(`¡El Globo Helio de ${def.name} explotó!`, "item");
            }

            // Seguro Debilidad
            if (actualDamage > 0 && res.effectiveness > 1 && def.hp > 0 && countHeld(def, "weakness_policy") > 0) {
              const wpIdx = def.heldItems.indexOf("weakness_policy");
              if (wpIdx !== -1) def.heldItems.splice(wpIdx, 1);
              this._applyStageChange(def, "atk", 2);
              this._applyStageChange(def, "spa", 2);
              extraNotes.push("¡Seguro Debilidad +2 Atq/At.E!");
              this._logBattle(`¡Seguro Debilidad activó +2 Atq y +2 At.Esp en ${def.name}!`, "item");
            }

            // Drenaje (+ Raíz Grande) / Cascabel Concha / Robo Vital (Yveltal) usando daño efectivo
            const atkHealMult = attackerIsPlayer ? this._getPlayerHealMult() : 1.0;
            if (move.drain && actualDamage > 0 && atk.hp > 0) {
              const bigRootMult = 1 + 0.3 * countHeld(atk, "big_root");
              const heal = Math.max(1, Math.floor(actualDamage * move.drain * bigRootMult * atkHealMult));
              atk.hp = Math.min(atk.maxHp, atk.hp + heal);
              extraNotes.push(`+${heal} PS drenados`);
              this._logBattle(`${atk.name} drenó ${heal} PS.`, "minor");
            }
            if (countHeld(atk, "shell_bell") > 0 && actualDamage > 0 && atk.hp > 0) {
              const heal = Math.max(1, Math.floor((actualDamage / 8) * countHeld(atk, "shell_bell") * atkHealMult));
              atk.hp = Math.min(atk.maxHp, atk.hp + heal);
              this._logBattle(`Campana Concha curó ${heal} PS a ${atk.name}.`, "minor");
            }
            if (atk.bossAura === "dark_aura" && actualDamage > 0 && atk.hp > 0) {
              const drainAmt = Math.max(1, Math.floor(actualDamage * 0.10));
              atk.hp = Math.min(atk.maxHp, atk.hp + drainAmt);
              this._logBattle(`Robo Vital curó ${drainAmt} PS a ${atk.name}.`, "minor");
            }

            // Retroceso de movimiento / Vidasfera / Casco Dentado (evitado por Paracontacto)
            if (move.recoil && actualDamage > 0 && atk.hp > 0) {
              const rDmg = Math.max(1, Math.floor(actualDamage * move.recoil));
              atk.hp = Math.max(0, atk.hp - rDmg);
              extraNotes.push(`Retroceso -${rDmg} PS`);
              this._logBattle(`${atk.name} sufrió ${rDmg} PS de retroceso.`, "damage");
            }
            const loCount = countHeld(atk, "life_orb");
            if (loCount > 0 && res.damage > 0 && atk.hp > 0 && !res.sheerForceApplied) {
              const lo = Math.max(1, Math.floor(atk.maxHp * 0.1 * loCount));
              atk.hp = Math.max(1, atk.hp - lo);
              this._logBattle(`Vidasfera restó ${lo} PS a ${atk.name}.`, "minor");
            }
            if (move.cat === "physical" && res.damage > 0 && countHeld(def, "rocky_helmet") > 0 && countHeld(atk, "protective_pads") === 0 && atk.hp > 0) {
              const rh = Math.max(1, Math.floor((atk.maxHp / 6) * countHeld(def, "rocky_helmet")));
              atk.hp = Math.max(0, atk.hp - rh);
              extraNotes.push(`Casco Dentado -${rh} PS`);
              this._logBattle(`Casco Dentado dañó ${rh} PS a ${atk.name}.`, "item");
            }

            // Efectos secundarios (anulados si Potencia Bruta los absorbió o Capa Furtiva en el defensor)
            const hasCovertCloak = countHeld(def, "covert_cloak") > 0;
            if (!res.sheerForceApplied && res.damage > 0 && def.hp > 0) {
              if (!hasCovertCloak && move.effect && Math.random() * 100 < (move.chance || 15)) {
                const chk = canInflictStatus(def, move.effect, move.type);
                if (chk.ok) {
                  def.status = move.effect;
                  if (move.effect === "slp") def.sleepTurns = 1 + Math.floor(Math.random() * 3);
                  if (move.effect === "tox") def.toxCounter = 0;
                  extraNotes.push(`¡${def.name} sufrió ${move.effect.toUpperCase()}!`);
                  this._logBattle(`¡${def.name} sufrió ${move.effect.toUpperCase()}!`, "status");
                }
              }
              if (!hasCovertCloak && move.targetDrop && Math.random() * 100 < (move.dropChance || 100)) {
                Object.entries(move.targetDrop).forEach(([k, v]) => this._applyStageChange(def, k, v));
                this._logBattle(`Bajaron las características de ${def.name}.`, "minor");
              }
              if (move.selfBoost && Math.random() * 100 < (move.boostChance || 100)) {
                Object.entries(move.selfBoost).forEach(([k, v]) => this._applyStageChange(atk, k, v));
                this._logBattle(`Subieron las características de ${atk.name}.`, "minor");
              }
              const flinchBase = move.flinchChance || 0;
              const kingsCount = countHeld(atk, "kings_rock");
              const totalFlinch = Math.min(80, flinchBase + kingsCount * 12);
              if (!hasCovertCloak && totalFlinch > 0 && !def._actedThisTurn && !hasTrait(def, "Foco Interno") && Math.random() * 100 < totalFlinch) {
                def._flinched = true;
              }
            }
            if (move.selfDrop && res.damage > 0) {
              Object.entries(move.selfDrop).forEach(([k, v]) => this._applyStageChange(atk, k, v));
              this._logBattle(`Bajaron las características de ${atk.name}.`, "minor");
            }

            // Tarjeta Roja: fuerza cambio rival (o -1 Atq/-1 At.Esp en jefes/solitarios)
            if (res.damage > 0 && def.hp > 0 && atk.hp > 0 && countHeld(def, "red_card") > 0) {
              const rcIdx = def.heldItems.indexOf("red_card");
              if (rcIdx !== -1) def.heldItems.splice(rcIdx, 1);
              if (!attackerIsPlayer) {
                const others = this.run.enemyParty.map((m, i) => ({ m, i })).filter(x => x.i !== this.run.enemyIdx && x.m && x.m.hp > 0);
                if (others.length > 0 && !atk.isBoss) {
                  const pick = others[Math.floor(Math.random() * others.length)];
                  this.run.enemyIdx = pick.i;
                  this.renderer.setBattleSprites(this._getActivePlayer(), pick.m, this._getTrainerSpriteOpts(this.run.currentTrainer, true));
                  extraNotes.push(`¡Tarjeta Roja expulsó a ${atk.name}!`);
                  this._logBattle(`¡Tarjeta Roja forzó la entrada de ${pick.m.name}!`, "item");
                } else {
                  this._applyStageChange(atk, "atk", -1);
                  this._applyStageChange(atk, "spa", -1);
                  extraNotes.push("¡Tarjeta Roja bajó Atq/At.E!");
                  this._logBattle(`¡Tarjeta Roja debilitó a ${atk.name}!`, "item");
                }
              } else {
                const others = this.run.team.map((m, i) => ({ m, i })).filter(x => x.i !== this.run.activeIdx && x.m && x.m.hp > 0);
                if (others.length > 0) {
                  const pick = others[Math.floor(Math.random() * others.length)];
                  this.run.activeIdx = pick.i;
                  this.renderer.setBattleSprites(pick.m, def, this._getTrainerSpriteOpts(this.run.currentTrainer, true));
                  extraNotes.push(`¡Tarjeta Roja forzó cambio a ${pick.m.name}!`);
                  this._logBattle(`¡Tarjeta Roja forzó el relevo a ${pick.m.name}!`, "item");
                } else {
                  this._applyStageChange(atk, "atk", -1);
                  this._applyStageChange(atk, "spa", -1);
                  extraNotes.push("¡Tarjeta Roja bajó Atq/At.E!");
                  this._logBattle(`¡Tarjeta Roja debilitó a ${atk.name}!`, "item");
                }
              }
            }

            // Mecánica exclusiva Anti-Arceus (Piso 300): Reflejo Inverso (18 tipos)
            if (attackerIsPlayer && def.bossAura === "inverse_reflex" && res.damage > 0 && def.hp > 0) {
              const counterMap = {
                Normal: ["Roca", "Fantasma"], Fuego: ["Agua", "Dragón"], Agua: ["Planta", "Dragón"],
                Planta: ["Fuego", "Volador"], Eléctrico: ["Tierra", "Dragón"], Hielo: ["Acero", "Fuego"],
                Lucha: ["Fantasma", "Hada"], Veneno: ["Acero", "Tierra"], Tierra: ["Volador", "Planta"],
                Volador: ["Roca", "Acero"], Psíquico: ["Siniestro", "Acero"], Bicho: ["Fuego", "Volador"],
                Roca: ["Acero", "Tierra"], Fantasma: ["Siniestro", "Normal"], Dragón: ["Hada", "Acero"],
                Siniestro: ["Hada", "Lucha"], Acero: ["Fuego", "Agua"], Hada: ["Veneno", "Acero"]
              };
              def.types = counterMap[move.type] || ["Hada", "Acero"];
              if (this.renderer && typeof this.renderer.triggerGlitchFx === "function") {
                this.renderer.triggerGlitchFx(10);
              }
              extraNotes.push(`¡Reflejo Inverso cambió a ${def.types.join("/")}!`);
              this._logBattle(`¡Anti-Arceus cambió a ${def.types.join("/")} (Reflejo Inverso)!`, "boss");
            }

            const effMsg = res.effectiveness === 0 ? "No afecta..."
              : res.effectiveness > 1 ? "¡Es muy eficaz!"
              : res.effectiveness < 1 ? "No es muy eficaz..." : "";
            const subParts = [effMsg, res.crit ? "¡Golpe crítico!" : "", ...extraNotes].filter(Boolean);
            this._setDialog(`¡${atk.name} usó ${move.name}! (-${res.damage} PS)`, subParts.join(" · "));

            const logCat = res.effectiveness === 0 ? "immune"
              : res.crit ? "crit"
              : res.effectiveness > 1 ? "super"
              : res.effectiveness < 1 ? "resist"
              : "damage";
            this._logBattle(
              `${atk.name} usó ${move.name} → ${res.damage} daño${effMsg ? " (" + effMsg + ")" : ""}${res.crit ? " [CRÍTICO]" : ""}`,
              logCat
            );

            updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
            setTimeout(done, this._delay(760));
          };

          // Sueño (contador 1-3 turnos) / Congelación con pausa legible antes de atacar
          if (atk.status === "slp") {
            atk.sleepTurns = (typeof atk.sleepTurns === "number" && atk.sleepTurns > 0) ? atk.sleepTurns - 1 : 0;
            if (atk.sleepTurns <= 0) {
              atk.status = null;
              atk.sleepTurns = 0;
              const wakeMsg = `¡${atk.name} se despertó!`;
              this._setDialog(wakeMsg);
              this._logBattle(wakeMsg, "status");
              setTimeout(executeMove, this._delay(520));
              return;
            }
            const sleepMsg = `${atk.name} está profundamente dormido.`;
            this._setDialog(sleepMsg);
            this._logBattle(sleepMsg, "status");
            setTimeout(done, this._delay(650));
            return;
          }
          if (atk.status === "frz") {
            if (move.type === "Fuego" || Math.random() < 0.20) {
              atk.status = null;
              const thawMsg = `¡${atk.name} se descongeló!`;
              this._setDialog(thawMsg);
              this._logBattle(thawMsg, "status");
              setTimeout(executeMove, this._delay(520));
              return;
            }
            const frzMsg = `${atk.name} está congelado.`;
            this._setDialog(frzMsg);
            this._logBattle(frzMsg, "status");
            setTimeout(done, this._delay(650));
            return;
          }

          executeMove();
        }
      });
    }

    _pushEndOfTurnPhases() {
      this.phases.push({
        name: "PostTurnAndFaintPhase",
        start: done => {
          const player = this.run.team[this.run.activeIdx];
          const enemy = this.run.enemyParty[this.run.enemyIdx];
          const events = [];

          if (!this.run.bossEffects) this._resetBossEffects();
          const be = this.run.bossEffects;
          const itemsSuppressed = (be.itemsSuppressedTurns || 0) > 0;
          const bossWeather = be.bossWeather || null;

          // Bayas automáticas, Restos, Cura Lluvia, Impulso y daño residual
          [player, enemy].forEach(mon => {
            if (!mon || mon.hp <= 0) return;
            const healMult = mon === player ? this._getPlayerHealMult() : 1.0;
            const leftovers = countHeld(mon, "leftovers");
            if (leftovers > 0 && mon.hp < mon.maxHp) {
              const amt = Math.max(1, Math.floor((mon.maxHp / 16) * leftovers * healMult));
              events.push({ text: `${mon.name} recuperó ${amt} PS con Restos.`, cat: "minor", apply: () => { mon.hp = Math.min(mon.maxHp, mon.hp + amt); } });
            }
            if (hasTrait(mon, "Cura Lluvia") && mon.hp < mon.maxHp) {
              const amt = Math.max(1, Math.floor((mon.maxHp / 16) * healMult));
              events.push({ text: `Cura Lluvia restauró ${amt} PS a ${mon.name}.`, cat: "minor", apply: () => { mon.hp = Math.min(mon.maxHp, mon.hp + amt); } });
            }
            if (hasTrait(mon, "Impulso")) {
              events.push({ text: `¡Impulso subió la Velocidad de ${mon.name}!`, cat: "minor", apply: () => { this._applyStageChange(mon, "spe", 1); } });
            }
            if (!itemsSuppressed) {
              const sitrusIdx = (mon.heldItems || []).indexOf("sitrus_berry");
              if (sitrusIdx !== -1 && mon.hp < mon.maxHp * 0.5) {
                const amt = Math.max(1, Math.floor(mon.maxHp * 0.25 * healMult));
                events.push({ text: `¡${mon.name} comió Baya Zidra (+${amt} PS)!`, cat: "item", apply: () => {
                  const ix = mon.heldItems.indexOf("sitrus_berry");
                  if (ix !== -1) mon.heldItems.splice(ix, 1);
                  mon.hp = Math.min(mon.maxHp, mon.hp + amt);
                }});
              }
              const lumIdx = (mon.heldItems || []).indexOf("lum_berry");
              if (lumIdx !== -1 && mon.status) {
                events.push({ text: `¡${mon.name} se curó con Baya Ziuela!`, cat: "item", apply: () => {
                  const ix = mon.heldItems.indexOf("lum_berry");
                  if (ix !== -1) mon.heldItems.splice(ix, 1);
                  mon.status = null;
                  mon.sleepTurns = 0;
                }});
              }
            }
            // Lodo Negro (cura a tipo Veneno, daña a otros)
            const blackSludge = countHeld(mon, "black_sludge");
            if (blackSludge > 0) {
              if ((mon.types || []).includes("Veneno")) {
                if (mon.hp < mon.maxHp) {
                  const amt = Math.max(1, Math.floor((mon.maxHp / 16) * blackSludge * healMult));
                  events.push({ text: `${mon.name} recuperó ${amt} PS con Lodo Negro.`, cat: "minor", apply: () => { mon.hp = Math.min(mon.maxHp, mon.hp + amt); } });
                }
              } else {
                const dmg = Math.max(1, Math.floor((mon.maxHp / 8) * blackSludge));
                events.push({ text: `Lodo Negro dañó ${dmg} PS a ${mon.name}.`, cat: "status", apply: () => { mon.hp = Math.max(0, mon.hp - dmg); } });
              }
            }
            // Llamasfera y Toxisfera
            if (countHeld(mon, "flame_orb") > 0 && !mon.status && canInflictStatus(mon, "brn").ok) {
              events.push({ text: `¡Llamasfera quemó a ${mon.name}!`, cat: "status", apply: () => { mon.status = "brn"; } });
            } else if (countHeld(mon, "toxic_orb") > 0 && !mon.status && canInflictStatus(mon, "tox").ok) {
              events.push({ text: `¡Toxisfera envenenó gravemente a ${mon.name}!`, cat: "status", apply: () => { mon.status = "tox"; mon.toxCounter = 0; } });
            }
            // Maldición de la Sangre (-10% PS al final de cada turno para el jugador)
            if (mon === player && (this.run.curses || []).includes("sangre")) {
              const cDmg = Math.max(1, Math.floor(mon.maxHp * 0.10));
              events.push({ text: `¡Maldición de la Sangre drenó ${cDmg} PS a ${mon.name}!`, cat: "status", apply: () => { mon.hp = Math.max(0, mon.hp - cDmg); } });
            }
            // Daño por clima impuesto por jefe (Arena / Granizo)
            if (bossWeather === "sand" && !(mon.types || []).some(t => t === "Roca" || t === "Tierra" || t === "Acero")) {
              const wDmg = Math.max(1, Math.floor(mon.maxHp / 16));
              events.push({ text: `La Tormenta de Arena azotó a ${mon.name} (-${wDmg} PS).`, cat: "status", apply: () => { mon.hp = Math.max(0, mon.hp - wDmg); } });
            } else if (bossWeather === "hail" && !(mon.types || []).includes("Hielo")) {
              const wDmg = Math.max(1, Math.floor(mon.maxHp / 16));
              events.push({ text: `El Granizo golpeó a ${mon.name} (-${wDmg} PS).`, cat: "status", apply: () => { mon.hp = Math.max(0, mon.hp - wDmg); } });
            }
            // Daño residual oficial por estado (Gen 7+: quemadura 1/16, veneno 1/8, tóxico creciente 1/16)
            if (mon.status === "brn") {
              const dmg = Math.max(1, Math.floor(mon.maxHp / 16));
              events.push({ text: `${mon.name} sufrió ${dmg} PS por la quemadura.`, cat: "status", apply: () => { mon.hp = Math.max(0, mon.hp - dmg); } });
            } else if (mon.status === "psn") {
              const dmg = Math.max(1, Math.floor(mon.maxHp / 8));
              events.push({ text: `${mon.name} sufrió ${dmg} PS por el veneno.`, cat: "status", apply: () => { mon.hp = Math.max(0, mon.hp - dmg); } });
            } else if (mon.status === "tox") {
              mon.toxCounter = (mon.toxCounter || 0) + 1;
              const dmg = Math.max(1, Math.floor((mon.maxHp / 16) * mon.toxCounter));
              events.push({ text: `${mon.name} sufrió ${dmg} PS por el veneno grave.`, cat: "status", apply: () => { mon.hp = Math.max(0, mon.hp - dmg); } });
            }
          });

          // Agujero Negro Mini (rebalanceado: maxStack 1, sin drenaje 5% PS; solo 20% prob. robo, 10% en jefes)
          if (player && enemy && player.hp > 0 && enemy.hp > 0 && countHeld(player, "black_hole") > 0 && enemy.heldItems && enemy.heldItems.length > 0) {
            const stealChance = enemy.isBoss ? 0.10 : 0.20;
            if (Math.random() < stealChance) {
              const stealIdx = enemy.heldItems.findIndex(h => canHoldMore(player, h, this.run));
              if (stealIdx !== -1) {
                const stolen = enemy.heldItems[stealIdx];
                const stolenName = getHeldItemDisplayName(stolen);
                events.push({ text: `¡Agujero Negro robó ${stolenName} de ${enemy.name}!`, cat: "item", apply: () => {
                  const idxNow = enemy.heldItems.indexOf(stolen);
                  if (idxNow !== -1 && canHoldMore(player, stolen, this.run)) {
                    enemy.heldItems.splice(idxNow, 1);
                    player.heldItems.push(stolen);
                  }
                }});
              }
            }
          }

          // Contadores y ciclos de jefes de hito (P100, P200, P300)
          if (be.destructionMarkTurns > 0) {
            be.destructionMarkTurns--;
            if (be.destructionMarkTurns === 0) {
              events.push({ text: "La Marca de Destrucción se disipa.", cat: "minor", apply: () => {} });
            }
          }
          if (be.invertTurns > 0) {
            be.invertTurns--;
            if (be.invertTurns === 0) {
              events.push({ text: "La tabla de tipos vuelve a la normalidad.", cat: "boss", apply: () => { this.run.invertTypes = false; } });
            }
          }
          if (be.itemsSuppressedTurns > 0) {
            be.itemsSuppressedTurns--;
            if (be.itemsSuppressedTurns === 0) {
              events.push({ text: "¡Los objetos equipados vuelven a funcionar!", cat: "boss", apply: () => { setItemsSuppressed(false); } });
            }
          }

          if (enemy && enemy.hp > 0 && enemy.bossAura === "dark_aura") {
            be.yveltalTurnCounter = (be.yveltalTurnCounter || 0) + 1;
            if (be.yveltalTurnCounter % 3 === 0) {
              events.push({
                text: "¡Yveltal Abisal aplica Marca de Destrucción! Curación reducida 2 turnos.",
                cat: "boss",
                apply: () => {
                  be.destructionMarkTurns = 2;
                  if (this.renderer && typeof this.renderer.triggerShieldBreakFx === "function") {
                    this.renderer.triggerShieldBreakFx("#dc2626", false);
                  }
                }
              });
            }
          }

          if (enemy && enemy.hp > 0 && enemy.bossAura === "prism_barrier" && enemy.eclipseUnlocked) {
            enemy.phaseTurnCounter = (enemy.phaseTurnCounter || 0) + 1;
            const cycleLen = enemy._phaseCycleLen || 3;
            if (enemy.phaseTurnCounter >= cycleLen) {
              const nextPhase = enemy.bossPhase === "eclipse" ? "light" : "eclipse";
              const msg = nextPhase === "eclipse"
                ? "¡La luz de Necrozma se apaga... entra en Eclipse!"
                : "¡Ultra-Necrozma recupera su Estado Luz y Armadura Prisma!";
              events.push({
                text: msg,
                cat: "boss",
                apply: () => {
                  enemy.bossPhase = nextPhase;
                  enemy.phaseTurnCounter = 0;
                  enemy._phaseCycleLen = 2 + Math.floor(Math.random() * 2);
                  if (this.renderer && typeof this.renderer.triggerShieldBreakFx === "function") {
                    this.renderer.triggerShieldBreakFx(nextPhase === "eclipse" ? "#a855f7" : "#facc15", false);
                  }
                }
              });
            }
          }

          const checkFaints = () => {
            updateBattleHUD(this.run, enemy, player, id => this._isSpeciesCaught(id));

            if (enemy && enemy.hp <= 0) {
              if (player && player.hp > 0 && hasTrait(player, "Autoestima")) {
                this._applyStageChange(player, "atk", 1);
                this._logBattle(`¡Autoestima subió el Ataque de ${player.name}!`, "status");
              }
              this.renderer.animState.enemyAlpha = 0;
              this._beep(260, 0.14);
              this._logBattle(`¡${enemy.name} fue debilitado!`, "faint");
              this._grantVictoryExpAndGold(enemy);

              const nextAlive = this.run.enemyParty.findIndex(m => m.hp > 0);
              if (nextAlive !== -1) {
                this.run.enemyIdx = nextAlive;
                const nextEn = this.run.enemyParty[nextAlive];
                if (player && hasTrait(nextEn, "Intimidación")) {
                  this._applyStageChange(player, "atk", -1);
                  this._logBattle(`¡Intimidación de ${nextEn.name} bajó el Ataque de ${player.name}!`, "status");
                }
                if (nextEn.bossAura === "dark_aura") {
                  if (this.renderer && typeof this.renderer.triggerShieldBreakFx === "function") {
                    this.renderer.triggerShieldBreakFx("#dc2626", false);
                  }
                  const yvQuote = STORY_DATA.bossLines[100]?.entry || "";
                  const yvMsg = "¡Los escoltas cayeron! ¡Yveltal Abisal desciende envuelto en Aura Oscura!";
                  this._setDialog(yvQuote || yvMsg, yvQuote ? yvMsg : "");
                  this._logBattle(yvMsg, "boss");
                  if (yvQuote) this._logBattle(yvQuote, "boss");
                } else {
                  const swMsg = `¡${enemy.name} cayó! El rival envía a ${nextEn.name}.`;
                  this._setDialog(swMsg);
                  this._logBattle(`El rival envía a ${nextEn.name}.`, "action");
                }
                setTimeout(() => {
                  this.renderer.setBattleSprites(player, nextEn, this._getTrainerSpriteOpts(this.run.currentTrainer, true));
                  updateBattleHUD(this.run, nextEn, player, id => this._isSpeciesCaught(id));
                  done();
                  this._showMainCommands();
                }, this._delay(700));
              } else {
                this._setDialog(`¡${enemy.name} fue debilitado!`);
                setTimeout(() => {
                  done();
                  this._onBattleVictory(false);
                }, this._delay(700));
              }
              return;
            }

            if (player && player.hp <= 0) {
              this.renderer.animState.playerAlpha = 0;
              this._beep(210, 0.16);
              this._logBattle(`¡${player.name} se ha debilitado!`, "faint");
              const nextAlly = this.run.team.findIndex(m => m.hp > 0);
              if (nextAlly === -1) {
                this._setDialog("¡Todo tu equipo ha caído en el Abismo!", "Regresando al Hub con tus progresos guardados...");
                setTimeout(() => {
                  done();
                  this._resetBossEffects();
                  this._clearEvolutionState();
                  this.run = null;
                  this._refreshTopBar();
                  this.openHub();
                }, this._delay(1500));
              } else {
                this._setDialog(`¡${player.name} se ha debilitado! Elige otro Pokémon.`);
                this.phases.clear();
                this.openPartyMenu(true);
              }
              return;
            }

            done();
            this._showMainCommands();
          };

          const playNextEvent = () => {
            if (!events.length) {
              checkFaints();
              return;
            }
            const ev = events.shift();
            ev.apply();
            this._setDialog(ev.text);
            this._logBattle(ev.text, ev.cat);
            updateBattleHUD(this.run, enemy, player, id => this._isSpeciesCaught(id));
            setTimeout(playNextEvent, this._delay(460));
          };

          playNextEvent();
        }
      });
    }

    _grantVictoryExpAndGold(enemy) {
      const f = this.run.floor;
      const rt = this.run.roomType || "wild";
      const bMod = this.run.biomeModifier || null;
      let gold;
      const isMajorBoss = f > 0 && f % 100 === 0;
      if (isMajorBoss) gold = 1200 + f * 25 + (f > 300 ? (f - 300) * 18 : 0);
      else if (rt === "elite" || rt === "anomaly") gold = 450 + f * 48 + (f > 300 ? (f - 300) * 12 : 0);
      else if (enemy.isBoss) gold = 280 + f * 32 + (f > 300 ? (f - 300) * 8 : 0);
      else if (enemy.isTrainer) gold = 120 + f * 22;
      else gold = 55 + f * 14;
      const coinCount = (this.run.relics || []).filter(r => r === "amulet_coin").length;
      if (coinCount > 0) gold = Math.floor(gold * (1 + 0.25 * coinCount));
      if (this.run.relics.includes("cafetera_rota")) gold *= 2;
      if ((this.run.pacts || []).includes("avaricia")) gold *= 2;
      if (bMod && Number(bMod.goldMult) > 1) gold = Math.round(gold * Number(bMod.goldMult));
      this.run.money += gold;
      this._logBattle(`+${gold} P obtenidos${bMod?.goldMult ? " (Fiebre del Oro)" : ""}.`, "item");

      const prof = getFloorLevelProfile(f);
      const expMult = (bMod && Number(bMod.expMult) > 1) ? Number(bMod.expMult) : 1;
      const candyBonus = Number(bMod?.candyBonus) || 0;
      const evKeyOrder = ["atk", "spa", "spe", "def", "spd", "hp"];
      const eBs = enemy.baseStats || { hp: 50, atk: 50, def: 50, spa: 50, spd: 50, spe: 50 };
      const bestEvStat = evKeyOrder.reduce((best, k) => (eBs[k] || 0) > (eBs[best] || 0) ? k : best, "hp");

      let anyLevelUp = false;
      this.run.team.forEach((m, idx) => {
        if (m.hp <= 0) return;
        const share = Math.max(1, Math.round(calculateBattleExp(m, enemy, idx === this.run.activeIdx, prof.biomeCap, prof.wildLevel) * expMult));
        m.xp += share;
        if (idx === this.run.activeIdx) {
          this._logBattle(`${m.name} ganó ${share} EXP.`, "exp");
        }
        if (!m.evs) m.evs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
        const totalEv = Object.values(m.evs).reduce((a, b) => a + (b || 0), 0);
        if (totalEv < 510 && (m.evs[bestEvStat] || 0) < 252) {
          m.evs[bestEvStat] = Math.min(252, (m.evs[bestEvStat] || 0) + Math.min(2, 510 - totalEv));
        }

        const prevLevel = m.level;
        while (m.xp >= m.nextXp) {
          anyLevelUp = true;
          m.xp -= m.nextXp;
          m.level++;
          m.nextXp = getXpForNextLevel(m.level);
          this._recomputeMonStats(m, true);
          m._evoCheckPending = true;
        }
        if (m.level > prevLevel) {
          this._logBattle(`¡${m.name} subió al nivel ${m.level}!`, "levelup");
          this._collectLevelUpMoves(m, prevLevel, m.level, false);
        }
        // Caramelos de Maestría garantizados en jefes, ocasionales en combates normales
        const mBaseId = m.baseId || getBaseId(m.id);
        if (this.meta.unlocked[mBaseId]) {
          let cGain = 0;
          if (isMajorBoss) cGain = 2;
          else if (enemy.isBoss) cGain = 1;
          else if (Math.random() < 0.20) cGain = 1;
          if (candyBonus > 0 && (enemy.isBoss || !enemy.isTrainer)) cGain += candyBonus;
          if (cGain > 0) {
            this.meta.unlocked[mBaseId].candies += cGain;
            this._logBattle(`+${cGain} Caramelo${cGain > 1 ? "s" : ""} para ${m.name}.`, "minor");
          }
        }
      });
      if (anyLevelUp) {
        this._playSfx("levelup", { volume: 0.85, duckBgm: 0.28, duckMs: 2200 });
      }
      this._saveMeta();
    }

    _onBattleVictory(wasCaptured) {
      this._resetBossEffects();
      // Recompensa de 1 sobre TCG cada 10 pisos (10-90 Negro, 100-190 Gris, 200+ Oro)
      let earnedPackInfo = null;
      if (this.run.floor % 10 === 0 && !this.run.inPostBiomeSpecial && !this.run.inMapSpecialBattle) {
        earnedPackInfo = this.grantFloorPack(this.run.floor);
      }

      // Hitos de Jefe Final (100, 200, 300 y múltiplos en Modo Infinito)
      if (this.run.floor > 0 && this.run.floor % 100 === 0 && !this.run.inMapSpecialBattle) {
        const bossCycle = (((this.run.floor / 100) - 1) % 3) + 1;
        const bossLine = STORY_DATA.bossLines[bossCycle * 100] || null;
        if (this.run.floor === 300) {
          this.run.team.forEach(m => {
            const baseId = m.baseId || getBaseId(m.id);
            const permShiny = Math.max(0, (m.shinyTier || 0) - (m._tempShinyBonus || 0));
            this._markDexSeen(m.id);
            this._markDexSeen(baseId);
            if (!this.meta.unlocked[baseId]) {
              this.meta.unlocked[baseId] = this._defaultUnlockedEntry({
                catches: 1,
                candies: 0,
                shinyTier: permShiny,
                nature: m.nature,
                cleared300: true,
                ivs: { ...(m.ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }) }
              });
            } else {
              this.meta.unlocked[baseId].cleared300 = true;
            }
          });
          this.meta.endlessUnlocked = true;
          this._saveMeta();
        }
        this.run.team.forEach(m => { m.hp = m.maxHp; m.status = null; m.sleepTurns = 0; m.moves.forEach(mv => { mv.pp = mv.maxPp; }); });
        const unownedRelics = RELICS.filter(r => !this.run.relics.includes(r.id));
        const pool = unownedRelics.length ? unownedRelics : RELICS;
        const relic = pool[Math.floor(Math.random() * pool.length)];
        if (!this.run.relics.includes(relic.id) || relic.id === "amulet_coin") this.run.relics.push(relic.id);
        this._playSfx("recovery", { volume: 0.88, duckBgm: 0.18, duckMs: 3800 });
        const defeatText = bossLine ? bossLine.defeat : "";
        const msg = `¡HITO PISO ${this.run.floor} SUPERADO! Equipo curado al 100%, +1 ${earnedPackInfo ? earnedPackInfo.label : "Sobre TCG"} y Reliquia: ${relic.name}.`;
        this._setDialog(defeatText || msg, `${relic.glyph} ${relic.name}: ${relic.desc}`);
        if (defeatText) this._logBattle(defeatText, "boss");
        this._logBattle(`${msg} (${relic.desc})`, "item");

        if (this.run.floor === 300 && this.run.mode !== "endless") {
          this._runPostLevelProgression(() => {
            this.showEndingOverlay(earnedPackInfo, relic);
          });
          return;
        }

        // Avanzar al siguiente Acto y regenerar el mapa
        this.run.act = (this.run.act || 1) + 1;
        this.run.actMap = generateActMap(this.run.act);
        this._runPostLevelProgression(() => {
          setTimeout(() => this._afterRewardFlow(), this._delay(1000));
        });
        return;
      }

      if (wasCaptured) {
        this._runPostLevelProgression(() => this._afterRewardFlow());
        return;
      }

      const rt = this.run.roomType || "wild";
      const wasGuardianBoss = !this.run.inMapSpecialBattle && (this.run.floor % 10 === 0);
      const isEliteOrBoss = rt === "anomaly" || rt === "elite" || wasGuardianBoss;
      const isTrainer = rt === "trainer" && !isEliteOrBoss;
      const choiceCount = 3 + ((this.run.pacts || []).includes("tiempo") ? 1 : 0);

      // Recompensas separadas:
      // 1) Élite / Anomalía / Guardián de piso 10: reliquia garantizada + elección de objetos raro+
      if (isEliteOrBoss) {
        const unownedRelics = RELICS.filter(r => r.id !== "amulet_coin" && !this.run.relics.includes(r.id));
        const grantedRelic = unownedRelics.length
          ? unownedRelics[Math.floor(Math.random() * unownedRelics.length)]
          : RELICS.find(r => r.id === "amulet_coin");
        if (grantedRelic && (!this.run.relics.includes(grantedRelic.id) || grantedRelic.id === "amulet_coin")) {
          this.run.relics.push(grantedRelic.id);
        }
        const relicNote = grantedRelic ? `RELIQUIA OBTENIDA: ${grantedRelic.glyph} ${grantedRelic.name} — ${grantedRelic.desc}` : "";
        if (grantedRelic) {
          this._setDialog(`¡Reliquia obtenida: ${grantedRelic.name}!`, grantedRelic.desc);
          this._logBattle(`¡Reliquia garantizada: ${grantedRelic.name} — ${grantedRelic.desc}!`, "item");
        }
        this._runPostLevelProgression(() => {
          this.run.rewardRerollCount = 0;
          const opts = { minTier: "raro", choiceCount, bannerNote: relicNote };
          const choices = rollRewardChoices(this.run, choiceCount, { minTier: "raro" });
          this._renderRewardOverlay(choices, opts);
        });
        return;
      }

      // 2) Entrenador: oro + elección de objetos (escala con Suerte)
      if (isTrainer) {
        this._runPostLevelProgression(() => {
          this.run.rewardRerollCount = 0;
          const opts = { choiceCount, bannerNote: "" };
          const choices = rollRewardChoices(this.run, choiceCount);
          this._renderRewardOverlay(choices, opts);
        });
        return;
      }

      // 3) Pokémon salvaje / Sala Shiny: oro + EXP + caramelos (+ ~30% drop común/baya/Poké Ball)
      this._runPostLevelProgression(() => {
        const drop = generateWildDrop(this.run);
        if (drop) {
          this._playSfx("item_found", { volume: 0.72, duckBgm: 0.55, duckMs: 1200 });
          if (drop.kind === "ball") {
            this.run.bag[drop.ballType] = (this.run.bag[drop.ballType] || 0) + (drop.qty || 1);
          } else if (drop.bagKey) {
            this.run.bag[drop.bagKey] = (this.run.bag[drop.bagKey] || 0) + (drop.qty || 1);
          } else if (drop.kind === "held" && drop.heldId) {
            const active = this._getActivePlayer();
            if (active && canHoldMore(active, drop.heldId, this.run)) active.heldItems.push(drop.heldId);
          }
          const msg = `¡Botín salvaje! Obtuviste ${drop.name}.`;
          this._setDialog(msg);
          this._logBattle(msg, "item");
          updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
          setTimeout(() => this._afterRewardFlow(), this._delay(650));
          return;
        }
        this._afterRewardFlow();
      });
    }

    _getRewardRerollCost() {
      const f = this.run?.floor || 1;
      const rc = this.run?.rewardRerollCount || 0;
      return Math.round((110 + f * 12) * Math.pow(2, rc));
    }

    _renderRewardOverlay(choices, opts = {}) {
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-rewards");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      this._pendingRewardOpts = opts || {};
      const rerollCost = this._getRewardRerollCost();
      const luck = getLuckInfo(this.run?.team || []);
      const luckPct = Math.round((luck.upgradeChance || 0) * 100);
      const bannerHtml = opts.bannerNote
        ? `<div class="reward-relic-banner">${opts.bannerNote}</div>`
        : "";
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>ELIGE UNA RECOMPENSA DE SALA</span>
          <div class="btn-row">
            <span class="gold-text">${this.run.money} P</span>
            <button class="px-btn sm" onclick="game.rerollRewards()">↻ REROLL (${rerollCost} P)</button>
            <button class="px-btn sm" onclick="game._afterRewardFlow()">SALTAR ➔</button>
          </div>
        </div>
        ${bannerHtml}
        <div class="cards-grid">
          ${choices.map((c, idx) => `
            <div class="reward-card tier-${c.tier}" onclick="game.claimReward(${idx})">
              ${this._formatLuckBadge(c)}
              ${c.sprite ? `<img src="${c.sprite}" alt="${c.name}" onerror="this.style.display='none'" />` : `<div style="font-size:34px; line-height:1.1;">${c.glyph || "◈"}</div>`}
              <div style="font-family:var(--font-pixel); font-size:8px;">${c.name}</div>
              <div style="font-size:15px; color:#cbd5e1;">${c.kind === "mint" ? `Cambia y desbloquea ${formatNatureHtml(c.mintNature)}` : c.desc}</div>
            </div>
          `).join("")}
        </div>
        <div style="font-size:16px; color:#93c5fd; text-align:center;">Suerte ${luck.rank} (${luck.points}) · Prob. de mejora por rareza: ${luckPct}%. Los consumibles sin usar se guardan en la Mochila.</div>
      `;
      this._pendingRewards = choices;
      this._refreshKbFocus();
    }

    rerollRewards() {
      const cost = this._getRewardRerollCost();
      if (this.run.money < cost) {
        this._setDialog(`Necesitas ${cost} P para renovar las recompensas.`);
        return;
      }
      this.run.money -= cost;
      this.run.rewardRerollCount = (this.run.rewardRerollCount || 0) + 1;
      this._playSfx("ding", { volume: 0.42 });
      this._logBattle(`Recompensas renovadas por ${cost} P.`, "item");
      const opts = this._pendingRewardOpts || {};
      const cnt = opts.choiceCount || (3 + ((this.run.pacts || []).includes("tiempo") ? 1 : 0));
      const choices = rollRewardChoices(this.run, cnt, opts.minTier ? { minTier: opts.minTier } : {});
      updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
      this._renderRewardOverlay(choices, opts);
    }

    _itemNeedsTarget(item) {
      if (!item) return false;
      if (["relic", "candy_all", "bag_item", "status", "ball", "money", "pack"].includes(item.kind) || item.id === "amulet_coin") return false;
      return ["held", "candy", "evolve", "mint", "iv_cap", "vitamin", "heal", "pp", "revive"].includes(item.kind);
    }

    _tryAutoStoreConsumable(item) {
      if (!item || !item.bagKey || !["heal", "revive", "status", "pp"].includes(item.kind)) return false;
      const team = this.run.team || [];
      let someoneNeedsIt = false;
      if (item.kind === "heal") someoneNeedsIt = team.some(m => m && m.hp > 0 && m.hp < m.maxHp);
      else if (item.kind === "revive") someoneNeedsIt = team.some(m => m && m.hp <= 0);
      else if (item.kind === "status") someoneNeedsIt = team.some(m => m && m.hp > 0 && !!m.status);
      else if (item.kind === "pp") someoneNeedsIt = team.some(m => m && m.hp > 0 && (m.moves || []).some(mv => mv.pp < mv.maxPp));

      if (!someoneNeedsIt) {
        this.run.bag[item.bagKey] = (this.run.bag[item.bagKey] || 0) + 1;
        const msg = `${item.name} guardado en la Mochila (ningún Pokémon lo necesitaba ahora).`;
        this._setDialog(msg);
        this._logBattle(msg, "item");
        return true;
      }
      return false;
    }

    storeActiveItemInBag() {
      const ctx = this._activeItemPick;
      if (!ctx || !ctx.item || !ctx.item.bagKey) return;
      const it = ctx.item;
      this.run.bag[it.bagKey] = (this.run.bag[it.bagKey] || 0) + 1;
      const msg = `${it.name} guardado en la Mochila (x${this.run.bag[it.bagKey]}).`;
      this._setDialog(msg);
      this._logBattle(msg, "item");
      this._activeItemPick = null;
      const overlay = document.getElementById("party-screen-overlay");
      if (overlay) overlay.style.display = "none";
      if (ctx.onDone) ctx.onDone();
    }

    claimReward(idx) {
      const item = this._pendingRewards && this._pendingRewards[idx];
      if (!item) { this._afterRewardFlow(); return; }
      const isMajor = item.tier === "rogue" || item.tier === "maestro" || item.kind === "relic" || item.kind === "pack" || item.kind === "iv_cap";
      const isHeal = ["heal", "revive", "status", "pp"].includes(item.kind);
      if (isMajor) {
        this._playSfx("item_major", { volume: 0.85, duckBgm: 0.30, duckMs: 2600 });
      } else if (!isHeal && item.kind !== "candy" && item.kind !== "candy_all") {
        this._playSfx("item_found", { volume: 0.80, duckBgm: 0.45, duckMs: 1600 });
      }
      if (this._tryAutoStoreConsumable(item)) {
        this._afterRewardFlow();
        return;
      }
      if (this._itemNeedsTarget(item)) {
        const savedChoices = this._pendingRewards;
        const savedOpts = this._pendingRewardOpts || {};
        this.openPartyMenu(false, {
          item,
          onDone: () => this._afterRewardFlow(),
          onCancel: () => this._renderRewardOverlay(savedChoices, savedOpts)
        });
        return;
      }
      this._applyPickedItem(item);
      if (item.kind === "candy_all") {
        this._runPostLevelProgression(() => this._afterRewardFlow());
        return;
      }
      this._afterRewardFlow();
    }

    // Flujo integrado con el Mapa de Actos vertical:
    // - Salas 1 a 9 del bioma: avanzan al siguiente piso dentro del bioma actual
    // - Sala 10 (Guardián) o combate especial de mapa (Sala Shiny / Élite) o Jefe de Acto: vuelven al Mapa para elegir ruta
    showEndingOverlay(earnedPackInfo = null, relic = null) {
      const overlay = document.getElementById("ending-overlay");
      if (!overlay || !this.run) return;
      this.hideMapOverlay();
      this._endingOpen = true;
      this._endingKbIdx = 0;
      const team = this.run.team || [];
      const shinyCount = team.filter(m => (m.shinyTier || 0) > 0).length;
      const relicList = (this.run.relics || []).map(rid => RELICS.find(r => r.id === rid)).filter(Boolean);
      const relicGlyphs = relicList.length
        ? relicList.map(r => `<span title="${String(r.name || "").replace(/"/g, "&quot;")}: ${String(r.desc || "").replace(/"/g, "&quot;")}">${r.glyph}</span>`).join(" ")
        : "Ninguna";
      const teamHtml = team.map(m => {
        const sm = getShinyMeta(m.shinyTier || 0);
        const sprite = getSpriteUrl(m.id, sm.useShinySprite);
        return `
          <div class="ending-mon-chip">
            <img src="${sprite}" alt="${m.name}" class="${sm.cls || ""}" onerror="this.style.display='none'" />
            <div class="ending-mon-name">${m.name}${sm.tier > 0 ? " ★" : ""}</div>
            <div class="ending-mon-sub">N.${m.level} · 👑</div>
          </div>`;
      }).join("");
      const bonusNote = [
        earnedPackInfo ? `+1 ${earnedPackInfo.label}` : "",
        relic ? `${relic.glyph} ${relic.name}` : ""
      ].filter(Boolean).join(" · ");

      overlay.innerHTML = `
        <div class="ending-modal">
          <div class="ending-crown">👑</div>
          <div class="ending-kicker">VICTORIA · FINAL DE LA HISTORIA</div>
          <div class="ending-title" id="ending-title">¡PISO 300 CONQUISTADO!</div>
          <div class="ending-boss-quote">«${STORY_DATA.bossLines[300].defeat}»</div>
          <div class="ending-epilogue">${STORY_DATA.ending}</div>
          <div class="ending-stats-row">
            <div class="ending-stat-box">
              <div class="ending-stat-label">PISO</div>
              <div class="ending-stat-val">${this.run.floor}</div>
            </div>
            <div class="ending-stat-box">
              <div class="ending-stat-label">ORO</div>
              <div class="ending-stat-val">${this.run.money} P</div>
            </div>
            <div class="ending-stat-box">
              <div class="ending-stat-label">RELIQUIAS</div>
              <div class="ending-stat-val">${relicList.length}</div>
            </div>
            <div class="ending-stat-box">
              <div class="ending-stat-label">SHINIES</div>
              <div class="ending-stat-val">${shinyCount}</div>
            </div>
          </div>
          <div class="ending-team-strip">${teamHtml}</div>
          <div class="ending-relics-line">Reliquias: ${relicGlyphs}${bonusNote ? `<br /><span class="gold-text">Botín P300: ${bonusNote}</span>` : ""}</div>
          <div class="ending-actions">
            <button type="button" class="px-btn gold" id="btn-ending-endless" onclick="game.continueIntoEndless()">♾ SEGUIR EN MODO INFINITO</button>
            <button type="button" class="px-btn" id="btn-ending-hub" onclick="game.returnToHubFromEnding()">🏠 VOLVER AL MENÚ</button>
          </div>
        </div>`;
      overlay.style.display = "flex";
      this._refreshKbFocus();
    }

    continueIntoEndless() {
      if (!this.run) return;
      const overlay = document.getElementById("ending-overlay");
      if (overlay) overlay.style.display = "none";
      this._endingOpen = false;
      this.meta.endlessUnlocked = true;
      this._saveMeta();
      this.run.mode = "endless";
      this.run.act = 4;
      this.run.actMap = generateActMap(4);
      const firstNode = (this.run.actMap.rows && this.run.actMap.rows[0] && this.run.actMap.rows[0][0]) || null;
      if (firstNode) {
        this.run.actMap.currentNodeId = firstNode.id;
        this.run.actMap.visitedNodeIds = [firstNode.id];
        this.run.actMap.biomesCompleted = 1;
        this.run.biome = firstNode.biome || this.run.biome;
        this.run.biomeModifier = firstNode.modifier || null;
      }
      this.run.inMapSpecial = false;
      this.run.inMapSpecialBattle = false;
      this.run.inPostBiomeSpecial = false;
      this._refreshTopBar();
      this._enterFloor(301, "wild");
    }

    returnToHubFromEnding() {
      const overlay = document.getElementById("ending-overlay");
      if (overlay) overlay.style.display = "none";
      this._endingOpen = false;
      this._resetBossEffects();
      this._clearEvolutionState();
      this.run = null;
      this._refreshTopBar();
      this.openHub();
    }

    _afterRewardFlow() {
      if (this.run.inMapSpecialBattle) {
        this.run.inMapSpecialBattle = false;
        this.openActMap(false);
        return;
      }
      if (this.run.inPostBiomeSpecial) {
        this.run.inPostBiomeSpecial = false;
        this.openActMap(false);
        return;
      }
      if (this.run.floor % 10 === 0) {
        this.openActMap(false);
      } else {
        const nextFloor = this.run.floor + 1;
        let nextMode = "wild";
        if (nextFloor % 10 !== 0) {
          const endlessBoost = (this.run.mode === "endless" || this.run.floor > 300) ? 0.05 : 0;
          const eliteChance = 0.12 + endlessBoost + ((this.run.curses || []).includes("destellante") ? 0.20 : 0);
          const trainerChance = 0.30 + (Number(this.run.biomeModifier?.trainerBonus) || 0);
          const r = Math.random();
          if (r < eliteChance) nextMode = "anomaly";
          else if (r < eliteChance + trainerChance) nextMode = "trainer";
        }
        this._enterFloor(nextFloor, nextMode);
      }
    }

    // Tras salir de una sala especial/campamento/tienda/pacto/cofre
    _finishSpecialRoom() {
      if (this.run.shopReturnToBattle) {
        this.run.shopReturnToBattle = false;
        document.getElementById("arena-overlay").style.display = "none";
        this._setArenaOverlayMode("");
        this.sceneMode = "battle";
        this._syncAmbientBackdrop("battle", this.run.biome, this.run.floor);
        const enemyPlate = document.getElementById("enemy-plate");
        const playerPlate = document.getElementById("player-plate");
        if (enemyPlate) enemyPlate.style.display = "";
        if (playerPlate) playerPlate.style.display = "";
        updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
        this._showMainCommands();
        return;
      }
      if (this.run.inMapSpecial) {
        this.run.inMapSpecial = false;
        this.openActMap(false);
        return;
      }
      if (this.run.inPostBiomeSpecial) {
        this.run.inPostBiomeSpecial = false;
        this.openActMap(false);
      } else {
        this.openActMap(false);
      }
    }

    // Elección tras completar 10 pisos de un bioma (NO avanza el contador de piso)
    _showPostBiomeChoice() {
      this.sceneMode = "post_biome";
      this._syncAmbientBackdrop("battle", { sky: "#23123c", ground: "#141f18" }, 0);
      document.getElementById("enemy-plate").style.display = "none";
      document.getElementById("player-plate").style.display = "none";

      const hasSaco = this.run.relics.includes("saco_lujo");
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-post-biome");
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
            <div style="font-size:16px; color:#cbd5e1;">${hasSaco ? "2 acciones (Saco de Lujo): Descansar y/o Entrenar" : "Descansar: cura 100% PS, PP y recarga Frasco"}</div>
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
      this._playSfx("ding", { volume: 0.42 });
      this.run.inPostBiomeSpecial = true;
      if (kind === "camp") {
        if (this.run.relics.includes("saco_lujo")) {
          this.sceneMode = "camp";
          this._openCampfireRoom();
          return;
        }
        this.run.bagPotionCharges = this.run.bagPotionMax ?? 2;
        if (!this.run.relics.includes("cafetera_rota")) {
          this.run.team.forEach(m => {
            if (m.hp > 0) {
              m.hp = m.maxHp;
              m.status = null;
              m.sleepTurns = 0;
              m.moves.forEach(mv => { mv.pp = mv.maxPp; });
            }
          });
          this._playSfx("recovery", { volume: 0.88, duckBgm: 0.18, duckMs: 3800 });
        }
        this._setDialog("Has descansado en el campamento. ¡Equipo y Frasco recargados!");
        this._logBattle("Campamento post-bioma: equipo curado y Frasco recargado.", "item");
        this._finishSpecialRoom();
      } else if (kind === "train") {
        this.run.team.forEach(m => {
          const prevLevel = m.level;
          const prevMax = m.maxHp;
          m.level += 2;
          m.nextXp = getXpForNextLevel(m.level);
          const st = computeStats(m, m.level, m.ivs, m.nature, m.shinyTier, this.run.relics, m.evs);
          m.stats = st; m.maxHp = st.maxHp;
          if (m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + Math.max(0, m.maxHp - prevMax));
          m._evoCheckPending = true;
          this._collectLevelUpMoves(m, prevLevel, m.level, false);
        });
        this._playSfx("levelup", { volume: 0.85, duckBgm: 0.28, duckMs: 2200 });
        this._setDialog("¡Sesión de entrenamiento completada! Todo el equipo sube +2 niveles.");
        this._logBattle("Entrenamiento post-bioma: todo el equipo subió +2 niveles.", "levelup");
        this._runPostLevelProgression(() => this._finishSpecialRoom());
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
      this._syncAmbientBackdrop("battle", { sky: "#102832", ground: "#0a161c" }, 0);
      document.getElementById("enemy-plate").style.display = "none";
      document.getElementById("player-plate").style.display = "none";

      const doors = generateNextBiomeDoors(this.run);
      this._pendingDoors = doors;
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-doors");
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
        this._logBattle(`Obtenido: ${item.name} (total: ${this.run.bag[item.ballType]}).`, "item");
      } else if (item.kind === "bag_item" && item.bagKey) {
        const qty = item.qty || 1;
        this.run.bag[item.bagKey] = (this.run.bag[item.bagKey] || 0) + qty;
        this._logBattle(`Guardado en Mochila: ${item.name} (x${this.run.bag[item.bagKey]}).`, "item");
      } else if (item.kind === "status") {
        this.run.team.forEach(m => { m.status = null; m.sleepTurns = 0; });
        this._playSfx("heal", { volume: 0.80 });
        this._logBattle(`¡${item.name} curó los problemas de estado del equipo!`, "item");
      } else if (item.kind === "heal" && target) {
        const mult = this.run.relics.includes("frasco_alquimista") ? 1.5 : 1.0;
        const amt = Math.max(1, Math.floor(target.maxHp * (item.healPct || 0.25) * mult));
        target.hp = Math.min(target.maxHp, target.hp + amt);
        this._playSfx("heal", { volume: 0.80 });
        this._logBattle(`${item.name}: ${target.name} recuperó ${amt} PS.`, "item");
      } else if (item.kind === "pp" && target) {
        const ppAmt = item.ppAmt || 10;
        (target.moves || []).forEach(mv => { mv.pp = Math.min(mv.maxPp, mv.pp + ppAmt); });
        this._playSfx("heal", { volume: 0.80 });
        this._logBattle(`${item.name}: ${target.name} restauró PP.`, "item");
      } else if (item.kind === "revive" && target) {
        target.hp = Math.max(1, Math.floor(target.maxHp * (item.healPct || 0.5)));
        target.status = null;
        target.sleepTurns = 0;
        this._playSfx("heal", { volume: 0.85 });
        this._logBattle(`${item.name}: ¡${target.name} revivió!`, "item");
      } else if (item.kind === "vitamin" && target) {
        if (!target.evs) target.evs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
        const stats = item.stats || [item.stat || "atk"];
        const evAmt = item.evAmt || 32;
        const totalEvs = () => Object.values(target.evs).reduce((a, b) => a + (b || 0), 0);
        stats.forEach(sk => {
          const remainTotal = Math.max(0, 510 - totalEvs());
          const remainStat = Math.max(0, 252 - (target.evs[sk] || 0));
          const add = Math.min(evAmt, remainTotal, remainStat);
          target.evs[sk] = (target.evs[sk] || 0) + add;
        });
        this._recomputeMonStats(target, true);
        this._logBattle(`${item.name}: EVs aumentados para ${target.name}.`, "item");
      } else if (item.kind === "money") {
        const amt = Number.isFinite(item.moneyBase)
          ? Math.round(item.moneyBase + (this.run.floor || 1) * (item.moneyPerFloor || 0))
          : (item.moneyAmt || 0);
        this.run.money += amt;
        this._logBattle(`${item.name}: +${amt} P.`, "item");
      } else if (item.kind === "pack") {
        const tier = item.packTier === "elite" ? "elite" : item.packTier === "maestro" ? "maestro" : "basico";
        if (!this.meta.packsByTier) this.meta.packsByTier = { basico: 0, elite: 0, maestro: 0 };
        this.meta.packsByTier[tier] = (this.meta.packsByTier[tier] || 0) + 1;
        this._saveMeta();
        const label = tier === "elite" ? "Sobre Espectral" : tier === "maestro" ? "Sobre Maestro" : "Sobre del Abismo";
        this._showPackToast(`¡Has recibido +1 ${label}!`, tier);
        this._logBattle(`¡Obtenido +1 ${label}!`, "item");
      } else if (item.kind === "relic") {
        const rid = item.relicId || item.id;
        if (!this.run.relics.includes(rid) || rid === "amulet_coin") {
          this.run.relics.push(rid);
        }
        const relDef = RELICS.find(r => r.id === rid);
        const relDesc = relDef?.desc || item.desc || "";
        this._setDialog(`¡Reliquia obtenida: ${item.name}!`, relDesc);
        this._logBattle(`Reliquia obtenida: ${item.name}${relDesc ? ` — ${relDesc}` : ""}.`, "item");
      } else if (item.kind === "held" && target) {
        if (!canHoldMore(target, item.heldId, this.run)) {
          if (item._shopRef) {
            item._shopRef.sold = false;
            this.run.money += (item.price || item._shopRef.finalPrice || item._shopRef.price || 350);
          }
          const max = getEffectiveMaxStack(item.heldId, this.run);
          this._setDialog(`${target.name} ya lleva el máximo de ${item.name} (${max}).`);
          this._logBattle(`No se pudo equipar ${item.name} en ${target.name}: límite maxStack (${max}).`, "minor");
          return;
        }
        target.heldItems.push(item.heldId);
        this._logBattle(`${target.name} equipó ${item.name}.`, "item");
      } else if (item.kind === "mint" && target && item.mintNature) {
        target.nature = item.mintNature;
        this._recomputeMonStats(target, true);
        const tBaseId = target.baseId || getBaseId(target.id);
        if (this.meta.unlocked[tBaseId]) {
          const u = this.meta.unlocked[tBaseId];
          if (!Array.isArray(u.unlockedNatures)) u.unlockedNatures = [u.nature || "Firme"];
          if (!u.unlockedNatures.includes(item.mintNature)) {
            u.unlockedNatures.push(item.mintNature);
          }
          this._saveMeta();
        }
        this._playSfx("stat_up", { volume: 0.80 });
        this._logBattle(`${target.name} usó ${item.name} → ${formatNaturePlain(item.mintNature)} (desbloqueada).`, "item");
      } else if (item.kind === "candy" && target) {
        const prevLevel = target.level;
        target.level += item.lvlAmt || 1;
        target.nextXp = getXpForNextLevel(target.level);
        this._recomputeMonStats(target, true);
        target._evoCheckPending = true;
        this._collectLevelUpMoves(target, prevLevel, target.level, false);
        this._playSfx("levelup", { volume: 0.85, duckBgm: 0.28, duckMs: 2200 });
        this._logBattle(`${target.name} subió a Nv.${target.level} con ${item.name}.`, "levelup");
      } else if (item.kind === "candy_all") {
        const lvlAmt = item.lvlAmt || 1;
        this.run.team.forEach(m => {
          if (!m || m.hp <= 0) return;
          const prevLevel = m.level;
          m.level += lvlAmt;
          m.nextXp = getXpForNextLevel(m.level);
          this._recomputeMonStats(m, true);
          m._evoCheckPending = true;
          this._collectLevelUpMoves(m, prevLevel, m.level, false);
        });
        this._playSfx("levelup", { volume: 0.85, duckBgm: 0.28, duckMs: 2200 });
        this._logBattle(`${item.name}: todo el equipo vivo subió +${lvlAmt} Nv.`, "levelup");
      } else if (item.kind === "evolve" && target) {
        this._triggerItemEvolution(target, item);
        return;
      } else if (item.kind === "iv_cap" && target) {
        if (item.capMode === "all") {
          target.ivs = { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 };
        } else {
          const keys = ["hp", "atk", "def", "spa", "spd", "spe"];
          const k = keys.find(key => target.ivs[key] < 31) || "atk";
          target.ivs[k] = 31;
        }
        this._recomputeMonStats(target, true);
        const tBaseId = target.baseId || getBaseId(target.id);
        if (this.meta.unlocked[tBaseId]) {
          const curIvs = this.meta.unlocked[tBaseId].ivs || (this.meta.unlocked[tBaseId].ivs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 });
          ["hp", "atk", "def", "spa", "spd", "spe"].forEach(k => {
            if ((Number(target.ivs[k]) || 0) > (Number(curIvs[k]) || 0)) curIvs[k] = Number(target.ivs[k]);
          });
          this._saveMeta();
        }
        this._logBattle(`${item.name}: IVs mejorados para ${target.name}.`, "item");
      }
      if (target) {
        const enemy = this.run.enemyParty ? this.run.enemyParty[this.run.enemyIdx] : null;
        updateBattleHUD(this.run, enemy, this._getActivePlayer(), id => this._isSpeciesCaught(id));
      }
    }

    // 3 PUERTAS CON CÁMARA HACIA EL FONDO
    _showThreeDoors(combatOnly = false) {
      this.sceneMode = "doors";
      this._syncAmbientBackdrop("battle", { sky: "#102832", ground: "#0a161c" }, 0);
      document.getElementById("enemy-plate").style.display = "none";
      document.getElementById("player-plate").style.display = "none";

      const doors = generateThreeDoors(this.run, combatOnly);
      this._pendingDoors = doors;
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-doors");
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
      this._playSfx("ding", { volume: 0.42 });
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

    _getScaledItemPrice(item) {
      const f = this.run?.floor || 1;
      const luck = getLuckInfo(this.run?.team || []);
      const base = item?.price || 350;
      const avariciaDisc = (this.run?.pacts || []).includes("avaricia") ? 0.25 : 0;
      const discMult = Math.max(0.45, 1 - (luck.shopDiscount || 0) - avariciaDisc);
      return Math.max(50, Math.round(base * (1 + f * 0.008) * discMult));
    }

    _getShopDiscountMult() {
      const luck = getLuckInfo(this.run?.team || []);
      const avariciaDisc = (this.run?.pacts || []).includes("avaricia") ? 0.25 : 0;
      return Math.max(0.45, 1 - (luck.shopDiscount || 0) - avariciaDisc);
    }

    _formatLuckBadge(item) {
      const steps = Number(item?.upgradedSteps || (item?.upgradedByLuck ? 1 : 0));
      if (steps >= 2) return `<span class="tier-label luck-boost-2">${item.tier} ★★ SUERTE ↑↑</span>`;
      if (steps === 1) return `<span class="tier-label">${item.tier} ★ SUERTE ↑</span>`;
      return `<span class="tier-label">${item.tier}</span>`;
    }

    _openVisualShop(forceNewStock = false) {
      this.sceneMode = "shop";
      this._syncAmbientBackdrop("battle", { sky: "#381c10", ground: "#1c0e24" }, 0);
      if (forceNewStock || !this.run.shopStock || this.run.shopFloor !== this.run.floor) {
        this.run.shopStock = generateMerchantStock(this.run).map(it => ({
          ...it,
          finalPrice: this._getScaledItemPrice(it),
          sold: false
        }));
        this.run.shopFloor = this.run.floor;
        if (!forceNewStock) this.run.shopRestockCount = 0;
      }
      const stock = this.run.shopStock;
      const restockCost = this._getShopRestockCost();
      const luck = getLuckInfo(this.run?.team || []);
      const avariciaOn = (this.run?.pacts || []).includes("avaricia");
      const discParts = [];
      if (luck.shopDiscount > 0) discParts.push(`Suerte -${Math.round(luck.shopDiscount * 100)}%`);
      if (avariciaOn) discParts.push(`Avaricia -25%`);
      const discText = discParts.length ? ` · Dto. ${discParts.join(" / ")}` : "";
      const discMult = this._getShopDiscountMult();
      const purifyCost = Math.round((450 + (this.run.floor || 1) * 10) * discMult);
      const tutorCost = Math.round((300 + (this.run.floor || 1) * 6) * discMult);
      const curseCount = (this.run.curses || []).length;
      const heldCount = (this.run.team || []).reduce((acc, m) => acc + ((m?.heldItems || []).length), 0);

      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-shop");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>MERCADER ABISAL (PISO ${this.run.floor}${discText})</span>
          <div class="btn-row">
            <span class="gold-text">${this.run.money} P</span>
            <button class="px-btn sm" onclick="game.restockShop()">↻ RESTOCK (${restockCost} P)</button>
            <button class="px-btn sm primary" onclick="game._finishSpecialRoom()">SALIR ▶</button>
          </div>
        </div>
        <div class="shop-services-bar">
          <button type="button" class="shop-service-btn ${curseCount > 0 ? "has-curse" : ""}" onclick="game.openShopPurify()" ${curseCount === 0 ? "disabled" : ""}>
            ✨ Purificar maldición (${curseCount}) · ${purifyCost} P
          </button>
          <button type="button" class="shop-service-btn" onclick="game.openShopRecycle()" ${heldCount === 0 ? "disabled" : ""}>
            ♻ Reciclar objeto (${heldCount}) · +50% P
          </button>
          <button type="button" class="shop-service-btn" onclick="game.openShopMoveTutor()">
            📜 Recordar movimiento · ${tutorCost} P
          </button>
        </div>
        <div class="cards-grid shop-stock-grid">
          ${stock.map((it, idx) => {
            const p = Number.isFinite(it.finalPrice) ? it.finalPrice : this._getScaledItemPrice(it);
            return `
            <div class="reward-card tier-${it.tier} ${it.sold ? "sold" : ""}" style="${it.sold ? "opacity:0.4; pointer-events:none;" : ""}" onclick="game.buyShopItem(${idx})">
              ${this._formatLuckBadge(it)}
              ${it.sprite ? `<img src="${it.sprite}" alt="${it.name}" onerror="this.style.display='none'" />` : `<div style="font-size:34px; line-height:1.1;">${it.glyph || "◈"}</div>`}
              <div style="font-family:var(--font-pixel); font-size:8px;">${it.name}</div>
              <div style="font-size:14px; color:#cbd5e1;">${it.kind === "mint" ? `Desbloquea ${formatNatureHtml(it.mintNature)}` : it.desc}</div>
              <div class="gold-text" style="font-family:var(--font-pixel); font-size:8px;">${it.sold ? "AGOTADO" : p + " P"}</div>
            </div>`;
          }).join("")}
        </div>
      `;
      this._refreshKbFocus();
    }

    openShopPurify() {
      const curses = this.run.curses || [];
      if (!curses.length) { this._openVisualShop(false); return; }
      const cost = Math.round((450 + (this.run.floor || 1) * 10) * this._getShopDiscountMult());
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-shop");
      overlay.style.display = "flex";
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>✨ PURIFICAR MALDICIÓN</span>
          <div class="btn-row">
            <span class="gold-text">${this.run.money} P</span>
            <button class="px-btn sm" onclick="game._openVisualShop(false)">↩ TIENDA</button>
          </div>
        </div>
        <div class="shop-subpanel">
          <div class="shop-sub-hint">Elige una maldición para purificarla permanentemente por <strong>${cost} P</strong> (conservas la ventaja del pacto).</div>
          <div class="shop-sublist">
            ${curses.map(cid => {
              const p = PACTS.find(x => x.id === cid) || { id: cid, name: cid, icon: "☠", curse: "Maldición activa" };
              return `<button type="button" class="shop-sub-btn curse-btn" onclick="game.purifyCurse('${cid}')">
                <span>${p.icon} <strong>${p.name}</strong></span>
                <span class="pact-curse-txt">${p.curse}</span>
                <span class="gold-text">${cost} P</span>
              </button>`;
            }).join("")}
          </div>
        </div>`;
    }

    purifyCurse(curseId) {
      const cost = Math.round((450 + (this.run.floor || 1) * 10) * this._getShopDiscountMult());
      if (this.run.money < cost) {
        this._setDialog(`Necesitas ${cost} P para purificar esa maldición.`);
        return;
      }
      const idx = (this.run.curses || []).indexOf(curseId);
      if (idx === -1) return;
      this.run.money -= cost;
      this.run.curses.splice(idx, 1);
      if (curseId === "tiempo") this.run.nextCampNoRest = false;
      if (curseId === "avaricia" || curseId === "sangre") {
        this.run.team.forEach(m => this._recomputeMonStats(m, true));
      }
      this._playSfx("recovery", { volume: 0.72 });
      const p = PACTS.find(x => x.id === curseId);
      this._logBattle(`Maldición purificada: ${p ? p.name : curseId} (-${cost} P).`, "item");
      updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
      this._openVisualShop(false);
    }

    openShopRecycle() {
      const entries = [];
      (this.run.team || []).forEach((m, tIdx) => {
        (m?.heldItems || []).forEach((hid, hIdx) => {
          const def = getHeldItemDef(hid);
          const sellPrice = Math.max(40, Math.round(((def && def.price) || 300) * 0.5));
          entries.push({ tIdx, hIdx, monName: m.name, hid, name: getHeldItemDisplayName(hid), sellPrice });
        });
      });
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-shop");
      overlay.style.display = "flex";
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>♻ RECICLAR OBJETOS EQUIPADOS</span>
          <div class="btn-row">
            <span class="gold-text">${this.run.money} P</span>
            <button class="px-btn sm" onclick="game._openVisualShop(false)">↩ TIENDA</button>
          </div>
        </div>
        <div class="shop-subpanel">
          <div class="shop-sub-hint">Vende objetos equipados de tu equipo por el 50% de su valor base.</div>
          <div class="shop-sublist">
            ${entries.length ? entries.map(e => `
              <button type="button" class="shop-sub-btn" onclick="game.recycleHeldItem(${e.tIdx}, ${e.hIdx})">
                <span><strong>${e.name}</strong> <small>(${e.monName})</small></span>
                <span class="gold-text">+${e.sellPrice} P</span>
              </button>`).join("") : `<div class="shop-sub-hint">Tu equipo no lleva objetos equipados.</div>`}
          </div>
        </div>`;
    }

    recycleHeldItem(teamIdx, heldIdx) {
      const m = this.run.team[teamIdx];
      if (!m || !m.heldItems || m.heldItems[heldIdx] === undefined) return;
      const hid = m.heldItems.splice(heldIdx, 1)[0];
      const def = getHeldItemDef(hid);
      const sellPrice = Math.max(40, Math.round(((def && def.price) || 300) * 0.5));
      this.run.money += sellPrice;
      this._playSfx("ding", { volume: 0.45 });
      this._logBattle(`Reciclado ${getHeldItemDisplayName(hid)} de ${m.name} (+${sellPrice} P).`, "item");
      updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
      this.openShopRecycle();
    }

    openShopMoveTutor(freeFromRoom = false) {
      this._freeTutorRoom = !!freeFromRoom;
      const cost = this._freeTutorRoom ? 0 : Math.round((300 + (this.run.floor || 1) * 6) * this._getShopDiscountMult());
      const backBtn = this._freeTutorRoom
        ? `<button class="px-btn sm" onclick="game._freeTutorRoom=false; game._openTutorForgeRoom()">↩ VOLVER</button>`
        : `<button class="px-btn sm" onclick="game._openVisualShop(false)">↩ TIENDA</button>`;
      const costLbl = this._freeTutorRoom ? "GRATIS" : `${cost} P`;
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode(this._freeTutorRoom ? "mode-special" : "mode-shop");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>📜 RECORDAR MOVIMIENTO (${costLbl})</span>
          <div class="btn-row">
            <span class="gold-text">${this.run.money} P</span>
            ${backBtn}
          </div>
        </div>
        <div class="shop-subpanel">
          <div class="shop-sub-hint">Elige un Pokémon para recordar un movimiento de su learnset o especiales desbloqueados.</div>
          <div class="cards-grid">
            ${(this.run.team || []).map((m, idx) => `
              <div class="reward-card tier-raro" onclick="game.selectTutorMon(${idx})">
                <img src="${getSpriteUrl(m.id, getShinyMeta(m.shinyTier).useShinySprite)}" alt="${m.name}" onerror="this.style.display='none'" />
                <div style="font-family:var(--font-pixel); font-size:8px;">${m.name}</div>
                <div style="font-size:14px; color:#cbd5e1;">Nv.${m.level} · ${(m.moves || []).length} mov.</div>
              </div>`).join("")}
          </div>
        </div>`;
      this._refreshKbFocus();
    }

    selectTutorMon(teamIdx) {
      const m = this.run.team[teamIdx];
      if (!m) return;
      const cost = this._freeTutorRoom ? 0 : Math.round((300 + (this.run.floor || 1) * 6) * this._getShopDiscountMult());
      const costLbl = this._freeTutorRoom ? "GRATIS" : `${cost} P`;
      const baseId = m.baseId || getBaseId(m.id);
      const baseSp = this.pokedex.find(p => p.id === baseId) || SEED_POKEMON.find(p => p.id === baseId) || m;
      const known = new Set((m.moves || []).map(mv => mv.name));
      const pool = [];
      const seen = new Set();
      const pushMv = (mv, tag) => {
        if (!mv || seen.has(mv.name) || known.has(mv.name)) return;
        seen.add(mv.name);
        pool.push({ mv, tag });
      };
      (m.unlockedSpecialMoves || []).forEach(n => pushMv(getMoveByName(n), "✦ Especial"));
      getLearnsetForSpecies(baseSp).filter(e => e.level <= m.level).forEach(e => pushMv(e.move || getMoveByName(e.name), `Nv.${e.level}`));
      getLearnsetForSpecies(m).filter(e => e.level <= m.level).forEach(e => pushMv(e.move || getMoveByName(e.name), `Nv.${e.level}`));

      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode(this._freeTutorRoom ? "mode-special" : "mode-shop");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>📜 ${m.name.toUpperCase()} · ELIGE MOVIMIENTO (${costLbl})</span>
          <div class="btn-row">
            <span class="gold-text">${this.run.money} P</span>
            <button class="px-btn sm" onclick="game.openShopMoveTutor(${this._freeTutorRoom ? "true" : "false"})">↩ EQUIPO</button>
          </div>
        </div>
        <div class="shop-subpanel">
          <div class="shop-sublist">
            ${pool.length ? pool.map(p => `
              <button type="button" class="shop-sub-btn" onclick="game.pickTutorMove(${teamIdx}, '${String(p.mv.name).replace(/'/g, "\\'")}')">
                <span><strong>${p.mv.name}</strong> <small style="color:${TYPE_COLORS[p.mv.type] || "#94a3b8"}">${p.mv.type}</small> · <small>${p.tag}</small></span>
                <span class="gold-text">${p.mv.power ? `Pot ${p.mv.power}` : "Estado"} · PP ${p.mv.maxPp}</span>
              </button>`).join("") : `<div class="shop-sub-hint">${m.name} ya conoce todos los movimientos disponibles para su nivel.</div>`}
          </div>
        </div>`;
      this._refreshKbFocus();
    }

    pickTutorMove(teamIdx, moveName) {
      const m = this.run.team[teamIdx];
      if (!m) return;
      const cost = this._freeTutorRoom ? 0 : Math.round((300 + (this.run.floor || 1) * 6) * this._getShopDiscountMult());
      const costLbl = this._freeTutorRoom ? "GRATIS" : `${cost} P`;
      if (this.run.money < cost) {
        this._setDialog(`Necesitas ${cost} P para recordar un movimiento.`);
        return;
      }
      if ((m.moves || []).length < 4) {
        this.teachTutorMove(teamIdx, moveName, -1);
        return;
      }
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode(this._freeTutorRoom ? "mode-special" : "mode-shop");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>REEMPLAZAR MOVIMIENTO POR ${moveName.toUpperCase()} (${costLbl})</span>
          <button class="px-btn sm" onclick="game.selectTutorMon(${teamIdx})">↩ CANCELAR</button>
        </div>
        <div class="shop-subpanel">
          <div class="shop-sublist">
            ${m.moves.map((mv, rIdx) => `
              <button type="button" class="shop-sub-btn" onclick="game.teachTutorMove(${teamIdx}, '${String(moveName).replace(/'/g, "\\'")}', ${rIdx})">
                <span>Olvidar <strong>${mv.name}</strong> <small style="color:${TYPE_COLORS[mv.type] || "#94a3b8"}">${mv.type}</small></span>
                <span class="gold-text">${costLbl}</span>
              </button>`).join("")}
          </div>
        </div>`;
      this._refreshKbFocus();
    }

    teachTutorMove(teamIdx, moveName, replaceIdx = -1) {
      const m = this.run.team[teamIdx];
      const mv = getMoveByName(moveName);
      if (!m || !mv) return;
      const wasFree = !!this._freeTutorRoom;
      const cost = wasFree ? 0 : Math.round((300 + (this.run.floor || 1) * 6) * this._getShopDiscountMult());
      if (this.run.money < cost) {
        this._setDialog(`Necesitas ${cost} P para recordar un movimiento.`);
        return;
      }
      this.run.money -= cost;
      const newMv = { ...mv, pp: mv.maxPp };
      if (replaceIdx >= 0 && replaceIdx < m.moves.length) {
        m.moves[replaceIdx] = newMv;
      } else {
        m.moves.push(newMv);
      }
      this._playSfx("stat_up", { volume: 0.72 });
      this._logBattle(`${m.name} recordó ${mv.name} (${wasFree ? "Gratis" : `-${cost} P`}).`, "levelup");
      updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
      if (wasFree) {
        this._freeTutorRoom = false;
        this._finishSpecialRoom();
      } else {
        this._openVisualShop(false);
      }
    }

    restockShop() {
      const cost = this._getShopRestockCost();
      if (this.run.money < cost) {
        this._setDialog(`Necesitas ${cost} P para hacer restock en la tienda.`);
        return;
      }
      this.run.money -= cost;
      this.run.shopRestockCount = (this.run.shopRestockCount || 0) + 1;
      this._playSfx("ding", { volume: 0.42 });
      this._setDialog(`¡Tienda renovada! El próximo restock costará ${this._getShopRestockCost()} P.`);
      updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
      this._openVisualShop(true);
    }

    buyShopItem(idx) {
      const it = this.run.shopStock && this.run.shopStock[idx];
      if (!it || it.sold) return;
      const cost = Number.isFinite(it.finalPrice) ? it.finalPrice : this._getScaledItemPrice(it);
      if (this.run.money < cost) {
        this._setDialog("No tienes suficientes monedas para ese artículo.");
        return;
      }
      this.run.money -= cost;
      it.sold = true;
      const isHeal = ["heal", "revive", "status", "pp"].includes(it.kind);
      if (!isHeal && it.kind !== "candy" && it.kind !== "candy_all") {
        this._playSfx("item_found", { volume: 0.80, duckBgm: 0.45, duckMs: 1600 });
      }
      if (this._tryAutoStoreConsumable(it)) {
        updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
        this._openVisualShop(false);
        return;
      }
      if (this._itemNeedsTarget(it)) {
        const itemWithRef = { ...it, _shopRef: it, price: cost };
        this.openPartyMenu(false, { item: itemWithRef, onDone: () => this._openVisualShop(false) });
        return;
      }
      this._applyPickedItem(it);
      if (it.kind === "candy_all") {
        this._runPostLevelProgression(() => {
          updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
          this._openVisualShop(false);
        });
        return;
      }
      updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
      this._openVisualShop(false);
    }

    _openCampfireRoom(isSecondAction = false) {
      this._syncAmbientBackdrop("battle", { sky: "#1a2238", ground: "#3b1d0c" }, 0);
      if (!isSecondAction) {
        this.run.campActionsLeft = this.run.relics.includes("saco_lujo") ? 2 : 1;
      }
      const left = this.run.campActionsLeft || 1;
      const noRestCoffee = this.run.relics.includes("cafetera_rota");
      const noRestTiempo = !!(this.run.nextCampNoRest || (this.run.curses || []).includes("tiempo"));
      const noRest = noRestCoffee || noRestTiempo;
      const noRestMsg = noRestCoffee
        ? "Desactivado por Cafetera Rota"
        : noRestTiempo
          ? "Bloqueado por Pacto del Tiempo"
          : "Cura 100% PS/PP y recarga Frasco";
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-camp");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>CAMPAMENTO DE RUTA (PISO ${this.run.floor})</span>
          <span class="gold-text">${left > 1 ? `Te quedan ${left} acciones (Saco de Lujo)` : "Elige una acción"}</span>
        </div>
        <div class="cards-grid">
          <div class="reward-card tier-raro ${noRest ? "sold" : ""}" style="${noRest ? "opacity:0.45; pointer-events:none;" : ""}" onclick="game.campAction('rest')">
            <div style="font-size:32px;">🔥</div>
            <div style="font-family:var(--font-pixel); font-size:8px;">DESCANSAR</div>
            <div style="font-size:16px;">${noRestMsg}</div>
          </div>
          <div class="reward-card tier-epico" onclick="game.campAction('train')">
            <div style="font-size:32px;">⚔</div>
            <div style="font-family:var(--font-pixel); font-size:8px;">ENTRENAR</div>
            <div style="font-size:16px;">Sube +2 niveles a todo tu equipo</div>
          </div>
        </div>
      `;
      this._refreshKbFocus();
    }

    campAction(kind) {
      const noRestTiempo = !!(this.run.nextCampNoRest || (this.run.curses || []).includes("tiempo"));
      if (kind === "rest" && (this.run.relics.includes("cafetera_rota") || noRestTiempo)) return;
      const finishOne = () => {
        this.run.campActionsLeft = Math.max(0, (this.run.campActionsLeft || 1) - 1);
        if (this.run.campActionsLeft > 0) {
          this._openCampfireRoom(true);
        } else {
          if (noRestTiempo) {
            this.run.nextCampNoRest = false;
            this.run.curses = (this.run.curses || []).filter(c => c !== "tiempo");
          }
          this._finishSpecialRoom();
        }
      };
      if (kind === "rest") {
        this.run.bagPotionCharges = this.run.bagPotionMax ?? 2;
        this.run.team.forEach(m => {
          if (m.hp > 0) {
            m.hp = m.maxHp;
            m.status = null;
            m.sleepTurns = 0;
            m.moves.forEach(mv => { mv.pp = mv.maxPp; });
          }
        });
        this._playSfx("recovery", { volume: 0.88, duckBgm: 0.18, duckMs: 3800 });
        this._logBattle("Campamento: equipo curado y Frasco recargado.", "item");
        finishOne();
      } else {
        this.run.team.forEach(m => {
          const prevLevel = m.level;
          m.level += 2;
          m.nextXp = getXpForNextLevel(m.level);
          this._recomputeMonStats(m, true);
          m._evoCheckPending = true;
          this._collectLevelUpMoves(m, prevLevel, m.level, false);
        });
        this._playSfx("levelup", { volume: 0.85, duckBgm: 0.28, duckMs: 2200 });
        this._logBattle("Campamento: todo el equipo subió +2 niveles.", "levelup");
        this._runPostLevelProgression(finishOne);
      }
    }

    _openAscensionShrine() {
      this._syncAmbientBackdrop("battle", { sky: "#0c2538", ground: "#181030" }, 0);
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-shrine");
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
      if (active) {
        const baseId = active.baseId || getBaseId(active.id);
        const permShinyBefore = Math.max(0, (active.shinyTier || 0) - (active._tempShinyBonus || 0));
        this._markDexSeen(active.id);
        this._markDexSeen(baseId);
        if (!this.meta.unlocked[baseId]) {
          this.meta.unlocked[baseId] = this._defaultUnlockedEntry({
            catches: 1,
            candies: 0,
            shinyTier: permShinyBefore,
            nature: active.nature,
            ivs: { ...(active.ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }) }
          });
        }
        const u = this.meta.unlocked[baseId];
        if (kind === "shiny") {
          active.shinyTier = Math.min(3, (active.shinyTier || 0) + 1);
          const permAfter = Math.min(3, permShinyBefore + 1);
          u.shinyTier = Math.max(u.shinyTier || 0, permAfter);
        } else {
          const baseSp = this.pokedex.find(p => p.id === baseId) || SEED_POKEMON.find(p => p.id === baseId) || active;
          const specList = getSpecialMoves(baseSp);
          if (!Array.isArray(u.unlockedSpecialMoves)) {
            u.unlockedSpecialMoves = u.eggUnlocked ? [specList[0]] : [];
          }
          const nextMv = specList.find(m => !u.unlockedSpecialMoves.includes(m));
          if (nextMv) {
            u.unlockedSpecialMoves.push(nextMv);
          }
          u.eggUnlocked = true;
        }
        this._saveMeta();
      }
      if (kind === "shiny") {
        this._playSfx("shiny", { volume: 0.95, duckBgm: 0.22, duckMs: 2800 });
        setTimeout(() => this._playSfx("item_major", { volume: 0.85, duckBgm: 0.26, duckMs: 2400 }), 520);
      } else {
        this._playSfx("item_major", { volume: 0.85, duckBgm: 0.26, duckMs: 2400 });
      }
      this._finishSpecialRoom();
    }

    // =========================================================================
    // MAPA VERTICAL RAMIFICADO POR ACTOS (contenedor independiente #map-overlay)
    // =========================================================================
    toggleActMapPeek() {
      if (!this.run) return;
      if (this._mapOpen && this._mapPeekOnly) {
        this.closeActMapPeek();
        return;
      }
      if (!this._mapOpen) {
        this.openActMap(true);
      }
    }

    closeActMapPeek() {
      if (!this._mapPeekOnly) return;
      const mapEl = document.getElementById("map-overlay");
      if (mapEl) mapEl.style.display = "none";
      const bagEl = document.getElementById("oob-bag-overlay");
      if (bagEl) bagEl.style.display = "none";
      this._oobBagOpen = false;
      this._mapOpen = false;
      this._mapPeekOnly = false;
      this._refreshKbFocus();
    }

    openMapBagMenu() {
      if (!this.run) return;
      const el = document.getElementById("oob-bag-overlay");
      if (!el) return;
      this._oobBagOpen = true;
      const bag = this.run.bag || {};
      const pInfo = this._getScaledPotionInfo();
      const charges = this.run.bagPotionCharges ?? 0;
      const maxCharges = this.run.bagPotionMax ?? 2;
      const defs = [
        { key: "potion",      name: "Poción",          meta: "25% PS",       kind: "bag_heal",   healPct: 0.25 },
        { key: "superpotion", name: "Superpoción",     meta: "50% PS",       kind: "bag_heal",   healPct: 0.50 },
        { key: "hyperpotion", name: "Hiperpoción",     meta: "75% PS",       kind: "bag_heal",   healPct: 0.75 },
        { key: "maxpotion",   name: "Poción Máxima",   meta: "100% PS",      kind: "bag_heal",   healPct: 1.00 },
        { key: "revive",      name: "Revivir",         meta: "Revive 50%",   kind: "bag_revive", healPct: 0.50 },
        { key: "maxrevive",   name: "Revivir Máx.",    meta: "Revive 100%",  kind: "bag_revive", healPct: 1.00 },
        { key: "fullheal",    name: "Cura Total",      meta: "Cura estado",  kind: "bag_status" },
        { key: "ether",       name: "Éter",            meta: "+10 PP",       kind: "bag_ether",  ppAmt: 10 },
        { key: "elixir",      name: "Elixir",          meta: "PP al 100%",   kind: "bag_elixir", ppAmt: 99 }
      ];
      const entries = [];
      if (charges > 0) {
        entries.push({ isFlask: true, name: pInfo.name, qty: `${charges}/${maxCharges}`, meta: `${Math.round(pInfo.pct * 100)}% PS (Frasco)` });
      }
      defs.forEach(d => {
        if ((bag[d.key] || 0) > 0) entries.push({ ...d, qty: `x${bag[d.key]}` });
      });

      this._mapBagEntries = entries;
      this._oobBagKbIdx = 0;
      el.style.display = "flex";
      el.innerHTML = `
        <div class="oob-bag-modal">
          <div class="oob-bag-head">
            <span>🎒 MOCHILA DE VIAJE (SIN GASTAR TURNO)</span>
            <button type="button" class="px-btn sm primary" onclick="game.closeMapBagMenu()">✕ CERRAR</button>
          </div>
          <div class="oob-bag-grid">
            ${entries.length ? entries.map((e, idx) => `
              <button type="button" class="oob-bag-btn" onclick="game.useMapBagEntry(${idx})">
                <span class="oob-bag-name">${e.name} <strong>${e.qty}</strong></span>
                <span class="oob-bag-meta">${e.meta}</span>
              </button>
            `).join("") : `<div class="oob-bag-empty">No tienes consumibles de curación, estado o PP disponibles.</div>`}
          </div>
        </div>`;
      this._refreshKbFocus();
    }

    useMapBagEntry(idx) {
      const e = this._mapBagEntries && this._mapBagEntries[idx];
      if (!e) return;
      const item = e.isFlask
        ? { kind: "bag_potion", name: e.name }
        : { kind: e.kind, bagKey: e.key, name: e.name, healPct: e.healPct, ppAmt: e.ppAmt };
      const bagEl = document.getElementById("oob-bag-overlay");
      if (bagEl) bagEl.style.display = "none";
      this._oobBagOpen = false;
      this.openPartyMenu(false, {
        item,
        isBagAction: true,
        outOfBattle: true,
        fromMapBag: true,
        onDone: () => this.openMapBagMenu(),
        onCancel: () => this.openMapBagMenu()
      });
    }

    closeMapBagMenu() {
      const el = document.getElementById("oob-bag-overlay");
      if (el) el.style.display = "none";
      this._oobBagOpen = false;
      this._refreshKbFocus();
    }

    _biomeHasNewSpecies(biome) {
      if (!biome || !Array.isArray(biome.types)) return false;
      return this.pokedex.some(p =>
        (p.types || []).some(t => biome.types.includes(t)) && !this._isSpeciesCaught(p.id)
      );
    }

    openActMap(peekOnly = false, previewMapOverride = null) {
      const isPreview = !!previewMapOverride;
      if (!isPreview && !this.run) return;
      if (!isPreview && !this.run.actMap) {
        this.run.act = this.run.act || 1;
        this.run.actMap = generateActMap(this.run.act);
      }
      const effectivePeek = !!peekOnly || isPreview;
      // En modo consulta NO tocar sceneMode, #arena-overlay, _pendingRewards ni placas de combate
      if (!effectivePeek) {
        this.sceneMode = "map";
        const arenaOv = document.getElementById("arena-overlay");
        if (arenaOv) arenaOv.style.display = "none";
        this._setArenaOverlayMode("");
        const ep = document.getElementById("enemy-plate");
        const pp = document.getElementById("player-plate");
        if (ep) ep.style.display = "none";
        if (pp) pp.style.display = "none";
      }
      this._mapOpen = true;
      this._mapPeekOnly = effectivePeek;
      const map = previewMapOverride || this.run.actMap;
      const boss = map.boss;
      const actTheme = `act-theme-${((Number(map.act || 1) - 1) % 3) + 1}`;
      const visitedSet = new Set(map.visitedNodeIds || []);
      const visitedEdgeSet = new Set(map.visitedEdges || []);
      let reachableSet = new Set();
      if (!effectivePeek) {
        if (!map.currentNodeId) {
          (map.rows[0] || []).forEach(n => reachableSet.add(n.id));
        } else {
          const curNode = map.nodesById[map.currentNodeId];
          if (curNode && Array.isArray(curNode.edges)) {
            curNode.edges.forEach(eid => reachableSet.add(eid));
          }
        }
      }

      const rowSpacing = 98;
      const topPad = 122;
      const bottomPad = 78;
      const totalRows = map.rows.length;
      const totalH = topPad + bottomPad + (totalRows - 1) * rowSpacing;
      const yForRow = (r) => totalH - bottomPad - r * rowSpacing;

      const edgeLines = [];
      for (let r = 0; r < totalRows - 1; r++) {
        for (const node of map.rows[r]) {
          const x1 = node.xPct * 10;
          const y1 = yForRow(node.row);
          for (const tgtId of (node.edges || [])) {
            const tgt = map.nodesById[tgtId];
            if (!tgt) continue;
            const x2 = tgt.xPct * 10;
            const y2 = yForRow(tgt.row);
            const eKey = `${node.id}->${tgt.id}`;
            const cls = visitedEdgeSet.has(eKey)
              ? "edge-visited"
              : (node.id === map.currentNodeId && reachableSet.has(tgt.id) ? "edge-reachable" : "edge-locked");
            edgeLines.push(`<line class="map-edge ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" />`);
          }
        }
      }

      const specialMeta = {
        shop:            { icon: "🏮", label: "Mercader" },
        camp:            { icon: "🔥", label: "Campamento" },
        pact:            { icon: "🩸", label: "Pacto" },
        chest:           { icon: "🧰", label: "Cofre" },
        shiny_room:      { icon: "✨", label: "Sala Shiny" },
        mystery:         { icon: "❓", label: "Evento ?" },
        tutor:           { icon: "⚒", label: "Tutor/Forja" },
        elite:           { icon: "👑", label: "Élite" },
        tcg_altar:       { icon: "🃏", label: "Altar TCG" },
        purify_fountain: { icon: "⛲", label: "Purificación" },
        mastery_station: { icon: "⭐", label: "Maestría" }
      };

      const nodesHtml = [];
      for (let r = 0; r < totalRows; r++) {
        for (const node of map.rows[r]) {
          const isVis = visitedSet.has(node.id);
          const isCur = map.currentNodeId === node.id;
          const isReach = reachableSet.has(node.id);
          const stateCls = isCur ? "is-current is-visited" : isVis ? "is-visited" : isReach ? "is-reachable" : "is-locked";
          const yPx = yForRow(node.row);
          const clickAttr = isReach ? `onclick="game.selectActMapNode('${node.id}')"` : "";

          if (node.type === "boss") {
            nodesHtml.push(`
              <div class="map-node-wrap map-type-boss ${stateCls}" data-row="${node.row}" style="left:${node.xPct}%; top:${yPx}px;" ${clickAttr} title="${boss.name} (Piso ${boss.floor})">
                <div class="map-node-circle map-node-boss" style="border-color:${boss.color}; box-shadow:0 0 28px ${boss.color}88;">
                  <img src="${boss.img}" alt="${boss.name}" />
                </div>
                <span class="map-node-label map-boss-label">${boss.name.toUpperCase()} · P${boss.floor}</span>
              </div>`);
          } else if (node.type === "biome") {
            const b = node.biome;
            const tCol = TYPE_COLORS[b.types[0]] || "#a78bfa";
            const posX = (b.col * 33.3333).toFixed(4);
            const posY = b.row * 100;
            const mod = node.modifier;
            const hasNew = this._biomeHasNewSpecies(b);
            const bStart = ((Number(map.act || 1) - 1) * 100) + node.biomeIndex * 10 + 1;
            const bEnd = bStart + 9;
            const rivalFloor = (RIVAL_FLOORS || []).find(f => f >= bStart && f <= bEnd);
            const tipParts = [`Bioma ${b.name} (${b.types.join("/")}) · P${bStart}–P${bEnd}`];
            if (rivalFloor) tipParts.push(`⚔ RIVAL en Piso ${rivalFloor}`);
            if (mod) tipParts.push(`${mod.icon} ${mod.label}: ${mod.desc}`);
            if (hasNew) tipParts.push("NEW: ¡Especies sin capturar disponibles!");
            const tip = tipParts.join(" · ").replace(/"/g, "&quot;");
            nodesHtml.push(`
              <div class="map-node-wrap map-type-biome ${stateCls}" data-row="${node.row}" style="left:${node.xPct}%; top:${yPx}px;" ${clickAttr} title="${tip}">
                <div class="map-node-circle map-node-biome" style="background-image:url('assets/${b.sheet}'); background-size:400% 200%; background-position:${posX}% ${posY}%; border-color:${tCol};">
                  ${isVis ? `<span class="map-node-check">✓</span>` : ""}
                </div>
                ${mod ? `<span class="map-mod-badge" title="${mod.label}: ${mod.desc}">${mod.icon}</span>` : ""}
                ${hasNew && !isVis ? `<span class="map-new-badge">NEW</span>` : ""}
                ${rivalFloor ? `<span class="map-rival-badge" title="Combate contra el Rival en Piso ${rivalFloor}">⚔ P${rivalFloor}</span>` : ""}
                <span class="map-node-label">${b.name}</span>
              </div>`);
          } else {
            const sm = specialMeta[node.type] || { icon: "◆", label: node.type };
            nodesHtml.push(`
              <div class="map-node-wrap map-type-${node.type} ${stateCls}" data-row="${node.row}" style="left:${node.xPct}%; top:${yPx}px;" ${clickAttr} title="${sm.label}">
                <div class="map-node-circle map-node-special special-${node.type}">
                  <span class="map-special-icon">${sm.icon}</span>
                  ${isVis ? `<span class="map-node-check">✓</span>` : ""}
                </div>
                <span class="map-node-label">${sm.label}</span>
              </div>`);
          }
        }
      }

      const mapOverlay = document.getElementById("map-overlay");
      if (!mapOverlay) return;
      mapOverlay.style.display = "flex";
      const curseCount = this.run ? (this.run.curses || []).length : 0;
      const isEndless = !!(this.run && this.run.mode === "endless" && !isPreview);
      const actIntroText = (!isEndless && STORY_DATA.actIntros && STORY_DATA.actIntros[map.act]) ? STORY_DATA.actIntros[map.act] : "";
      const actBannerHtml = actIntroText ? `<div class="act-story-banner">${actIntroText}</div>` : "";
      const moneyHtml = this.run ? `<span class="gold-text">${this.run.money} P</span>` : "";
      const bagBtnHtml = (this.run && !isPreview) ? `<button type="button" class="px-btn sm" onclick="game.openMapBagMenu()">🎒 MOCHILA</button>` : "";
      const closeBtnHtml = (effectivePeek && !isPreview) ? `<button type="button" class="px-btn sm primary" onclick="game.closeActMapPeek()">✕ CERRAR</button>` : "";
      mapOverlay.innerHTML = `
        <div class="act-map-parchment ${actTheme}">
          <div class="overlay-header act-map-head">
            <span>🗺 ${isEndless ? "♾ " : ""}ACTO ${map.act} · RUTA HACIA ${boss.name.toUpperCase()}</span>
            <div class="btn-row">
              <span class="map-stat-pill">Biomas: ${map.biomesCompleted || 0}/9</span>
              ${curseCount > 0 ? `<span class="map-curse-pill">☠ ${curseCount}</span>` : ""}
              ${moneyHtml}
              ${bagBtnHtml}
              ${closeBtnHtml}
            </div>
          </div>
          ${actBannerHtml}
          <div class="act-map-scroll" id="act-map-scroll">
            <div class="act-map-canvas" style="height:${totalH}px;">
              <svg class="act-map-svg" viewBox="0 0 1000 ${totalH}" preserveAspectRatio="none">${edgeLines.join("")}</svg>
              ${nodesHtml.join("")}
            </div>
          </div>
        </div>`;

      const scrollEl = document.getElementById("act-map-scroll");
      if (scrollEl) {
        const focusRow = map.currentNodeId ? Math.min(totalRows - 1, (map.nodesById[map.currentNodeId]?.row || 0) + 1) : 0;
        const focusY = yForRow(focusRow);
        const viewH = scrollEl.clientHeight || 420;
        scrollEl.scrollTop = Math.max(0, focusY - viewH * 0.65);
      }
      if (!effectivePeek && this.run) {
        if (actIntroText) {
          if (!this.run.shownActIntros) this.run.shownActIntros = {};
          if (!this.run.shownActIntros[map.act]) {
            this.run.shownActIntros[map.act] = true;
            this._logBattle(actIntroText, "boss");
            this._setDialog(actIntroText, `Biomas completados: ${map.biomesCompleted || 0}/9 antes de ${boss.name}.`);
          } else {
            this._setDialog(`Acto ${map.act} · Elige el siguiente nodo en el mapa.`, `Biomas completados: ${map.biomesCompleted || 0}/9 antes de ${boss.name}.`);
          }
        } else {
          this._setDialog(`Acto ${map.act} · Elige el siguiente nodo en el mapa.`, `Biomas completados: ${map.biomesCompleted || 0}/9 antes de ${boss.name}.`);
        }
      }
      this._refreshKbFocus();
    }

    selectActMapNode(nodeId) {
      if (!this.run || !this.run.actMap || this._mapPeekOnly) return;
      const map = this.run.actMap;
      const node = map.nodesById[nodeId];
      if (!node) return;
      const reachable = !map.currentNodeId
        ? (map.rows[0] || []).some(n => n.id === nodeId)
        : (map.nodesById[map.currentNodeId]?.edges || []).includes(nodeId);
      if (!reachable) return;

      this._playSfx("ding", { volume: 0.45 });
      if (map.currentNodeId) {
        map.visitedEdges.push(`${map.currentNodeId}->${nodeId}`);
      }
      if (!map.visitedNodeIds.includes(nodeId)) {
        map.visitedNodeIds.push(nodeId);
      }
      map.currentNodeId = nodeId;
      this.hideMapOverlay();

      if (node.type === "biome") {
        this.run.biome = node.biome;
        this.run.biomeModifier = node.modifier || null;
        map.biomesCompleted = node.biomeIndex + 1;
        const startFloor = ((this.run.act || 1) - 1) * 100 + node.biomeIndex * 10 + 1;
        this._enterFloor(startFloor, "wild");
      } else if (node.type === "boss") {
        this.run.biomeModifier = null;
        this._enterFloor((this.run.act || 1) * 100, "boss");
      } else if (node.type === "shop") {
        this.run.inMapSpecial = true;
        this.run.lastShopFloor = this.run.floor;
        this._openVisualShop(true);
      } else if (node.type === "camp") {
        this.run.inMapSpecial = true;
        this.sceneMode = "camp";
        this._openCampfireRoom(false);
      } else if (node.type === "pact") {
        this.run.inMapSpecial = true;
        this._openPactShrine();
      } else if (node.type === "chest") {
        this.run.inMapSpecial = true;
        this._openTreasureChestRoom();
      } else if (node.type === "shiny_room") {
        this.run.inMapSpecialBattle = true;
        this._enterFloor(this.run.floor || 1, "shiny_room");
      } else if (node.type === "elite") {
        this.run.inMapSpecialBattle = true;
        this._enterFloor(this.run.floor || 1, "elite");
      } else if (node.type === "mystery") {
        this.run.inMapSpecial = true;
        this._openMysteryEventRoom();
      } else if (node.type === "tutor") {
        this.run.inMapSpecial = true;
        this._openTutorForgeRoom();
      } else if (node.type === "tcg_altar") {
        this.run.inMapSpecial = true;
        this._openTcgAltarRoom();
      } else if (node.type === "purify_fountain") {
        this.run.inMapSpecial = true;
        this._openPurifyFountainRoom();
      } else if (node.type === "mastery_station") {
        this.run.inMapSpecial = true;
        this._openMasteryStationRoom();
      }
    }

    // =========================================================================
    // NUEVAS SALAS ESPECIALES DEL MAPA
    // =========================================================================
    _openMysteryEventRoom() {
      this.sceneMode = "mystery";
      this._syncAmbientBackdrop("battle", { sky: "#1f123d", ground: "#0f0a1c" }, 0);
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-special");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>❓ EVENTO MISTERIOSO DEL ABISMO</span>
          <span class="gold-text">${this.run.money} P</span>
        </div>
        <div class="cards-grid">
          <div class="reward-card tier-raro" onclick="game.chooseMysteryOption('gamble')">
            <div style="font-size:34px;">🎲</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px;">COFRE SECRETO</div>
            <div style="font-size:14px; color:#cbd5e1;">60% tesoro de oro (+${350 + (this.run.floor || 1) * 18} P) / 40% trampa (-15% PS).</div>
          </div>
          <div class="reward-card tier-epico" onclick="game.chooseMysteryOption('balls')">
            <div style="font-size:34px;">◓</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px;">CAJA DE POKEBALLS</div>
            <div style="font-size:14px; color:#cbd5e1;">Recibe 2 Veloz Balls, 2 Ocaso Balls y 2 Sana Balls.</div>
          </div>
          <div class="reward-card tier-comun" onclick="game.chooseMysteryOption('skip')">
            <div style="font-size:34px;">🚶</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px;">SEGUIR ADELANTE</div>
            <div style="font-size:14px; color:#cbd5e1;">No arriesgas nada y recuperas 10% PS en el equipo.</div>
          </div>
        </div>`;
      this._refreshKbFocus();
    }

    chooseMysteryOption(opt) {
      if (opt === "gamble") {
        if (Math.random() < 0.6) {
          const gain = 350 + (this.run.floor || 1) * 18;
          this.run.money += gain;
          this._playSfx("item_found", { volume: 0.8 });
          this._logBattle(`Evento misterioso: ¡encontraste +${gain} P!`, "item");
          this._setDialog(`¡Suerte! El cofre contenía +${gain} P.`);
        } else {
          this.run.team.forEach(m => { if (m && m.hp > 0) m.hp = Math.max(1, Math.floor(m.hp * 0.85)); });
          this._playSfx("stat_down", { volume: 0.7 });
          this._logBattle("Evento misterioso: ¡trampa! Tu equipo perdió 15% PS.", "damage");
          this._setDialog("¡Una trampa de esporas! El equipo perdió 15% PS.");
        }
      } else if (opt === "balls") {
        this.run.bag.quickball = (this.run.bag.quickball || 0) + 2;
        this.run.bag.duskball = (this.run.bag.duskball || 0) + 2;
        this.run.bag.healball = (this.run.bag.healball || 0) + 2;
        this._playSfx("item_found", { volume: 0.75 });
        this._logBattle("Evento misterioso: +2 Veloz Ball, +2 Ocaso Ball, +2 Sana Ball.", "item");
      } else {
        this.run.team.forEach(m => { if (m && m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + Math.max(1, Math.floor(m.maxHp * 0.1))); });
      }
      this._finishSpecialRoom();
    }

    _openTutorForgeRoom() {
      this.sceneMode = "tutor";
      this._syncAmbientBackdrop("battle", { sky: "#3b1c0e", ground: "#180d08" }, 0);
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-special");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>⚒ TUTOR / FORJA DEL ABISMO</span>
          <button type="button" class="px-btn sm" onclick="game._finishSpecialRoom()">SALIR ➔</button>
        </div>
        <div class="cards-grid">
          <div class="reward-card tier-epico" onclick="game.chooseTutorForgeOption('tutor')">
            <div style="font-size:34px;">📜</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px;">RECORDAR MOVIMIENTO</div>
            <div style="font-size:14px; color:#cbd5e1;">Enseña gratis un movimiento del learnset/especiales a tu equipo.</div>
          </div>
          <div class="reward-card tier-rogue" onclick="game.chooseTutorForgeOption('forge')">
            <div style="font-size:34px;">🔧</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px;">TEMPLAR EQUIPO</div>
            <div style="font-size:14px; color:#cbd5e1;">+16 EVs en ATQ, AT.E y VEL a todo el equipo vivo.</div>
          </div>
        </div>`;
      this._refreshKbFocus();
    }

    chooseTutorForgeOption(opt) {
      if (opt === "tutor") {
        this.run.shopReturnToBattle = false;
        this.openShopMoveTutor(true);
        return;
      }
      this.run.team.forEach(m => {
        if (!m || m.hp <= 0) return;
        if (!m.evs) m.evs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
        ["atk", "spa", "spe"].forEach(k => {
          const total = Object.values(m.evs).reduce((a, b) => a + (b || 0), 0);
          if (total < 510 && m.evs[k] < 252) m.evs[k] = Math.min(252, m.evs[k] + Math.min(16, 510 - total));
        });
        this._recomputeMonStats(m, true);
      });
      this._playSfx("stat_up", { volume: 0.8 });
      this._logBattle("Forja del Abismo: +16 EVs en ATQ, AT.E y VEL al equipo.", "item");
      this._finishSpecialRoom();
    }

    _openTcgAltarRoom() {
      this.sceneMode = "tcg_altar";
      this._syncAmbientBackdrop("tcg");
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-special");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      const eliteCost = 400;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>🃏 ALTAR TCG</span>
          <span class="gold-text">${this.run.money} P</span>
        </div>
        <div class="cards-grid">
          <div class="reward-card tier-raro" onclick="game.chooseTcgAltarOption('free')">
            <div style="font-size:34px;">🎴</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px;">SOBRE DEL ABISMO</div>
            <div style="font-size:14px; color:#cbd5e1;">Recibe gratis +1 Sobre Básico TCG.</div>
          </div>
          <div class="reward-card tier-rogue" onclick="game.chooseTcgAltarOption('elite')">
            <div style="font-size:34px;">✦</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px;">SOBRE ESPECTRAL (${eliteCost} P)</div>
            <div style="font-size:14px; color:#cbd5e1;">Ofrenda oro por +1 Sobre Élite TCG.</div>
          </div>
        </div>`;
      this._refreshKbFocus();
    }

    chooseTcgAltarOption(opt) {
      if (!this.meta.packsByTier) this.meta.packsByTier = { basico: 0, elite: 0, maestro: 0 };
      if (opt === "elite") {
        if (this.run.money < 400) { this._setDialog("Necesitas 400 P para el Sobre Espectral."); return; }
        this.run.money -= 400;
        this.meta.packsByTier.elite = (this.meta.packsByTier.elite || 0) + 1;
        this._showPackToast("¡Has recibido +1 Sobre Espectral!", "elite");
        this._logBattle("Altar TCG: +1 Sobre Espectral.", "item");
      } else {
        this.meta.packsByTier.basico = (this.meta.packsByTier.basico || 0) + 1;
        this._showPackToast("¡Has recibido +1 Sobre del Abismo!", "basico");
        this._logBattle("Altar TCG: +1 Sobre del Abismo.", "item");
      }
      this._saveMeta();
      this._playSfx("item_major", { volume: 0.85 });
      this._finishSpecialRoom();
    }

    _openPurifyFountainRoom() {
      this.sceneMode = "purify_fountain";
      this._syncAmbientBackdrop("battle", { sky: "#0c3547", ground: "#081c28" }, 0);
      const curses = this.run.curses || [];
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-special");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>⛲ FUENTE DE PURIFICACIÓN</span>
          <button type="button" class="px-btn sm" onclick="game._finishSpecialRoom()">SALIR ➔</button>
        </div>
        <div class="cards-grid">
          <div class="reward-card tier-epico" onclick="game.choosePurifyFountainOption('heal')">
            <div style="font-size:34px;">💧</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px;">AGUA BENDITA</div>
            <div style="font-size:14px; color:#cbd5e1;">Cura 100% PS, estado y PP de todo tu equipo.</div>
          </div>
          ${curses.length ? `
          <div class="reward-card tier-maestro" onclick="game.choosePurifyFountainOption('purify')">
            <div style="font-size:34px;">✨</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px;">PURIFICAR MALDICIÓN</div>
            <div style="font-size:14px; color:#cbd5e1;">Elimina gratis 1 maldición activa (${curses.length}) conservando la ventaja.</div>
          </div>` : ""}
        </div>`;
      this._refreshKbFocus();
    }

    choosePurifyFountainOption(opt) {
      if (opt === "purify" && (this.run.curses || []).length) {
        const removed = this.run.curses.shift();
        if (removed === "tiempo") this.run.nextCampNoRest = false;
        this.run.team.forEach(m => this._recomputeMonStats(m, true));
        const p = PACTS.find(x => x.id === removed);
        this._logBattle(`Fuente de Purificación eliminó la maldición: ${p ? p.name : removed}.`, "item");
      } else {
        this.run.team.forEach(m => {
          if (!m) return;
          m.hp = m.maxHp; m.status = null; m.sleepTurns = 0;
          (m.moves || []).forEach(mv => { mv.pp = mv.maxPp; });
        });
        this._logBattle("Fuente de Purificación restauró PS, estado y PP del equipo.", "item");
      }
      this._playSfx("recovery", { volume: 0.85 });
      this._finishSpecialRoom();
    }

    _openMasteryStationRoom() {
      this.sceneMode = "mastery_station";
      this._syncAmbientBackdrop("battle", { sky: "#3b2e0c", ground: "#171108" }, 0);
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-special");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>⭐ ESTACIÓN DE MAESTRÍA</span>
          <button type="button" class="px-btn sm" onclick="game._finishSpecialRoom()">SALIR ➔</button>
        </div>
        <div class="cards-grid">
          <div class="reward-card tier-epico" onclick="game.chooseMasteryStationOption('candies')">
            <div style="font-size:34px;">🍬</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px;">COSECHA DE CARAMELOS</div>
            <div style="font-size:14px; color:#cbd5e1;">+3 Caramelos de Maestría para cada Pokémon del equipo.</div>
          </div>
          <div class="reward-card tier-rogue" onclick="game.chooseMasteryStationOption('level')">
            <div style="font-size:34px;">📈</div>
            <div style="font-family:var(--font-pixel); font-size:8.5px;">ENTRENAMIENTO INTENSIVO</div>
            <div style="font-size:14px; color:#cbd5e1;">+1 Nivel para todo tu equipo vivo.</div>
          </div>
        </div>`;
      this._refreshKbFocus();
    }

    chooseMasteryStationOption(opt) {
      if (opt === "level") {
        this.run.team.forEach(m => {
          if (!m || m.hp <= 0) return;
          const prev = m.level;
          m.level += 1;
          m.nextXp = getXpForNextLevel(m.level);
          this._recomputeMonStats(m, true);
          m._evoCheckPending = true;
          this._collectLevelUpMoves(m, prev, m.level, false);
        });
        this._playSfx("levelup", { volume: 0.85 });
        this._logBattle("Estación de Maestría: todo el equipo vivo subió +1 Nv.", "levelup");
        this._runPostLevelProgression(() => this._finishSpecialRoom());
        return;
      }
      this.run.team.forEach(m => {
        if (!m) return;
        const bid = m.baseId || getBaseId(m.id);
        if (this.meta.unlocked[bid]) {
          this.meta.unlocked[bid].candies = (this.meta.unlocked[bid].candies || 0) + 3;
        }
      });
      this._saveMeta();
      this._playSfx("item_found", { volume: 0.8 });
      this._logBattle("Estación de Maestría: +3 Caramelos para cada miembro del equipo.", "item");
      this._finishSpecialRoom();
    }

    // =========================================================================
    // SALAS DE PACTO / MALDICIÓN
    // =========================================================================
    _openPactShrine() {
      this.sceneMode = "pact";
      this._syncAmbientBackdrop("battle", { sky: "#29071a", ground: "#100612" }, 0);
      const avail = PACTS.filter(p => !(this.run.pacts || []).includes(p.id));
      const picks = [...avail].sort(() => Math.random() - 0.5).slice(0, 3);
      this._pendingPacts = picks;

      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-pact");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      if (!picks.length) {
        overlay.innerHTML = `
          <div class="overlay-header">
            <span>🩸 SANTUARIO DE PACTO</span>
            <button type="button" class="px-btn sm primary" onclick="game._finishSpecialRoom()">CONTINUAR ➔</button>
          </div>
          <div class="shop-subpanel" style="text-align:center;">
            <p>Ya has sellado todos los pactos del Abismo.</p>
          </div>`;
        this._refreshKbFocus();
        return;
      }
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>🩸 SANTUARIO DE PACTO · ELIGE 1 O RECHAZA</span>
          <div class="btn-row">
            <span class="gold-text">${this.run.money} P</span>
            <button type="button" class="px-btn sm" onclick="game._finishSpecialRoom()">RECHAZAR ➔</button>
          </div>
        </div>
        <div class="cards-grid pact-grid">
          ${picks.map(p => `
            <div class="reward-card pact-card" onclick="game.acceptPact('${p.id}')">
              <div class="pact-icon">${p.icon}</div>
              <div class="pact-title">${p.name}</div>
              <div class="pact-boon">▲ ${p.boon}</div>
              <div class="pact-curse">▼ ${p.curse}</div>
            </div>`).join("")}
        </div>
        <div class="pact-purify-note">Las maldiciones son reales y pueden purificarse más adelante en el Mercader Abisal por oro.</div>
      `;
      this._setDialog("El altar oscila entre poder y condena...", "Sella un pacto o rechaza la oferta.");
      this._refreshKbFocus();
    }

    acceptPact(pactId) {
      const pact = PACTS.find(p => p.id === pactId);
      if (!pact || (this.run.pacts || []).includes(pactId)) return;
      if (!Array.isArray(this.run.pacts)) this.run.pacts = [];
      if (!Array.isArray(this.run.curses)) this.run.curses = [];
      this.run.pacts.push(pactId);
      this.run.curses.push(pactId);
      this._playSfx("item_major", { volume: 0.80, duckBgm: 0.25, duckMs: 2200 });
      this._logBattle(`Pacto sellado: ${pact.name} (${pact.boon} / ${pact.curse}).`, "boss");

      if (pactId === "avaricia" || pactId === "sangre") {
        this.run.team.forEach(m => this._recomputeMonStats(m, true));
        this._finishSpecialRoom();
      } else if (pactId === "tiempo") {
        this.run.nextCampNoRest = true;
        this._finishSpecialRoom();
      } else if (pactId === "destellante") {
        this.run.team.forEach(m => {
          if (m && (m.shinyTier || 0) < 3) {
            m.shinyTier = Math.min(3, (m.shinyTier || 0) + 1);
            m._tempShinyBonus = (m._tempShinyBonus || 0) + 1;
          }
        });
        this._finishSpecialRoom();
      } else if (pactId === "vacio") {
        const highRelics = RELICS.filter(r => (r.tier === "rogue" || r.tier === "maestro") && !this.run.relics.includes(r.id));
        const pool = highRelics.length ? highRelics : RELICS.filter(r => !this.run.relics.includes(r.id));
        if (pool.length) {
          const picked = pool[Math.floor(Math.random() * pool.length)];
          this.run.relics.push(picked.id);
          this._setDialog(`¡Pacto del Vacío otorgó ${picked.name}!`, picked.desc);
          this._logBattle(`¡Pacto del Vacío otorgó ${picked.name} — ${picked.desc}!`, "item");
        }
        this._finishSpecialRoom();
      } else if (pactId === "coleccionista") {
        this._openCollectorBonusPicker();
      } else {
        this._finishSpecialRoom();
      }
    }

    _openCollectorBonusPicker() {
      const candidates = new Set();
      (this.run.team || []).forEach(m => (m?.heldItems || []).forEach(h => candidates.add(h)));
      ["leftovers", "life_orb", "choice_band", "choice_specs", "choice_scarf", "lucky_egg", "shell_bell", "rocky_helmet", "expert_belt"].forEach(h => candidates.add(h));
      const list = Array.from(candidates).map(hid => getHeldItemDef(hid)).filter(Boolean).slice(0, 8);
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-pact");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>🎒 PACTO DEL COLECCIONISTA · +1 MAXSTACK</span>
          <span>Elige un objeto</span>
        </div>
        <div class="cards-grid">
          ${list.map(it => {
            const curMax = getEffectiveMaxStack(it.heldId, this.run);
            return `
            <div class="reward-card tier-${it.tier || "raro"}" onclick="game.selectCollectorItem('${it.heldId}')">
              ${it.sprite ? `<img src="${it.sprite}" alt="${it.name}" onerror="this.style.display='none'" />` : `<div style="font-size:30px;">🎒</div>`}
              <div style="font-family:var(--font-pixel); font-size:8px;">${it.name}</div>
              <div style="font-size:14px; color:#4ade80;">Límite: ${curMax} → ${curMax + 1}</div>
            </div>`;
          }).join("")}
        </div>`;
      this._refreshKbFocus();
    }

    selectCollectorItem(heldId) {
      if (!this.run.stackLimitBonuses) this.run.stackLimitBonuses = {};
      this.run.stackLimitBonuses[heldId] = (this.run.stackLimitBonuses[heldId] || 0) + 1;
      this._playSfx("stat_up", { volume: 0.72 });
      this._logBattle(`Pacto del Coleccionista: +1 maxStack en ${getHeldItemDisplayName(heldId)}.`, "item");
      this._finishSpecialRoom();
    }

    // =========================================================================
    // SALA COFRE / RELIQUIA
    // =========================================================================
    _renderChestOverlay(choices) {
      const overlay = document.getElementById("arena-overlay");
      this._setArenaOverlayMode("mode-chest");
      overlay.style.display = "flex";
      this._overlayKbIdx = 0;
      overlay.innerHTML = `
        <div class="overlay-header">
          <span>🧰 COFRE DEL ABISMO · ELIGE UN TESORO</span>
          <button type="button" class="px-btn sm" onclick="game._finishSpecialRoom()">SALTAR ➔</button>
        </div>
        <div class="cards-grid">
          ${choices.map((c, idx) => `
            <div class="reward-card tier-${c.tier}" onclick="game.claimChestReward(${idx})">
              ${this._formatLuckBadge(c)}
              ${c.sprite ? `<img src="${c.sprite}" alt="${c.name}" onerror="this.style.display='none'" />` : `<div style="font-size:34px; line-height:1.1;">${c.glyph || "🧰"}</div>`}
              <div style="font-family:var(--font-pixel); font-size:8px;">${c.name}</div>
              <div style="font-size:15px; color:#cbd5e1;">${c.kind === "mint" ? `Cambia y desbloquea ${formatNatureHtml(c.mintNature)}` : c.desc}</div>
            </div>`).join("")}
        </div>`;
      this._refreshKbFocus();
    }

    _openTreasureChestRoom() {
      this.sceneMode = "chest";
      this._syncAmbientBackdrop("battle", { sky: "#2e2208", ground: "#181020" }, 0);
      const unowned = RELICS.filter(r => r.id !== "amulet_coin" && !this.run.relics.includes(r.id));
      const shuffledRelics = [...unowned].sort(() => Math.random() - 0.5).slice(0, 2);
      const choices = shuffledRelics.map(r => ({
        id: "relic_" + r.id,
        relicId: r.id,
        name: r.name,
        tier: r.tier,
        kind: "relic",
        glyph: r.glyph,
        desc: `Reliquia: ${r.desc}`
      }));
      const extra = rollRewardChoices(this.run, Math.max(1, 3 - choices.length), { minTier: "epico" });
      extra.forEach(it => choices.push(it));
      this._pendingRewards = choices;
      this._renderChestOverlay(choices);
    }

    claimChestReward(idx) {
      const item = this._pendingRewards && this._pendingRewards[idx];
      if (!item) { this._finishSpecialRoom(); return; }
      this._playSfx("item_major", { volume: 0.85, duckBgm: 0.30, duckMs: 2200 });
      if (this._itemNeedsTarget(item)) {
        const savedChoices = this._pendingRewards;
        this.openPartyMenu(false, {
          item,
          onDone: () => this._finishSpecialRoom(),
          onCancel: () => this._renderChestOverlay(savedChoices)
        });
        return;
      }
      this._applyPickedItem(item);
      if (item.kind === "candy_all") {
        this._runPostLevelProgression(() => this._finishSpecialRoom());
        return;
      }
      this._finishSpecialRoom();
    }

    // SANDBOX HELPERS
    sbAddPacks() {
      if (!this.meta.packsByTier) this.meta.packsByTier = { basico: 0, elite: 0, maestro: 0 };
      this.meta.packsByTier.basico += 1;
      this.meta.packsByTier.elite += 1;
      this.meta.packsByTier.maestro += 1;
      this._saveMeta();
      this._playSfx("item_major", { volume: 0.85, duckBgm: 0.30, duckMs: 2600 });
      this._showPackToast("¡Has recibido 3 sobres! (+1 Negro · +1 Gris · +1 Oro)", "maestro");
      if (document.getElementById("screen-tcg").classList.contains("active")) renderTcgScreen(this);
    }
    sbAddMoney() { if (this.run) { this.run.money += 5000; updateBattleHUD(this.run, this.run.enemyParty[this.run.enemyIdx], this._getActivePlayer()); } }
    sbJumpFloor(f) { if (!this.run) this.startNewRun(); this.phases.clear(); this.run.inMapSpecialBattle = false; this.run.act = Math.max(1, Math.ceil(f / 100)); this._enterFloor(f); }
    sbForceTrainer() {
      if (!this.run) this.startNewRun();
      this.phases.clear();
      this.run.inMapSpecialBattle = false;
      let f = this.run.floor || 1;
      if (f === 100 || f === 200 || f === 300 || (Array.isArray(RIVAL_FLOORS) && RIVAL_FLOORS.includes(f))) {
        f += 1;
      }
      this._enterFloor(f, f % 10 === 0 ? "leader" : "trainer");
    }
    sbForceRival() {
      this.sbJumpFloor(25);
    }
    sbTriggerAnomaly() { if (!this.run) this.startNewRun(); this.phases.clear(); this._enterFloor(this.run.floor, "anomaly"); }
    sbForceShiny() { if (!this.run) this.startNewRun(); this.phases.clear(); this._enterFloor(this.run.floor, "shiny_room"); }
    sbOpenShop() { if (!this.run) this.startNewRun(); this.phases.clear(); this.run.shopReturnToBattle = (this.sceneMode === "battle"); this._openVisualShop(); }

    async _resolveSpeciesById(id) {
      let sp = this.pokedex.find(p => p.id === id);
      if (sp) return sp;
      sp = await fetchSpeciesById(id);
      if (sp) {
        this.pokedex.push(sp);
        this.pokedex.sort((a, b) => a.id - b.id);
      }
      return sp;
    }

    async _triggerItemEvolution(target, item, onDone) {
      if (this._evoState || this._evoChecking) {
        if (onDone) onDone();
        return;
      }
      this._evoChecking = true;
      let cand = target;
      let evoInfo = null;
      let matchedBranch = null;
      const refundShop = () => {
        if (item && item._shopRef) {
          item._shopRef.sold = false;
          this.run.money += (item.price || item._shopRef.finalPrice || item._shopRef.price || 350);
          updateBattleHUD(this.run, this.run.enemyParty?.[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
        }
      };
      const getItemBranches = (info, mon) => {
        if (info && Array.isArray(info.branches) && info.branches.length) {
          return info.branches.filter(b => b && b.evolvesTo && (b.itemName || b.trigger === "trade")).map(b => ({
            evolvesTo: b.evolvesTo,
            trigger: b.trigger || "use-item",
            minLevel: b.minLevel ?? null,
            itemName: b.itemName || (b.trigger === "trade" ? "linking-cord" : null)
          }));
        }
        if (info && info.evolvesTo && (info.itemName || info.trigger === "trade")) {
          return [{
            evolvesTo: info.evolvesTo,
            trigger: info.trigger || "use-item",
            minLevel: info.minLevel ?? null,
            itemName: info.itemName || (info.trigger === "trade" ? "linking-cord" : null)
          }];
        }
        if (mon && Array.isArray(mon.evolveBranches) && mon.evolveBranches.length) {
          return mon.evolveBranches.filter(b => b && b.evolvesTo && b.itemName);
        }
        if (mon && mon.evolvesTo && mon.evolveItem) {
          return [{ evolvesTo: mon.evolvesTo, trigger: mon.evolveTrigger || "use-item", minLevel: null, itemName: mon.evolveItem }];
        }
        return [];
      };

      try {
        const sp = this.pokedex.find(p => p.id === target.id) || target;
        evoInfo = await getEvolutionInfo(sp);
        if (item && item.evoItemId) {
          const branches = getItemBranches(evoInfo, target);
          matchedBranch = branches.find(b => b.itemName === item.evoItemId) || null;
          if (!matchedBranch) {
            refundShop();
            this._setDialog(`${target.name} no evoluciona con ${item.name || item.evoItemId}.`);
            if (onDone) onDone();
            return;
          }
          evoInfo = {
            evolvesTo: matchedBranch.evolvesTo,
            trigger: matchedBranch.trigger || "use-item",
            minLevel: matchedBranch.minLevel ?? null,
            itemName: matchedBranch.itemName
          };
        } else {
          if (!evoInfo || !evoInfo.evolvesTo) {
            for (const m of (this.run?.team || [])) {
              if (!m || m === target) continue;
              const mi = await getEvolutionInfo(this.pokedex.find(p => p.id === m.id) || m);
              if (mi && mi.evolvesTo) { cand = m; evoInfo = mi; break; }
            }
          }
          if (!evoInfo || !evoInfo.evolvesTo) {
            refundShop();
            this._setDialog(`${target.name} y tu equipo no pueden evolucionar ahora mismo.`);
            if (onDone) onDone();
            return;
          }
        }
        const nextSp = await this._resolveSpeciesById(evoInfo.evolvesTo);
        if (!nextSp) {
          refundShop();
          this._setDialog(`No se encontraron datos de la evolución (#${evoInfo.evolvesTo}).`);
          if (onDone) onDone();
          return;
        }
        this._evoChecking = false;
        this._playEvolutionSequence(cand, nextSp, onDone, {
          isItem: true,
          trigger: evoInfo.trigger || "use-item",
          minLevel: evoInfo.minLevel,
          chainDepth: 0
        });
      } finally {
        this._evoChecking = false;
      }
    }

    sbTestEvoItem() {
      if (this._evoState || this._evoChecking) return;
      if (!this.run) this.startNewRun();
      const active = this._getActivePlayer();
      if (!active) return;
      this._triggerItemEvolution(active, { kind: "evolve", name: "Piedra de Prueba" }, () => {
        const player = this._getActivePlayer();
        const enemy = this.run.enemyParty && this.run.enemyParty[this.run.enemyIdx];
        if (player && enemy) updateBattleHUD(this.run, enemy, player, id => this._isSpeciesCaught(id));
      });
    }

    async _runPendingEvolutions(onAllDone) {
      if (this._evoChecking) return;
      this._evoChecking = true;
      const candidates = [];
      try {
        for (const mon of (this.run?.team || [])) {
          if (!mon || !mon._evoCheckPending) continue;
          mon._evoCheckPending = false;
          if (mon._evoCancelledAtLevel === mon.level) continue;
          if ((mon._evoChainDepth || 0) >= 3) continue;

          const sp = this.pokedex.find(p => p.id === mon.id);
          const info = await getEvolutionInfo(sp || mon);
          if (info && info.evolvesTo) {
            mon.evolvesTo = info.evolvesTo;
            mon.evolveLevel = info.minLevel;
            mon.evolveTrigger = info.trigger || "level-up";
            mon._canItemEvolve = info.trigger === "use-item" || info.trigger === "trade" || !!(Array.isArray(info.branches) && info.branches.length);
            mon.evolveItem = info.itemName || (info.trigger === "trade" ? "linking-cord" : null);
            mon.evolveBranches = Array.isArray(info.branches)
              ? info.branches
              : (mon.evolveItem ? [{ evolvesTo: info.evolvesTo, trigger: mon.evolveTrigger, minLevel: info.minLevel ?? null, itemName: mon.evolveItem }] : null);
          }
          if (info && info.evolvesTo && info.minLevel !== null && mon.level >= info.minLevel) {
            const nextSp = await this._resolveSpeciesById(info.evolvesTo);
            if (nextSp) {
              candidates.push({ mon, nextSp, info });
            }
          }
        }
      } finally {
        this._evoChecking = false;
      }

      if (!candidates.length) {
        if (onAllDone) onAllDone();
        return;
      }

      const next = () => {
        const entry = candidates.shift();
        if (!entry) {
          if (onAllDone) onAllDone();
          return;
        }
        this._playEvolutionSequence(entry.mon, entry.nextSp, next, {
          isItem: false,
          trigger: entry.info.trigger || "level-up",
          minLevel: entry.info.minLevel,
          chainDepth: entry.mon._evoChainDepth || 0
        });
      };
      next();
    }

    _playEvolutionSequence(mon, nextSp, onDone, meta = {}) {
      if (this._evoState) {
        clearTimeout(this._evoState.timer);
        clearInterval(this._evoState.swapTimer);
      }
      let el = document.getElementById("evolution-overlay");
      if (!el) {
        el = document.createElement("div");
        el.id = "evolution-overlay";
        el.className = "evolution-overlay";
        (document.getElementById("main-stage") || document.getElementById("app") || document.body).appendChild(el);
      }

      const oldName = mon.name;
      const isShiny = (mon.shinyTier || 0) > 0;
      const oldSprite = getSpriteUrl(mon.id, isShiny);
      const oldFallback = getSpriteUrl(mon.id, false);
      const newSprite = getSpriteUrl(nextSp.id, isShiny);
      const newFallback = getSpriteUrl(nextSp.id, false);
      const durationMs = 4200;
      const startAt = Date.now();

      // Precargar el sprite evolucionado para evitar parpadeos en blanco
      const preload = new Image();
      preload.src = newSprite;
      let resolvedNewSprite = newSprite;
      preload.onerror = () => { resolvedNewSprite = newFallback; };

      const methodLabel = meta.isItem
        ? (meta.trigger === "trade" ? "Intercambio / Cordón Unión" : "Objeto evolutivo")
        : (meta.trigger === "happiness" ? `Amistad (Nv.${meta.minLevel || 25})` : `Nivel ${meta.minLevel || mon.level}`);

      this._evoState = {
        phase: "running",
        evolved: false,
        mon,
        nextSp,
        onDone,
        isItem: !!meta.isItem,
        chainDepth: meta.chainDepth || 0,
        timer: null,
        swapTimer: null,
        oldFallback,
        newFallback
      };

      el.style.display = "flex";
      el.innerHTML = `
        <div class="evo-card">
          <div class="evo-title">✦ ¡${oldName.toUpperCase()} ESTÁ EVOLUCIONANDO!</div>
          <div class="evo-subtitle">${methodLabel}</div>
          <div class="evo-stage">
            <img id="evo-sprite-img" class="evo-sprite is-evolving" src="${oldSprite}" alt="${oldName}" />
          </div>
          <div class="evo-progress-track"><div id="evo-progress-fill" class="evo-progress-fill"></div></div>
          <div class="evo-msg" id="evo-msg-text">¿Qué? ¡${oldName} está cambiando!</div>
          <div class="evo-hint" id="evo-hint-text">${meta.isItem ? "Evolución activada por objeto" : "Pulsa [ESC] para cancelar la evolución"}</div>
          <div class="evo-btn-row">
            <button class="px-btn sm crimson" id="evo-cancel-btn" onclick="game.cancelEvolution()">${meta.isItem ? "ACEPTAR..." : "CANCELAR [ESC]"}</button>
          </div>
        </div>
      `;

      const imgEl = document.getElementById("evo-sprite-img");
      if (imgEl) {
        imgEl.onerror = () => {
          imgEl.onerror = null;
          imgEl.src = imgEl.src.includes(`/${nextSp.id}.png`) ? newFallback : oldFallback;
        };
      }

      let showNew = false;
      this._evoState.swapTimer = setInterval(() => {
        if (!this._evoState || this._evoState.phase !== "running") return;
        const img = document.getElementById("evo-sprite-img");
        const fill = document.getElementById("evo-progress-fill");
        const pct = Math.min(100, ((Date.now() - startAt) / durationMs) * 100);
        if (fill) fill.style.width = pct + "%";
        showNew = !showNew;
        if (img && pct > 35) img.src = showNew ? resolvedNewSprite : oldSprite;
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
      st.evolved = false;
      st.mon._evoCheckPending = false;
      if (!st.isItem) st.mon._evoCancelledAtLevel = st.mon.level;

      const img = document.getElementById("evo-sprite-img");
      const msg = document.getElementById("evo-msg-text");
      const hint = document.getElementById("evo-hint-text");
      const btn = document.getElementById("evo-cancel-btn");
      if (img) {
        img.classList.remove("is-evolving");
        img.src = getSpriteUrl(st.mon.id, (st.mon.shinyTier || 0) > 0);
      }
      if (msg) msg.textContent = `¿Eh? ¡${st.mon.name} dejó de evolucionar!`;
      if (hint) hint.textContent = "Pulsa [ENTER] o [ESC] para continuar";
      if (btn) {
        btn.textContent = "CONTINUAR [ENTER]";
        btn.className = "px-btn sm primary";
        btn.onclick = () => this.finishEvolutionOverlay();
      }
      this._playSfx("stat_down", { volume: 0.65 });
    }

    _completeEvolution() {
      const st = this._evoState;
      if (!st || st.phase !== "running") return;
      clearTimeout(st.timer);
      clearInterval(st.swapTimer);
      st.phase = "done";
      st.evolved = true;

      const { mon, nextSp } = st;
      const oldId = mon.id;
      const oldName = mon.name;
      const prevMax = mon.maxHp;

      mon.id = nextSp.id;
      mon.name = nextSp.name;
      mon.types = [...nextSp.types];
      mon.bst = nextSp.bst;
      mon.baseStats = nextSp.baseStats ? { ...nextSp.baseStats } : undefined;
      mon.catchRate = Number.isFinite(nextSp.catchRate) ? nextSp.catchRate : mon.catchRate;
      mon.stage = nextSp.stage || mon.stage;
      mon.ability = nextSp.ability || mon.ability;
      mon.passive = nextSp.passive || mon.passive;
      mon.eggMove = nextSp.eggMove || mon.eggMove;
      mon.evolvesTo = nextSp.evolvesTo || null;
      mon.evolveLevel = typeof nextSp.evolveLevel === "number" ? nextSp.evolveLevel : null;
      mon.evolveTrigger = nextSp.evolveTrigger || null;
      mon.evolveItem = nextSp.evolveItem || (nextSp.evolveTrigger === "trade" ? "linking-cord" : null);
      mon.evolveBranches = Array.isArray(nextSp.evolveBranches)
        ? nextSp.evolveBranches
        : (mon.evolveItem && mon.evolvesTo ? [{ evolvesTo: mon.evolvesTo, trigger: mon.evolveTrigger || "use-item", minLevel: mon.evolveLevel, itemName: mon.evolveItem }] : null);
      mon._canItemEvolve = nextSp.evolveTrigger === "use-item" || nextSp.evolveTrigger === "trade" || !!(mon.evolveBranches && mon.evolveBranches.length);
      if (mon._canItemEvolve && !mon.evolveItem && !(mon.evolveBranches && mon.evolveBranches.length)) {
        getEvolutionInfo(nextSp).then(info => {
          if (info && info.evolvesTo) {
            mon.evolvesTo = info.evolvesTo;
            mon.evolveTrigger = info.trigger || mon.evolveTrigger;
            mon.evolveItem = info.itemName || (info.trigger === "trade" ? "linking-cord" : null);
            mon.evolveBranches = Array.isArray(info.branches) ? info.branches : (mon.evolveItem ? [{ evolvesTo: info.evolvesTo, trigger: mon.evolveTrigger, minLevel: info.minLevel ?? null, itemName: mon.evolveItem }] : null);
          }
        }).catch(() => {});
      }

      const newStats = computeStats(mon, mon.level, mon.ivs, mon.nature, mon.shinyTier, this.run.relics, mon.evs, this._getRunMods());
      mon.stats = newStats;
      mon.maxHp = newStats.maxHp;
      mon.hp = Math.min(mon.maxHp, mon.hp + Math.max(0, mon.maxHp - prevMax));

      this._collectLevelUpMoves(mon, Math.max(0, mon.level - 1), mon.level, true);

      const evoBaseId = mon.baseId || getBaseId(oldId) || getBaseId(nextSp.id);
      mon.baseId = evoBaseId;
      registerBaseIdLink(nextSp.id, evoBaseId);
      this._markDexSeen(nextSp.id);
      this._markDexSeen(evoBaseId);
      const permShiny = Math.max(0, (mon.shinyTier || 0) - (mon._tempShinyBonus || 0));
      if (!this.meta.unlocked[evoBaseId]) {
        this.meta.unlocked[evoBaseId] = this._defaultUnlockedEntry({
          catches: 1,
          candies: 0,
          shinyTier: permShiny,
          nature: mon.nature,
          ivs: { ...(mon.ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }) }
        });
      } else {
        const u = this.meta.unlocked[evoBaseId];
        if (permShiny > (u.shinyTier || 0)) u.shinyTier = permShiny;
        const curIvs = u.ivs || (u.ivs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 });
        const mIvs = mon.ivs || {};
        ["hp", "atk", "def", "spa", "spd", "spe"].forEach(k => {
          if ((Number(mIvs[k]) || 0) > (Number(curIvs[k]) || 0)) curIvs[k] = Number(mIvs[k]);
        });
      }
      this._saveMeta();

      // Permitir evoluciones encadenadas (ej. Bulbasaur -> Ivysaur -> Venusaur al saltar a Nv.100)
      if (!st.isItem && (st.chainDepth || 0) < 3) {
        mon._evoChainDepth = (st.chainDepth || 0) + 1;
        mon._evoCheckPending = true;
      }

      const active = this._getActivePlayer();
      const enemy = this.run.enemyParty ? this.run.enemyParty[this.run.enemyIdx] : null;
      if (active === mon) this.renderer.setBattleSprites(active, enemy);
      updateBattleHUD(this.run, enemy, active, id => this._isSpeciesCaught(id));

      const img = document.getElementById("evo-sprite-img");
      const msg = document.getElementById("evo-msg-text");
      const hint = document.getElementById("evo-hint-text");
      const fill = document.getElementById("evo-progress-fill");
      const btn = document.getElementById("evo-cancel-btn");
      if (fill) fill.style.width = "100%";
      if (img) {
        img.classList.remove("is-evolving");
        img.classList.add("is-done");
        img.src = getSpriteUrl(nextSp.id, (mon.shinyTier || 0) > 0);
      }
      if (msg) msg.textContent = `¡Enhorabuena! ¡${oldName} evolucionó a ${nextSp.name}!`;
      if (hint) hint.textContent = "Pulsa [ENTER] o [ESC] para continuar";
      if (btn) {
        btn.textContent = "CONTINUAR [ENTER]";
        btn.className = "px-btn sm primary";
        btn.onclick = () => this.finishEvolutionOverlay();
      }
      this._playSfx("evolve", { volume: 0.92, duckBgm: 0.15, duckMs: 3800 });
    }

    finishEvolutionOverlay() {
      const st = this._evoState;
      const el = document.getElementById("evolution-overlay");
      if (el) el.style.display = "none";
      this._evoState = null;

      if (st && st.evolved && st.mon && st.mon._evoCheckPending) {
        this._runPendingEvolutions(st.onDone);
        return;
      }
      const nextCb = st && st.onDone ? st.onDone : (() => {});
      this._runPendingMoveLearns(() => {
        nextCb();
        this._refreshKbFocus();
      });
    }

    // SISTEMA DE APRENDIZAJE DE MOVIMIENTOS POR NIVEL Y EVOLUCIÓN
    _collectLevelUpMoves(mon, oldLevel, newLevel, isEvolution = false) {
      if (!mon) return [];
      if (!Array.isArray(mon.moves)) mon.moves = [];
      if (!Array.isArray(this._pendingMoveLearns)) this._pendingMoveLearns = [];
      const learnset = getLearnsetForSpecies(mon);
      const learnedNow = [];
      for (const entry of learnset) {
        const match = isEvolution
          ? (entry.onEvolve === true || entry.level === newLevel)
          : (entry.level > oldLevel && entry.level <= newLevel);
        if (!match || !entry.move) continue;
        const mv = entry.move;
        if (mon.moves.some(m => m.name === mv.name)) continue;
        if (mon.moves.length < 4) {
          mon.moves.push({ ...mv, pp: mv.maxPp });
          learnedNow.push(mv.name);
          this._playSfx("ding", { volume: 0.50 });
          const lm = `¡${mon.name} aprendió ${mv.name}!`;
          this._setDialog(lm);
          this._logBattle(lm, "levelup");
        } else {
          const dup = this._pendingMoveLearns.some(p => p.mon.uid === mon.uid && p.move.name === mv.name);
          if (!dup) {
            this._pendingMoveLearns.push({
              mon,
              move: { ...mv, pp: mv.maxPp },
              reason: isEvolution ? "evolución" : `Nv.${newLevel}`
            });
          }
        }
      }
      return learnedNow;
    }

    _runPendingMoveLearns(onAllDone) {
      const finish = () => { if (typeof onAllDone === "function") onAllDone(); };
      if (!Array.isArray(this._pendingMoveLearns) || this._pendingMoveLearns.length === 0) {
        finish();
        return;
      }
      while (this._pendingMoveLearns.length > 0) {
        const entry = this._pendingMoveLearns.shift();
        if (!entry || !entry.mon || !entry.move) continue;
        if (entry.mon.moves.some(m => m.name === entry.move.name)) continue;
        if (entry.mon.moves.length < 4) {
          entry.mon.moves.push({ ...entry.move, pp: entry.move.maxPp });
          this._playSfx("ding", { volume: 0.50 });
          const lm = `¡${entry.mon.name} aprendió ${entry.move.name}!`;
          this._setDialog(lm);
          this._logBattle(lm, "levelup");
          continue;
        }
        this._openMoveLearnModal(entry, () => this._runPendingMoveLearns(finish));
        return;
      }
      finish();
    }

    _openMoveLearnModal(entry, onDone) {
      let el = document.getElementById("move-learn-overlay");
      if (!el) {
        el = document.createElement("div");
        el.id = "move-learn-overlay";
        el.className = "move-learn-overlay";
        (document.getElementById("main-stage") || document.getElementById("app") || document.body).appendChild(el);
      }
      const { mon, move, reason } = entry;
      const catLabel = mv => mv.cat === "physical" ? "FÍSICO" : mv.cat === "special" ? "ESPECIAL" : "ESTADO";
      const fmtMoveStats = mv => `
        <span>POT: <strong>${mv.power > 0 ? mv.power : "—"}</strong></span>
        <span>PREC: <strong>${mv.acc ? mv.acc + "%" : "—"}</strong></span>
        <span>PP: <strong>${mv.maxPp}</strong></span>
        ${mv.priority ? `<span>PRIO: <strong>+${mv.priority}</strong></span>` : ""}
      `;
      const isShiny = (mon.shinyTier || 0) > 0;

      this._moveLearnState = { mon, move, onDone };
      this._moveLearnKbIdx = 0;

      el.style.display = "flex";
      el.innerHTML = `
        <div class="move-learn-card">
          <div class="ml-header">
            <img src="${getSpriteUrl(mon.id, isShiny)}" alt="${mon.name}" />
            <div>
              <div class="ml-title">¡${mon.name.toUpperCase()} QUIERE APRENDER ${move.name.toUpperCase()}!</div>
              <div class="ml-subtitle">Desbloqueado por ${reason} · Ya conoce 4 movimientos</div>
            </div>
          </div>
          <div class="ml-new-box">
            <div class="ml-new-badge">✦ NUEVO MOVIMIENTO</div>
            <div class="ml-move-head">
              <span>${move.name}</span>
              <span>
                <span class="type-chip" style="background:${TYPE_COLORS[move.type] || "#4b5563"}">${move.type}</span>
                <span class="sum-cat-badge ${move.cat === "physical" ? "cat-phy" : move.cat === "special" ? "cat-spe" : "cat-sta"}">${catLabel(move)}</span>
              </span>
            </div>
            <div class="ml-move-stats">${fmtMoveStats(move)}</div>
            <div class="ml-move-desc">${move.desc || "Nuevo movimiento de combate."}</div>
          </div>
          <div style="font-size:16px; color:#fde68a;">Elige qué movimiento olvidar para aprender ${move.name}:</div>
          <div class="ml-moves-grid">
            ${(mon.moves || []).map((mv, idx) => `
              <button class="ml-move-btn ml-kb-item" data-ml-idx="${idx}" onclick="game.chooseMoveToReplace(${idx})">
                <div class="ml-move-head">
                  <span>${mv.name}</span>
                  <span>
                    <span class="type-chip" style="background:${TYPE_COLORS[mv.type] || "#4b5563"}">${mv.type}</span>
                    <span class="sum-cat-badge ${mv.cat === "physical" ? "cat-phy" : mv.cat === "special" ? "cat-spe" : "cat-sta"}">${catLabel(mv)}</span>
                  </span>
                </div>
                <div class="ml-move-stats">${fmtMoveStats(mv)}</div>
                <div class="ml-move-desc">${mv.desc || "Movimiento actual."}</div>
              </button>
            `).join("")}
          </div>
          <div class="ml-footer">
            <span class="ml-hint">Flechas · Enter/Espacio para reemplazar · ESC para omitir</span>
            <button class="px-btn sm crimson ml-kb-item" onclick="game.skipMoveLearn()">NO APRENDER [ESC]</button>
          </div>
        </div>
      `;
      this._playSfx("ding", { volume: 0.55 });
      this._refreshKbFocus();
    }

    chooseMoveToReplace(slotIdx) {
      const st = this._moveLearnState;
      if (!st || !st.mon || !st.move) return;
      const oldMove = st.mon.moves[slotIdx];
      const oldName = oldMove ? oldMove.name : "un movimiento";
      st.mon.moves[slotIdx] = { ...st.move, pp: st.move.maxPp };
      const el = document.getElementById("move-learn-overlay");
      if (el) el.style.display = "none";
      this._moveLearnState = null;
      this._playSfx("item_found", { volume: 0.72 });
      this._setDialog(`¡1, 2 y... puf! ${st.mon.name} olvidó ${oldName} y aprendió ${st.move.name}!`);
      if (typeof this._logBattle === "function") {
        this._logBattle(`${st.mon.name} olvidó ${oldName} y aprendió ${st.move.name}.`, "levelup");
      }
      if (this.run) {
        updateBattleHUD(this.run, this.run.enemyParty?.[this.run.enemyIdx], this._getActivePlayer(), id => this._isSpeciesCaught(id));
      }
      if (typeof st.onDone === "function") st.onDone();
      this._refreshKbFocus();
    }

    skipMoveLearn() {
      const st = this._moveLearnState;
      if (!st) return;
      const el = document.getElementById("move-learn-overlay");
      if (el) el.style.display = "none";
      this._moveLearnState = null;
      this._playSfx("stat_down", { volume: 0.45 });
      this._setDialog(`${st.mon.name} no aprendió ${st.move.name}.`);
      if (typeof this._logBattle === "function") {
        this._logBattle(`${st.mon.name} no aprendió ${st.move.name}.`, "minor");
      }
      if (typeof st.onDone === "function") st.onDone();
      this._refreshKbFocus();
    }

    _runPostLevelProgression(onAllDone) {
      const finish = () => { if (typeof onAllDone === "function") onAllDone(); };
      this._runPendingMoveLearns(() => {
        this._runPendingEvolutions(() => {
          this._runPendingMoveLearns(finish);
        });
      });
    }

    _getKbContext() {
      const bootEl = document.getElementById("boot-auth-overlay");
      if (bootEl && bootEl.classList.contains("active")) return "auth";

      if (this._tutorialActive) return "tutorial";

      if (this._storyOpen) return "story";

      if (this._endingOpen) return "ending";

      if (this._optionsOpen) return "options";

      const evoEl = document.getElementById("evolution-overlay");
      if (evoEl && evoEl.style.display === "flex") return "evolution";

      const mlEl = document.getElementById("move-learn-overlay");
      if (mlEl && mlEl.style.display === "flex") return "move_learn";

      const sumEl = document.getElementById("pokemon-summary-overlay");
      if (sumEl && sumEl.style.display === "flex") return "summary";

      const pactEl = document.getElementById("party-action-menu");
      if (pactEl && pactEl.style.display === "flex") return "party_action";

      const partyEl = document.getElementById("party-screen-overlay");
      if (partyEl && partyEl.style.display === "flex") return "party";

      const oobBagEl = document.getElementById("oob-bag-overlay");
      if (this._oobBagOpen || (oobBagEl && oobBagEl.style.display === "flex")) return "oob_bag";

      const mapEl = document.getElementById("map-overlay");
      if (this._mapOpen || (mapEl && mapEl.style.display === "flex")) return "map";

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

    _getVisibleOptionsItems() {
      return Array.from(document.querySelectorAll("#options-overlay .opt-kb-item:not(:disabled)"))
        .filter(el => el.offsetParent !== null);
    }

    _syncConsoleFocusMemory(idx) {
      const sub = this._consoleSubmenu || "main";
      if (sub === "main") this._lastConsoleMainIdx = idx;
      else if (sub === "precombat") this._lastPreCombatIdx = idx;
      else if (sub === "moves") this._lastMoveIdx = idx;
      else if (sub === "bag") this._lastBagRootIdx = idx;
      else if (sub === "bag_sub") this._lastBagSubIdx = idx;
      else if (sub === "balls") this._lastBallsIdx = idx;
    }

    _refreshKbFocus() {
      document.querySelectorAll(".kb-focus").forEach(el => el.classList.remove("kb-focus"));
      const ctx = this._getKbContext();
      if (ctx === "ending") {
        const btns = Array.from(document.querySelectorAll("#ending-overlay button:not(:disabled)"));
        if (!btns.length) return;
        this._endingKbIdx = Math.max(0, Math.min(btns.length - 1, this._endingKbIdx || 0));
        btns[this._endingKbIdx].classList.add("kb-focus");
      } else if (ctx === "options") {
        const btns = this._getVisibleOptionsItems();
        if (!btns.length) return;
        this._optionsKbIdx = Math.max(0, Math.min(btns.length - 1, this._optionsKbIdx || 0));
        btns[this._optionsKbIdx].classList.add("kb-focus");
      } else if (ctx === "move_learn") {
        const btns = Array.from(document.querySelectorAll("#move-learn-overlay .ml-kb-item:not(:disabled)"));
        if (!btns.length) return;
        this._moveLearnKbIdx = Math.max(0, Math.min(btns.length - 1, this._moveLearnKbIdx || 0));
        btns[this._moveLearnKbIdx].classList.add("kb-focus");
      } else if (ctx === "party_action") {
        const btns = Array.from(document.querySelectorAll("#party-action-menu .party-action-btn:not(:disabled)"));
        if (!btns.length) return;
        this._partyActionIdx = Math.max(0, Math.min(btns.length - 1, this._partyActionIdx || 0));
        btns[this._partyActionIdx].classList.add("kb-focus");
      } else if (ctx === "party") {
        const slots = Array.from(document.querySelectorAll("#party-screen-overlay .hgss-slot:not(.empty)"));
        if (!slots.length) return;
        this._partyKbIdx = Math.max(0, Math.min(slots.length - 1, this._partyKbIdx || 0));
        slots[this._partyKbIdx].classList.add("kb-focus");
      } else if (ctx === "oob_bag") {
        const btns = Array.from(document.querySelectorAll("#oob-bag-overlay .oob-bag-btn:not(:disabled), #oob-bag-overlay button:not(:disabled)"));
        if (!btns.length) return;
        this._oobBagKbIdx = Math.max(0, Math.min(btns.length - 1, this._oobBagKbIdx || 0));
        btns[this._oobBagKbIdx].classList.add("kb-focus");
      } else if (ctx === "map") {
        const nodes = Array.from(document.querySelectorAll("#map-overlay .map-node-wrap.is-reachable, #map-overlay .act-map-head button:not(:disabled)"));
        if (!nodes.length) return;
        this._mapKbIdx = Math.max(0, Math.min(nodes.length - 1, this._mapKbIdx || 0));
        nodes[this._mapKbIdx].classList.add("kb-focus");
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
      const key = e.key;
      const natOverlay = document.getElementById("nature-selector-overlay");
      if (key === "Escape" && natOverlay && natOverlay.style.display !== "none" && natOverlay.style.display !== "") {
        e.preventDefault();
        this.closeNatureSelector();
        return;
      }
      if (key === "Escape" && this._optionsOpen) {
        e.preventDefault();
        this.closeOptionsMenu();
        return;
      }

      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const ctx = this._getKbContext();
      if (!ctx || ctx === "auth") return;

      const isNav = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Enter", "Escape", "i", "I"].includes(key);
      if (isNav) e.preventDefault();

      if (ctx === "tutorial") {
        if (key === "Escape") { this.skipTutorial(); return; }
        if (key === "ArrowRight" || key === " " || key === "Enter") { this.nextTutorialStep(); return; }
        if (key === "ArrowLeft") { this.prevTutorialStep(); return; }
        return;
      }

      if (ctx === "story") {
        if (key === "Escape") { this.closeStoryPrologue(); return; }
        if (key === "ArrowRight" || key === " " || key === "Enter") { this.nextStorySlide(); return; }
        if (key === "ArrowLeft") { this.prevStorySlide(); return; }
        return;
      }

      if (ctx === "ending") {
        const btns = Array.from(document.querySelectorAll("#ending-overlay button:not(:disabled)"));
        if (!btns.length) return;
        if (key === "ArrowRight" || key === "ArrowDown") this._endingKbIdx = ((this._endingKbIdx || 0) + 1) % btns.length;
        if (key === "ArrowLeft" || key === "ArrowUp") this._endingKbIdx = ((this._endingKbIdx || 0) - 1 + btns.length) % btns.length;
        if (key === " " || key === "Enter") { btns[this._endingKbIdx || 0].click(); return; }
        this._refreshKbFocus();
        return;
      }

      if (ctx === "options") {
        if (key === "Escape") { this.closeOptionsMenu(); return; }
        const btns = this._getVisibleOptionsItems();
        if (!btns.length) return;
        if (key === "ArrowDown" || key === "ArrowRight") this._optionsKbIdx = ((this._optionsKbIdx || 0) + 1) % btns.length;
        if (key === "ArrowUp" || key === "ArrowLeft") this._optionsKbIdx = ((this._optionsKbIdx || 0) - 1 + btns.length) % btns.length;
        if (key === " " || key === "Enter") { btns[this._optionsKbIdx || 0].click(); return; }
        this._refreshKbFocus();
        return;
      }

      if (ctx === "evolution") {
        if (key === "Escape" && this._evoState?.phase === "running") { this.cancelEvolution(); return; }
        if ((key === " " || key === "Enter" || key === "Escape") && this._evoState?.phase === "done") { this.finishEvolutionOverlay(); return; }
        return;
      }

      if (ctx === "move_learn") {
        if (key === "Escape") { this.skipMoveLearn(); return; }
        const btns = Array.from(document.querySelectorAll("#move-learn-overlay .ml-kb-item:not(:disabled)"));
        if (!btns.length) return;
        if (key === "ArrowRight" || key === "ArrowDown") this._moveLearnKbIdx = ((this._moveLearnKbIdx || 0) + 1) % btns.length;
        if (key === "ArrowLeft" || key === "ArrowUp") this._moveLearnKbIdx = ((this._moveLearnKbIdx || 0) - 1 + btns.length) % btns.length;
        if (key === " " || key === "Enter") { btns[this._moveLearnKbIdx || 0].click(); return; }
        this._refreshKbFocus();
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

      if (ctx === "oob_bag") {
        if (key === "Escape") { this.closeMapBagMenu(); return; }
        const btns = Array.from(document.querySelectorAll("#oob-bag-overlay .oob-bag-btn:not(:disabled), #oob-bag-overlay button:not(:disabled)"));
        if (!btns.length) return;
        let idx = this._oobBagKbIdx || 0;
        if (key === "ArrowRight" || key === "ArrowDown") idx = (idx + 1) % btns.length;
        if (key === "ArrowLeft" || key === "ArrowUp") idx = (idx - 1 + btns.length) % btns.length;
        if (key === " " || key === "Enter") { btns[idx].click(); return; }
        this._oobBagKbIdx = idx;
        this._refreshKbFocus();
        return;
      }

      if (ctx === "map") {
        if (key === "Escape") {
          if (this._mapPeekOnly) this.closeActMapPeek();
          else this.openOptionsMenu();
          return;
        }
        const nodes = Array.from(document.querySelectorAll("#map-overlay .map-node-wrap.is-reachable, #map-overlay .act-map-head button:not(:disabled)"));
        if (!nodes.length) return;
        let idx = this._mapKbIdx || 0;
        if (key === "ArrowRight" || key === "ArrowDown") idx = (idx + 1) % nodes.length;
        if (key === "ArrowLeft" || key === "ArrowUp") idx = (idx - 1 + nodes.length) % nodes.length;
        if (key === " " || key === "Enter") { nodes[idx].click(); return; }
        this._mapKbIdx = idx;
        this._refreshKbFocus();
        return;
      }

      if (ctx === "overlay") {
        const items = Array.from(document.querySelectorAll("#arena-overlay .reward-card:not(.sold), #arena-overlay button:not(:disabled)"));
        if (key === "Escape") {
          if (this.sceneMode === "shop") this._finishSpecialRoom();
          else this.openOptionsMenu();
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
        if (key === "Escape") {
          if (this._consoleSubmenu === "bag_sub") this.openBagMenu("root", this._bagOutOfBattle);
          else if (this._consoleSubmenu === "bag" && this._bagOutOfBattle) this._showPreCombatCommands();
          else if (this._consoleSubmenu && !["main", "precombat"].includes(this._consoleSubmenu)) this._showMainCommands();
          else this.openOptionsMenu();
          return;
        }
        const btns = Array.from(document.querySelectorAll("#console-actions button:not(:disabled)"));
        if (!btns.length) return;
        let idx = this._consoleKbIdx || 0;
        if (key === "ArrowRight") idx = (idx + 1) % btns.length;
        if (key === "ArrowLeft") idx = (idx - 1 + btns.length) % btns.length;
        if (key === "ArrowDown") idx = (idx + 2) % btns.length;
        if (key === "ArrowUp") idx = (idx - 2 + btns.length) % btns.length;
        if (key === " " || key === "Enter") {
          this._syncConsoleFocusMemory(idx);
          btns[idx].click();
          return;
        }
        this._consoleKbIdx = idx;
        this._syncConsoleFocusMemory(idx);
        this._refreshKbFocus();
        return;
      }

      if (ctx === "title") {
        if (key === "Escape") { this.openOptionsMenu(); return; }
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
        this.openOptionsMenu();
      }
    }
  }

  function initTitleVideo() {
    const screen = document.getElementById("screen-title");
    const video = document.getElementById("title-video");
    if (!screen || !video) return;

    const pauseSafe = () => {
      try {
        if (typeof video.pause === "function") video.pause();
      } catch (_) {}
    };

    const reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) {
      screen.classList.remove("has-title-video");
      screen.classList.add("title-video-error");
      pauseSafe();
      window.syncTitleVideo = function () { pauseSafe(); };
      return;
    }

    video.muted = true;
    video.defaultMuted = true;

    const markError = () => {
      screen.classList.remove("has-title-video");
      screen.classList.add("title-video-error");
      pauseSafe();
    };

    video.addEventListener("error", markError);
    video.addEventListener("playing", () => {
      if (screen.classList.contains("title-video-error")) {
        screen.classList.remove("title-video-error");
      }
      screen.classList.add("has-title-video");
    });

    if (video.error) {
      markError();
    }

    let retryArmed = false;
    const armRetry = () => {
      if (retryArmed) return;
      retryArmed = true;
      const onGesture = () => {
        retryArmed = false;
        window.removeEventListener("pointerdown", onGesture);
        window.removeEventListener("keydown", onGesture);
        if (screen.classList.contains("active") && !screen.classList.contains("title-video-error") && !document.hidden) {
          tryPlay();
        }
      };
      window.addEventListener("pointerdown", onGesture, { once: true });
      window.addEventListener("keydown", onGesture, { once: true });
    };

    const tryPlay = () => {
      if (!screen.classList.contains("active") || screen.classList.contains("title-video-error") || document.hidden) {
        return;
      }
      video.muted = true;
      video.defaultMuted = true;
      if (typeof video.play !== "function") return;
      let playPromise;
      try {
        playPromise = video.play();
      } catch (err) {
        if (!err || err.name !== "AbortError") armRetry();
        return;
      }
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(err => {
          if (err && err.name === "AbortError") return;
          armRetry();
        });
      }
    };

    window.syncTitleVideo = function (screenId) {
      if (screenId === "screen-title") {
        tryPlay();
      } else {
        pauseSafe();
      }
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        pauseSafe();
      } else if (screen.classList.contains("active")) {
        tryPlay();
      }
    });

    if (screen.classList.contains("active")) {
      tryPlay();
    } else {
      pauseSafe();
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    initTitleVideo();
    window.game = new PokeAbyssGame();
    window.addEventListener("keydown", e => window.game.handleKeyDown(e));
  });

  // Escala proporcional exacta centrada en el viewport (PC y móvil horizontal) + modo fluido en móvil vertical
  function applyFixedStageScale() {
    const app = document.getElementById("app");
    if (!app) return;
    const isMobilePortrait = window.innerWidth <= 900 && window.innerHeight > window.innerWidth;
    if (isMobilePortrait) {
      app.classList.add("mobile-portrait");
      app.style.transform = "none";
      app.style.transformOrigin = "";
      app.style.width = "100vw";
      app.style.height = "100dvh";
      return;
    }
    app.classList.remove("mobile-portrait");
    app.style.width = "";
    app.style.height = "";
    app.style.transform = "none";
    const baseW = Math.max(1280, app.offsetWidth || 1280);
    const baseH = Math.max(720, app.offsetHeight || 720);
    const isMobileLandscape = window.innerHeight <= 540 && window.innerWidth > window.innerHeight;
    const isStandardLaptop = window.innerWidth <= 1400 || window.innerHeight <= 800;
    const pad = isMobileLandscape ? 4 : (isStandardLaptop ? 12 : 28);
    const availW = Math.max(100, window.innerWidth - pad);
    const availH = Math.max(100, window.innerHeight - pad);
    const rawScale = Math.min(availW / baseW, availH / baseH);
    const scale = Math.min(rawScale, 1.45);
    app.style.transformOrigin = "center center";
    app.style.transform = `scale(${scale.toFixed(4)})`;
  }
  window.addEventListener("resize", applyFixedStageScale);
  window.addEventListener("orientationchange", () => setTimeout(applyFixedStageScale, 120));
  window.addEventListener("DOMContentLoaded", () => {
    applyFixedStageScale();
    setTimeout(applyFixedStageScale, 150);
  });
  window.addEventListener("load", applyFixedStageScale);

})(window.PokeAbyss);


/* ----------------------------------------------------------------------------
   [MÚSICA DE MENÚ CON CROSSFADE]  (origen: menu_music.js)
   ---------------------------------------------------------------------------- */
/* ============================================================================
   MÚSICA DE MENÚ CON CROSSFADE DE POTENCIA CONSTANTE (WEB AUDIO API)
   Compatible con class RetroSound (SFX) o con el audio nativo de PokeAbyssGame
   ============================================================================ */

// Compatibilidad: si no existe un objeto global SFX, creamos un adaptador ligero
// que reutiliza AudioContext y se sincroniza con window.game.soundEnabled.
const _menuSfxAdapter = (typeof SFX !== 'undefined' && SFX) ? SFX : {
  ctx: null,
  get enabled() {
    if (window.game && typeof window.game.soundEnabled === 'boolean') {
      return window.game.soundEnabled;
    }
    return true;
  },
  ensureContextOnly() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    return this.ctx;
  },
  ensure() {
    const ctx = this.ensureContextOnly();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }
};

class MenuMusicController {
  constructor(sfx, tracks, { volume = 0.22, fadeSec = 5.5, contexts = null } = {}) {
    this.sfx = sfx;
    this.tracks = tracks;
    this.volume = volume;
    this.fadeSec = fadeSec;
    this.contexts = contexts || {
      menu: { tracks, loop: false, fadeSec, enterFade: 1.4, volMult: 1.0 }
    };
    this.rawBuffers = new Map();
    this.buffers = new Map();
    this.active = null; // { source, gainNode, contextName, url, volMult }
    this.lastIdx = -1;
    this.nextTimer = null;
    this.duckTimer = null;
    this.duckFactor = 1.0;
    this.token = 0;
    this.playing = false;
    this.wantMenuMusic = false;
    this.desiredContext = null;
    this.currentContext = null;
    this.currentScreen = null;
    this._preloadPromise = null;
    this._bossPreloadStarted = false;
    this._autoplayBlocked = false;
    this.onStateChange = null;
  }

  _notifyState() {
    if (typeof this.onStateChange === 'function') {
      try {
        this.onStateChange({
          playing: this.playing,
          wantMenuMusic: this.wantMenuMusic,
          currentContext: this.currentContext,
          desiredContext: this.desiredContext,
          autoplayBlocked: this._autoplayBlocked
        });
      } catch (_) {}
    }
  }

  _ensureCtx() {
    if (typeof this.sfx.ensureContextOnly === 'function') {
      return this.sfx.ensureContextOnly();
    }
    return this.sfx.ensure();
  }

  _targetGain(volMult = null) {
    const mult = volMult !== null ? volMult : (this.active ? (this.active.volMult ?? 1.0) : 1.0);
    return Math.max(0, Math.min(1, this.volume * mult * this.duckFactor));
  }

  async _fetchWithTimeout(url, timeoutMs = 15000) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const tid = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) throw new Error(`No se pudo cargar ${url} (${res.status})`);
      return await res.arrayBuffer();
    } finally {
      if (tid) clearTimeout(tid);
    }
  }

  async preloadAll(onProgress) {
    if (this._preloadPromise) return this._preloadPromise;
    this._preloadPromise = (async () => {
      const menuTracks = (this.contexts.menu && this.contexts.menu.tracks) || this.tracks || [];
      const battleTracks = (this.contexts.battle && this.contexts.battle.tracks) || [];
      const preloadList = Array.from(new Set([...menuTracks, ...battleTracks]));
      const total = preloadList.length;
      if (!total) {
        if (onProgress) onProgress(1, 1, '');
        return;
      }
      let done = 0;
      const ctx = this._ensureCtx();
      await Promise.all(preloadList.map(async (url) => {
        try {
          if (!this.buffers.has(url)) {
            let ab = this.rawBuffers.get(url);
            if (!ab) {
              ab = await this._fetchWithTimeout(url, 12000);
              this.rawBuffers.set(url, ab);
            }
            if (ctx && typeof ctx.decodeAudioData === 'function') {
              try {
                const buf = await ctx.decodeAudioData(ab.slice(0));
                this.buffers.set(url, buf);
              } catch (decErr) {
                console.warn('[MENU_MUSIC] Error decodificando', url, decErr?.message || decErr);
              }
            }
          }
        } catch (err) {
          console.warn('[MENU_MUSIC] Precarga omitida', url, err?.message || err);
        } finally {
          done++;
          if (onProgress) onProgress(done, total, url);
        }
      }));
    })();
    return this._preloadPromise;
  }

  preloadBossTracksBackground() {
    if (this._bossPreloadStarted) return;
    this._bossPreloadStarted = true;
    const bossCtxNames = ['boss_yveltal', 'boss_necrozma', 'boss_antiarceus'];
    const urls = [];
    bossCtxNames.forEach(name => {
      const cfg = this.contexts[name];
      if (cfg && Array.isArray(cfg.tracks)) urls.push(...cfg.tracks);
    });
    const run = async () => {
      for (const url of urls) {
        try {
          if (!this.buffers.has(url) && !this.rawBuffers.has(url)) {
            const ab = await this._fetchWithTimeout(url, 25000);
            this.rawBuffers.set(url, ab);
          }
          const ctx = this._ensureCtx();
          if (ctx && !this.buffers.has(url) && this.rawBuffers.has(url)) {
            try {
              const buf = await ctx.decodeAudioData(this.rawBuffers.get(url).slice(0));
              this.buffers.set(url, buf);
            } catch (_) {}
          }
        } catch (_) {}
      }
    };
    setTimeout(run, 400);
  }

  async loadBuffer(url) {
    if (this.buffers.has(url)) return this.buffers.get(url);
    const ctx = this._ensureCtx();
    if (!ctx) return null;
    let ab = this.rawBuffers.get(url);
    if (!ab) {
      ab = await this._fetchWithTimeout(url, 20000);
      this.rawBuffers.set(url, ab);
    }
    const buf = await ctx.decodeAudioData(ab.slice(0));
    this.buffers.set(url, buf);
    return buf;
  }

  setVolume(vol) {
    const clamped = Math.max(0, Math.min(1, Number(vol) || 0));
    this.volume = clamped;
    const ctx = this.sfx.ctx;
    if (this.active && ctx && this.active.gainNode) {
      try {
        const now = ctx.currentTime;
        if (typeof this.active.gainNode.gain.cancelAndHoldAtTime === 'function') {
          this.active.gainNode.gain.cancelAndHoldAtTime(now);
        } else {
          this.active.gainNode.gain.cancelScheduledValues(now);
        }
        this.active.gainNode.gain.setTargetAtTime(this._targetGain(), now, 0.05);
      } catch (_) {}
    }
  }

  duck(factor = 0.22, holdMs = 2400, releaseSec = 0.55) {
    const f = Math.max(0.05, Math.min(1, Number(factor) || 0.22));
    this.duckFactor = Math.min(this.duckFactor, f);
    clearTimeout(this.duckTimer);
    const ctx = this.sfx.ctx;
    if (this.active && ctx && this.active.gainNode) {
      try {
        const now = ctx.currentTime;
        if (typeof this.active.gainNode.gain.cancelAndHoldAtTime === 'function') {
          this.active.gainNode.gain.cancelAndHoldAtTime(now);
        } else {
          this.active.gainNode.gain.cancelScheduledValues(now);
        }
        this.active.gainNode.gain.setTargetAtTime(this._targetGain(), now, 0.04);
      } catch (_) {}
    }
    this.duckTimer = setTimeout(() => {
      this.duckFactor = 1.0;
      const c = this.sfx.ctx;
      if (this.active && c && this.active.gainNode) {
        try {
          const now = c.currentTime;
          if (typeof this.active.gainNode.gain.cancelAndHoldAtTime === 'function') {
            this.active.gainNode.gain.cancelAndHoldAtTime(now);
          } else {
            this.active.gainNode.gain.cancelScheduledValues(now);
          }
          this.active.gainNode.gain.setTargetAtTime(this._targetGain(), now, Math.max(0.08, releaseSec * 0.35));
        } catch (_) {}
      }
    }, Math.max(150, holdMs));
  }

  pickNextIndex(list) {
    if (!list || list.length <= 1) return 0;
    let idx = this.lastIdx;
    while (idx === this.lastIdx) {
      idx = Math.floor(Math.random() * list.length);
    }
    return idx;
  }

  // Curva equal-power: mantiene la energía sonora estable durante el cruce
  applyEqualPower(param, fromVal, toVal, durationSec, ctx) {
    const now = ctx.currentTime;
    const dur = Math.max(0.05, durationSec);
    const steps = 64;
    const curve = new Float32Array(steps);
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      curve[i] = toVal > fromVal
        ? fromVal + (toVal - fromVal) * Math.sin(t * Math.PI * 0.5)
        : toVal + (fromVal - toVal) * Math.cos(t * Math.PI * 0.5);
    }
    if (typeof param.cancelAndHoldAtTime === 'function') {
      param.cancelAndHoldAtTime(now);
    } else {
      param.cancelScheduledValues(now);
    }
    param.setValueCurveAtTime(curve, now + 0.005, dur);
  }

  async playContextTrack(ctxName, useCrossfade = true) {
    const cfg = this.contexts[ctxName];
    if (!cfg || !cfg.tracks || !cfg.tracks.length || !this.sfx.enabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const myToken = ++this.token;
    clearTimeout(this.nextTimer);
    this.nextTimer = null;

    if (ctx.state === 'suspended') {
      try {
        await Promise.race([
          ctx.resume(),
          new Promise(r => setTimeout(r, 250))
        ]);
      } catch (_) {}
    }
    if (myToken !== this.token || !this.sfx.enabled || this.desiredContext !== ctxName) return;
    if (ctx.state !== 'running') {
      this._autoplayBlocked = true;
      this.playing = false;
      this._notifyState();
      return;
    }
    this._autoplayBlocked = false;

    const idx = cfg.loop ? 0 : this.pickNextIndex(cfg.tracks);
    const url = cfg.tracks[idx];
    let buf;
    try {
      buf = await this.loadBuffer(url);
    } catch (err) {
      console.warn('[MENU_MUSIC]', err.message);
      return;
    }

    if (!buf || myToken !== this.token || !this.sfx.enabled || this.desiredContext !== ctxName) return;

    if (!cfg.loop) this.lastIdx = idx;
    const source = ctx.createBufferSource();
    source.buffer = buf;
    source.loop = !!cfg.loop;

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0;
    source.connect(gainNode);
    gainNode.connect(ctx.destination);

    const volMult = typeof cfg.volMult === 'number' ? cfg.volMult : 1.0;
    const targetLevel = this._targetGain(volMult);
    const fadeIn = useCrossfade ? (cfg.enterFade ?? 1.2) : (cfg.enterFade ?? 1.0);
    const effFade = Math.min(fadeIn, Math.max(0.25, buf.duration * 0.35));
    const now = ctx.currentTime;

    source.start(now);
    this.applyEqualPower(gainNode.gain, 0, targetLevel, effFade, ctx);

    if (this.active) {
      const old = this.active;
      const oldLevel = Math.max(0.0001, old.gainNode.gain.value);
      this.applyEqualPower(old.gainNode.gain, oldLevel, 0, effFade, ctx);
      try { old.source.stop(now + effFade + 0.08); } catch (_) {}
    }

    this.active = { source, gainNode, contextName: ctxName, url, volMult };
    this.currentContext = ctxName;
    this.playing = true;
    this._notifyState();

    if (!cfg.loop) {
      const rotateFade = Math.min(cfg.fadeSec ?? this.fadeSec, Math.max(0.25, buf.duration * 0.35));
      const nextMs = Math.max(200, (buf.duration - rotateFade) * 1000);
      this.nextTimer = setTimeout(() => {
        if (myToken === this.token && this.desiredContext === ctxName) {
          this.playContextTrack(ctxName, true);
        }
      }, nextMs);
    }
  }

  async playNext(useCrossfade = true) {
    return this.playContextTrack(this.desiredContext || 'menu', useCrossfade);
  }

  setContext(ctxName, force = false) {
    if (!ctxName || !this.contexts[ctxName]) return;
    this.desiredContext = ctxName;
    this.wantMenuMusic = (ctxName === 'menu');

    if (!this.sfx.enabled) {
      this._autoplayBlocked = false;
      this.stop(0.35);
      return;
    }

    if (!force && this.playing && this.currentContext === ctxName && this.active) {
      this._notifyState();
      return;
    }

    const useCrossfade = this.playing && !!this.active;
    this.playContextTrack(ctxName, useCrossfade);
  }

  syncBattleMusic(floorNum) {
    const f = Number(floorNum) || 1;
    const ctxName = f === 100 ? 'boss_yveltal'
      : f === 200 ? 'boss_necrozma'
      : f === 300 ? 'boss_antiarceus'
      : 'battle';
    this.setContext(ctxName);
  }

  // Mantiene la música sonando sin reiniciar al navegar entre menús o entre combates del mismo tipo
  syncScreen(screenId) {
    this.currentScreen = screenId;
    const MENU_SCREENS = new Set(['screen-auth', 'screen-title', 'screen-hub', 'screen-tcg']);
    if (MENU_SCREENS.has(screenId)) {
      this.setContext('menu');
    } else if (screenId === 'screen-run') {
      const floor = (window.game && window.game.run && window.game.run.floor) ? window.game.run.floor : 1;
      this.syncBattleMusic(floor);
    } else {
      this.wantMenuMusic = false;
      this.desiredContext = null;
      this._autoplayBlocked = false;
      this.stop(1.2);
    }
    this._notifyState();
  }

  syncMute() {
    if (!this.sfx.enabled) {
      this._autoplayBlocked = false;
      this.stop(0.35);
    } else if (this.desiredContext && !this.playing) {
      this.playContextTrack(this.desiredContext, false);
    }
    this._notifyState();
  }

  stop(fadeOutSec = 1.6) {
    this.token++;
    clearTimeout(this.nextTimer);
    this.nextTimer = null;

    if (!this.active || !this.sfx.ctx) {
      this.active = null;
      this.currentContext = null;
      this.playing = false;
      this._notifyState();
      return;
    }

    const ctx = this.sfx.ctx;
    const old = this.active;
    this.active = null;
    this.currentContext = null;
    this.playing = false;

    const startVal = Math.max(0.0001, old.gainNode.gain.value);
    const dur = Math.max(0.05, fadeOutSec);
    this.applyEqualPower(old.gainNode.gain, startVal, 0, dur, ctx);
    try { old.source.stop(ctx.currentTime + dur + 0.08); } catch (_) {}
    this._notifyState();
  }
}

class SfxPlayer {
  constructor(sfx, manifest, presets = {}) {
    this.sfx = sfx;
    this.manifest = manifest || {};
    this.presets = presets || {};
    this.volume = 0.70;
    this.rawBuffers = new Map();
    this.buffers = new Map();
    this._preloadPromise = null;
  }

  _ensureCtx() {
    if (typeof this.sfx.ensureContextOnly === 'function') {
      return this.sfx.ensureContextOnly();
    }
    return this.sfx.ensure();
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, Number(vol) || 0));
  }

  async _fetchWithTimeout(url, timeoutMs = 10000) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const tid = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) throw new Error(`No se pudo cargar SFX ${url} (${res.status})`);
      return await res.arrayBuffer();
    } finally {
      if (tid) clearTimeout(tid);
    }
  }

  async preloadAll(onProgress) {
    if (this._preloadPromise) return this._preloadPromise;
    this._preloadPromise = (async () => {
      const keys = Object.keys(this.manifest);
      const total = keys.length;
      if (!total) {
        if (onProgress) onProgress(1, 1, '');
        return;
      }
      let done = 0;
      const ctx = this._ensureCtx();
      await Promise.all(keys.map(async (key) => {
        const entry = this.manifest[key];
        const url = typeof entry === 'string' ? entry : entry.url;
        try {
          if (!this.buffers.has(key)) {
            let ab = this.rawBuffers.get(key);
            if (!ab) {
              ab = await this._fetchWithTimeout(url, 10000);
              this.rawBuffers.set(key, ab);
            }
            if (ctx && typeof ctx.decodeAudioData === 'function') {
              try {
                const buf = await ctx.decodeAudioData(ab.slice(0));
                this.buffers.set(key, buf);
              } catch (decErr) {
                console.warn('[SFX_PLAYER] Error decodificando', url, decErr?.message || decErr);
              }
            }
          }
        } catch (err) {
          console.warn('[SFX_PLAYER] Precarga omitida', url, err?.message || err);
        } finally {
          done++;
          if (onProgress) onProgress(done, total, url);
        }
      }));
    })();
    return this._preloadPromise;
  }

  async loadBuffer(key) {
    if (this.buffers.has(key)) return this.buffers.get(key);
    const entry = this.manifest[key];
    if (!entry) return null;
    const url = typeof entry === 'string' ? entry : entry.url;
    const ctx = this._ensureCtx();
    if (!ctx) return null;
    let ab = this.rawBuffers.get(key);
    if (!ab) {
      ab = await this._fetchWithTimeout(url, 10000);
      this.rawBuffers.set(key, ab);
    }
    const buf = await ctx.decodeAudioData(ab.slice(0));
    this.buffers.set(key, buf);
    return buf;
  }

  play(name, opts = {}) {
    if (!this.sfx.enabled || this.volume <= 0) return;
    const preset = this.presets[name];
    const baseKey = preset ? preset.key : name;
    const entry = this.manifest[baseKey];
    if (!entry) return;

    const offset = opts.offset ?? preset?.offset ?? 0;
    const duration = opts.duration ?? preset?.duration ?? (typeof entry === 'object' ? entry.defaultDuration : undefined);
    const rate = opts.rate ?? preset?.rate ?? 1.0;
    const gainScale = opts.volume ?? preset?.volume ?? 1.0;
    const lowpassHz = opts.lowpassHz ?? preset?.lowpassHz ?? null;
    const duckBgm = opts.duckBgm ?? null;
    const duckMs = opts.duckMs ?? 2400;

    const triggerWithBuffer = (buf) => {
      if (!buf || !this.sfx.enabled) return;
      const ctx = this._ensureCtx();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      try {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        if (rate && rate !== 1.0) src.playbackRate.value = Math.max(0.25, Math.min(3.0, rate));

        const g = ctx.createGain();
        g.gain.value = Math.max(0, Math.min(1.5, this.volume * gainScale * 0.72));

        let head = src;
        if (lowpassHz && lowpassHz > 0) {
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = lowpassHz;
          head.connect(filter);
          head = filter;
        }
        head.connect(g);
        g.connect(ctx.destination);

        if (duckBgm !== null && window.MENU_MUSIC && typeof window.MENU_MUSIC.duck === 'function') {
          window.MENU_MUSIC.duck(duckBgm, duckMs);
        }

        const safeOffset = Math.max(0, Math.min(buf.duration - 0.02, offset));
        if (typeof duration === 'number' && duration > 0) {
          const playDur = Math.min(duration, Math.max(0.05, buf.duration - safeOffset));
          src.start(ctx.currentTime, safeOffset, playDur);
        } else {
          src.start(ctx.currentTime, safeOffset);
        }
      } catch (_) {}
    };

    const cached = this.buffers.get(baseKey);
    if (cached) {
      triggerWithBuffer(cached);
    } else {
      this.loadBuffer(baseKey).then(triggerWithBuffer).catch(() => {});
    }
  }
}

window.MENU_MUSIC = new MenuMusicController(
  _menuSfxAdapter,
  [
    'assets/audio/PTT-20261217-WA0017.mp3',
    'assets/audio/menu_piano_sintetico.mp3'
  ],
  {
    volume: 0.22,
    fadeSec: 5.5,
    contexts: {
      menu: {
        tracks: [
          'assets/audio/PTT-20261217-WA0017.mp3',
          'assets/audio/menu_piano_sintetico.mp3'
        ],
        loop: false,
        fadeSec: 5.5,
        enterFade: 1.4,
        volMult: 1.0
      },
      battle: {
        tracks: ['assets/audio/old-pokemon-battle-music.mp3'],
        loop: true,
        fadeSec: 1.0,
        enterFade: 0.75,
        volMult: 0.72
      },
      boss_yveltal: {
        tracks: ['assets/audio/Yveltal.mp3'],
        loop: true,
        fadeSec: 1.2,
        enterFade: 1.0,
        volMult: 0.95
      },
      boss_necrozma: {
        tracks: ['assets/audio/Necrozma.mp3'],
        loop: true,
        fadeSec: 1.2,
        enterFade: 1.0,
        volMult: 0.95
      },
      boss_antiarceus: {
        tracks: ['assets/audio/Arceus.mp3'],
        loop: true,
        fadeSec: 1.2,
        enterFade: 1.0,
        volMult: 0.98
      }
    }
  }
);

window.SFX_PLAYER = new SfxPlayer(
  _menuSfxAdapter,
  {
    hit: 'assets/audio/hit-super-effective.mp3',
    stat: 'assets/audio/pokemon-stat-increase-decrease.mp3',
    shiny: 'assets/audio/shiny-pokemon.mp3',
    caught: 'assets/audio/06-caught-a-pokemon.mp3',
    item_major: 'assets/audio/129-received-an-item.mp3',
    item_found: 'assets/audio/pokemon-red_blue_yellow-item-found-sound-effect.mp3',
    ding: { url: 'assets/audio/pokemon-advance-ding.mp3', defaultDuration: 0.72 },
    heal: 'assets/audio/healing-pokemon-sound.mp3',
    recovery: { url: 'assets/audio/111-pokemon-recovery.mp3', defaultDuration: 3.90 },
    evolve: 'assets/audio/pokemon-evolve.mp3',
    levelup: 'assets/audio/2020-08-20-00-00-28.mp3'
  },
  {
    stat_up: { key: 'stat', offset: 0.0, duration: 1.72 },
    stat_down: { key: 'stat', offset: 1.80, duration: 1.90 }
  }
);

// Desbloqueo automático de AudioContext en la primera interacción del usuario
const unlockMenuAudio = async () => {
  const ctx = typeof _menuSfxAdapter.ensureContextOnly === 'function'
    ? _menuSfxAdapter.ensureContextOnly()
    : _menuSfxAdapter.ensure();
  if (ctx && ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch (_) {}
  }
  if (ctx && ctx.state === 'running') {
    window.removeEventListener('pointerdown', unlockMenuAudio);
    window.removeEventListener('keydown', unlockMenuAudio);
    if (window.MENU_MUSIC && window.MENU_MUSIC.desiredContext && !window.MENU_MUSIC.playing && _menuSfxAdapter.enabled) {
      window.MENU_MUSIC.playContextTrack(window.MENU_MUSIC.desiredContext, false);
    }
  }
};
window.addEventListener('pointerdown', unlockMenuAudio);
window.addEventListener('keydown', unlockMenuAudio);


/* ----------------------------------------------------------------------------
   [EXTENSIÓN SANDBOX: SUBIR DE NIVEL Y EVOLUCIONES]  (origen: sandbox-levelup.js)
   ---------------------------------------------------------------------------- */
// Extensión Sandbox para PokéAbyss: subir de nivel rápidamente y disparar evoluciones
(function () {
  function attachSandboxLevelUp() {
    if (!window.game) {
      window.addEventListener("DOMContentLoaded", () => setTimeout(attachSandboxLevelUp, 0), { once: true });
      return;
    }
    window.game.sbLevelUp = function (amount = 10, wholeTeam = false, setExact = false) {
      if (this._evoState || this._evoChecking) return;
      if (!this.run) this.startNewRun();
      if (!this.run || !this.run.team || !this.run.team.length) return;

      const ns = window.PokeAbyss || {};
      const computeStats = ns.BattleMath && ns.BattleMath.computeStats;
      const updateBattleHUD = ns.BattleHUD && ns.BattleHUD.updateBattleHUD;

      const targets = wholeTeam
        ? this.run.team
        : [this._getActivePlayer()].filter(Boolean);

      targets.forEach(m => {
        const prevLevel = m.level || 1;
        const prevMaxHp = m.maxHp || 1;
        m.level = setExact
          ? Math.max(1, Math.min(200, amount))
          : Math.min(200, prevLevel + amount);
        m.nextXp = (ns.BattleMath && ns.BattleMath.getXpForNextLevel) ? ns.BattleMath.getXpForNextLevel(m.level) : (m.level * 28);
        if (m.level !== prevLevel) {
          m._evoCancelledAtLevel = null;
        }
        m._evoChainDepth = 0;
        m._evoCheckPending = true;
        if (computeStats) {
          const st = computeStats(m, m.level, m.ivs, m.nature, m.shinyTier, this.run.relics, m.evs);
          m.stats = st;
          m.maxHp = st.maxHp;
          if (m.hp > 0) {
            m.hp = Math.min(m.maxHp, m.hp + Math.max(0, m.maxHp - prevMaxHp));
          }
        }
        if (m.level > prevLevel && typeof this._collectLevelUpMoves === "function") {
          this._collectLevelUpMoves(m, prevLevel, m.level, false);
        }
      });

      const refreshHud = () => {
        const player = this._getActivePlayer();
        const enemy = this.run.enemyParty && this.run.enemyParty[this.run.enemyIdx];
        if (this.renderer && player && enemy) {
          this.renderer.setBattleSprites(player, enemy);
        }
        if (updateBattleHUD && player) {
          updateBattleHUD(this.run, enemy, player, id => this._isSpeciesCaught(id));
        }
        if (typeof this._playSfx === "function") this._playSfx("levelup", { volume: 0.85, duckBgm: 0.28, duckMs: 2200 });
        else if (typeof this._beep === "function") this._beep(740, 0.08);
        const label = setExact
          ? `Nivel fijado en ${amount}`
          : `+${amount} nivel${amount === 1 ? "" : "es"}`;
        if (typeof this._setDialog === "function") {
          this._setDialog(`[SANDBOX] ${label} ${wholeTeam ? "para todo el equipo" : "para el Pokémon activo"}.`);
        }
      };

      if (typeof this._runPostLevelProgression === "function") {
        this._runPostLevelProgression(refreshHud);
      } else if (window.PokeAbyssEvolution && typeof window.PokeAbyssEvolution.processPendingEvolutions === "function") {
        window.PokeAbyssEvolution.processPendingEvolutions(this, refreshHud);
      } else if (typeof this._runPendingEvolutions === "function") {
        this._runPendingEvolutions(refreshHud);
      } else {
        refreshHud();
      }
    };
  }

  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", () => setTimeout(attachSandboxLevelUp, 0), { once: true });
  } else {
    attachSandboxLevelUp();
  }
})();
