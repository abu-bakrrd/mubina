// Фоновая мелодия и голос овечки из локальных MP3-файлов + тихие UI-акценты
const SoundFX = (() => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let sfxGain = null;
  let muted = false;
  let bgmStarted = false;

  // Фоновая музыка (Lullaby Night)
  const bgm = new Audio("sounds/bgm.mp3");
  bgm.loop = true;
  bgm.preload = "auto";
  bgm.volume = 0;

  // Голос овечки (пул из 3 плееров, чтобы частые касания не обрывали звук)
  const baaPool = Array.from({ length: 3 }, () => {
    const a = new Audio("sounds/sheep-baa.mp3");
    a.preload = "auto";
    a.volume = 0.65;
    return a;
  });
  let baaIdx = 0;
  let fadeTimer = null;

  function fadeBgm(targetVol, ms = 900) {
    clearInterval(fadeTimer);
    const steps = 18;
    const stepMs = ms / steps;
    const start = bgm.volume;
    let i = 0;
    fadeTimer = setInterval(() => {
      i++;
      const t = i / steps;
      bgm.volume = Math.max(0, Math.min(1, start + (targetVol - start) * t));
      if (i >= steps) {
        clearInterval(fadeTimer);
        if (targetVol === 0 && muted) bgm.pause();
      }
    }, stepMs);
  }

  function ensureCtx() {
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      sfxGain = ctx.createGain();
      sfxGain.gain.value = muted ? 0 : 0.35;
      sfxGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended" && !muted) {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function startMusic() {
    if (muted || bgmStarted) return;
    bgmStarted = true;
    bgm.volume = 0;
    bgm.play().then(() => {
      fadeBgm(0.24, 1200);
    }).catch(() => {
      bgmStarted = false;
    });
  }

  function unlock() {
    ensureCtx();
    if (!muted) startMusic();
  }

  function toggleMute() {
    muted = !muted;
    if (ctx && sfxGain) {
      sfxGain.gain.setTargetAtTime(muted ? 0 : 0.35, ctx.currentTime, 0.04);
    }
    if (muted) {
      fadeBgm(0, 260);
    } else {
      bgm.play().then(() => {
        bgmStarted = true;
        fadeBgm(0.24, 600);
      }).catch(() => {});
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function playBaa(pitchScale = 1) {
    if (muted) return;
    const a = baaPool[baaIdx % baaPool.length];
    baaIdx++;
    try {
      a.pause();
      a.currentTime = 0.08;
      a.playbackRate = Math.max(0.88, Math.min(1.18, pitchScale * (0.98 + Math.random() * 0.08)));
      a.volume = 0.62;
      a.play().catch(() => {});
    } catch (_) {}
  }

  function softNote(freqStart, freqEnd, dur, vol = 0.14, delay = 0) {
    const c = ensureCtx();
    if (!c || muted) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  function playPop() {
    softNote(460, 620, 0.08, 0.12);
  }

  function playCorrect() {
    softNote(523.25, 523.25, 0.22, 0.14, 0);
    softNote(659.25, 659.25, 0.28, 0.15, 0.09);
  }

  function playWrong() {
    softNote(330, 250, 0.18, 0.12, 0);
  }

  function playTick() {
    softNote(420, 320, 0.03, 0.06, 0);
  }

  function playWin() {
    [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
      softNote(f, f, 0.4, 0.14, i * 0.09);
    });
  }

  function playPaper() {
    softNote(523.25, 659.25, 0.24, 0.11, 0);
    softNote(783.99, 987.77, 0.34, 0.12, 0.14);
  }

  function playBlow() {
    const c = ensureCtx();
    if (!c || muted) return;
    const now = c.currentTime;
    const dur = 0.24;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buf;

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(1.4, now);
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + dur);

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(sfxGain);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (!bgm.paused) bgm.pause();
      if (ctx && ctx.state === "running") ctx.suspend().catch(() => {});
    } else if (!muted && bgmStarted) {
      bgm.play().catch(() => {});
      if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    }
  });

  return {
    unlock,
    toggleMute,
    isMuted,
    playBaa,
    playPop,
    playCorrect,
    playWrong,
    playTick,
    playWin,
    playPaper,
    playBlow
  };
})();
