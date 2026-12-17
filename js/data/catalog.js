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

  // 32 Biomas (28 abiertos desde Piso 1 + 4 Endgame Piso 101+)
  const BIOMES = [
    // Superficie (biomes_1.png)
    { id: "bosque", name: "Bosque", group: "Superficie", sheet: "biomes_1.png", col: 0, row: 0, types: ["Planta", "Bicho"], weather: null, sky: "#183324", ground: "#2d5a3c" },
    { id: "pradera", name: "Pradera", group: "Superficie", sheet: "biomes_1.png", col: 1, row: 0, types: ["Normal", "Volador"], weather: null, sky: "#264653", ground: "#4c7c44" },
    { id: "hierba_alta", name: "Hierba Alta", group: "Superficie", sheet: "biomes_1.png", col: 2, row: 0, types: ["Planta", "Normal"], weather: null, sky: "#1f4037", ground: "#3b7a57" },
    { id: "playa", name: "Playa", group: "Superficie", sheet: "biomes_1.png", col: 3, row: 0, types: ["Agua", "Tierra"], weather: "sun", sky: "#1d4ed8", ground: "#d97706" },
    { id: "lago", name: "Lago", group: "Superficie", sheet: "biomes_1.png", col: 0, row: 1, types: ["Agua", "Planta"], weather: "rain", sky: "#1e3a8a", ground: "#2563eb" },
    { id: "rio", name: "Río", group: "Superficie", sheet: "biomes_1.png", col: 1, row: 1, types: ["Agua", "Bicho"], weather: null, sky: "#1d4ed8", ground: "#3b82f6" },
    { id: "prado_florido", name: "Prado Florido", group: "Superficie", sheet: "biomes_1.png", col: 2, row: 1, types: ["Hada", "Planta"], weather: null, sky: "#4c1d95", ground: "#16a34a" },
    { id: "pueblo", name: "Pueblo", group: "Superficie", sheet: "biomes_1.png", col: 3, row: 1, types: ["Normal", "Eléctrico"], weather: null, sky: "#334155", ground: "#64748b" },
    // Terreno Hostil (biomes_2.png)
    { id: "cueva", name: "Cueva", group: "Hostil", sheet: "biomes_2.png", col: 0, row: 0, types: ["Roca", "Tierra"], weather: null, sky: "#1e1b2e", ground: "#44403c" },
    { id: "montana", name: "Montaña", group: "Hostil", sheet: "biomes_2.png", col: 1, row: 0, types: ["Roca", "Volador"], weather: "sand", sky: "#374151", ground: "#78716c" },
    { id: "desierto", name: "Desierto", group: "Hostil", sheet: "biomes_2.png", col: 2, row: 0, types: ["Tierra", "Fuego"], weather: "sand", sky: "#78350f", ground: "#d97706" },
    { id: "pantano", name: "Pantano", group: "Hostil", sheet: "biomes_2.png", col: 3, row: 0, types: ["Veneno", "Agua"], weather: "rain", sky: "#2e1065", ground: "#3f6212" },
    { id: "jungla", name: "Jungla", group: "Hostil", sheet: "biomes_2.png", col: 0, row: 1, types: ["Planta", "Veneno"], weather: "rain", sky: "#14532d", ground: "#166534" },
    { id: "mar_abierto", name: "Mar Abierto", group: "Hostil", sheet: "biomes_2.png", col: 1, row: 1, types: ["Agua", "Dragón"], weather: "rain", sky: "#0f172a", ground: "#1d4ed8" },
    { id: "bosque_nevado", name: "Bosque Nevado", group: "Hostil", sheet: "biomes_2.png", col: 2, row: 1, types: ["Hielo", "Planta"], weather: "hail", sky: "#1e293b", ground: "#cbd5e1" },
    { id: "tierras_baldias", name: "Tierras Baldías", group: "Hostil", sheet: "biomes_2.png", col: 3, row: 1, types: ["Siniestro", "Tierra"], weather: "sand", sky: "#27272a", ground: "#52525b" },
    // Civilización y Ruinas (biomes_3.png)
    { id: "metropolis", name: "Metrópolis", group: "Civilización", sheet: "biomes_3.png", col: 0, row: 0, types: ["Acero", "Eléctrico"], weather: null, sky: "#0f172a", ground: "#334155" },
    { id: "suburbios", name: "Suburbios", group: "Civilización", sheet: "biomes_3.png", col: 1, row: 0, types: ["Siniestro", "Veneno"], weather: null, sky: "#18181b", ground: "#3f3f46" },
    { id: "central_electrica", name: "Central Eléctrica", group: "Civilización", sheet: "biomes_3.png", col: 2, row: 0, types: ["Eléctrico", "Acero"], weather: null, sky: "#1e1b4b", ground: "#ca8a04" },
    { id: "fabrica", name: "Fábrica", group: "Civilización", sheet: "biomes_3.png", col: 3, row: 0, types: ["Acero", "Fuego"], weather: null, sky: "#1c1917", ground: "#57534e" },
    { id: "dojo", name: "Dojo", group: "Civilización", sheet: "biomes_3.png", col: 0, row: 1, types: ["Lucha", "Psíquico"], weather: null, sky: "#450a0a", ground: "#991b1b" },
    { id: "templo", name: "Templo", group: "Civilización", sheet: "biomes_3.png", col: 1, row: 1, types: ["Psíquico", "Roca"], weather: null, sky: "#311042", ground: "#7e22ce" },
    { id: "ruinas_antiguas", name: "Ruinas Antiguas", group: "Civilización", sheet: "biomes_3.png", col: 2, row: 1, types: ["Roca", "Psíquico"], weather: "sand", sky: "#292524", ground: "#78716c" },
    { id: "cementerio", name: "Cementerio", group: "Civilización", sheet: "biomes_3.png", col: 3, row: 1, types: ["Fantasma", "Siniestro"], weather: null, sky: "#111827", ground: "#374151" },
    // Abismo y Anomalía (biomes_4.png)
    { id: "volcan", name: "Volcán", group: "Abismo", sheet: "biomes_4.png", col: 0, row: 0, types: ["Fuego", "Roca"], weather: "sun", sky: "#450a0a", ground: "#b91c1c" },
    { id: "cueva_helada", name: "Cueva Helada", group: "Abismo", sheet: "biomes_4.png", col: 1, row: 0, types: ["Hielo", "Agua"], weather: "hail", sky: "#0c4a6e", ground: "#38bdf8" },
    { id: "lecho_marino", name: "Lecho Marino", group: "Abismo", sheet: "biomes_4.png", col: 2, row: 0, types: ["Agua", "Roca"], weather: "rain", sky: "#082f49", ground: "#0369a1" },
    { id: "cueva_hadas", name: "Cueva de Hadas", group: "Abismo", sheet: "biomes_4.png", col: 3, row: 0, types: ["Hada", "Psíquico"], weather: null, sky: "#4a044e", ground: "#c026d3" },
    { id: "laboratorio", name: "Laboratorio", group: "Endgame", endgameOnly: true, sheet: "biomes_4.png", col: 0, row: 1, types: ["Psíquico", "Acero"], weather: null, sky: "#0f172a", ground: "#0ea5e9" },
    { id: "abismo", name: "Abismo", group: "Endgame", endgameOnly: true, sheet: "biomes_4.png", col: 1, row: 1, types: ["Siniestro", "Fantasma"], weather: null, sky: "#090712", ground: "#4c1d95" },
    { id: "espacio", name: "Espacio Exterior", group: "Endgame", endgameOnly: true, sheet: "biomes_4.png", col: 2, row: 1, types: ["Dragón", "Psíquico"], weather: null, sky: "#030712", ground: "#312e81" },
    { id: "nucleo_cristalino", name: "Núcleo Cristalino", group: "Endgame", endgameOnly: true, sheet: "biomes_4.png", col: 3, row: 1, types: ["Hada", "Dragón"], weather: null, sky: "#1e1b4b", ground: "#ec4899" }
  ];

  // Sprites oficiales de PokeAPI para objetos
  const ITEM_SPRITE_BASE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/";

  const ITEMS = [
    // TIER 1: COMÚN
    { id: "pokeball_x5", name: "Poké Ball x5", tier: "comun", price: 250, kind: "ball", ballType: "pokeball", qty: 5, sprite: ITEM_SPRITE_BASE + "poke-ball.png", desc: "5 Poké Balls estándar." },
    { id: "potion", name: "Poción", tier: "comun", price: 180, kind: "heal", healPct: 0.25, sprite: ITEM_SPRITE_BASE + "potion.png", desc: "Restaura 25% PS a un Pokémon." },
    { id: "superpotion", name: "Superpoción", tier: "comun", price: 320, kind: "heal", healPct: 0.50, sprite: ITEM_SPRITE_BASE + "super-potion.png", desc: "Restaura 50% PS a un Pokémon." },
    { id: "ether", name: "Éter", tier: "comun", price: 260, kind: "pp", ppAmt: 10, sprite: ITEM_SPRITE_BASE + "ether.png", desc: "Restaura 10 PP a todos los ataques." },
    { id: "revive", name: "Revivir", tier: "comun", price: 450, kind: "revive", healPct: 0.50, sprite: ITEM_SPRITE_BASE + "revive.png", desc: "Revive a un aliado con 50% PS." },
    { id: "sitrus_berry", name: "Baya Zidra", tier: "comun", price: 220, kind: "held", heldId: "sitrus_berry", sprite: ITEM_SPRITE_BASE + "sitrus-berry.png", desc: "Equipable: cura 25% PS al bajar del 50%." },
    { id: "lum_berry", name: "Baya Ziuela", tier: "comun", price: 240, kind: "held", heldId: "lum_berry", sprite: ITEM_SPRITE_BASE + "lum-berry.png", desc: "Equipable: cura cualquier estado alterado." },
    { id: "nugget", name: "Pepita", tier: "comun", price: 0, kind: "money", moneyAmt: 650, sprite: ITEM_SPRITE_BASE + "nugget.png", desc: "Otorga 650 P al instante." },

    // TIER 2: RARO
    { id: "greatball_x3", name: "Super Ball x3", tier: "raro", price: 420, kind: "ball", ballType: "greatball", qty: 3, sprite: ITEM_SPRITE_BASE + "great-ball.png", desc: "3 Super Balls (ratio x1.5)." },
    { id: "hyperpotion", name: "Hiperpoción", tier: "raro", price: 520, kind: "heal", healPct: 0.75, sprite: ITEM_SPRITE_BASE + "hyper-potion.png", desc: "Restaura 75% PS a un Pokémon." },
    { id: "fullheal", name: "Cura Total", tier: "raro", price: 300, kind: "status", sprite: ITEM_SPRITE_BASE + "full-heal.png", desc: "Cura problemas de estado del equipo." },
    { id: "linking_cord", name: "Cordón Unión / Piedra", tier: "raro", price: 650, kind: "evolve", sprite: ITEM_SPRITE_BASE + "oval-stone.png", desc: "Evoluciona un Pokémon compatible del equipo." },
    { id: "charcoal", name: "Potenciador Elemental", tier: "raro", price: 580, kind: "held", heldId: "type_boost", sprite: ITEM_SPRITE_BASE + "charcoal.png", desc: "Equipable: +20% potencia en ataques STAB (acumulable)." },
    { id: "protein", name: "Vitamina Ofensiva", tier: "raro", price: 600, kind: "vitamin", stat: "atk", sprite: ITEM_SPRITE_BASE + "protein.png", desc: "+10% permanente en Ataque/At.Esp en esta run." },
    { id: "tcg_basic", name: "Sobre del Abismo", tier: "raro", price: 750, kind: "pack", packTier: "basic", sprite: ITEM_SPRITE_BASE + "premier-ball.png", desc: "Añade 1 Sobre TCG Básico a tu cuenta." },

    // TIER 3: ÉPICO
    { id: "ultraball_x3", name: "Ultra Ball x3", tier: "epico", price: 780, kind: "ball", ballType: "ultraball", qty: 3, sprite: ITEM_SPRITE_BASE + "ultra-ball.png", desc: "3 Ultra Balls (ratio x2.0)." },
    { id: "maxpotion", name: "Poción Máxima", tier: "epico", price: 820, kind: "heal", healPct: 1.0, sprite: ITEM_SPRITE_BASE + "max-potion.png", desc: "Restaura el 100% de PS." },
    { id: "rarecandy", name: "Caramelo Raro", tier: "epico", price: 700, kind: "candy", lvlAmt: 1, sprite: ITEM_SPRITE_BASE + "rare-candy.png", desc: "+1 Nivel a un Pokémon del equipo." },
    { id: "silver_cap", name: "Chapa Plateada", tier: "epico", price: 1100, kind: "iv_cap", capMode: "single", sprite: ITEM_SPRITE_BASE + "bottle-cap.png", desc: "Sube un IV a 31 en la run y lo guarda en el Hub." },
    { id: "life_orb", name: "Vidasfera", tier: "epico", price: 950, kind: "held", heldId: "life_orb", sprite: ITEM_SPRITE_BASE + "life-orb.png", desc: "Equipable: +30% daño a cambio de 10% PS por ataque." },
    { id: "amulet_coin", name: "Amuleto Moneda", tier: "epico", price: 900, kind: "relic", relicId: "amulet_coin", sprite: ITEM_SPRITE_BASE + "amulet-coin.png", desc: "Inventario jugador: +25% dinero ganado tras combatir." },

    // TIER 4: ROGUE
    { id: "rogueball_x3", name: "Rogue Ball x3", tier: "rogue", price: 1200, kind: "ball", ballType: "rogueball", qty: 3, sprite: ITEM_SPRITE_BASE + "luxury-ball.png", desc: "3 Rogue Balls (ratio x3.0)." },
    { id: "leftovers", name: "Restos", tier: "rogue", price: 1150, kind: "held", heldId: "leftovers", sprite: ITEM_SPRITE_BASE + "leftovers.png", desc: "Equipable: cura 1/16 PS cada turno (acumulable)." },
    { id: "kings_rock", name: "Roca del Rey", tier: "rogue", price: 1100, kind: "held", heldId: "kings_rock", sprite: ITEM_SPRITE_BASE + "kings-rock.png", desc: "Equipable: +12% probabilidad de hacer retroceder." },
    { id: "focus_band", name: "Banda Focus", tier: "rogue", price: 1150, kind: "held", heldId: "focus_band", sprite: ITEM_SPRITE_BASE + "focus-band.png", desc: "Equipable: +15% probabilidad de resistir a 1 PS." },
    { id: "tcg_elite", name: "Sobre Espectral", tier: "rogue", price: 1450, kind: "pack", packTier: "elite", sprite: ITEM_SPRITE_BASE + "cherish-ball.png", desc: "Añade 1 Sobre TCG Élite a tu cuenta." },

    // TIER 5: MAESTRO
    { id: "masterball", name: "Master Ball", tier: "maestro", price: 2500, kind: "ball", ballType: "masterball", qty: 1, sprite: ITEM_SPRITE_BASE + "master-ball.png", desc: "Captura garantizada al 100%." },
    { id: "gold_cap", name: "Chapa Dorada", tier: "maestro", price: 2400, kind: "iv_cap", capMode: "all", sprite: ITEM_SPRITE_BASE + "gold-bottle-cap.png", desc: "Sube los 6 IVs a 31 y los guarda en el Hub." },
    { id: "multi_lens", name: "Lente Múltiple", tier: "maestro", price: 2200, kind: "held", heldId: "multi_lens", sprite: ITEM_SPRITE_BASE + "scope-lens.png", desc: "Equipable: los ataques golpean 2 veces (2º golpe al 35%)." },
    { id: "black_hole", name: "Agujero Negro Mini", tier: "maestro", price: 2350, kind: "held", heldId: "black_hole", sprite: ITEM_SPRITE_BASE + "dusk-stone.png", desc: "Equipable: roba objetos o energía del rival cada turno." }
  ];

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

  // Movimientos base por tipo para generación dinámica limpia
  const MOVES_BY_TYPE = {
    Planta: [
      { name: "Látigo Cepa", type: "Planta", cat: "physical", power: 45, acc: 100, maxPp: 25 },
      { name: "Hoja Afilada", type: "Planta", cat: "physical", power: 60, acc: 95, maxPp: 20 },
      { name: "Gigadrenado", type: "Planta", cat: "special", power: 75, acc: 100, maxPp: 10, drain: 0.5 },
      { name: "Energibola", type: "Planta", cat: "special", power: 90, acc: 100, maxPp: 10 }
    ],
    Fuego: [
      { name: "Ascuas", type: "Fuego", cat: "special", power: 45, acc: 100, maxPp: 25, effect: "brn", chance: 15 },
      { name: "Colmillo Ígneo", type: "Fuego", cat: "physical", power: 65, acc: 95, maxPp: 15, effect: "brn", chance: 15 },
      { name: "Lanzallamas", type: "Fuego", cat: "special", power: 90, acc: 100, maxPp: 15, effect: "brn", chance: 15 },
      { name: "Envite Ígneo", type: "Fuego", cat: "physical", power: 110, acc: 100, maxPp: 10, recoil: 0.25 }
    ],
    Agua: [
      { name: "Pistola Agua", type: "Agua", cat: "special", power: 45, acc: 100, maxPp: 25 },
      { name: "Hidropulso", type: "Agua", cat: "special", power: 65, acc: 100, maxPp: 20 },
      { name: "Surf", type: "Agua", cat: "special", power: 90, acc: 100, maxPp: 15 },
      { name: "Acua Cola", type: "Agua", cat: "physical", power: 90, acc: 95, maxPp: 10 }
    ],
    Eléctrico: [
      { name: "Impactrueno", type: "Eléctrico", cat: "special", power: 45, acc: 100, maxPp: 25, effect: "par", chance: 15 },
      { name: "Chispa", type: "Eléctrico", cat: "physical", power: 65, acc: 100, maxPp: 20, effect: "par", chance: 20 },
      { name: "Rayo", type: "Eléctrico", cat: "special", power: 90, acc: 100, maxPp: 15, effect: "par", chance: 15 },
      { name: "Onda Trueno", type: "Eléctrico", cat: "status", power: 0, acc: 95, maxPp: 20, effect: "par", chance: 100 }
    ],
    Normal: [
      { name: "Placaje", type: "Normal", cat: "physical", power: 45, acc: 100, maxPp: 30 },
      { name: "Ataque Rápido", type: "Normal", cat: "physical", power: 45, acc: 100, maxPp: 25, priority: 1 },
      { name: "Golpe Cuerpo", type: "Normal", cat: "physical", power: 85, acc: 100, maxPp: 15, effect: "par", chance: 20 },
      { name: "Danza Espada", type: "Normal", cat: "status", power: 0, acc: 100, maxPp: 20, selfBoost: { atk: 2 } }
    ],
    Volador: [
      { name: "Tornado", type: "Volador", cat: "special", power: 45, acc: 100, maxPp: 25 },
      { name: "Golpe Aéreo", type: "Volador", cat: "physical", power: 65, acc: 100, maxPp: 20 },
      { name: "Tajo Aéreo", type: "Volador", cat: "special", power: 80, acc: 95, maxPp: 15 },
      { name: "Pájaro Osado", type: "Volador", cat: "physical", power: 110, acc: 100, maxPp: 10, recoil: 0.25 }
    ],
    Bicho: [
      { name: "Picadura", type: "Bicho", cat: "physical", power: 60, acc: 100, maxPp: 20 },
      { name: "Zumbido", type: "Bicho", cat: "special", power: 90, acc: 100, maxPp: 10 },
      { name: "Tijera X", type: "Bicho", cat: "physical", power: 80, acc: 100, maxPp: 15 }
    ],
    Veneno: [
      { name: "Ácido", type: "Veneno", cat: "special", power: 50, acc: 100, maxPp: 25, effect: "psn", chance: 20 },
      { name: "Bomba Lodo", type: "Veneno", cat: "special", power: 90, acc: 100, maxPp: 10, effect: "psn", chance: 30 },
      { name: "Tóxico", type: "Veneno", cat: "status", power: 0, acc: 95, maxPp: 10, effect: "tox", chance: 100 }
    ],
    Tierra: [
      { name: "Disparo Lodo", type: "Tierra", cat: "special", power: 55, acc: 95, maxPp: 15 },
      { name: "Tierra Viva", type: "Tierra", cat: "special", power: 90, acc: 100, maxPp: 10 },
      { name: "Terremoto", type: "Tierra", cat: "physical", power: 100, acc: 100, maxPp: 10 }
    ],
    Roca: [
      { name: "Lanzarrocas", type: "Roca", cat: "physical", power: 50, acc: 95, maxPp: 15 },
      { name: "Avalancha", type: "Roca", cat: "physical", power: 75, acc: 95, maxPp: 10 },
      { name: "Roca Afilada", type: "Roca", cat: "physical", power: 100, acc: 85, maxPp: 10 }
    ],
    Lucha: [
      { name: "Ultrapuño", type: "Lucha", cat: "physical", power: 45, acc: 100, maxPp: 25, priority: 1 },
      { name: "Demolición", type: "Lucha", cat: "physical", power: 75, acc: 100, maxPp: 15 },
      { name: "A Bocajarro", type: "Lucha", cat: "physical", power: 110, acc: 100, maxPp: 10 }
    ],
    Psíquico: [
      { name: "Confusión", type: "Psíquico", cat: "special", power: 50, acc: 100, maxPp: 25 },
      { name: "Psicorrayo", type: "Psíquico", cat: "special", power: 65, acc: 100, maxPp: 20 },
      { name: "Psíquico", type: "Psíquico", cat: "special", power: 90, acc: 100, maxPp: 10 },
      { name: "Paz Mental", type: "Psíquico", cat: "status", power: 0, acc: 100, maxPp: 20, selfBoost: { spa: 1, spd: 1 } }
    ],
    Hielo: [
      { name: "Nieve Polvo", type: "Hielo", cat: "special", power: 45, acc: 100, maxPp: 25, effect: "frz", chance: 10 },
      { name: "Rayo Hielo", type: "Hielo", cat: "special", power: 90, acc: 100, maxPp: 10, effect: "frz", chance: 10 },
      { name: "Chuzos", type: "Hielo", cat: "physical", power: 85, acc: 95, maxPp: 10 }
    ],
    Fantasma: [
      { name: "Sombra Vil", type: "Fantasma", cat: "physical", power: 45, acc: 100, maxPp: 25, priority: 1 },
      { name: "Garra Umbría", type: "Fantasma", cat: "physical", power: 70, acc: 100, maxPp: 15 },
      { name: "Bola Sombra", type: "Fantasma", cat: "special", power: 85, acc: 100, maxPp: 15 }
    ],
    Dragón: [
      { name: "Dragoaliento", type: "Dragón", cat: "special", power: 60, acc: 100, maxPp: 20, effect: "par", chance: 20 },
      { name: "Garra Dragón", type: "Dragón", cat: "physical", power: 85, acc: 100, maxPp: 15 },
      { name: "Pulso Dragón", type: "Dragón", cat: "special", power: 90, acc: 100, maxPp: 10 }
    ],
    Siniestro: [
      { name: "Mordisco", type: "Siniestro", cat: "physical", power: 60, acc: 100, maxPp: 25 },
      { name: "Triturar", type: "Siniestro", cat: "physical", power: 80, acc: 100, maxPp: 15 },
      { name: "Pulso Umbrío", type: "Siniestro", cat: "special", power: 85, acc: 100, maxPp: 15 }
    ],
    Acero: [
      { name: "Puño Bala", type: "Acero", cat: "physical", power: 45, acc: 100, maxPp: 25, priority: 1 },
      { name: "Cabeza de Hierro", type: "Acero", cat: "physical", power: 80, acc: 100, maxPp: 15 },
      { name: "Foco Resplandor", type: "Acero", cat: "special", power: 85, acc: 100, maxPp: 10 }
    ],
    Hada: [
      { name: "Viento Feérico", type: "Hada", cat: "special", power: 45, acc: 100, maxPp: 25 },
      { name: "Carantoña", type: "Hada", cat: "physical", power: 90, acc: 95, maxPp: 10 },
      { name: "Fuerza Lunar", type: "Hada", cat: "special", power: 95, acc: 100, maxPp: 10 }
    ]
  };

  // Iniciales clásicos (desbloqueados por defecto) + especies base offline
  const STARTER_IDS = [
    1, 4, 7, 152, 155, 158, 252, 255, 258,
    387, 390, 393, 495, 498, 501, 650, 653, 656,
    722, 725, 728, 810, 813, 816, 906, 909, 912
  ];

  const SEED_POKEMON = [
    { id: 1, name: "Bulbasaur", types: ["Planta", "Veneno"], bst: 318, cost: 3, gen: 1, stage: 1, evolvesTo: 2, biome: "Bosque", ability: "Espesura", passive: "Clorofila", eggMove: "Tierra Viva" },
    { id: 2, name: "Ivysaur", types: ["Planta", "Veneno"], bst: 405, cost: 4, gen: 1, stage: 2, evolvesTo: 3, biome: "Bosque", ability: "Espesura", passive: "Clorofila", eggMove: "Tierra Viva" },
    { id: 3, name: "Venusaur", types: ["Planta", "Veneno"], bst: 525, cost: 5, gen: 1, stage: 3, biome: "Jungla", ability: "Espesura", passive: "Sebo", eggMove: "Tierra Viva" },
    { id: 4, name: "Charmander", types: ["Fuego"], bst: 309, cost: 3, gen: 1, stage: 1, evolvesTo: 5, biome: "Volcán", ability: "Mar Llamas", passive: "Poder Solar", eggMove: "Pulso Dragón" },
    { id: 5, name: "Charmeleon", types: ["Fuego"], bst: 405, cost: 4, gen: 1, stage: 2, evolvesTo: 6, biome: "Volcán", ability: "Mar Llamas", passive: "Poder Solar", eggMove: "Pulso Dragón" },
    { id: 6, name: "Charizard", types: ["Fuego", "Volador"], bst: 534, cost: 5, gen: 1, stage: 3, biome: "Montaña", ability: "Mar Llamas", passive: "Sequía", eggMove: "Tajo Aéreo" },
    { id: 7, name: "Squirtle", types: ["Agua"], bst: 314, cost: 3, gen: 1, stage: 1, evolvesTo: 8, biome: "Playa", ability: "Torrente", passive: "Cura Lluvia", eggMove: "Rayo Hielo" },
    { id: 8, name: "Wartortle", types: ["Agua"], bst: 405, cost: 4, gen: 1, stage: 2, evolvesTo: 9, biome: "Lago", ability: "Torrente", passive: "Cura Lluvia", eggMove: "Rayo Hielo" },
    { id: 9, name: "Blastoise", types: ["Agua"], bst: 530, cost: 5, gen: 1, stage: 3, biome: "Mar Abierto", ability: "Torrente", passive: "Megadisparador", eggMove: "Foco Resplandor" },
    { id: 25, name: "Pikachu", types: ["Eléctrico"], bst: 320, cost: 3, gen: 1, stage: 1, evolvesTo: 26, biome: "Bosque", ability: "Elec. Estática", passive: "Pararrayos", eggMove: "Surf" },
    { id: 26, name: "Raichu", types: ["Eléctrico"], bst: 485, cost: 4, gen: 1, stage: 3, biome: "Central Eléctrica", ability: "Elec. Estática", passive: "Electrogenerador", eggMove: "Energibola" },
    { id: 92, name: "Gastly", types: ["Fantasma", "Veneno"], bst: 310, cost: 2, gen: 1, stage: 1, evolvesTo: 93, biome: "Cementerio", ability: "Levitación", passive: "Sombra Trampa", eggMove: "Energibola" },
    { id: 93, name: "Haunter", types: ["Fantasma", "Veneno"], bst: 405, cost: 3, gen: 1, stage: 2, evolvesTo: 94, biome: "Cementerio", ability: "Levitación", passive: "Sombra Trampa", eggMove: "Energibola" },
    { id: 94, name: "Gengar", types: ["Fantasma", "Veneno"], bst: 500, cost: 4, gen: 1, stage: 3, biome: "Abismo", ability: "Cuerpo Maldito", passive: "Levitación", eggMove: "Fuerza Lunar" },
    { id: 152, name: "Chikorita", types: ["Planta"], bst: 318, cost: 3, gen: 2, stage: 1, biome: "Prado Florido", ability: "Espesura", passive: "Hervíboro", eggMove: "Fuerza Lunar" },
    { id: 155, name: "Cyndaquil", types: ["Fuego"], bst: 309, cost: 3, gen: 2, stage: 1, biome: "Volcán", ability: "Mar Llamas", passive: "Absorbe Fuego", eggMove: "Tierra Viva" },
    { id: 158, name: "Totodile", types: ["Agua"], bst: 314, cost: 3, gen: 2, stage: 1, biome: "Río", ability: "Torrente", passive: "Potencia Bruta", eggMove: "Garra Dragón" },
    { id: 252, name: "Treecko", types: ["Planta"], bst: 310, cost: 3, gen: 3, stage: 1, biome: "Jungla", ability: "Espesura", passive: "Liviano", eggMove: "Pulso Dragón" },
    { id: 255, name: "Torchic", types: ["Fuego"], bst: 310, cost: 3, gen: 3, stage: 1, biome: "Pradera", ability: "Mar Llamas", passive: "Impulso", eggMove: "A Bocajarro" },
    { id: 258, name: "Mudkip", types: ["Agua"], bst: 310, cost: 3, gen: 3, stage: 1, biome: "Pantano", ability: "Torrente", passive: "Humedad", eggMove: "Terremoto" },
    { id: 387, name: "Turtwig", types: ["Planta"], bst: 318, cost: 3, gen: 4, stage: 1, biome: "Bosque", ability: "Espesura", passive: "Caparazón", eggMove: "Terremoto" },
    { id: 390, name: "Chimchar", types: ["Fuego"], bst: 309, cost: 3, gen: 4, stage: 1, biome: "Montaña", ability: "Mar Llamas", passive: "Puño Férreo", eggMove: "A Bocajarro" },
    { id: 393, name: "Piplup", types: ["Agua"], bst: 314, cost: 3, gen: 4, stage: 1, biome: "Bosque Nevado", ability: "Torrente", passive: "Tenacidad", eggMove: "Rayo Hielo" },
    { id: 447, name: "Riolu", types: ["Lucha"], bst: 285, cost: 2, gen: 4, stage: 1, evolvesTo: 448, biome: "Dojo", ability: "Foco Interno", passive: "Justiciero", eggMove: "Puño Bala" },
    { id: 448, name: "Lucario", types: ["Lucha", "Acero"], bst: 525, cost: 5, gen: 4, stage: 3, biome: "Dojo", ability: "Foco Interno", passive: "Adaptable", eggMove: "Psíquico" },
    { id: 495, name: "Snivy", types: ["Planta"], bst: 308, cost: 3, gen: 5, stage: 1, biome: "Jungla", ability: "Espesura", passive: "Respondón", eggMove: "Pulso Dragón" },
    { id: 498, name: "Tepig", types: ["Fuego"], bst: 308, cost: 3, gen: 5, stage: 1, biome: "Tierras Baldías", ability: "Mar Llamas", passive: "Sebo", eggMove: "Terremoto" },
    { id: 501, name: "Oshawott", types: ["Agua"], bst: 308, cost: 3, gen: 5, stage: 1, biome: "Playa", ability: "Torrente", passive: "Cortante", eggMove: "Tijera X" },
    { id: 650, name: "Chespin", types: ["Planta"], bst: 313, cost: 3, gen: 6, stage: 1, biome: "Bosque", ability: "Espesura", passive: "Antibalas", eggMove: "Demolición" },
    { id: 653, name: "Fennekin", types: ["Fuego"], bst: 307, cost: 3, gen: 6, stage: 1, biome: "Templo", ability: "Mar Llamas", passive: "Prestidigitador", eggMove: "Psíquico" },
    { id: 656, name: "Froakie", types: ["Agua"], bst: 314, cost: 3, gen: 6, stage: 1, biome: "Lago", ability: "Torrente", passive: "Mutatipo", eggMove: "Rayo Hielo" },
    { id: 722, name: "Rowlet", types: ["Planta", "Volador"], bst: 320, cost: 3, gen: 7, stage: 1, biome: "Bosque", ability: "Espesura", passive: "Remoto", eggMove: "Bola Sombra" },
    { id: 725, name: "Litten", types: ["Fuego"], bst: 320, cost: 3, gen: 7, stage: 1, biome: "Suburbios", ability: "Mar Llamas", passive: "Intimidación", eggMove: "Triturar" },
    { id: 728, name: "Popplio", types: ["Agua"], bst: 320, cost: 3, gen: 7, stage: 1, biome: "Playa", ability: "Torrente", passive: "Voz Fluida", eggMove: "Fuerza Lunar" },
    { id: 810, name: "Grookey", types: ["Planta"], bst: 310, cost: 3, gen: 8, stage: 1, biome: "Jungla", ability: "Espesura", passive: "Herbogénesis", eggMove: "Terremoto" },
    { id: 813, name: "Scorbunny", types: ["Fuego"], bst: 310, cost: 3, gen: 8, stage: 1, biome: "Metrópolis", ability: "Mar Llamas", passive: "Líbero", eggMove: "A Bocajarro" },
    { id: 816, name: "Sobble", types: ["Agua"], bst: 310, cost: 3, gen: 8, stage: 1, biome: "Río", ability: "Torrente", passive: "Francotirador", eggMove: "Rayo Hielo" },
    { id: 906, name: "Sprigatito", types: ["Planta"], bst: 310, cost: 3, gen: 9, stage: 1, biome: "Prado Florido", ability: "Espesura", passive: "Mutatipo", eggMove: "Carantoña" },
    { id: 909, name: "Fuecoco", types: ["Fuego"], bst: 310, cost: 3, gen: 9, stage: 1, biome: "Volcán", ability: "Mar Llamas", passive: "Ignorante", eggMove: "Bola Sombra" },
    { id: 912, name: "Quaxly", types: ["Agua"], bst: 310, cost: 3, gen: 9, stage: 1, biome: "Playa", ability: "Torrente", passive: "Autoestima", eggMove: "Pájaro Osado" },
    { id: 717, name: "Yveltal", types: ["Siniestro", "Volador"], bst: 680, cost: 8, gen: 6, stage: 3, biome: "Abismo", ability: "Aura Oscura", passive: "Robo Vital", eggMove: "Onda Certera" },
    { id: 800, name: "Necrozma", types: ["Psíquico", "Dragón"], bst: 680, cost: 8, gen: 7, stage: 3, biome: "Espacio Exterior", ability: "Armadura Prisma", passive: "Neurofuerza", eggMove: "Lanzallamas" },
    { id: 493, name: "Arceus", types: ["Normal"], bst: 720, cost: 9, gen: 4, stage: 3, biome: "Núcleo Cristalino", ability: "Multitipo", passive: "Reflejo Inverso", eggMove: "Fuerza Lunar" }
  ];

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
    if ([150, 249, 250, 382, 383, 384, 483, 484, 487, 493, 643, 644, 716, 717, 718, 791, 792, 800, 888, 889, 890, 1007, 1008, 1024].includes(id)) return 8;
    if (bst >= 600) return 6;
    if (bst >= 520) return 5;
    if (bst >= 440) return 4;
    if (bst >= 305) return 3;
    if (bst >= 250) return 2;
    return 1;
  }

  function inferStage(bst) {
    if (bst < 345) return 1;
    if (bst < 465) return 2;
    return 3;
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

  function buildDefaultMoves(types, level = 5, eggMoveName = null) {
    const t1 = types[0] || "Normal";
    const t2 = types[1] || "Normal";
    const pool1 = MOVES_BY_TYPE[t1] || MOVES_BY_TYPE.Normal;
    const pool2 = MOVES_BY_TYPE[t2] || MOVES_BY_TYPE.Normal;
    const selected = [];
    const pick1 = level >= 25 ? pool1[Math.min(2, pool1.length - 1)] : pool1[0];
    selected.push({ ...pick1, pp: pick1.maxPp });
    if (t2 !== t1) {
      const pick2 = level >= 25 ? pool2[Math.min(1, pool2.length - 1)] : pool2[0];
      selected.push({ ...pick2, pp: pick2.maxPp });
    } else if (pool1[1]) {
      selected.push({ ...pool1[1], pp: pool1[1].maxPp });
    }
    const util = MOVES_BY_TYPE.Normal[level >= 20 ? 3 : 1];
    selected.push({ ...util, pp: util.maxPp });
    if (eggMoveName) {
      for (const arr of Object.values(MOVES_BY_TYPE)) {
        const found = arr.find(m => m.name === eggMoveName);
        if (found && !selected.some(s => s.name === found.name)) {
          selected.push({ ...found, pp: found.maxPp });
          break;
        }
      }
    }
    return selected.slice(0, 4);
  }

  // Carga híbrida: 43 especies base inmediatas + descarga/caché de los 1.025 desde PokéAPI
  async function loadFullPokedex(onProgress) {
    const map = new Map();
    SEED_POKEMON.forEach(p => map.set(p.id, { ...p }));

    const cacheKey = "pokeabyss_dex_1025_v2";
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const arr = JSON.parse(cached);
        arr.forEach(p => {
          if (!map.has(p.id)) map.set(p.id, p);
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
        const bst = 290 + ((id * 37) % 310);
        const stage = inferStage(bst);
        const biomeObj = BIOMES[id % 28];
        const sp = {
          id,
          name: rawName,
          types,
          bst,
          cost: inferCost(bst, id),
          gen: inferGen(id),
          stage,
          evolvesTo: null,
          biome: biomeObj.name,
          ability: "Instinto Abisal",
          passive: "Adaptabilidad",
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
    if (STARTER_IDS.includes(sp.id)) return true;
    if (sp.stage === 1 && SEED_POKEMON.some(s => s.id === sp.id)) return true;
    if (SEED_POKEMON.some(s => s.id === sp.id) && sp.stage > 1) return false;
    if (_baseFormCache[sp.id] !== undefined) return !!_baseFormCache[sp.id];
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${sp.id}`);
      if (res.ok) {
        const data = await res.json();
        const isBase = !data.evolves_from_species;
        _baseFormCache[sp.id] = isBase;
        try { localStorage.setItem(_baseFormCacheKey, JSON.stringify(_baseFormCache)); } catch (_) {}
        return isBase;
      }
    } catch (_) {}
    return sp.stage === 1;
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
  const _evoCacheKey = "pokeabyss_evo_info_v1";
  let _evoCache = {};
  try { _evoCache = JSON.parse(localStorage.getItem(_evoCacheKey) || "{}"); } catch (_) {}

  const FALLBACK_EVO_MAP = {
    1: { evolvesTo: 2, minLevel: 16 }, 2: { evolvesTo: 3, minLevel: 32 },
    4: { evolvesTo: 5, minLevel: 16 }, 5: { evolvesTo: 6, minLevel: 36 },
    7: { evolvesTo: 8, minLevel: 16 }, 8: { evolvesTo: 9, minLevel: 36 },
    10: { evolvesTo: 11, minLevel: 7 }, 11: { evolvesTo: 12, minLevel: 10 },
    13: { evolvesTo: 14, minLevel: 7 }, 14: { evolvesTo: 15, minLevel: 10 },
    16: { evolvesTo: 17, minLevel: 18 }, 17: { evolvesTo: 18, minLevel: 36 },
    19: { evolvesTo: 20, minLevel: 20 }, 21: { evolvesTo: 22, minLevel: 20 },
    23: { evolvesTo: 24, minLevel: 22 }, 27: { evolvesTo: 28, minLevel: 22 },
    63: { evolvesTo: 64, minLevel: 16 }, 66: { evolvesTo: 67, minLevel: 28 },
    74: { evolvesTo: 75, minLevel: 25 }, 92: { evolvesTo: 93, minLevel: 25 },
    129: { evolvesTo: 130, minLevel: 20 }, 147: { evolvesTo: 148, minLevel: 30 },
    148: { evolvesTo: 149, minLevel: 55 }
  };

  function _findEvoInChain(node, targetId) {
    if (!node) return null;
    const idMatch = /\/(\d+)\/?$/.exec((node.species && node.species.url) || "");
    const nodeId = idMatch ? Number(idMatch[1]) : null;
    const nexts = node.evolves_to || [];
    if (nodeId === targetId && nexts.length) {
      for (const nxt of nexts) {
        const nxtMatch = /\/(\d+)\/?$/.exec((nxt.species && nxt.species.url) || "");
        const nxtId = nxtMatch ? Number(nxtMatch[1]) : null;
        const det = (nxt.evolution_details || []).find(d => typeof d.min_level === "number");
        if (nxtId && det) {
          return { evolvesTo: nxtId, minLevel: det.min_level };
        }
      }
      return null;
    }
    for (const child of nexts) {
      const found = _findEvoInChain(child, targetId);
      if (found) return found;
    }
    return null;
  }

  async function getEvolutionInfo(sp) {
    if (!sp || !sp.id) return null;
    if (typeof sp.evolvesTo === "number" && typeof sp.evolveLevel === "number") {
      return { evolvesTo: sp.evolvesTo, minLevel: sp.evolveLevel };
    }
    if (_evoCache[sp.id] !== undefined) return _evoCache[sp.id];
    try {
      const spRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${sp.id}`);
      if (spRes.ok) {
        const spData = await spRes.json();
        const chainUrl = spData.evolution_chain && spData.evolution_chain.url;
        if (chainUrl) {
          const chRes = await fetch(chainUrl);
          if (chRes.ok) {
            const chData = await chRes.json();
            const info = _findEvoInChain(chData.chain, sp.id);
            _evoCache[sp.id] = info || null;
            try { localStorage.setItem(_evoCacheKey, JSON.stringify(_evoCache)); } catch (_) {}
            return info;
          }
        }
      }
    } catch (_) {}
    const fb = FALLBACK_EVO_MAP[sp.id] || null;
    _evoCache[sp.id] = fb;
    try { localStorage.setItem(_evoCacheKey, JSON.stringify(_evoCache)); } catch (_) {}
    return fb;
  }

  ns.Catalog = {
    TYPE_COLORS,
    TYPE_EN_TO_ES,
    TYPE_CHART,
    NATURES,
    BIOMES,
    ITEMS,
    RELICS,
    MOVES_BY_TYPE,
    STARTER_IDS,
    SEED_POKEMON,
    getSpriteUrl,
    getBackSpriteUrl,
    buildDefaultMoves,
    loadFullPokedex,
    isBaseSpecies,
    getSpecialMoves,
    getEvolutionInfo
  };
})(window.PokeAbyss);
