class SoundEffects {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    gainVal = 0.12,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

    gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + delay + duration
    );

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration);
  }

  playKey(index = 0) {
    this.playTone(440 + index * 35, 0.08, "triangle", 0.1);
  }

  playBackspace() {
    this.playTone(300, 0.07, "sine", 0.08);
  }

  playNearMiss() {
    this.playTone(392, 0.1, "triangle", 0.09);
    this.playTone(440, 0.14, "sine", 0.08, 0.08);
  }

  playInvalid() {
    this.playTone(180, 0.14, "sawtooth", 0.08);
    this.playTone(150, 0.16, "sawtooth", 0.08, 0.09);
  }

  playAttack(isCritical: boolean) {
    this.playTone(320, 0.1, "square", 0.09);
    this.playTone(540, 0.15, "triangle", 0.14, 0.06);
    if (isCritical) {
      this.playTone(880, 0.22, "sine", 0.15, 0.12);
    }
  }

  playUltimate() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) =>
      this.playTone(n, 0.18, "triangle", 0.14, idx * 0.06)
    );
  }

  playHeal() {
    this.playTone(523.25, 0.12, "sine", 0.1);
    this.playTone(659.25, 0.16, "sine", 0.11, 0.08);
  }

  playHurt() {
    this.playTone(220, 0.12, "triangle", 0.1);
    this.playTone(165, 0.15, "sine", 0.09, 0.08);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) =>
      this.playTone(n, 0.2, "triangle", 0.13, idx * 0.1)
    );
  }

  playDefeat() {
    const notes = [392, 349.23, 311.13];
    notes.forEach((n, idx) =>
      this.playTone(n, 0.22, "sine", 0.11, idx * 0.14)
    );
  }
}

export const soundFX = new SoundEffects();
