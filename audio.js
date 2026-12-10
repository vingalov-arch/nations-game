// Процедурный звуковой движок на Web Audio API (без внешних аудиофайлов)

window.SoundFX = (function() {
  let ctx = null;
  let enabled = true;

  function getContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, type, duration, gainVal = 0.12, delay = 0, slideTo = null) {
    const audio = getContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    setEnabled(val) {
      enabled = !!val;
    },
    isEnabled() {
      return enabled;
    },
    // Мягкий клик при установке крестика
    cross() {
      playTone(320, 'sine', 0.06, 0.08, 0, 210);
    },
    // Стирание клетки
    clear() {
      playTone(240, 'sine', 0.05, 0.06, 0, 170);
    },
    // Размещение представителя нации
    placeNation() {
      playTone(440, 'triangle', 0.14, 0.13, 0, 587.33);
      playTone(659.25, 'sine', 0.18, 0.11, 0.06);
    },
    // Ошибка / конфликт
    error() {
      playTone(190, 'sawtooth', 0.16, 0.12, 0, 130);
      playTone(155, 'sawtooth', 0.22, 0.12, 0.12, 110);
    },
    // Использование бустера
    booster() {
      playTone(523.25, 'sine', 0.12, 0.1, 0);
      playTone(659.25, 'sine', 0.12, 0.1, 0.07);
      playTone(783.99, 'triangle', 0.22, 0.12, 0.14);
    },
    // Победа на уровне
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        playTone(n, 'triangle', 0.28, 0.14, idx * 0.09);
      });
    }
  };
})();
