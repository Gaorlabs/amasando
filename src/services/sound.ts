// Synthesizer using Web Audio API (zero audio file dependencies, works offline!)
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export const soundService = {
  // Pleasant double chime for new orders
  playNewOrderSound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Note 1: A5 (880Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, now);
      gain1.gain.setValueAtTime(0.2, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.35);

      // Note 2: E6 (1318.5Hz)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1318.5, now + 0.12);
      gain2.gain.setValueAtTime(0.25, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.55);
    } catch {
      // Ignore audio failure
    }
  },

  // Soft resonance for order ready in kitchen
  playReadySound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    } catch {}
  },

  // Crisp bell sound when a table asks for the bill
  playBillRequestedSound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      [1046.5, 1318.5, 1567.98].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.18, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.4);
      });
    } catch {}
  },

  // Stock warning subtle tone
  playStockAlertSound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(349.23, now + 0.15);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    } catch {}
  },

  // Warm Parisian patisserie celesta & boutique harp welcome melody (Fmaj9)
  async playPatisserieIntroChime(): Promise<boolean> {
    try {
      const ctx = getAudioContext();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      if (ctx.state !== 'running') return false;

      const now = ctx.currentTime + 0.05;

      // Soft warm master filter for acoustic celesta/harp character
      const masterFilter = ctx.createBiquadFilter();
      masterFilter.type = 'lowpass';
      masterFilter.frequency.setValueAtTime(2800, now);
      masterFilter.Q.setValueAtTime(0.7, now);
      masterFilter.connect(ctx.destination);

      // Gentle warm velvet chord pad (F3, C4, A4)
      const padFreqs = [174.61, 261.63, 440.0];
      padFreqs.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 0.9);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
        osc.connect(gain);
        gain.connect(masterFilter);
        osc.start(now);
        osc.stop(now + 4.5);
      });

      // Delicate slow French music-box / celesta arpeggio notes
      const notes = [
        { freq: 349.23, time: 0.0, dur: 1.8, vol: 0.09 }, // F4
        { freq: 440.0, time: 0.34, dur: 1.8, vol: 0.085 }, // A4
        { freq: 523.25, time: 0.7, dur: 1.9, vol: 0.09 }, // C5
        { freq: 659.25, time: 1.08, dur: 2.0, vol: 0.095 }, // E5
        { freq: 783.99, time: 1.5, dur: 2.1, vol: 0.085 }, // G5
        { freq: 880.0, time: 1.95, dur: 2.2, vol: 0.09 }, // A5
        { freq: 1046.5, time: 2.48, dur: 2.6, vol: 0.08 }, // C6 gentle bloom
      ];

      notes.forEach(({ freq, time, dur, vol }) => {
        const start = now + time;

        // Fundamental warm sine
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(vol, start + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain);
        gain.connect(masterFilter);
        osc.start(start);
        osc.stop(start + dur + 0.05);

        // Subtle crystal bell overtone (2x harmonic)
        const overtone = ctx.createOscillator();
        const overtoneGain = ctx.createGain();
        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 2, start);
        overtoneGain.gain.setValueAtTime(0.0001, start);
        overtoneGain.gain.linearRampToValueAtTime(vol * 0.16, start + 0.02);
        overtoneGain.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.5);
        overtone.connect(overtoneGain);
        overtoneGain.connect(masterFilter);
        overtone.start(start);
        overtone.stop(start + dur * 0.55);
      });

      return true;
    } catch {
      return false;
    }
  },

  // Subtle brass boutique patisserie door chime when double doors open
  playPatisserieDoorOpen() {
    try {
      const ctx = getAudioContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;

      const bellNotes = [
        { freq: 1046.5, delay: 0.0, vol: 0.065 }, // C6
        { freq: 1318.5, delay: 0.09, vol: 0.06 }, // E6
        { freq: 1567.98, delay: 0.2, vol: 0.055 }, // G6
      ];

      bellNotes.forEach(({ freq, delay, vol }) => {
        const start = now + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(vol, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 1.3);
      });
    } catch {}
  },
};

