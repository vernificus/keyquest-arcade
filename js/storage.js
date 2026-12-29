/* ==========================================================================
   KeyQuest Arcade — Multi-Profile Storage, Spaced Repetition, Gear & Quests
   Zero-PII localStorage persistence (100% on-device)
   ========================================================================== */
window.KeyQuest = window.KeyQuest || {};

(function (KQ) {
  const STORAGE_KEY_V2 = 'keyquest_arcade_v2';
  const STORAGE_KEY_V1 = 'keyquest_arcade_save_v1';

  const BADGE_DEFS = [
    { id: 'first_win', emoji: '🌟', name: 'First Adventure', desc: 'Complete any stage!' },
    { id: 'diamond_miner', emoji: '💎', name: 'Diamond Miner', desc: 'Clear Voxel Mine' },
    { id: 'coin_champ', emoji: '🪙', name: 'Coin Champion', desc: 'Clear Super Hop' },
    { id: 'master_blade', emoji: '🗡️', name: 'Master Blade', desc: 'Clear Pixel Quest' },
    { id: 'obby_king', emoji: '👑', name: 'Obby Legend', desc: 'Clear Blox Obby' },
    { id: 'accuracy_wizard', emoji: '🎯', name: 'Accuracy Wizard', desc: 'Finish with 95%+ accuracy' },
    { id: 'streak_star', emoji: '🔥', name: 'Streak Master', desc: 'Hit a 15+ key streak' },
    { id: 'speed_rocket', emoji: '🚀', name: 'Turbo Typist', desc: 'Reach 30+ WPM in a stage' },
    { id: 'brain_builder', emoji: '🧠', name: 'Brain Builder', desc: 'Master 3 Tricky Words' },
    { id: 'recall_champ', emoji: '⚡', name: 'Recall Hero', desc: 'Land a Recall Boss Crit' }
  ];

  const GEAR_CATALOG = [
    // Hats
    { id: 'hat_none', slot: 'hat', name: 'Classic Look', emoji: '🧢', cost: 0, desc: 'Your hero\'s signature style' },
    { id: 'hat_diamond', slot: 'hat', name: 'Diamond Helm', emoji: '💎', cost: 40, desc: 'Gleaming voxel armor helmet' },
    { id: 'hat_crown', slot: 'hat', name: 'Winner Crown', emoji: '👑', cost: 65, desc: 'Royal golden quest crown' },
    { id: 'hat_wizard', slot: 'hat', name: 'Word Wizard Hat', emoji: '🧙', cost: 85, desc: 'Starry hat of reading power' },
    { id: 'hat_visor', slot: 'hat', name: 'Neon Cyber Visor', emoji: '🕶️', cost: 55, desc: 'Glowing sky-obby shades' },

    // Back / Capes
    { id: 'back_none', slot: 'back', name: 'No Cape', emoji: '✨', cost: 0, desc: 'Light and nimble' },
    { id: 'back_cape', slot: 'back', name: 'Hero Red Cape', emoji: '🦸', cost: 45, desc: 'Flutters as you dash!' },
    { id: 'back_jetpack', slot: 'back', name: 'Rainbow Jetpack', emoji: '🚀', cost: 90, desc: 'Boosts across neon skies' },
    { id: 'back_wings', slot: 'back', name: 'Dragon Wings', emoji: '🐉', cost: 110, desc: 'Emerald fantasy wings' },

    // Companion Pets
    { id: 'pet_none', slot: 'pet', name: 'Solo Hero', emoji: '🧭', cost: 0, desc: 'No sidekick equipped' },
    { id: 'pet_slime', slot: 'pet', name: 'Bouncy Slime', emoji: '🟢', cost: 35, desc: 'Cheerful blocky buddy' },
    { id: 'pet_owl', slot: 'pet', name: 'Phonics Owl', emoji: '🦉', cost: 60, desc: 'Wise floating reading pal' },
    { id: 'pet_bot', slot: 'pet', name: 'Hover Bot', emoji: '🤖', cost: 80, desc: 'Sparky neon obby drone' },
    { id: 'pet_dragon', slot: 'pet', name: 'Mini Dragon', emoji: '🐲', cost: 120, desc: 'Tiny legendary fire companion' }
  ];

  function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createDailyQuests() {
    return {
      date: todayKey(),
      quests: [
        { id: 'stage_clear', title: 'Complete 1 Adventure Stage', target: 1, progress: 0, reward: 30, claimed: false },
        { id: 'high_acc', title: 'Finish a stage with 90%+ accuracy', target: 1, progress: 0, reward: 40, claimed: false },
        { id: 'words_15', title: 'Type 15 words or master a Tricky Word', target: 15, progress: 0, reward: 35, claimed: false }
      ]
    };
  }

  function createProfile(name, tier) {
    return {
      id: 'p_' + Math.random().toString(36).slice(2, 9),
      name: (name || 'Super Typist').trim().slice(0, 18) || 'Super Typist',
      preferredTier: tier || 'explorer',
      gems: 25, // Starter gems so kids feel excited right away!
      totalWords: 0,
      bestWpm: 0,
      masteredTrickyCount: 0,
      badges: [],
      ownedGear: ['hat_none', 'back_none', 'pet_none'],
      equipped: { hat: 'hat_none', back: 'back_none', pet: 'pet_none' },
      worlds: {
        voxel: { bestScore: 0, stars: 0, tiersCleared: {} },
        hop: { bestScore: 0, stars: 0, tiersCleared: {} },
        quest: { bestScore: 0, stars: 0, tiersCleared: {} },
        obby: { bestScore: 0, stars: 0, tiersCleared: {} }
      },
      // Brain science mastery tracking
      keyStats: {}, // { 'a': { hits: 10, misses: 1 } }
      skillStats: {}, // { 'CVC Short Vowels': { hits: 12, misses: 1 } }
      trickyWords: {}, // { 'ship': { text, cue, skill, chunks, box: 1, misses: 2, updatedAt } }
      recentSessions: [], // last 12 sessions
      daily: createDailyQuests()
    };
  }

  function createDefaultStore() {
    const first = createProfile('Super Typist', 'explorer');
    return {
      version: 2,
      activeProfileId: first.id,
      settings: {
        sfxEnabled: true,
        musicEnabled: true,
        voiceEnabled: true,
        dyslexiaMode: false,
        zenNoTimer: false,
        quietClassroom: false
      },
      profiles: [first]
    };
  }

  function ensureProfileShape(p) {
    const base = createProfile(p && p.name, p && p.preferredTier);
    const merged = Object.assign({}, base, p || {});
    merged.equipped = Object.assign({}, base.equipped, (p && p.equipped) || {});
    if (!Array.isArray(merged.ownedGear)) merged.ownedGear = base.ownedGear.slice();
    for (const defId of ['hat_none', 'back_none', 'pet_none']) {
      if (!merged.ownedGear.includes(defId)) merged.ownedGear.push(defId);
    }
    merged.worlds = Object.assign({}, base.worlds, (p && p.worlds) || {});
    for (const w of ['voxel', 'hop', 'quest', 'obby']) {
      merged.worlds[w] = Object.assign({ bestScore: 0, stars: 0, tiersCleared: {} }, merged.worlds[w]);
    }
    if (!Array.isArray(merged.badges)) merged.badges = [];
    if (!merged.keyStats || typeof merged.keyStats !== 'object') merged.keyStats = {};
    if (!merged.skillStats || typeof merged.skillStats !== 'object') merged.skillStats = {};
    if (!merged.trickyWords || typeof merged.trickyWords !== 'object') merged.trickyWords = {};
    if (!Array.isArray(merged.recentSessions)) merged.recentSessions = [];
    if (!merged.daily || merged.daily.date !== todayKey()) {
      merged.daily = createDailyQuests();
    }
    return merged;
  }

  function load() {
    try {
      const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        const base = createDefaultStore();
        const store = Object.assign({}, base, parsed);
        store.settings = Object.assign({}, base.settings, parsed.settings || {});
        store.profiles = Array.isArray(parsed.profiles) && parsed.profiles.length
          ? parsed.profiles.map(ensureProfileShape)
          : base.profiles;
        if (!store.profiles.some((p) => p.id === store.activeProfileId)) {
          store.activeProfileId = store.profiles[0].id;
        }
        return store;
      }

      // Migrate seamlessly from v1 save if present
      const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
      if (rawV1) {
        const v1 = JSON.parse(rawV1);
        const store = createDefaultStore();
        store.settings.sfxEnabled = v1.sfxEnabled !== false;
        store.settings.musicEnabled = v1.musicEnabled !== false;
        const p = store.profiles[0];
        p.name = v1.playerName || p.name;
        p.totalWords = v1.totalWords || 0;
        p.bestWpm = v1.bestWpm || 0;
        p.badges = Array.isArray(v1.badges) ? v1.badges.slice() : [];
        if (v1.worlds) {
          for (const w of ['voxel', 'hop', 'quest', 'obby']) {
            if (v1.worlds[w]) {
              p.worlds[w] = Object.assign({ bestScore: 0, stars: 0, tiersCleared: {} }, v1.worlds[w]);
            }
          }
        }
        save(store);
        return store;
      }
    } catch (_err) {
      // Fall through to default
    }
    return createDefaultStore();
  }

  function save(store) {
    try {
      window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(store));
    } catch (_err) {
      // Ignore storage quota or private-mode errors
    }
  }

  function getActiveProfile(store) {
    const found = store.profiles.find((p) => p.id === store.activeProfileId);
    const profile = found || store.profiles[0];
    if (profile.daily && profile.daily.date !== todayKey()) {
      profile.daily = createDailyQuests();
    }
    return profile;
  }

  function addProfile(store, name, tier) {
    const p = createProfile(name, tier);
    store.profiles.push(p);
    store.activeProfileId = p.id;
    save(store);
    return p;
  }

  function switchProfile(store, profileId) {
    if (store.profiles.some((p) => p.id === profileId)) {
      store.activeProfileId = profileId;
      save(store);
    }
    return getActiveProfile(store);
  }

  function deleteProfile(store, profileId) {
    if (store.profiles.length <= 1) return false;
    store.profiles = store.profiles.filter((p) => p.id !== profileId);
    if (!store.profiles.some((p) => p.id === store.activeProfileId)) {
      store.activeProfileId = store.profiles[0].id;
    }
    save(store);
    return true;
  }

  function resetActiveProfile(store) {
    const active = getActiveProfile(store);
    const fresh = createProfile(active.name, active.preferredTier);
    fresh.id = active.id;
    const idx = store.profiles.findIndex((p) => p.id === active.id);
    if (idx >= 0) store.profiles[idx] = fresh;
    save(store);
    return fresh;
  }

  /* ========================================================================
     Adaptive Key, Skill & Spaced-Repetition Tricky Word Tracking
     ======================================================================== */
  function recordKeyAttempt(profile, char, isCorrect) {
    if (!char || char.length !== 1) return;
    const k = char.toLowerCase();
    if (!/^[a-z0-9.,!?' ;]$/.test(k)) return;
    if (!profile.keyStats[k]) profile.keyStats[k] = { hits: 0, misses: 0 };
    if (isCorrect) profile.keyStats[k].hits++;
    else profile.keyStats[k].misses++;
  }

  function recordSkillAttempt(profile, skillName, isCorrect) {
    if (!skillName) return;
    if (!profile.skillStats[skillName]) profile.skillStats[skillName] = { hits: 0, misses: 0 };
    if (isCorrect) profile.skillStats[skillName].hits++;
    else profile.skillStats[skillName].misses++;
  }

  function flagTrickyWord(profile, waveItem) {
    if (!waveItem || !waveItem.text || waveItem.text.length < 2 || waveItem.text.length > 22) return;
    const key = waveItem.text.toLowerCase();
    const existing = profile.trickyWords[key];
    profile.trickyWords[key] = {
      text: waveItem.text,
      cue: waveItem.cue || '🧠 Brain Review! You\'ve got this!',
      skill: waveItem.skill || 'Tricky Word Review',
      chunks: Array.isArray(waveItem.chunks) ? waveItem.chunks.slice() : null,
      box: 1, // Leitner Box 1 = review soon!
      misses: (existing ? existing.misses : 0) + 1,
      updatedAt: Date.now()
    };
  }

  function promoteTrickyWord(profile, text) {
    const key = (text || '').toLowerCase();
    const entry = profile.trickyWords[key];
    if (!entry) return false;
    entry.box = (entry.box || 1) + 1;
    entry.updatedAt = Date.now();
    if (entry.box >= 3) {
      delete profile.trickyWords[key];
      profile.masteredTrickyCount = (profile.masteredTrickyCount || 0) + 1;
      profile.gems += 15;
      return true; // Fully mastered!
    }
    return false;
  }

  function getDueTrickyWords(profile, maxCount) {
    const entries = Object.values(profile.trickyWords || {});
    entries.sort((a, b) => (a.box - b.box) || (b.misses - a.misses));
    return entries.slice(0, maxCount || 2);
  }

  /* ========================================================================
     Gear Shop & Daily Quests
     ======================================================================== */
  function buyOrEquipGear(store, gearId) {
    const profile = getActiveProfile(store);
    const item = GEAR_CATALOG.find((g) => g.id === gearId);
    if (!item) return { ok: false, reason: 'not_found' };

    if (profile.ownedGear.includes(gearId)) {
      profile.equipped[item.slot] = gearId;
      save(store);
      return { ok: true, action: 'equipped', item };
    }

    if (profile.gems < item.cost) {
      return { ok: false, reason: 'insufficient_gems', needed: item.cost - profile.gems };
    }

    profile.gems -= item.cost;
    profile.ownedGear.push(gearId);
    profile.equipped[item.slot] = gearId;
    save(store);
    return { ok: true, action: 'bought', item };
  }

  function updateDailyQuests(profile, result) {
    if (!profile.daily || profile.daily.date !== todayKey()) {
      profile.daily = createDailyQuests();
    }
    let bonusGems = 0;
    const completedNow = [];

    for (const q of profile.daily.quests) {
      if (q.claimed) continue;
      if (q.id === 'stage_clear' && result.victory) {
        q.progress = Math.min(q.target, q.progress + 1);
      } else if (q.id === 'high_acc' && result.victory && result.accuracy >= 90) {
        q.progress = Math.min(q.target, q.progress + 1);
      } else if (q.id === 'words_15') {
        const gain = result.wordsCompleted + (result.trickyMasteredInRound ? 15 : 0);
        q.progress = Math.min(q.target, q.progress + gain);
      }

      if (q.progress >= q.target && !q.claimed) {
        q.claimed = true;
        bonusGems += q.reward;
        completedNow.push(q);
      }
    }

    profile.gems += bonusGems;
    return { bonusGems, completedNow };
  }

  /* ========================================================================
     Round Recording & Summary Helpers
     ======================================================================== */
  function recordRoundResult(store, result) {
    const profile = getActiveProfile(store);
    const newlyUnlocked = [];
    const worldEntry = profile.worlds[result.world] || { bestScore: 0, stars: 0, tiersCleared: {} };

    profile.totalWords += result.wordsCompleted;
    if (result.wpm > profile.bestWpm) profile.bestWpm = result.wpm;
    if (result.score > worldEntry.bestScore) worldEntry.bestScore = result.score;
    if (result.stars > worldEntry.stars) worldEntry.stars = result.stars;

    if (result.victory) {
      const prevTierStars = worldEntry.tiersCleared[result.tier] || 0;
      if (result.stars > prevTierStars) {
        worldEntry.tiersCleared[result.tier] = result.stars;
      }
    }
    profile.worlds[result.world] = worldEntry;

    // Earn Gems based on accuracy & victory (mastery-driven rewards!)
    const baseGems = result.victory ? (12 + result.stars * 8) : Math.max(4, Math.floor(result.wordsCompleted / 2));
    const accBonus = result.accuracy >= 95 ? 10 : result.accuracy >= 90 ? 5 : 0;
    const earnedGems = baseGems + accBonus + (result.recallCrits || 0) * 6;
    profile.gems += earnedGems;

    const dailyRes = updateDailyQuests(profile, result);

    // Log recent session for Parent/Teacher Insights
    profile.recentSessions.unshift({
      date: todayKey(),
      world: result.world,
      tier: result.tier,
      missionTitle: result.missionTitle || null,
      victory: Boolean(result.victory),
      wpm: result.wpm,
      accuracy: result.accuracy,
      stars: result.stars,
      words: result.wordsCompleted
    });
    profile.recentSessions = profile.recentSessions.slice(0, 12);

    function unlock(id) {
      if (!profile.badges.includes(id)) {
        profile.badges.push(id);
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
    if ((profile.masteredTrickyCount || 0) >= 3) unlock('brain_builder');
    if ((result.recallCrits || 0) >= 1) unlock('recall_champ');

    save(store);
    return {
      newlyUnlocked,
      earnedGems: earnedGems + dailyRes.bonusGems,
      dailyCompleted: dailyRes.completedNow
    };
  }

  function getTotalStars(profile) {
    return Object.values(profile.worlds || {}).reduce((sum, w) => sum + (w.stars || 0), 0);
  }

  KQ.Storage = {
    BADGE_DEFS,
    GEAR_CATALOG,
    load,
    save,
    getActiveProfile,
    addProfile,
    switchProfile,
    deleteProfile,
    resetActiveProfile,
    recordKeyAttempt,
    recordSkillAttempt,
    flagTrickyWord,
    promoteTrickyWord,
    getDueTrickyWords,
    buyOrEquipGear,
    recordRoundResult,
    getTotalStars
  };
})(window.KeyQuest);
