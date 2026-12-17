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
