/* ==========================================================================
   KeyQuest Arcade — Pure Web Audio Chiptune Synthesizer (Offline Ready)
   ========================================================================== */
window.KeyQuest = window.KeyQuest || {};

(function (KQ) {
  let ctx = null;
  let sfxEnabled = true;
  let musicEnabled = true;
  let musicTimer = null;
  let musicStep = 0;
  let currentWorld = 'voxel';

  // Simple catchy 8-bit pentatonic/arcade note frequencies per world
  const WORLD_MELODIES = {
    voxel: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0, 329.63, 261.63, 220.0, 261.63, 329.63, 392.0, 440.0, 392.0],
    hop:   [329.63, 329.63, 0, 329.63, 0, 261.63, 329.63, 0, 392.0, 0, 0, 0, 196.0, 0, 261.63, 329.63],
    quest: [293.66, 349.23, 440.0, 587.33, 523.25, 440.0, 349.23, 329.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63],
    obby:  [392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 392.0, 440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 440.0, 392.0]
  };

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, delay, endFreq) {
    const c = ensureContext();
    if (!c || !freq) return;

    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.08, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playKeyHit(streak) {
    if (!sfxEnabled) return;
    const semitoneBoost = Math.min(streak || 0, 12);
    const baseFreq = 380 * Math.pow(1.04, semitoneBoost);
    playTone(baseFreq, 0.065, 'triangle', 0.11, 0, baseFreq * 1.15);
  }

  function playMistype() {
    if (!sfxEnabled) return;
    // Soft, kid-friendly low wood-block bonk
    playTone(170, 0.11, 'sine', 0.12, 0, 120);
  }

  function playWordComplete(worldId) {
    if (!sfxEnabled) return;
    if (worldId === 'voxel') {
      // Block break pop + diamond chime
      playTone(150, 0.07, 'square', 0.09, 0, 90);
      playTone(587.33, 0.1, 'triangle', 0.11, 0.05);
      playTone(880.0, 0.16, 'triangle', 0.11, 0.12);
    } else if (worldId === 'hop') {
      // Classic bright 2-tone coin ding
      playTone(987.77, 0.08, 'square', 0.08, 0);
      playTone(1318.51, 0.22, 'square', 0.08, 0.075);
    } else if (worldId === 'quest') {
      // Heroic rupee sparkle arpeggio
      playTone(523.25, 0.08, 'triangle', 0.1, 0);
      playTone(659.25, 0.08, 'triangle', 0.1, 0.06);
      playTone(783.99, 0.08, 'triangle', 0.1, 0.12);
      playTone(1046.5, 0.2, 'triangle', 0.11, 0.18);
    } else {
      // Blox Obby neon checkpoint ping
      playTone(523.25, 0.09, 'sine', 0.11, 0, 783.99);
      playTone(1046.5, 0.18, 'triangle', 0.1, 0.08);
    }
  }

  function playBossHit() {
    if (!sfxEnabled) return;
    playTone(220, 0.12, 'sawtooth', 0.09, 0, 110);
    playTone(440, 0.12, 'square', 0.08, 0.06, 660);
    playTone(880, 0.18, 'triangle', 0.1, 0.14);
  }

  function playHeartLost() {
    if (!sfxEnabled) return;
    playTone(300, 0.12, 'sawtooth', 0.08, 0, 220);
    playTone(210, 0.18, 'sawtooth', 0.08, 0.11, 130);
  }

  function playVictory() {
    if (!sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.1, 0.2, 0.3, 0.44, 0.56];
    const durs  = [0.09, 0.09, 0.09, 0.13, 0.1, 0.35];
    notes.forEach((n, i) => {
      playTone(n, durs[i], 'square', 0.08, times[i]);
      playTone(n * 0.5, durs[i], 'triangle', 0.08, times[i]);
    });
  }

  function playGameOver() {
    if (!sfxEnabled) return;
    const notes = [392.0, 349.23, 329.63, 261.63];
    notes.forEach((n, i) => {
      playTone(n, 0.2, 'triangle', 0.1, i * 0.18);
    });
  }

  function startMusic(worldId) {
    currentWorld = worldId || currentWorld;
    stopMusic();
    if (!musicEnabled) return;

    musicStep = 0;
    const tempoMs = currentWorld === 'obby' ? 210 : currentWorld === 'hop' ? 220 : 260;

    musicTimer = window.setInterval(() => {
      if (!musicEnabled) return;
      const melody = WORLD_MELODIES[currentWorld] || WORLD_MELODIES.voxel;
      const freq = melody[musicStep % melody.length];
      if (freq > 0) {
        playTone(freq, 0.16, 'triangle', 0.032, 0);
        if (musicStep % 4 === 0) {
          playTone(freq * 0.5, 0.22, 'sine', 0.03, 0);
        }
      }
      musicStep++;
    }, tempoMs);
  }

  function stopMusic() {
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setSfxEnabled(val) {
    sfxEnabled = Boolean(val);
  }

  function setMusicEnabled(val, isPlaying) {
    musicEnabled = Boolean(val);
    if (!musicEnabled) {
      stopMusic();
    } else if (isPlaying) {
      startMusic(currentWorld);
    }
  }

  KQ.Audio = {
    ensureContext,
    playKeyHit,
    playMistype,
    playWordComplete,
    playBossHit,
    playHeartLost,
    playVictory,
    playGameOver,
    startMusic,
    stopMusic,
    setSfxEnabled,
    setMusicEnabled
  };
})(window.KeyQuest);
