window.MayaAudio = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration = 0.12, type = "sine", gainVal = 0.11, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isMuted: () => muted,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    coin() {
      tone(987.77, 0.09, "sine", 0.1);
      tone(1318.51, 0.14, "triangle", 0.09, 0.055);
    },
    goldBar() {
      tone(783.99, 0.1, "triangle", 0.11, 0);
      tone(987.77, 0.1, "triangle", 0.11, 0.06);
      tone(1174.66, 0.12, "triangle", 0.12, 0.12);
      tone(1567.98, 0.22, "sine", 0.12, 0.18);
    },
    hit() {
      tone(210, 0.15, "sawtooth", 0.08, 0);
      tone(145, 0.2, "sawtooth", 0.07, 0.08);
    },
    purchase() {
      tone(587.33, 0.09, "triangle", 0.11, 0);
      tone(880, 0.09, "triangle", 0.11, 0.07);
      tone(1174.66, 0.22, "sine", 0.13, 0.14);
    },
    sparkle() {
      [1046.5, 1318.5, 1568, 2093].forEach((f, idx) => {
        tone(f, 0.11, "sine", 0.07, idx * 0.045);
      });
    },
    camera() {
      tone(1400, 0.04, "square", 0.06, 0);
      tone(900, 0.07, "triangle", 0.08, 0.045);
    },
    bell() {
      tone(1567.98, 0.14, "sine", 0.13, 0);
      tone(2093.0, 0.18, "triangle", 0.08, 0.01);
      tone(1567.98, 0.16, "sine", 0.13, 0.14);
      tone(2093.0, 0.2, "triangle", 0.08, 0.15);
    },
    door(open) {
      tone(open ? 320 : 440, 0.09, "triangle", 0.09, 0);
      tone(open ? 480 : 280, 0.13, "sine", 0.09, 0.06);
    },
    windowLatch(open) {
      tone(open ? 660 : 520, 0.08, "sine", 0.08, 0);
      tone(open ? 880 : 410, 0.1, "triangle", 0.07, 0.045);
    },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        tone(f, 0.18, "triangle", 0.11, idx * 0.08);
      });
    }
  };
})();
