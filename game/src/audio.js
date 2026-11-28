// All sound is synthesised with WebAudio: no audio files, nothing fetched.
// A gobble, a jump chirp, a corn ding, a thud, a caught sting and an escape
// fanfare, each a few oscillators shaped by hand. The context only starts after
// the player's first gesture, as browsers require.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext ?? window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') void context.resume();
    return context;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    jump() {
      tone(320, 0.16, 'sine', 0.16, 0, 620);
    },
    gobble() {
      tone(180, 0.07, 'square', 0.1, 0, 120);
      tone(240, 0.07, 'square', 0.1, 0.08, 150);
      tone(170, 0.09, 'square', 0.1, 0.16, 110);
    },
    corn() {
      tone(880, 0.09, 'sine', 0.14);
      tone(1320, 0.12, 'sine', 0.1, 0.06);
    },
    hit() {
      tone(140, 0.22, 'sawtooth', 0.2, 0, 60);
      tone(70, 0.25, 'triangle', 0.22, 0, 40);
    },
    caught() {
      tone(392, 0.18, 'sawtooth', 0.14, 0, 370);
      tone(311, 0.18, 'sawtooth', 0.14, 0.18, 294);
      tone(233, 0.4, 'sawtooth', 0.16, 0.36, 110);
    },
    escaped() {
      tone(523, 0.14, 'sine', 0.15);
      tone(659, 0.14, 'sine', 0.15, 0.12);
      tone(784, 0.14, 'sine', 0.15, 0.24);
      tone(1047, 0.3, 'sine', 0.16, 0.36);
    },
    click() {
      tone(660, 0.05, 'sine', 0.1);
    },
  };
}
