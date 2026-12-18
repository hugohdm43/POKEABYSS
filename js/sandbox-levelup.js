// Extensión Sandbox para PokéAbyss: subir de nivel rápidamente y disparar evoluciones
(function () {
  function attachSandboxLevelUp() {
    if (!window.game) return;
    window.game.sbLevelUp = function (amount = 10, wholeTeam = false, setExact = false) {
      if (this._evoState) return;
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
          ? Math.max(1, Math.min(100, amount))
          : Math.min(100, prevLevel + amount);
        m.nextXp = m.level * 28;
        if (m.level !== prevLevel) {
          m._evoCancelledAtLevel = null;
        }
        m._evoCheckPending = true;
        if (computeStats) {
          const st = computeStats(m, m.level, m.ivs, m.nature, m.shinyTier, this.run.relics);
          m.stats = st;
          m.maxHp = st.maxHp;
          if (m.hp > 0) {
            m.hp = Math.min(m.maxHp, m.hp + Math.max(0, m.maxHp - prevMaxHp));
          }
        }
      });

      const refreshHud = () => {
        const player = this._getActivePlayer();
        const enemy = this.run.enemyParty && this.run.enemyParty[this.run.enemyIdx];
        if (updateBattleHUD && player && enemy) {
          updateBattleHUD(this.run, enemy, player, id => !!this.meta.unlocked[id]);
        }
        if (typeof this._beep === "function") this._beep(740, 0.08);
        const label = setExact
          ? `Nivel fijado en ${amount}`
          : `+${amount} nivel${amount === 1 ? "" : "es"}`;
        if (typeof this._setDialog === "function") {
          this._setDialog(`[SANDBOX] ${label} ${wholeTeam ? "para todo el equipo" : "para el Pokémon activo"}.`);
        }
      };

      if (window.PokeAbyssEvolution && typeof window.PokeAbyssEvolution.processPendingEvolutions === "function") {
        window.PokeAbyssEvolution.processPendingEvolutions(this, refreshHud);
      } else if (typeof this._runPendingEvolutions === "function") {
        this._runPendingEvolutions(refreshHud);
      } else {
        refreshHud();
      }
    };
  }

  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", () => setTimeout(attachSandboxLevelUp, 0));
  } else {
    attachSandboxLevelUp();
  }
})();
