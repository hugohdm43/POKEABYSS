# Integración de `MenuMusicController` en PokéAbyss

## 1. Añade tus archivos de audio
Coloca tus pistas en la carpeta `assets/audio/`:
- `assets/audio/PTT-20261217-WA0017.mp3`
- `assets/audio/menu_piano_sintetico.mp3`

(Si usas `.wav`, cambia la extensión en el array de `js/menu_music.js`).

## 2. Carga el script en `index.html`
Justo antes de cerrar `</body>` (después de `js/main.js`), añade:
```html
<script src="js/menu_music.js"></script>
```

## 3. Conecta los 2 métodos en `js/main.js`
En `_switchScreen(screenId)`:
```js
_switchScreen(screenId) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
  if (window.MENU_MUSIC) window.MENU_MUSIC.syncScreen(screenId);
}
```

En `toggleSound()`:
```js
toggleSound() {
  this.soundEnabled = !this.soundEnabled;
  document.getElementById("btn-sound").textContent = `SONIDO: ${this.soundEnabled ? "ON" : "OFF"}`;
  document.getElementById("menu-sound-label").textContent = `▶ SONIDO: ${this.soundEnabled ? "ON" : "OFF"}`;
  if (window.MENU_MUSIC) window.MENU_MUSIC.syncMute();
}
```

## 4. Prueba en servidor local
Ejecuta `python -m http.server` o `Live Server` en VS Code para que `fetch()` pueda cargar y decodificar los buffers de audio.
