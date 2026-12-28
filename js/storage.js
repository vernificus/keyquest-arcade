/* ==========================================================================
   KeyQuest Arcade — Local Progress & Badges Storage
   ========================================================================== */
window.KeyQuest = window.KeyQuest || {};

(function (KQ) {
  const STORAGE_KEY = 'keyquest_arcade_save_v1';

  const BADGE_DEFS = [
    { id: 'first_win', emoji: '🌟', name: 'First Adventure', desc: 'Complete any stage!' },
    { id: 'diamond_miner', emoji: '💎', name: 'Diamond Miner', desc: 'Clear Voxel Mine' },
    { id: 'coin_champ', emoji: '🪙', name: 'Coin Champion', desc: 'Clear Super Hop' },
    { id: 'master_blade', emoji: '🗡️', name: 'Master Blade', desc: 'Clear Pixel Quest' },
    { id: 'obby_king', emoji: '👑', name: 'Obby Legend', desc: 'Clear Blox Obby' },
    { id: 'accuracy_wizard', emoji: '🎯', name: 'Accuracy Wizard', desc: 'Finish with 95%+ accuracy' },
    { id: 'streak_star', emoji: '🔥', name: 'Streak Master', desc: 'Hit a 15+ key streak' },
    { id: 'speed_rocket', emoji: '🚀', name: 'Turbo Typist', desc: 'Reach 30+ WPM in a stage' }
  ];

  function createDefaultSave() {
    return {
      playerName: 'Super Typist',
      sfxEnabled: true,
      musicEnabled: true,
      totalWords: 0,
      bestWpm: 0,
      badges: [],
      worlds: {
        voxel: { bestScore: 0, stars: 0, tiersCleared: {} },
        hop: { bestScore: 0, stars: 0, tiersCleared: {} },
        quest: { bestScore: 0, stars: 0, tiersCleared: {} },
        obby: { bestScore: 0, stars: 0, tiersCleared: {} }
      }
    };
  }

  function load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultSave();
      const parsed = JSON.parse(raw);
      const base = createDefaultSave();
      const merged = Object.assign({}, base, parsed);
      merged.worlds = Object.assign({}, base.worlds, parsed.worlds || {});
      for (const w of ['voxel', 'hop', 'quest', 'obby']) {
        merged.worlds[w] = Object.assign({ bestScore: 0, stars: 0, tiersCleared: {} }, merged.worlds[w]);
      }
      if (!Array.isArray(merged.badges)) merged.badges = [];
      return merged;
    } catch (_err) {
      return createDefaultSave();
    }
  }

  function save(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_err) {
      // Ignore storage quota or private mode errors gracefully
    }
  }

  function reset() {
    const fresh = createDefaultSave();
    save(fresh);
    return fresh;
  }

  function recordRoundResult(data, result) {
    const newlyUnlocked = [];
    const worldEntry = data.worlds[result.world] || { bestScore: 0, stars: 0, tiersCleared: {} };

    data.totalWords += result.wordsCompleted;
    if (result.wpm > data.bestWpm) data.bestWpm = result.wpm;
    if (result.score > worldEntry.bestScore) worldEntry.bestScore = result.score;
    if (result.stars > worldEntry.stars) worldEntry.stars = result.stars;

    if (result.victory) {
      const prevTierStars = worldEntry.tiersCleared[result.tier] || 0;
      if (result.stars > prevTierStars) {
        worldEntry.tiersCleared[result.tier] = result.stars;
      }
    }
    data.worlds[result.world] = worldEntry;

    function unlock(id) {
      if (!data.badges.includes(id)) {
        data.badges.push(id);
        const def = BADGE_DEFS.find((b) => b.id === id);
        if (def) newlyUnlocked.push(def);
      }
    }

    if (result.victory) {
      unlock('first_win');
      if (result.world === 'voxel') unlock('diamond_miner');
      if (result.world === 'hop') unlock('coin_champ');
      if (result.world === 'quest') unlock('master_blade');
      if (result.world === 'obby') unlock('obby_king');
      if (result.accuracy >= 95) unlock('accuracy_wizard');
    }
    if (result.bestStreak >= 15) unlock('streak_star');
    if (result.wpm >= 30) unlock('speed_rocket');

    save(data);
    return newlyUnlocked;
  }

  function getTotalStars(data) {
    return Object.values(data.worlds).reduce((sum, w) => sum + (w.stars || 0), 0);
  }

  KQ.Storage = {
    BADGE_DEFS,
    load,
    save,
    reset,
    recordRoundResult,
    getTotalStars
  };
})(window.KeyQuest);
