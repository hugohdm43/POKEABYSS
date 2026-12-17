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
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }
};

class MenuMusicController {
  constructor(sfx, tracks, { volume = 0.22, fadeSec = 5.5 } = {}) {
    this.sfx = sfx;
    this.tracks = tracks;
    this.volume = volume;
    this.fadeSec = fadeSec;
    this.buffers = new Map();
    this.active = null; // { source, gainNode }
    this.lastIdx = -1;
    this.nextTimer = null;
    this.token = 0;
    this.playing = false;
    this.wantMenuMusic = false;
  }

  async loadBuffer(url) {
    if (this.buffers.has(url)) return this.buffers.get(url);
    const ctx = this.sfx.ensure();
    if (!ctx) return null;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`No se pudo cargar ${url} (${res.status})`);
    const ab = await res.arrayBuffer();
    const buf = await ctx.decodeAudioData(ab);
    this.buffers.set(url, buf);
    return buf;
  }

  pickNextIndex() {
    if (this.tracks.length <= 1) return 0;
    let idx = this.lastIdx;
    while (idx === this.lastIdx) {
      idx = Math.floor(Math.random() * this.tracks.length);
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

  async playNext(useCrossfade = true) {
    if (!this.wantMenuMusic || !this.sfx.enabled || !this.tracks.length) return;
    const ctx = this.sfx.ensure();
    if (!ctx) return;

    const myToken = ++this.token;
    clearTimeout(this.nextTimer);

    const idx = this.pickNextIndex();
    const url = this.tracks[idx];
    let buf;
    try {
      buf = await this.loadBuffer(url);
    } catch (err) {
      console.warn('[MENU_MUSIC]', err.message);
      return;
    }

    if (!buf || myToken !== this.token || !this.wantMenuMusic || !this.sfx.enabled) return;

    this.lastIdx = idx;
    const source = ctx.createBufferSource();
    source.buffer = buf;

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0;
    source.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Si una pista es corta, reduce el fundido para no solapar demasiado
    const effFade = Math.min(this.fadeSec, Math.max(0.25, buf.duration * 0.35));
    const now = ctx.currentTime;

    source.start(now);
    this.applyEqualPower(gainNode.gain, 0, this.volume, useCrossfade ? effFade : 1.4, ctx);

    if (this.active) {
      const old = this.active;
      const oldLevel = Math.max(0.0001, old.gainNode.gain.value);
      this.applyEqualPower(old.gainNode.gain, oldLevel, 0, effFade, ctx);
      try { old.source.stop(now + effFade + 0.08); } catch (_) {}
    }

    this.active = { source, gainNode };
    this.playing = true;

    const nextMs = Math.max(200, (buf.duration - effFade) * 1000);
    this.nextTimer = setTimeout(() => {
      if (myToken === this.token) this.playNext(true);
    }, nextMs);
  }

  // Mantiene la música sonando sin reiniciar al navegar entre menús
  syncScreen(screenId) {
    const MENU_SCREENS = new Set(['screen-title', 'screen-hub', 'screen-tcg']);
    this.wantMenuMusic = MENU_SCREENS.has(screenId);

    if (this.wantMenuMusic && this.sfx.enabled) {
      if (!this.playing) this.playNext(false);
    } else {
      this.stop(1.6);
    }
  }

  syncMute() {
    if (!this.sfx.enabled) {
      this.stop(0.35);
    } else if (this.wantMenuMusic && !this.playing) {
      this.playNext(false);
    }
  }

  stop(fadeOutSec = 1.6) {
    this.token++;
    clearTimeout(this.nextTimer);
    this.nextTimer = null;

    if (!this.active || !this.sfx.ctx) {
      this.active = null;
      this.playing = false;
      return;
    }

    const ctx = this.sfx.ctx;
    const old = this.active;
    this.active = null;
    this.playing = false;

    const startVal = Math.max(0.0001, old.gainNode.gain.value);
    const dur = Math.max(0.05, fadeOutSec);
    this.applyEqualPower(old.gainNode.gain, startVal, 0, dur, ctx);
    try { old.source.stop(ctx.currentTime + dur + 0.08); } catch (_) {}
  }
}

window.MENU_MUSIC = new MenuMusicController(
  _menuSfxAdapter,
  [
    'assets/audio/PTT-20261217-WA0017.mp3',
    'assets/audio/menu_piano_sintetico.mp3'
    // Añade aquí más pistas .mp3/.wav del menú para alargar la rotación
  ],
  { volume: 0.22, fadeSec: 5.5 }
);

// Desbloqueo automático de AudioContext en la primera interacción del usuario
const unlockMenuAudio = () => {
  _menuSfxAdapter.ensure();
  if (document.getElementById('screen-title')?.classList.contains('active') ||
      document.getElementById('screen-hub')?.classList.contains('active') ||
      document.getElementById('screen-tcg')?.classList.contains('active')) {
    window.MENU_MUSIC.syncScreen(
      document.querySelector('.screen.active')?.id || 'screen-title'
    );
  }
  window.removeEventListener('pointerdown', unlockMenuAudio);
  window.removeEventListener('keydown', unlockMenuAudio);
};
window.addEventListener('pointerdown', unlockMenuAudio);
window.addEventListener('keydown', unlockMenuAudio);
