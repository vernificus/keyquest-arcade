/* ==========================================================================
   KeyQuest Arcade — Main Game Controller, Adaptive Literacy & Teacher Hub
   ========================================================================== */
window.KeyQuest = window.KeyQuest || {};

(function (KQ) {
  const { Storage, Words, Audio, Keyboard, Worlds } = KQ;

  const dom = {
    body: document.body,
    announcer: document.getElementById('sr-announcer'),
    brandHomeBtn: document.getElementById('brand-home-btn'),
    headerGemCount: document.getElementById('header-gem-count'),
    headerStarCount: document.getElementById('header-star-count'),
    btnGearShop: document.getElementById('btn-gear-shop'),
    btnTrophies: document.getElementById('btn-trophies'),
    btnParentHub: document.getElementById('btn-parent-hub'),
    btnHowToPlay: document.getElementById('btn-how-to-play'),
    btnVoiceToggle: document.getElementById('btn-voice-toggle'),
    btnSfxToggle: document.getElementById('btn-sfx-toggle'),
    btnMusicToggle: document.getElementById('btn-music-toggle'),
    btnQuietClassroom: document.getElementById('btn-quiet-classroom'),

    // Lobby
    viewLobby: document.getElementById('view-lobby'),
    customMissionBanner: document.getElementById('custom-mission-banner'),
    customMissionTitle: document.getElementById('custom-mission-title'),
    customMissionMeta: document.getElementById('custom-mission-meta'),
    btnClearMission: document.getElementById('btn-clear-mission'),
    btnDyslexiaToggle: document.getElementById('btn-dyslexia-toggle'),
    btnZenToggle: document.getElementById('btn-zen-toggle'),
    btnQuickProfiles: document.getElementById('btn-quick-profiles'),
    profileSelect: document.getElementById('profile-select'),
    playerNameInput: document.getElementById('player-name-input'),
    playerStatsMini: document.getElementById('player-stats-mini'),
    dailyQuestsGrid: document.getElementById('daily-quests-grid'),
    tierCards: Array.from(document.querySelectorAll('.tier-card')),
    worldButtons: Array.from(document.querySelectorAll('.world-select-btn')),
    btnStartGame: document.getElementById('btn-start-game'),
    startGameLabel: document.getElementById('start-game-label'),

    // Gameplay
    viewGame: document.getElementById('view-game'),
    btnPause: document.getElementById('btn-pause'),
    hudWorldName: document.getElementById('hud-world-name'),
    hudTierBadge: document.getElementById('hud-tier-badge'),
    hudStageText: document.getElementById('hud-stage-text'),
    hudHearts: document.getElementById('hud-hearts'),
    hudScore: document.getElementById('hud-score'),
    hudStreak: document.getElementById('hud-streak'),
    hudWpm: document.getElementById('hud-wpm'),
    hudAccuracy: document.getElementById('hud-accuracy'),
    btnToggleKb: document.getElementById('btn-toggle-kb'),

    gameCanvas: document.getElementById('game-canvas'),
    bossBanner: document.getElementById('boss-banner'),
    bossBannerText: document.getElementById('boss-banner-text'),
    comboToast: document.getElementById('combo-toast'),

    promptPanel: document.getElementById('prompt-panel'),
    promptSkillTag: document.getElementById('prompt-skill-tag'),
    promptCue: document.getElementById('prompt-cue'),
    btnHearWord: document.getElementById('btn-hear-word'),
    btnPeekWord: document.getElementById('btn-peek-word'),
    recallClueBox: document.getElementById('recall-clue-box'),
    fingerHint: document.getElementById('finger-hint'),
    fingerHintKey: document.getElementById('finger-hint-key'),
    fingerHintFinger: document.getElementById('finger-hint-finger'),
    wordDisplay: document.getElementById('word-display'),
    stageProgressFill: document.getElementById('stage-progress-fill'),

    keyboardSection: document.getElementById('keyboard-section'),
    visualKeyboard: document.getElementById('visual-keyboard'),
    printableReport: document.getElementById('printable-report'),

    // Pause Dialog
    dialogPause: document.getElementById('dialog-pause'),
    btnResumeGame: document.getElementById('btn-resume-game'),
    btnPauseDyslexia: document.getElementById('btn-pause-dyslexia'),
    btnRestartGame: document.getElementById('btn-restart-game'),
    btnQuitLobby: document.getElementById('btn-quit-lobby'),

    // Result Dialog
    dialogResult: document.getElementById('dialog-result'),
    resultStars: document.getElementById('result-stars'),
    resultTitle: document.getElementById('result-title'),
    resultSubtitle: document.getElementById('result-subtitle'),
    resScore: document.getElementById('res-score'),
    resWpm: document.getElementById('res-wpm'),
    resAcc: document.getElementById('res-acc'),
    resGems: document.getElementById('res-gems'),
    resNewBadges: document.getElementById('res-new-badges'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnNextWorld: document.getElementById('btn-next-world'),
    btnResultShop: document.getElementById('btn-result-shop'),
    btnResultLobby: document.getElementById('btn-result-lobby'),

    // Gear Shop Dialog
    dialogShop: document.getElementById('dialog-shop'),
    shopGemBalance: document.getElementById('shop-gem-balance'),
    shopCatalogContainer: document.getElementById('shop-catalog-container'),
    shopFeedback: document.getElementById('shop-feedback'),

    // Parent & Teacher Hub Dialog
    dialogHub: document.getElementById('dialog-hub'),
    hubTabs: Array.from(document.querySelectorAll('.hub-tab')),
    hubPanelInsights: document.getElementById('hub-panel-insights'),
    hubPanelMission: document.getElementById('hub-panel-mission'),
    hubPanelScience: document.getElementById('hub-panel-science'),
    hubProfilesList: document.getElementById('hub-profiles-list'),
    formAddProfile: document.getElementById('form-add-profile'),
    newProfileName: document.getElementById('new-profile-name'),
    newProfileTier: document.getElementById('new-profile-tier'),
    hubSkillsBars: document.getElementById('hub-skills-bars'),
    hubTrickyList: document.getElementById('hub-tricky-list'),
    hubKeyHeatmap: document.getElementById('hub-key-heatmap'),
    hubSessionsList: document.getElementById('hub-sessions-list'),
    btnCopyReport: document.getElementById('btn-copy-report'),
    btnPrintReport: document.getElementById('btn-print-report'),

    presetButtons: Array.from(document.querySelectorAll('[data-preset]')),
    missionTitleInput: document.getElementById('mission-title-input'),
    missionTierSelect: document.getElementById('mission-tier-select'),
    missionWordsInput: document.getElementById('mission-words-input'),
    btnGenerateLink: document.getElementById('btn-generate-link'),
    btnLaunchCustom: document.getElementById('btn-launch-custom'),
    generatedLinkBox: document.getElementById('generated-link-box'),
    generatedLinkInput: document.getElementById('generated-link-input'),
    btnCopyMissionLink: document.getElementById('btn-copy-mission-link'),

    // Trophy & Help Dialogs
    dialogTrophies: document.getElementById('dialog-trophies'),
    trophySummary: document.getElementById('trophy-summary'),
    trophyWorldsGrid: document.getElementById('trophy-worlds-grid'),
    trophyBadgesGrid: document.getElementById('trophy-badges-grid'),
    btnResetProgress: document.getElementById('btn-reset-progress'),
    dialogHelp: document.getElementById('dialog-help')
  };

  let store = Storage.load();
  let selectedWorld = 'voxel';
  let selectedTier = Storage.getActiveProfile(store).preferredTier || 'explorer';
  let activeCustomMission = null;
  let resetConfirmPending = false;
  let resetConfirmTimer = null;

  const session = {
    mode: 'lobby',
    deck: [],
    waveIndex: 0,
    charIndex: 0,
    hearts: 5,
    maxHearts: 5,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correctChars: 0,
    totalAttempts: 0,
    wordMistakes: 0,
    wordsCompleted: 0,
    recallRevealed: false,
    recallUsedPeek: false,
    recallCrits: 0,
    trickyMasteredInRound: 0,
    typingStartMs: 0,
    elapsedTypingMs: 0,
    waveTimeLeft: 0,
    waveTimeMax: 0,
    showKeyboard: true,
    rafId: null,
    lastFrameMs: 0,
    toastTimer: null
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function installDialogLightDismissFallback() {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  }

  function announce(msg) {
    if (!dom.announcer) return;
    dom.announcer.textContent = '';
    window.setTimeout(() => {
      dom.announcer.textContent = msg;
    }, 30);
  }

  function init() {
    installDialogLightDismissFallback();
    Keyboard.render(dom.visualKeyboard, (key) => handleTypedChar(key, true));

    // Check for shareable teacher/parent mission URL (?mission=...)
    const decoded = Words.decodeMissionFromUrl();
    if (decoded) {
      activeCustomMission = decoded;
      selectedTier = decoded.tier || selectedTier;
    }

    applySettingsToUI();
    selectWorld(selectedWorld);
    selectTier(selectedTier);
    refreshLobbyUI();
    renderAllWorldPreviews();
    bindEvents();
  }

  /* ========================================================================
     Settings, Support Toggles & Audio Controls
     ======================================================================== */
  function applySettingsToUI() {
    const s = store.settings;
    const quiet = Boolean(s.quietClassroom);

    Audio.setSfxEnabled(!quiet && s.sfxEnabled);
    Audio.setVoiceEnabled(!quiet && s.voiceEnabled);
    Audio.setMusicEnabled(!quiet && s.musicEnabled, session.mode === 'playing');

    dom.body.classList.toggle('dyslexia-mode', Boolean(s.dyslexiaMode));
    dom.btnDyslexiaToggle.setAttribute('aria-pressed', String(Boolean(s.dyslexiaMode)));
    dom.btnZenToggle.setAttribute('aria-pressed', String(Boolean(s.zenNoTimer)));

    dom.btnVoiceToggle.setAttribute('aria-pressed', String(!quiet && s.voiceEnabled));
    dom.btnVoiceToggle.querySelector('.voice-icon').textContent = (!quiet && s.voiceEnabled) ? '🗣️' : '🔇';

    dom.btnSfxToggle.setAttribute('aria-pressed', String(!quiet && s.sfxEnabled));
    dom.btnSfxToggle.querySelector('.sfx-icon').textContent = (!quiet && s.sfxEnabled) ? '🔊' : '🔇';

    dom.btnMusicToggle.setAttribute('aria-pressed', String(!quiet && s.musicEnabled));
    dom.btnMusicToggle.querySelector('.music-icon').textContent = (!quiet && s.musicEnabled) ? '🎵' : '🔕';

    dom.btnQuietClassroom.setAttribute('aria-pressed', String(quiet));
    dom.btnQuietClassroom.classList.toggle('is-quiet-active', quiet);
  }

  function renderAllWorldPreviews() {
    const profile = Storage.getActiveProfile(store);
    document.querySelectorAll('.world-preview-canvas').forEach((canvas) => {
      const worldId = canvas.dataset.preview;
      if (worldId) Worlds.renderPreview(canvas, worldId, profile.equipped);
    });
  }

  /* ========================================================================
     Lobby UI, Profiles & Daily Brain Quests
     ======================================================================== */
  function refreshLobbyUI() {
    const profile = Storage.getActiveProfile(store);
    const totalStars = Storage.getTotalStars(profile);

    dom.headerStarCount.textContent = `${totalStars} ★`;
    dom.headerGemCount.textContent = `${profile.gems} 💎`;

    // Profile dropdown
    dom.profileSelect.innerHTML = '';
    for (const p of store.profiles) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${Words.TIER_CONFIG[p.preferredTier]?.label || 'Explorer'})`;
      opt.selected = p.id === profile.id;
      dom.profileSelect.appendChild(opt);
    }

    dom.playerNameInput.value = profile.name;
    dom.playerStatsMini.textContent =
      `${profile.totalWords} words • Best: ${profile.bestWpm} WPM • ${profile.masteredTrickyCount || 0} Tricky Mastered`;

    // Custom Mission Banner
    if (activeCustomMission) {
      dom.customMissionBanner.hidden = false;
      dom.customMissionTitle.textContent = `🎯 Custom Mission: ${activeCustomMission.title}`;
      dom.customMissionMeta.textContent = `${activeCustomMission.items.length} words loaded — pick any game world below to start!`;
    } else {
      dom.customMissionBanner.hidden = true;
    }

    // Daily 5-Minute Brain Quests
    dom.dailyQuestsGrid.innerHTML = '';
    for (const q of profile.daily.quests) {
      const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
      const div = document.createElement('div');
      div.className = 'daily-quest-card' + (q.claimed ? ' is-done' : '');
      div.innerHTML = `
        <div class="dq-top">
          <span>${q.claimed ? '✅' : '🎯'} ${escapeHtml(q.title)}</span>
          <span class="dq-reward">${q.claimed ? 'Claimed!' : `+${q.reward} 💎`}</span>
        </div>
        <div class="dq-bar-track"><div class="dq-bar-fill" style="width:${pct}%"></div></div>
      `;
      dom.dailyQuestsGrid.appendChild(div);
    }

    // World Cards
    for (const wId of ['voxel', 'hop', 'quest', 'obby']) {
      const entry = profile.worlds[wId] || { bestScore: 0, stars: 0 };
      const starEl = document.querySelector(`[data-world-stars="${wId}"]`);
      const bestEl = document.querySelector(`[data-world-best="${wId}"]`);
      if (starEl) starEl.textContent = '★'.repeat(entry.stars) + '☆'.repeat(3 - entry.stars);
      if (bestEl) bestEl.textContent = `Best: ${entry.bestScore.toLocaleString()}`;
    }

    updateStartButtonLabel();
  }

  function selectWorld(worldId) {
    selectedWorld = worldId;
    dom.body.setAttribute('data-world', worldId);

    document.querySelectorAll('.world-card').forEach((card) => {
      const isSelected = card.dataset.worldCard === worldId;
      card.classList.toggle('is-selected', isSelected);
      const btn = card.querySelector('.world-select-btn');
      if (btn) btn.setAttribute('aria-pressed', String(isSelected));
    });
    updateStartButtonLabel();
  }

  function selectTier(tierId) {
    selectedTier = tierId;
    const profile = Storage.getActiveProfile(store);
    profile.preferredTier = tierId;
    Storage.save(store);

    dom.tierCards.forEach((card) => {
      const isSelected = card.dataset.tier === tierId;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-checked', String(isSelected));
    });
    updateStartButtonLabel();
  }

  function updateStartButtonLabel() {
    const wName = Words.WORLD_INFO[selectedWorld].name;
    const tLabel = Words.TIER_CONFIG[selectedTier].label;
    dom.startGameLabel.textContent = activeCustomMission
      ? `Play "${activeCustomMission.title}" in ${wName}`
      : `Start ${wName} (${tLabel})`;
  }

  /* ========================================================================
     Gameplay Lifecycle
     ======================================================================== */
  function startStage() {
    Audio.ensureContext();
    const profile = Storage.getActiveProfile(store);
    const tierCfg = Words.TIER_CONFIG[selectedTier];
    const worldInfo = Words.WORLD_INFO[selectedWorld];

    session.mode = 'playing';
    session.deck = Words.buildDeck(selectedWorld, selectedTier, profile, activeCustomMission);
    session.waveIndex = 0;
    session.charIndex = 0;
    session.hearts = tierCfg.hearts;
    session.maxHearts = tierCfg.hearts;
    session.score = 0;
    session.streak = 0;
    session.bestStreak = 0;
    session.correctChars = 0;
    session.totalAttempts = 0;
    session.wordMistakes = 0;
    session.wordsCompleted = 0;
    session.recallRevealed = false;
    session.recallUsedPeek = false;
    session.recallCrits = 0;
    session.trickyMasteredInRound = 0;
    session.typingStartMs = 0;
    session.elapsedTypingMs = 0;
    session.showKeyboard = tierCfg.defaultShowKeyboard;

    dom.viewLobby.hidden = true;
    dom.viewGame.hidden = false;
    document.title = `${worldInfo.name} — KeyQuest Arcade`;

    dom.hudWorldName.textContent = worldInfo.name;
    dom.hudTierBadge.textContent = activeCustomMission ? 'Mission' : tierCfg.label;
    applyKeyboardVisibility();

    Worlds.reset(selectedWorld, profile.equipped);
    loadCurrentWave();
    updateHud();
    if (!store.settings.quietClassroom && store.settings.musicEnabled) {
      Audio.startMusic(selectedWorld);
    }
    announce(`Starting ${worldInfo.name} on ${tierCfg.label} mode.`);

    startLoop();
  }

  function returnToLobby() {
    stopLoop();
    Audio.stopMusic();
    Audio.stopSpeaking();
    session.mode = 'lobby';
    dom.viewGame.hidden = true;
    dom.viewLobby.hidden = false;
    document.title = 'KeyQuest Arcade | Brain-Science Typing & Reading Adventure';
    refreshLobbyUI();
    renderAllWorldPreviews();
  }

  function pauseGame() {
    if (session.mode !== 'playing') return;
    session.mode = 'paused';
    Audio.stopMusic();
    Audio.stopSpeaking();
    if (!dom.dialogPause.open) dom.dialogPause.showModal();
  }

  function resumeGame() {
    if (session.mode !== 'paused') return;
    if (dom.dialogPause.open) dom.dialogPause.close();
    session.mode = 'playing';
    session.lastFrameMs = performance.now();
    if (!store.settings.quietClassroom && store.settings.musicEnabled) {
      Audio.startMusic(selectedWorld);
    }
  }

  function applyKeyboardVisibility() {
    dom.keyboardSection.hidden = !session.showKeyboard;
    dom.btnToggleKb.setAttribute('aria-pressed', String(session.showKeyboard));
  }

  /* ========================================================================
     Wave, Orthographic Chunk Mapping & Recall Boss UI
     ======================================================================== */
  function buildChunkColorMap(text, chunks) {
    const map = new Array(text.length).fill(-1);
    if (!Array.isArray(chunks) || !chunks.length) return map;
    const joined = chunks.join('').toLowerCase();
    const startIdx = text.toLowerCase().indexOf(joined);
    if (startIdx < 0) return map;

    let cursor = startIdx;
    chunks.forEach((chunk, ci) => {
      for (let i = 0; i < chunk.length && cursor < text.length; i++) {
        map[cursor] = ci % 4;
        cursor++;
      }
    });
    return map;
  }

  function loadCurrentWave() {
    const wave = session.deck[session.waveIndex];
    const tierCfg = Words.TIER_CONFIG[selectedTier];
    const worldInfo = Words.WORLD_INFO[selectedWorld];
    if (!wave) return;

    session.charIndex = 0;
    session.wordMistakes = 0;
    session.recallRevealed = !wave.isRecall;
    session.recallUsedPeek = false;

    const timerSec = store.settings.zenNoTimer ? 0 : tierCfg.timeLimitPerWave;
    session.waveTimeMax = timerSec;
    session.waveTimeLeft = timerSec;

    dom.promptSkillTag.textContent = wave.isReview ? '🧠 Brain Review' : (wave.skill || 'Reading');
    dom.promptSkillTag.classList.toggle('is-review', Boolean(wave.isReview));
    dom.promptCue.textContent = wave.cue || worldInfo.verb;

    // Recall Boss UI
    dom.btnPeekWord.hidden = !wave.isRecall;
    if (wave.isRecall && wave.recallClue) {
      dom.recallClueBox.hidden = false;
      dom.recallClueBox.textContent = wave.recallClue;
    } else {
      dom.recallClueBox.hidden = true;
    }

    dom.bossBanner.hidden = !wave.isBoss;
    if (wave.isBoss) {
      dom.bossBannerText.textContent = wave.isRecall
        ? `🧠 RECALL BOSS: ${worldInfo.bossName.toUpperCase()}!`
        : `BOSS: ${worldInfo.bossName.toUpperCase()}!`;
      announce(`Boss battle! ${worldInfo.bossName} appeared.`);
    }

    const totalWaves = session.deck.length;
    dom.hudStageText.textContent = wave.isBoss
      ? `BOSS (${session.waveIndex + 1}/${totalWaves})`
      : `Wave ${session.waveIndex + 1} / ${totalWaves}`;

    const pct = Math.round((session.waveIndex / totalWaves) * 100);
    dom.stageProgressFill.style.width = `${pct}%`;

    renderWordTiles(wave);
    updateNextKeyHint();
    syncCanvasStageMeta();

    // Speak aloud for multisensory orthographic mapping!
    if (wave.speak || wave.text) {
      Audio.speak(wave.speak || wave.text, false);
    }
  }

  function renderWordTiles(wave) {
    const text = wave.text;
    const chunkMap = buildChunkColorMap(text, wave.chunks);

    dom.wordDisplay.innerHTML = '';
    dom.wordDisplay.classList.toggle('is-sentence', text.length > 14);

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const span = document.createElement('span');
      span.className = 'char-tile';

      const isMasked = wave.isRecall && !session.recallRevealed && i >= session.charIndex;

      if (chunkMap[i] >= 0 && !isMasked) {
        span.classList.add(`chunk-${chunkMap[i]}`);
      }

      if (ch === ' ') {
        span.classList.add('is-space');
        span.textContent = '␣';
      } else if (isMasked) {
        span.classList.add('is-masked');
        span.textContent = '?';
      } else {
        span.textContent = ch;
      }

      if (i < session.charIndex) span.classList.add('is-done');
      else if (i === session.charIndex) span.classList.add('is-current');
      dom.wordDisplay.appendChild(span);
    }
  }

  function revealRecallWave(fromPeekButton) {
    const wave = session.deck[session.waveIndex];
    if (!wave || !wave.isRecall || session.recallRevealed) return;
    session.recallRevealed = true;
    if (fromPeekButton) session.recallUsedPeek = true;
    dom.btnPeekWord.hidden = true;
    renderWordTiles(wave);
    updateNextKeyHint();
  }

  function updateNextKeyHint() {
    const wave = session.deck[session.waveIndex];
    if (!wave) return;

    // During active Recall Boss (unrevealed), don't give away the exact next letter on the keyboard!
    if (wave.isRecall && !session.recallRevealed) {
      Keyboard.highlightTarget(null);
      dom.fingerHint.hidden = false;
      dom.fingerHintKey.textContent = '?';
      dom.fingerHintFinger.textContent = 'Spell from memory or tap Peek!';
      return;
    }

    const expected = wave.text[session.charIndex];
    const hint = Keyboard.highlightTarget(expected);

    if (hint) {
      dom.fingerHint.hidden = false;
      dom.fingerHintKey.textContent = hint.displayKey;
      dom.fingerHintFinger.textContent = hint.fingerText;
    } else {
      dom.fingerHint.hidden = true;
    }
  }

  function syncCanvasStageMeta() {
    const wave = session.deck[session.waveIndex];
    const totalWaves = session.deck.length;
    const bossCount = session.deck.filter((w) => w.isBoss).length || 1;
    const bossRemaining = session.deck.slice(session.waveIndex).filter((w) => w.isBoss).length;

    Worlds.setStageMeta({
      isBoss: Boolean(wave && wave.isBoss),
      isRecall: Boolean(wave && wave.isRecall && !session.recallRevealed),
      bossHpRatio: bossRemaining / bossCount,
      waveProgress: session.waveIndex / Math.max(1, totalWaves),
      isTimed: session.waveTimeMax > 0,
      waveTimerRatio: session.waveTimeMax > 0 ? session.waveTimeLeft / session.waveTimeMax : 1
    });
  }

  /* ========================================================================
     Typing & Adaptive Mastery Engine
     ======================================================================== */
  function handleTypedChar(rawKey, fromVirtualKeyboard) {
    if (session.mode !== 'playing') return;
    const wave = session.deck[session.waveIndex];
    if (!wave) return;

    const expected = wave.text[session.charIndex];
    if (!expected) return;

    if (!session.typingStartMs) {
      session.typingStartMs = performance.now();
    }

    session.totalAttempts++;
    const profile = Storage.getActiveProfile(store);

    const isExactMatch = rawKey === expected;
    const isCaseForgiven =
      (selectedTier !== 'hero' || fromVirtualKeyboard || wave.isRecall) &&
      rawKey.toLowerCase() === expected.toLowerCase();

    if (isExactMatch || isCaseForgiven) {
      Storage.recordKeyAttempt(profile, expected, true);
      Storage.recordSkillAttempt(profile, wave.skill, true);
      onCorrectChar(wave, expected);
    } else {
      Storage.recordKeyAttempt(profile, expected, false);
      Storage.recordSkillAttempt(profile, wave.skill, false);
      onMistype(wave, rawKey);
    }
  }

  function onCorrectChar(wave, expectedChar) {
    const tierCfg = Words.TIER_CONFIG[selectedTier];
    session.correctChars++;
    session.streak++;
    if (session.streak > session.bestStreak) session.bestStreak = session.streak;

    const multiplier = session.streak >= 20 ? 3 : session.streak >= 10 ? 2 : 1;
    session.score += tierCfg.pointsPerChar * multiplier;

    Keyboard.flashKey(expectedChar, true);
    Audio.playKeyHit(session.streak);

    const tiles = dom.wordDisplay.children;
    if (tiles[session.charIndex]) {
      tiles[session.charIndex].classList.remove('is-current', 'is-wrong', 'is-masked');
      tiles[session.charIndex].classList.add('is-done');
      tiles[session.charIndex].textContent = expectedChar === ' ' ? '␣' : expectedChar;
    }

    session.charIndex++;

    if (session.streak === 10) showComboToast('🔥 10x STREAK! (2x Points)');
    else if (session.streak === 20) showComboToast('⚡ 20x UNSTOPPABLE! (3x Points)');
    else if (session.streak === 35) showComboToast('🌟 TYPING LEGEND!');

    Worlds.triggerLetterHit(session.charIndex / wave.text.length);

    if (session.charIndex >= wave.text.length) {
      onWaveComplete(wave);
    } else {
      if (tiles[session.charIndex]) {
        tiles[session.charIndex].classList.add('is-current');
      }
      updateNextKeyHint();
    }

    updateHud();
  }

  function onMistype(wave, rawKey) {
    const tierCfg = Words.TIER_CONFIG[selectedTier];
    const profile = Storage.getActiveProfile(store);
    session.streak = 0;
    session.wordMistakes++;

    Keyboard.flashKey(rawKey, false);
    Audio.playMistype();
    Worlds.triggerMistype();

    // Flag into Leitner Spaced Repetition queue after 2 mistakes on this word
    if (session.wordMistakes === 2) {
      Storage.flagTrickyWord(profile, wave);
    }

    // Gentle auto-reveal on Recall Boss after 2 mistypes so kids never feel stuck!
    if (wave.isRecall && !session.recallRevealed && session.wordMistakes >= 2) {
      session.recallUsedPeek = true;
      revealRecallWave(true);
      showComboToast('👀 Letters revealed — you\'ve got this!');
    }

    const currentTile = dom.wordDisplay.children[session.charIndex];
    if (currentTile) {
      currentTile.classList.add('is-wrong');
      window.setTimeout(() => currentTile.classList.remove('is-wrong'), 240);
    }
    dom.promptPanel.classList.add('is-error', 'is-shake');
    window.setTimeout(() => {
      dom.promptPanel.classList.remove('is-error', 'is-shake');
    }, 280);

    if (tierCfg.mistakesPerHeart && session.wordMistakes >= tierCfg.mistakesPerHeart) {
      session.wordMistakes = 0;
      loseHeart();
    }

    updateHud();
  }

  function onWaveComplete(wave) {
    const tierCfg = Words.TIER_CONFIG[selectedTier];
    const profile = Storage.getActiveProfile(store);
    session.wordsCompleted++;

    const isPureRecallCrit = wave.isRecall && !session.recallUsedPeek;
    if (isPureRecallCrit) session.recallCrits++;

    let bonus = wave.isBoss ? tierCfg.wordBonus * 2 : tierCfg.wordBonus;
    if (isPureRecallCrit) bonus += 150;
    session.score += bonus;

    let customPopup = null;
    if (wave.isReview && session.wordMistakes <= 1) {
      const graduated = Storage.promoteTrickyWord(profile, wave.text);
      if (graduated) {
        session.trickyMasteredInRound++;
        Audio.playBrainBoost();
        showComboToast(`🧠 BRAIN BOOST! Mastered "${wave.text}" (+15 💎)`);
        customPopup = `🧠 MASTERED! +15 💎`;
      }
    }

    if (isPureRecallCrit) {
      Audio.playBrainBoost();
      showComboToast('⚡ RECALL CRIT! (+150 & Bonus 💎)');
      customPopup = `⚡ RECALL CRIT! +${bonus}`;
    } else if (wave.isBoss) {
      Audio.playBossHit();
    } else {
      Audio.playWordComplete(selectedWorld);
    }

    Worlds.triggerWordComplete(bonus, wave.isBoss, customPopup);
    Storage.save(store);

    session.waveIndex++;
    if (session.waveIndex >= session.deck.length) {
      finishStage(true);
    } else {
      loadCurrentWave();
    }
  }

  function loseHeart() {
    session.hearts = Math.max(0, session.hearts - 1);
    Audio.playHeartLost();
    updateHud();

    if (session.hearts <= 0) {
      finishStage(false);
    }
  }

  function showComboToast(text) {
    dom.comboToast.textContent = text;
    dom.comboToast.classList.add('is-visible');
    if (session.toastTimer) window.clearTimeout(session.toastTimer);
    session.toastTimer = window.setTimeout(() => {
      dom.comboToast.classList.remove('is-visible');
    }, 2000);
  }

  /* ========================================================================
     HUD, Metrics & Stage Results
     ======================================================================== */
  function calcWpm() {
    if (!session.correctChars || session.elapsedTypingMs < 1500) return 0;
    const minutes = session.elapsedTypingMs / 60000;
    return Math.min(180, Math.round((session.correctChars / 5) / minutes));
  }

  function calcAccuracy() {
    if (!session.totalAttempts) return 100;
    return Math.round((session.correctChars / session.totalAttempts) * 100);
  }

  function updateHud() {
    dom.hudScore.textContent = session.score.toLocaleString();
    dom.hudStreak.textContent = String(session.streak);
    dom.hudWpm.textContent = String(calcWpm());
    dom.hudAccuracy.textContent = `${calcAccuracy()}%`;

    dom.hudHearts.innerHTML = '';
    for (let i = 0; i < session.maxHearts; i++) {
      const span = document.createElement('span');
      span.className = 'heart-icon' + (i >= session.hearts ? ' is-lost' : '');
      span.setAttribute('aria-hidden', 'true');
      span.textContent = '❤️';
      dom.hudHearts.appendChild(span);
    }
    dom.hudHearts.setAttribute('aria-label', `${session.hearts} of ${session.maxHearts} hearts remaining`);
  }

  function finishStage(victory) {
    session.mode = 'finished';
    Audio.stopMusic();
    Audio.stopSpeaking();
    dom.stageProgressFill.style.width = victory ? '100%' : dom.stageProgressFill.style.width;

    const wpm = calcWpm();
    const acc = calcAccuracy();
    let stars = 0;
    if (victory) {
      stars = 1;
      if (acc >= 85 && session.hearts >= 2) stars = 2;
      if (acc >= 94 && session.hearts >= session.maxHearts - 1) stars = 3;
      Worlds.triggerVictory();
      Audio.playVictory();
    } else {
      Audio.playGameOver();
    }

    const outcome = Storage.recordRoundResult(store, {
      world: selectedWorld,
      tier: selectedTier,
      missionTitle: activeCustomMission ? activeCustomMission.title : null,
      victory,
      score: session.score,
      stars,
      wpm,
      accuracy: acc,
      bestStreak: session.bestStreak,
      wordsCompleted: session.wordsCompleted,
      recallCrits: session.recallCrits,
      trickyMasteredInRound: session.trickyMasteredInRound
    });

    refreshLobbyUI();

    const profile = Storage.getActiveProfile(store);
    const worldInfo = Words.WORLD_INFO[selectedWorld];

    dom.resultStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    dom.resultTitle.textContent = victory ? `${worldInfo.name} Cleared!` : 'Nice Try, Adventurer!';
    dom.resultSubtitle.textContent = victory
      ? `Way to go, ${profile.name}! You conquered ${worldInfo.name} and beat ${worldInfo.bossName}!`
      : `Great effort, ${profile.name}! You completed ${session.wordsCompleted} waves — jump back in!`;

    dom.resScore.textContent = session.score.toLocaleString();
    dom.resWpm.textContent = `${wpm} WPM`;
    dom.resAcc.textContent = `${acc}%`;
    dom.resGems.textContent = `+${outcome.earnedGems} 💎`;

    const highlights = [];
    if (outcome.newlyUnlocked.length) {
      highlights.push('🎉 New Badges: ' + outcome.newlyUnlocked.map((b) => `${b.emoji} ${b.name}`).join(' • '));
    }
    if (outcome.dailyCompleted.length) {
      highlights.push('⚡ Daily Quest Complete: ' + outcome.dailyCompleted.map((q) => q.title).join(', '));
    }
    if (highlights.length) {
      dom.resNewBadges.hidden = false;
      dom.resNewBadges.textContent = highlights.join(' | ');
    } else {
      dom.resNewBadges.hidden = true;
    }

    announce(victory ? `Victory! ${worldInfo.name} cleared with ${stars} stars.` : 'Stage ended. Try again!');

    window.setTimeout(() => {
      if (session.mode === 'finished' && !dom.dialogResult.open) {
        dom.dialogResult.showModal();
      }
    }, 450);
  }

  /* ========================================================================
     Hero Gear & Sidekick Pets Shop
     ======================================================================== */
  function openGearShop() {
    renderGearShop();
    dom.dialogShop.showModal();
  }

  function renderGearShop() {
    const profile = Storage.getActiveProfile(store);
    dom.shopGemBalance.textContent = `${profile.gems} 💎`;
    dom.shopCatalogContainer.innerHTML = '';

    const slots = [
      { key: 'hat', label: '👑 Hats & Helmets' },
      { key: 'back', label: '🚀 Capes, Wings & Jetpacks' },
      { key: 'pet', label: '🦉 Floating Sidekick Pets' }
    ];

    for (const s of slots) {
      const h = document.createElement('h2');
      h.className = 'shop-slot-title';
      h.textContent = s.label;
      dom.shopCatalogContainer.appendChild(h);

      const grid = document.createElement('div');
      grid.className = 'shop-grid';

      const items = Storage.GEAR_CATALOG.filter((g) => g.slot === s.key);
      for (const item of items) {
        const owned = profile.ownedGear.includes(item.id);
        const equipped = profile.equipped[item.slot] === item.id;

        const card = document.createElement('div');
        card.className = 'shop-item-card' + (equipped ? ' is-equipped' : '');
        card.innerHTML = `
          <span class="shop-item-emoji" aria-hidden="true">${item.emoji}</span>
          <span class="shop-item-name">${escapeHtml(item.name)}</span>
          <span class="shop-item-desc">${escapeHtml(item.desc)}</span>
        `;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shop-buy-btn' + (equipped ? ' is-equipped-btn' : '');
        btn.textContent = equipped ? '✓ Equipped' : owned ? 'Equip' : `Unlock (${item.cost} 💎)`;
        btn.addEventListener('click', () => {
          const res = Storage.buyOrEquipGear(store, item.id);
          if (res.ok) {
            Audio.playBrainBoost();
            dom.shopFeedback.textContent = res.action === 'bought'
              ? `🎉 Unlocked & equipped ${item.name}!`
              : `✨ Equipped ${item.name}!`;
            Worlds.setEquipped(Storage.getActiveProfile(store).equipped);
            refreshLobbyUI();
            renderAllWorldPreviews();
            renderGearShop();
          } else {
            Audio.playMistype();
            dom.shopFeedback.textContent = `Need ${res.needed} more 💎 — complete a stage or Daily Quest!`;
          }
        });

        card.appendChild(btn);
        grid.appendChild(card);
      }

      dom.shopCatalogContainer.appendChild(grid);
    }
  }

  /* ========================================================================
     Parent & Teacher Hub (Profiles, Heatmaps, Missions, Print Report)
     ======================================================================== */
  function openParentHub(initialTab) {
    if (session.mode === 'playing') pauseGame();
    switchHubTab(initialTab || 'insights');
    renderHubInsights();
    dom.dialogHub.showModal();
  }

  function switchHubTab(tabId) {
    dom.hubTabs.forEach((btn) => {
      const active = btn.dataset.hubTab === tabId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    dom.hubPanelInsights.hidden = tabId !== 'insights';
    dom.hubPanelMission.hidden = tabId !== 'mission';
    dom.hubPanelScience.hidden = tabId !== 'science';
  }

  function renderHubInsights() {
    const profile = Storage.getActiveProfile(store);

    // 1. Kid Profiles List
    dom.hubProfilesList.innerHTML = '';
    for (const p of store.profiles) {
      const wrap = document.createElement('div');
      wrap.className = 'profile-pill' + (p.id === profile.id ? ' is-active' : '');

      const pickBtn = document.createElement('button');
      pickBtn.type = 'button';
      pickBtn.style.cssText = 'background:transparent;border:none;padding:0;font-weight:700;';
      pickBtn.textContent = `${p.id === profile.id ? '★ ' : ''}${p.name} (${p.totalWords}w)`;
      pickBtn.addEventListener('click', () => {
        Storage.switchProfile(store, p.id);
        selectedTier = Storage.getActiveProfile(store).preferredTier || 'explorer';
        selectTier(selectedTier);
        refreshLobbyUI();
        renderAllWorldPreviews();
        renderHubInsights();
      });
      wrap.appendChild(pickBtn);

      if (store.profiles.length > 1) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'profile-del-btn';
        delBtn.setAttribute('aria-label', `Delete profile ${p.name}`);
        delBtn.textContent = '✕';
        delBtn.addEventListener('click', () => {
          Storage.deleteProfile(store, p.id);
          refreshLobbyUI();
          renderAllWorldPreviews();
          renderHubInsights();
        });
        wrap.appendChild(delBtn);
      }

      dom.hubProfilesList.appendChild(wrap);
    }

    // 2. Science of Reading Skill Bars
    const skillEntries = Object.entries(profile.skillStats || {});
    if (!skillEntries.length) {
      dom.hubSkillsBars.innerHTML = '<p class="hub-hint">Play a round to see Reading Skill accuracy bars here!</p>';
    } else {
      dom.hubSkillsBars.innerHTML = '';
      skillEntries.forEach(([skill, stat]) => {
        const total = stat.hits + stat.misses;
        const pct = total ? Math.round((stat.hits / total) * 100) : 100;
        const cls = pct >= 90 ? '' : pct >= 75 ? 'is-mid' : 'is-low';
        const row = document.createElement('div');
        row.className = 'skill-row';
        row.innerHTML = `
          <div class="skill-row-top">
            <span>${escapeHtml(skill)}</span>
            <span>${pct}% (${total} keys)</span>
          </div>
          <div class="skill-bar-bg"><div class="skill-bar-fill ${cls}" style="width:${pct}%"></div></div>
        `;
        dom.hubSkillsBars.appendChild(row);
      });
    }

    // 3. Spaced-Repetition Tricky Words
    const trickyArr = Object.values(profile.trickyWords || {});
    if (!trickyArr.length) {
      dom.hubTrickyList.innerHTML = `<span class="hub-hint">No tricky words queued yet! (${profile.masteredTrickyCount || 0} mastered so far)</span>`;
    } else {
      dom.hubTrickyList.innerHTML = trickyArr
        .map((tw) => `<span class="tricky-chip">${escapeHtml(tw.text)} (Box ${tw.box}/3)</span>`)
        .join('');
    }

    // 4. QWERTY Key Mastery Heatmap
    const rows = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm,.'];
    dom.hubKeyHeatmap.innerHTML = '';
    for (const r of rows) {
      const rowDiv = document.createElement('div');
      rowDiv.className = 'hm-row';
      for (const ch of r) {
        const stat = profile.keyStats[ch];
        const keyEl = document.createElement('span');
        keyEl.className = 'hm-key';
        keyEl.textContent = ch.toUpperCase();
        if (stat && (stat.hits + stat.misses) > 0) {
          const acc = Math.round((stat.hits / (stat.hits + stat.misses)) * 100);
          keyEl.classList.add(acc >= 92 ? 'hm-good' : acc >= 75 ? 'hm-mid' : 'hm-low');
          keyEl.title = `${ch.toUpperCase()}: ${acc}% accuracy (${stat.hits}/${stat.hits + stat.misses})`;
        } else {
          keyEl.title = `${ch.toUpperCase()}: Not practiced yet`;
        }
        rowDiv.appendChild(keyEl);
      }
      dom.hubKeyHeatmap.appendChild(rowDiv);
    }

    // 5. Recent Sessions
    if (!profile.recentSessions.length) {
      dom.hubSessionsList.innerHTML = '<p class="hub-hint">Completed stages will appear here for easy progress checks.</p>';
    } else {
      dom.hubSessionsList.innerHTML = profile.recentSessions.slice(0, 6).map((s) => {
        const wName = Words.WORLD_INFO[s.world]?.name || s.world;
        const label = s.missionTitle ? `${wName} (${s.missionTitle})` : `${wName} — ${Words.TIER_CONFIG[s.tier]?.label || s.tier}`;
        return `
          <div class="session-row">
            <strong>${escapeHtml(s.date)} • ${escapeHtml(label)}</strong>
            <span>${'★'.repeat(s.stars)}${'☆'.repeat(3 - s.stars)} • ${s.accuracy}% Acc • ${s.wpm} WPM</span>
          </div>
        `;
      }).join('');
    }
  }

  function buildPlainTextReport() {
    const p = Storage.getActiveProfile(store);
    const totalStars = Storage.getTotalStars(p);
    const skills = Object.entries(p.skillStats || {})
      .map(([name, st]) => {
        const tot = st.hits + st.misses;
        const acc = tot ? Math.round((st.hits / tot) * 100) : 100;
        return `- ${name}: ${acc}% accuracy`;
      })
      .join('\n') || '- Just getting started!';

    const troubleKeys = Object.entries(p.keyStats || {})
      .filter(([, st]) => st.hits + st.misses >= 3 && (st.hits / (st.hits + st.misses)) < 0.85)
      .map(([k]) => k.toUpperCase())
      .join(', ') || 'None — great accuracy!';

    return [
      `KeyQuest Arcade — Student Reading & Typing Progress Slip`,
      `Player: ${p.name} | Date: ${new Date().toLocaleDateString()}`,
      `Total Words Typed: ${p.totalWords} | Fastest Speed: ${p.bestWpm} WPM | Stars: ${totalStars}/12 | Tricky Words Mastered: ${p.masteredTrickyCount || 0}`,
      ``,
      `Science of Reading Skills Practiced:`,
      skills,
      ``,
      `Keys to Practice Next: ${troubleKeys}`
    ].join('\n');
  }

  function printProgressSlip() {
    const p = Storage.getActiveProfile(store);
    const totalStars = Storage.getTotalStars(p);
    const skillsHtml = Object.entries(p.skillStats || {}).map(([name, st]) => {
      const tot = st.hits + st.misses;
      const acc = tot ? Math.round((st.hits / tot) * 100) : 100;
      return `<li><strong>${escapeHtml(name)}</strong>: ${acc}% accuracy (${tot} keystrokes)</li>`;
    }).join('') || '<li>Play your first adventure to populate Reading Skills!</li>';

    dom.printableReport.innerHTML = `
      <h1>🏆 KeyQuest Arcade — Reading &amp; Typing Progress Slip</h1>
      <p><strong>Student:</strong> ${escapeHtml(p.name)} &nbsp;|&nbsp; <strong>Date:</strong> ${escapeHtml(new Date().toLocaleDateString())}</p>
      <p><strong>Words Typed:</strong> ${p.totalWords} &nbsp;|&nbsp; <strong>Best Speed:</strong> ${p.bestWpm} WPM &nbsp;|&nbsp; <strong>Stars:</strong> ${totalStars}/12 ★ &nbsp;|&nbsp; <strong>Tricky Words Mastered:</strong> ${p.masteredTrickyCount || 0}</p>
      <h2>Science of Reading Skills Practiced</h2>
      <ul>${skillsHtml}</ul>
      <h2>Recent Adventures</h2>
      <ul>${(p.recentSessions || []).slice(0, 5).map((s) =>
        `<li>${escapeHtml(s.date)} — ${escapeHtml(Words.WORLD_INFO[s.world]?.name || s.world)} (${escapeHtml(s.tier)}): ${s.accuracy}% accuracy, ${s.wpm} WPM, ${s.stars}/3 stars</li>`
      ).join('') || '<li>No stages completed yet.</li>'}</ul>
    `;
    window.print();
  }

  /* ========================================================================
     Trophy Cabinet Modal
     ======================================================================== */
  function openTrophyCabinet() {
    const profile = Storage.getActiveProfile(store);
    const totalStars = Storage.getTotalStars(profile);
    dom.trophySummary.innerHTML = `
      <div class="result-stat-box"><span class="result-stat-label">Total Stars</span><strong>${totalStars} / 12 ★</strong></div>
      <div class="result-stat-box"><span class="result-stat-label">Gems Bank</span><strong>${profile.gems} 💎</strong></div>
      <div class="result-stat-box"><span class="result-stat-label">Fastest Speed</span><strong>${profile.bestWpm} WPM</strong></div>
      <div class="result-stat-box"><span class="result-stat-label">Tricky Mastered</span><strong>${profile.masteredTrickyCount || 0} 🧠</strong></div>
    `;

    dom.trophyWorldsGrid.innerHTML = '';
    for (const wId of ['voxel', 'hop', 'quest', 'obby']) {
      const info = Words.WORLD_INFO[wId];
      const entry = profile.worlds[wId] || { bestScore: 0, stars: 0, tiersCleared: {} };
      const clearedTiers = Object.keys(entry.tiersCleared || {})
        .map((t) => Words.TIER_CONFIG[t]?.label || t)
        .join(', ');
      const div = document.createElement('div');
      div.className = 'trophy-world-item';
      div.innerHTML = `
        <h3>${info.name} — ${'★'.repeat(entry.stars)}${'☆'.repeat(3 - entry.stars)}</h3>
        <p>Best Score: <strong>${entry.bestScore.toLocaleString()}</strong></p>
        <p>Cleared: ${escapeHtml(clearedTiers || 'Not cleared yet')}</p>
      `;
      dom.trophyWorldsGrid.appendChild(div);
    }

    dom.trophyBadgesGrid.innerHTML = '';
    for (const b of Storage.BADGE_DEFS) {
      const unlocked = profile.badges.includes(b.id);
      const card = document.createElement('div');
      card.className = 'badge-card ' + (unlocked ? 'is-unlocked' : 'is-locked');
      card.innerHTML = `
        <span class="badge-emoji" aria-hidden="true">${b.emoji}</span>
        <span class="badge-name">${escapeHtml(b.name)}</span>
        <span class="badge-desc">${escapeHtml(b.desc)}</span>
      `;
      dom.trophyBadgesGrid.appendChild(card);
    }

    resetResetButton();
    dom.dialogTrophies.showModal();
  }

  function resetResetButton() {
    resetConfirmPending = false;
    if (resetConfirmTimer) window.clearTimeout(resetConfirmTimer);
    dom.btnResetProgress.textContent = 'Reset Active Profile';
  }

  /* ========================================================================
     Animation Loop
     ======================================================================== */
  function startLoop() {
    stopLoop();
    session.lastFrameMs = performance.now();

    function frame(now) {
      const dt = (now - session.lastFrameMs) / 1000;
      session.lastFrameMs = now;

      if (session.mode === 'playing') {
        if (session.typingStartMs) session.elapsedTypingMs += dt * 1000;
        if (session.waveTimeMax > 0) {
          session.waveTimeLeft -= dt;
          if (session.waveTimeLeft <= 0) {
            session.waveTimeLeft = session.waveTimeMax;
            loseHeart();
            if (session.mode === 'playing') showComboToast('⏰ Time up! Keep going!');
          }
        }
        syncCanvasStageMeta();
        Worlds.update(dt);
        Worlds.renderActive(dom.gameCanvas);
      } else if (session.mode === 'finished') {
        Worlds.update(dt);
        Worlds.renderActive(dom.gameCanvas);
      }

      session.rafId = window.requestAnimationFrame(frame);
    }

    session.rafId = window.requestAnimationFrame(frame);
  }

  function stopLoop() {
    if (session.rafId !== null) {
      window.cancelAnimationFrame(session.rafId);
      session.rafId = null;
    }
  }

  /* ========================================================================
     Event Binding
     ======================================================================== */
  function bindEvents() {
    dom.brandHomeBtn.addEventListener('click', () => {
      if (session.mode === 'playing' || session.mode === 'paused') {
        if (dom.dialogPause.open) dom.dialogPause.close();
        returnToLobby();
      }
    });

    // Profile switching & editing
    dom.profileSelect.addEventListener('change', () => {
      const p = Storage.switchProfile(store, dom.profileSelect.value);
      selectedTier = p.preferredTier || 'explorer';
      selectTier(selectedTier);
      refreshLobbyUI();
      renderAllWorldPreviews();
    });

    dom.playerNameInput.addEventListener('input', () => {
      const p = Storage.getActiveProfile(store);
      p.name = dom.playerNameInput.value.trim() || 'Super Typist';
      Storage.save(store);
      const selectedOpt = dom.profileSelect.options[dom.profileSelect.selectedIndex];
      if (selectedOpt) {
        selectedOpt.textContent = `${p.name} (${Words.TIER_CONFIG[p.preferredTier]?.label || 'Explorer'})`;
      }
    });

    dom.btnQuickProfiles.addEventListener('click', () => openParentHub('insights'));

    // Reading Support & Audio Toggles
    dom.btnDyslexiaToggle.addEventListener('click', () => {
      store.settings.dyslexiaMode = !store.settings.dyslexiaMode;
      Storage.save(store);
      applySettingsToUI();
    });

    dom.btnZenToggle.addEventListener('click', () => {
      store.settings.zenNoTimer = !store.settings.zenNoTimer;
      Storage.save(store);
      applySettingsToUI();
    });

    dom.btnVoiceToggle.addEventListener('click', () => {
      store.settings.quietClassroom = false;
      store.settings.voiceEnabled = !store.settings.voiceEnabled;
      Storage.save(store);
      applySettingsToUI();
      if (store.settings.voiceEnabled) Audio.speak('Read aloud voice is on!', true);
    });

    dom.btnSfxToggle.addEventListener('click', () => {
      Audio.ensureContext();
      store.settings.quietClassroom = false;
      store.settings.sfxEnabled = !store.settings.sfxEnabled;
      Storage.save(store);
      applySettingsToUI();
      if (store.settings.sfxEnabled) Audio.playKeyHit(3);
    });

    dom.btnMusicToggle.addEventListener('click', () => {
      Audio.ensureContext();
      store.settings.quietClassroom = false;
      store.settings.musicEnabled = !store.settings.musicEnabled;
      Storage.save(store);
      applySettingsToUI();
    });

    dom.btnQuietClassroom.addEventListener('click', () => {
      store.settings.quietClassroom = !store.settings.quietClassroom;
      Storage.save(store);
      applySettingsToUI();
      announce(store.settings.quietClassroom ? 'Quiet classroom mode on. All sound muted.' : 'Sound controls restored.');
    });

    // Clear Custom Mission
    dom.btnClearMission.addEventListener('click', () => {
      activeCustomMission = null;
      try {
        window.history.replaceState({}, '', window.location.pathname);
      } catch (_err) {}
      refreshLobbyUI();
    });

    // Lobby selectors
    dom.tierCards.forEach((card) => {
      card.addEventListener('click', () => selectTier(card.dataset.tier));
    });

    dom.worldButtons.forEach((btn) => {
      btn.addEventListener('click', () => selectWorld(btn.dataset.world));
      btn.addEventListener('dblclick', () => {
        selectWorld(btn.dataset.world);
        startStage();
      });
    });

    dom.btnStartGame.addEventListener('click', startStage);

    // Header modals
    dom.btnGearShop.addEventListener('click', () => {
      if (session.mode === 'playing') pauseGame();
      openGearShop();
    });

    dom.btnTrophies.addEventListener('click', () => {
      if (session.mode === 'playing') pauseGame();
      openTrophyCabinet();
    });

    dom.btnParentHub.addEventListener('click', () => openParentHub('insights'));

    dom.btnHowToPlay.addEventListener('click', () => {
      if (session.mode === 'playing') pauseGame();
      dom.dialogHelp.showModal();
    });

    // Gameplay HUD & Prompt actions
    dom.btnPause.addEventListener('click', pauseGame);
    dom.btnToggleKb.addEventListener('click', () => {
      session.showKeyboard = !session.showKeyboard;
      applyKeyboardVisibility();
    });

    dom.btnHearWord.addEventListener('click', () => {
      const wave = session.deck[session.waveIndex];
      if (wave) Audio.speak(wave.speak || wave.text, true);
    });

    dom.btnPeekWord.addEventListener('click', () => revealRecallWave(true));

    // Pause dialog
    dom.btnResumeGame.addEventListener('click', resumeGame);
    dom.btnPauseDyslexia.addEventListener('click', () => {
      store.settings.dyslexiaMode = !store.settings.dyslexiaMode;
      Storage.save(store);
      applySettingsToUI();
    });
    dom.btnRestartGame.addEventListener('click', () => {
      dom.dialogPause.close();
      startStage();
    });
    dom.btnQuitLobby.addEventListener('click', () => {
      dom.dialogPause.close();
      returnToLobby();
    });
    dom.dialogPause.addEventListener('close', () => {
      dom.dialogPause.returnValue = '';
      if (session.mode === 'paused') resumeGame();
    });

    // Result dialog
    dom.btnPlayAgain.addEventListener('click', () => {
      dom.dialogResult.close();
      startStage();
    });
    dom.btnNextWorld.addEventListener('click', () => {
      dom.dialogResult.close();
      selectWorld(Words.WORLD_INFO[selectedWorld].nextWorld);
      startStage();
    });
    dom.btnResultShop.addEventListener('click', () => {
      dom.dialogResult.close();
      returnToLobby();
      openGearShop();
    });
    dom.btnResultLobby.addEventListener('click', () => {
      dom.dialogResult.close();
      returnToLobby();
    });
    dom.dialogResult.addEventListener('close', () => {
      dom.dialogResult.returnValue = '';
    });

    // Parent & Teacher Hub tabs & actions
    dom.hubTabs.forEach((btn) => {
      btn.addEventListener('click', () => switchHubTab(btn.dataset.hubTab));
    });

    dom.formAddProfile.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = dom.newProfileName.value.trim();
      if (!name) return;
      const tier = dom.newProfileTier.value;
      Storage.addProfile(store, name, tier);
      dom.newProfileName.value = '';
      selectedTier = tier;
      selectTier(selectedTier);
      refreshLobbyUI();
      renderAllWorldPreviews();
      renderHubInsights();
    });

    dom.btnCopyReport.addEventListener('click', () => {
      const text = buildPlainTextReport();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          dom.btnCopyReport.textContent = '✅ Copied!';
          window.setTimeout(() => { dom.btnCopyReport.textContent = '📋 Copy Report'; }, 1800);
        }).catch(() => {});
      }
    });

    dom.btnPrintReport.addEventListener('click', printProgressSlip);

    // Teacher Preset Packs & Custom Mission Link Generator
    dom.presetButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = Words.TEACHER_PRESETS[btn.dataset.preset];
        if (!preset) return;
        dom.missionTitleInput.value = preset.title;
        dom.missionTierSelect.value = preset.tier;
        dom.missionWordsInput.value = preset.items.join('\n');
        dom.generatedLinkBox.hidden = true;
      });
    });

    function readBuilderMission() {
      const items = Words.parseCustomLines(dom.missionWordsInput.value);
      if (!items.length) return null;
      return {
        title: dom.missionTitleInput.value.trim() || 'Custom Spelling Quest',
        tier: dom.missionTierSelect.value || 'adventurer',
        skill: 'Custom Mission',
        items
      };
    }

    dom.btnGenerateLink.addEventListener('click', () => {
      const mission = readBuilderMission();
      if (!mission) {
        dom.missionWordsInput.focus();
        return;
      }
      const url = Words.encodeMissionUrl(mission);
      dom.generatedLinkInput.value = url;
      dom.generatedLinkBox.hidden = false;
      dom.generatedLinkInput.select();
    });

    dom.btnCopyMissionLink.addEventListener('click', () => {
      const val = dom.generatedLinkInput.value;
      if (val && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(() => {
          dom.btnCopyMissionLink.textContent = '✅ Copied!';
          window.setTimeout(() => { dom.btnCopyMissionLink.textContent = '📋 Copy Link'; }, 1800);
        }).catch(() => {});
      }
    });

    dom.btnLaunchCustom.addEventListener('click', () => {
      const mission = readBuilderMission();
      if (!mission) {
        dom.missionWordsInput.focus();
        return;
      }
      activeCustomMission = mission;
      selectedTier = mission.tier;
      selectTier(selectedTier);
      dom.dialogHub.close();
      refreshLobbyUI();
      startStage();
    });

    // Trophy Reset
    dom.btnResetProgress.addEventListener('click', () => {
      if (!resetConfirmPending) {
        resetConfirmPending = true;
        dom.btnResetProgress.textContent = 'Click Again to Confirm Reset';
        resetConfirmTimer = window.setTimeout(resetResetButton, 4000);
      } else {
        Storage.resetActiveProfile(store);
        refreshLobbyUI();
        renderAllWorldPreviews();
        openTrophyCabinet();
      }
    });

    // Clear returnValue on native dialog closes
    [dom.dialogShop, dom.dialogHub, dom.dialogTrophies, dom.dialogHelp].forEach((d) => {
      d.addEventListener('close', () => { d.returnValue = ''; });
    });

    // Global keyboard handler
    window.addEventListener('keydown', (e) => {
      if (
        dom.dialogPause.open ||
        dom.dialogResult.open ||
        dom.dialogShop.open ||
        dom.dialogHub.open ||
        dom.dialogTrophies.open ||
        dom.dialogHelp.open
      ) {
        return;
      }

      if (session.mode === 'lobby') {
        const tag = document.activeElement ? document.activeElement.tagName : '';
        if (e.key === 'Enter' && !['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(tag)) {
          startStage();
        }
        return;
      }

      if (session.mode !== 'playing') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        pauseGame();
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1) return;

      if (e.key === ' ') e.preventDefault();

      handleTypedChar(e.key, false);
    });
  }

  init();
})(window.KeyQuest);
