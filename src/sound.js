// Optional coffee-break sound, synthesised with the Web Audio API (no audio file to download).
// Off by default; created only when the loader is asked for sound, after the page allowed audio.

/** @returns {{ pour(): void, stopPour(): void, ding(): void, close(): void } | null} */
export function createSound(volume = 0.5) {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return null;
  let ctx = null;
  let source = null;

  const context = () => {
    ctx ??= new AC();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  };

  return {
    /** Soft pouring noise: looped noise through a band-pass filter. */
    pour() {
      if (source) return;
      const c = context();
      const buffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / 900));
      source = c.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = c.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 700;
      filter.Q.value = 0.8;
      const gain = c.createGain();
      gain.gain.value = 0.05 * volume;
      source.connect(filter).connect(gain).connect(c.destination);
      source.start();
    },
    stopPour() {
      try {
        source?.stop();
      } catch {
        /* already stopped */
      }
      source = null;
    },
    /** Two soft notes: the coffee is ready. */
    ding() {
      const c = context();
      [880, 1320].forEach((freq, i) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        const t = c.currentTime + i * 0.16;
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.18 * volume, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
        osc.connect(gain).connect(c.destination);
        osc.start(t);
        osc.stop(t + 0.65);
      });
    },
    close() {
      this.stopPour();
      const c = ctx;
      ctx = null;
      if (c) setTimeout(() => c.close().catch(() => {}), 800); // let the ding finish
    },
  };
}
