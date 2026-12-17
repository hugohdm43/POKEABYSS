# POKÉABYSS — El Ascenso del Inframundo (Arquitectura Modular v3.0)

Videojuego roguelike web de Pokémon que combina la ingeniería de turnos, barras de escudo de jefes, fórmula de captura Gen 6 e IA táctica de **PokéRogue** con exploración ramificada por 3 puertas, desgaste real entre salas, Campamentos, Santuarios y apertura 1 a 1 de sobres TCG.

## Estructura del Proyecto
```text
pokeabyss/
├── index.html               # 4 pantallas integradas (Título, Hub, Sobres TCG, Combate)
├── css/style.css            # HUD estilo PokéRogue, placas de PS, muescas de jefe y cartas 3D
├── js/
│   ├── data/catalog.js      # 32 biomas, 25 naturalezas, 18 tipos, objetos PokeAPI y carga de 1.025 Pokémon
│   ├── engine/
│   │   ├── battle-math.js   # Daño, naturalezas, etapas -6/+6, escudos de jefe y captura Gen 6
│   │   ├── phases.js        # Cola secuencial atómica PhaseManager (sin bloqueos de turno)
│   │   └── ai-rewards.js    # IA getMatchupScore, pesos dinámicos por Suerte y 3 puertas
│   ├── ui/
│   │   ├── battle-hud.js    # Placas de combate, eficacia en botones y renderizador Canvas
│   │   └── hub-tcg.js       # Cuadrícula de almas, Grimorio de IVs/Maestría y apertura TCG 1 a 1
│   └── main.js              # Controlador principal, guardado local y barra Sandbox
└── assets/                  # Opcional: coloca aquí portada.jpg, caminos.jpg, tienda.jpg y biomes_1..4.png
```

## Cómo ejecutarlo o subirlo a GitHub Pages
1. **En local:** Haz doble clic en `index.html` (no requiere servidor ni compilación).
2. **En GitHub Pages:** Sube el contenido de esta carpeta a la rama `main` de tu repositorio y activa **Settings → Pages → Deploy from a branch (`main` / `/root`)**.
3. **Arte personalizado (opcional):** Si añades `portada.jpg`, `caminos.jpg`, `tienda.jpg`, `biomes_1.png`..`biomes_4.png` o `boss_*.png` dentro de `assets/`, el motor los cargará automáticamente; si no están presentes, usa escenarios pixel-art generados en Canvas sin errores.
