/** Pure Web Audio API retro terminal & RPG synthesizer. Zero external assets. OFF by default. */

class RetroSynth {
  private ctx: AudioContext | null = null;
  private enabled = false;

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (next) {
      this.ensureContext();
      this.playBoot();
    }
    return this.enabled;
  }

  toggle(): boolean {
    return this.setEnabled(!this.enabled);
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (this.ctx === null) {
      const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = "triangle", gainPeak = 0.045, delay = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playKey(): void {
    this.tone(720 + Math.random() * 140, 0.022, "square", 0.014);
  }

  playEnter(): void {
    this.tone(520, 0.04, "triangle", 0.03);
    this.tone(760, 0.045, "triangle", 0.025, 0.028);
  }

  playBoot(): void {
    this.tone(330, 0.06, "triangle", 0.035, 0);
    this.tone(440, 0.06, "triangle", 0.035, 0.055);
    this.tone(660, 0.09, "triangle", 0.04, 0.11);
  }

  playError(): void {
    this.tone(175, 0.09, "sawtooth", 0.032, 0);
    this.tone(140, 0.12, "sawtooth", 0.03, 0.08);
  }

  playAchievement(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.11, "triangle", 0.045, i * 0.065));
  }

  playKonami(): void {
    const notes = [392, 523.25, 659.25, 783.99, 659.25, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.12, "square", 0.03, i * 0.07));
  }

  playGlitch(): void {
    this.tone(120, 0.06, "sawtooth", 0.03, 0);
    this.tone(880, 0.04, "square", 0.02, 0.05);
    this.tone(240, 0.08, "sawtooth", 0.025, 0.1);
  }

  playRpgEvents(eventTypes: readonly string[]): void {
    if (!this.enabled || eventTypes.length === 0) return;
    if (eventTypes.includes("player_died")) {
      [330, 293.66, 246.94, 196].forEach((n, i) => this.tone(n, 0.14, "sawtooth", 0.035, i * 0.1));
      return;
    }
    if (eventTypes.includes("victory") || eventTypes.includes("boss_defeated")) {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => this.tone(n, 0.12, "triangle", 0.045, i * 0.07));
      return;
    }
    if (eventTypes.includes("level_up") || eventTypes.includes("monster_defeated")) {
      [440, 554.37, 659.25].forEach((n, i) => this.tone(n, 0.1, "triangle", 0.04, i * 0.06));
      return;
    }
    if (eventTypes.includes("crit")) {
      this.tone(620, 0.06, "square", 0.038, 0);
      this.tone(980, 0.09, "square", 0.038, 0.045);
      return;
    }
    if (eventTypes.includes("spell_cast")) {
      this.tone(420, 0.07, "sine", 0.04, 0);
      this.tone(680, 0.1, "sine", 0.035, 0.045);
      return;
    }
    if (eventTypes.includes("item_dropped")) {
      this.tone(740, 0.07, "triangle", 0.035, 0);
      this.tone(987.77, 0.09, "triangle", 0.035, 0.05);
      return;
    }
    if (eventTypes.includes("potion_used")) {
      this.tone(500, 0.07, "sine", 0.035, 0);
      this.tone(750, 0.08, "sine", 0.03, 0.05);
      return;
    }
    if (eventTypes.includes("player_attacked")) {
      this.tone(240, 0.055, "square", 0.03, 0);
      this.tone(180, 0.05, "triangle", 0.025, 0.04);
      return;
    }
    if (eventTypes.includes("monster_attacked")) {
      this.tone(150, 0.07, "sawtooth", 0.028, 0);
    }
  }
}

export const retroSynth = new RetroSynth();
