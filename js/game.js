/* ==========================================================================
   KeyQuest Arcade — Main Game Controller & Typing Engine
   ========================================================================== */
window.KeyQuest = window.KeyQuest || {};

(function (KQ) {
  const { Storage, Words, Audio, Keyboard, Worlds } = KQ;

  const dom = {
    body: document.body,
    announcer: document.getElementById('sr-announcer'),
    brandHomeBtn: document.getElementById('brand-home-btn'),
    headerStarCount: document.getElementById('header-star-count'),
    btnTrophies: document.getElementById('btn-trophies'),
    btnHowToPlay: document.getElementById('btn-how-to-play'),
    btnSfxToggle: document.getElementById('btn-sfx-toggle'),
    btnMusicToggle: document.getElementById('btn-music-toggle'),

    // Lobby
    viewLobby: document.getElementById('view-lobby'),
    playerNameInput: document.getElementById('player-name-input'),
    playerStatsMini: document.getElementById('player-stats-mini'),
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
    promptCue: document.getElementById('prompt-cue'),
    fingerHint: document.getElementById('finger-hint'),
    fingerHintKey: document.getElementById('finger-hint-key'),
    fingerHintFinger: document.getElementById('finger-hint-finger'),
    wordDisplay: document.getElementById('word-display'),
    stageProgressFill: document.getElementById('stage-progress-fill'),

    keyboardSection: document.getElementById('keyboard-section'),
    visualKeyboard: document.getElementById('visual-keyboard'),

    // Dialogs
    dialogPause: document.getElementById('dialog-pause'),
    btnResumeGame: document.getElementById('btn-resume-game'),
    btnRestartGame: document.getElementById('btn-restart-game'),
    btnQuitLobby: document.getElementById('btn-quit-lobby'),

    dialogResult: document.getElementById('dialog-result'),
    resultStars: document.getElementById('result-stars'),
    resultTitle: document.getElementById('result-title'),
    resultSubtitle: document.getElementById('result-subtitle'),
    resScore: document.getElementById('res-score'),
    resWpm: document.getElementById('res-wpm'),
    resAcc: document.getElementById('res-acc'),
    resStreak: document.getElementById('res-streak'),
    resNewBadges: document.getElementById('res-new-badges'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnNextWorld: document.getElementById('btn-next-world'),
    btnResultLobby: document.getElementById('btn-result-lobby'),

    dialogTrophies: document.getElementById('dialog-trophies'),
    trophySummary: document.getElementById('trophy-summary'),
    trophyWorldsGrid: document.getElementById('trophy-worlds-grid'),
    trophyBadgesGrid: document.getElementById('trophy-badges-grid'),
    btnResetProgress: document.getElementById('btn-reset-progress'),

    dialogHelp: document.getElementById('dialog-help')
  };

  let saveData = Storage.load();
  let selectedWorld = 'voxel';
  let selectedTier = 'explorer';
  let resetConfirmPending = false;
  let resetConfirmTimer = null;

  const session = {
    mode: 'lobby', // lobby | playing | paused | finished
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
    typingStartMs: 0,
    elapsedTypingMs: 0,
    waveTimeLeft: 0,
    waveTimeMax: 0,
    showKeyboard: true,
    rafId: null,
    lastFrameMs: 0,
    toastTimer: null
  };

  /* ========================================================================
     Initialization & Polyfills / Fallbacks
     ======================================================================== */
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

    // Apply saved preferences
    dom.playerNameInput.value = saveData.playerName || 'Super Typist';
    Audio.setSfxEnabled(saveData.sfxEnabled);
    Audio.setMusicEnabled(saveData.musicEnabled, false);
    updateAudioButtons();
    refreshLobbyUI();
    renderAllWorldPreviews();
    selectWorld(selectedWorld);
    selectTier(selectedTier);

    bindEvents();
  }

  function renderAllWorldPreviews() {
    document.querySelectorAll('.world-preview-canvas').forEach((canvas) => {
      const worldId = canvas.dataset.preview;
      if (worldId) Worlds.renderPreview(canvas, worldId);
    });
  }

  /* ========================================================================
     Lobby UI & Selection
     ======================================================================== */
  function refreshLobbyUI() {
    const totalStars = Storage.getTotalStars(saveData);
    dom.headerStarCount.textContent = `${totalStars} ★`;
    dom.playerStatsMini.textContent = `${saveData.totalWords} words typed • Best: ${saveData.bestWpm} WPM`;

    for (const wId of ['voxel', 'hop', 'quest', 'obby']) {
      const entry = saveData.worlds[wId] || { bestScore: 0, stars: 0 };
      const starEl = document.querySelector(`[data-world-stars="${wId}"]`);
      const bestEl = document.querySelector(`[data-world-best="${wId}"]`);
      if (starEl) {
        starEl.textContent = '★'.repeat(entry.stars) + '☆'.repeat(3 - entry.stars);
      }
      if (bestEl) {
        bestEl.textContent = `Best: ${entry.bestScore.toLocaleString()}`;
      }
    }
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
    dom.startGameLabel.textContent = `Start ${wName} (${tLabel})`;
  }

  function updateAudioButtons() {
    dom.btnSfxToggle.setAttribute('aria-pressed', String(saveData.sfxEnabled));
    dom.btnSfxToggle.setAttribute('aria-label', saveData.sfxEnabled ? 'Sound effects on' : 'Sound effects muted');
    dom.btnSfxToggle.querySelector('.sfx-icon').textContent = saveData.sfxEnabled ? '🔊' : '🔇';

    dom.btnMusicToggle.setAttribute('aria-pressed', String(saveData.musicEnabled));
    dom.btnMusicToggle.setAttribute('aria-label', saveData.musicEnabled ? 'Background music on' : 'Background music muted');
    dom.btnMusicToggle.querySelector('.music-icon').textContent = saveData.musicEnabled ? '🎵' : '🔕';
  }

  /* ========================================================================
     Gameplay Lifecycle
     ======================================================================== */
  function startStage() {
    Audio.ensureContext();
    const tierCfg = Words.TIER_CONFIG[selectedTier];
    const worldInfo = Words.WORLD_INFO[selectedWorld];

    session.mode = 'playing';
    session.deck = Words.buildDeck(selectedWorld, selectedTier);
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
    session.typingStartMs = 0;
    session.elapsedTypingMs = 0;
    session.showKeyboard = tierCfg.defaultShowKeyboard;

    dom.viewLobby.hidden = true;
    dom.viewGame.hidden = false;
    document.title = `${worldInfo.name} — KeyQuest Arcade`;

    dom.hudWorldName.textContent = worldInfo.name;
    dom.hudTierBadge.textContent = tierCfg.label;
    applyKeyboardVisibility();

    Worlds.reset(selectedWorld);
    loadCurrentWave();
    updateHud();
    Audio.startMusic(selectedWorld);
    announce(`Starting ${worldInfo.name} on ${tierCfg.label} mode.`);

    startLoop();
  }

  function returnToLobby() {
    stopLoop();
    Audio.stopMusic();
    session.mode = 'lobby';
    dom.viewGame.hidden = true;
    dom.viewLobby.hidden = false;
    document.title = 'KeyQuest Arcade | Kids Typing Adventure';
    refreshLobbyUI();
  }

  function pauseGame() {
    if (session.mode !== 'playing') return;
    session.mode = 'paused';
    Audio.stopMusic();
    if (!dom.dialogPause.open) {
      dom.dialogPause.showModal();
    }
  }

  function resumeGame() {
    if (session.mode !== 'paused') return;
    if (dom.dialogPause.open) dom.dialogPause.close();
    session.mode = 'playing';
    session.lastFrameMs = performance.now();
    if (saveData.musicEnabled) Audio.startMusic(selectedWorld);
  }

  function applyKeyboardVisibility() {
    dom.keyboardSection.hidden = !session.showKeyboard;
    dom.btnToggleKb.setAttribute('aria-pressed', String(session.showKeyboard));
  }

  /* ========================================================================
     Wave & Word Rendering
     ======================================================================== */
  function loadCurrentWave() {
    const wave = session.deck[session.waveIndex];
    const tierCfg = Words.TIER_CONFIG[selectedTier];
    const worldInfo = Words.WORLD_INFO[selectedWorld];
    if (!wave) return;

    session.charIndex = 0;
    session.wordMistakes = 0;
    session.waveTimeMax = tierCfg.timeLimitPerWave;
    session.waveTimeLeft = tierCfg.timeLimitPerWave;

    dom.promptCue.textContent = wave.cue;
    dom.bossBanner.hidden = !wave.isBoss;
    if (wave.isBoss) {
      dom.bossBannerText.textContent = `BOSS: ${worldInfo.bossName.toUpperCase()}!`;
      announce(`Boss battle! ${worldInfo.bossName} appeared.`);
    }

    const totalWaves = session.deck.length;
    dom.hudStageText.textContent = wave.isBoss
      ? `BOSS (${session.waveIndex + 1}/${totalWaves})`
      : `Wave ${session.waveIndex + 1} / ${totalWaves}`;

    const pct = Math.round((session.waveIndex / totalWaves) * 100);
    dom.stageProgressFill.style.width = `${pct}%`;

    renderWordTiles(wave.text);
    updateNextKeyHint();
    syncCanvasStageMeta();
  }

  function renderWordTiles(text) {
    dom.wordDisplay.innerHTML = '';
    dom.wordDisplay.classList.toggle('is-sentence', text.length > 14);

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const span = document.createElement('span');
      span.className = 'char-tile';
      if (ch === ' ') {
        span.classList.add('is-space');
        span.textContent = '␣';
      } else {
        span.textContent = ch;
      }
      if (i < session.charIndex) span.classList.add('is-done');
      else if (i === session.charIndex) span.classList.add('is-current');
      dom.wordDisplay.appendChild(span);
    }
  }

  function updateNextKeyHint() {
    const wave = session.deck[session.waveIndex];
    if (!wave) return;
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
    const tierCfg = Words.TIER_CONFIG[selectedTier];
    const bossTotal = totalWaves - (tierCfg.bossWaveStart - 1);
    const bossRemaining = Math.max(0, totalWaves - session.waveIndex);

    Worlds.setStageMeta({
      isBoss: Boolean(wave && wave.isBoss),
      bossHpRatio: bossTotal > 0 ? bossRemaining / bossTotal : 1,
      waveProgress: session.waveIndex / Math.max(1, totalWaves),
      isTimed: session.waveTimeMax > 0,
      waveTimerRatio: session.waveTimeMax > 0 ? session.waveTimeLeft / session.waveTimeMax : 1
    });
  }

  /* ========================================================================
     Typing Input Engine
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

    // Forgiving lowercase match for Explorer (5-7) & Adventurer (8-10), or virtual key taps
    const isExactMatch = rawKey === expected;
    const isCaseForgiven =
      (selectedTier !== 'hero' || fromVirtualKeyboard) &&
      rawKey.toLowerCase() === expected.toLowerCase();

    if (isExactMatch || isCaseForgiven) {
      onCorrectChar(wave, expected);
    } else {
      onMistype(rawKey);
    }
  }

  function onCorrectChar(wave, expectedChar) {
    const tierCfg = Words.TIER_CONFIG[selectedTier];
    session.correctChars++;
    session.streak++;
    if (session.streak > session.bestStreak) {
      session.bestStreak = session.streak;
    }

    const multiplier = session.streak >= 20 ? 3 : session.streak >= 10 ? 2 : 1;
    session.score += tierCfg.pointsPerChar * multiplier;

    Keyboard.flashKey(expectedChar, true);
    Audio.playKeyHit(session.streak);

    // Update tile styles in place
    const tiles = dom.wordDisplay.children;
    if (tiles[session.charIndex]) {
      tiles[session.charIndex].classList.remove('is-current', 'is-wrong');
      tiles[session.charIndex].classList.add('is-done');
    }

    session.charIndex++;

    // Milestone combo callouts
    if (session.streak === 10) showComboToast('🔥 10x STREAK! (2x Points)');
    else if (session.streak === 20) showComboToast('⚡ 20x UNSTOPPABLE! (3x Points)');
    else if (session.streak === 35) showComboToast('🌟 TYPING LEGEND!');

    const wordRatio = session.charIndex / wave.text.length;
    Worlds.triggerLetterHit(wordRatio);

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

  function onMistype(rawKey) {
    const tierCfg = Words.TIER_CONFIG[selectedTier];
    session.streak = 0;
    session.wordMistakes++;

    Keyboard.flashKey(rawKey, false);
    Audio.playMistype();
    Worlds.triggerMistype();

    // Gentle visual feedback on current tile & prompt panel
    const currentTile = dom.wordDisplay.children[session.charIndex];
    if (currentTile) {
      currentTile.classList.add('is-wrong');
      window.setTimeout(() => currentTile.classList.remove('is-wrong'), 240);
    }
    dom.promptPanel.classList.add('is-error', 'is-shake');
    window.setTimeout(() => {
      dom.promptPanel.classList.remove('is-error', 'is-shake');
    }, 280);

    // Only Adventurer & Hero lose a heart after repeated mistypes on one word
    if (tierCfg.mistakesPerHeart && session.wordMistakes >= tierCfg.mistakesPerHeart) {
      session.wordMistakes = 0;
      loseHeart();
    }

    updateHud();
  }

  function onWaveComplete(wave) {
    const tierCfg = Words.TIER_CONFIG[selectedTier];
    session.wordsCompleted++;
    const bonus = wave.isBoss ? tierCfg.wordBonus * 2 : tierCfg.wordBonus;
    session.score += bonus;

    if (wave.isBoss) {
      Audio.playBossHit();
    } else {
      Audio.playWordComplete(selectedWorld);
    }
    Worlds.triggerWordComplete(bonus, wave.isBoss);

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
    }, 1800);
  }

  /* ========================================================================
     HUD & Metrics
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

  /* ========================================================================
     Stage Completion & Results Modal
     ======================================================================== */
  function finishStage(victory) {
    session.mode = 'finished';
    Audio.stopMusic();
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

    const newBadges = Storage.recordRoundResult(saveData, {
      world: selectedWorld,
      tier: selectedTier,
      victory,
      score: session.score,
      stars,
      wpm,
      accuracy: acc,
      bestStreak: session.bestStreak,
      wordsCompleted: session.wordsCompleted
    });

    refreshLobbyUI();

    const playerName = (saveData.playerName || 'Hero').trim() || 'Hero';
    const worldInfo = Words.WORLD_INFO[selectedWorld];

    dom.resultStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    dom.resultTitle.textContent = victory ? `${worldInfo.name} Cleared!` : 'Nice Try, Adventurer!';
    dom.resultSubtitle.textContent = victory
      ? `Way to go, ${playerName}! You conquered ${worldInfo.name} and beat ${worldInfo.bossName}!`
      : `Great effort, ${playerName}! You completed ${session.wordsCompleted} waves — jump back in!`;

    dom.resScore.textContent = session.score.toLocaleString();
    dom.resWpm.textContent = `${wpm} WPM`;
    dom.resAcc.textContent = `${acc}%`;
    dom.resStreak.textContent = String(session.bestStreak);

    if (newBadges.length > 0) {
      dom.resNewBadges.hidden = false;
      dom.resNewBadges.textContent = `🎉 New Badge${newBadges.length > 1 ? 's' : ''}: ` +
        newBadges.map((b) => `${b.emoji} ${b.name}`).join(' • ');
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
     Trophy Cabinet Modal
     ======================================================================== */
  function openTrophyCabinet() {
    const totalStars = Storage.getTotalStars(saveData);
    dom.trophySummary.innerHTML = `
      <div class="result-stat-box"><span class="result-stat-label">Total Stars</span><strong>${totalStars} / 12 ★</strong></div>
      <div class="result-stat-box"><span class="result-stat-label">Words Typed</span><strong>${saveData.totalWords}</strong></div>
      <div class="result-stat-box"><span class="result-stat-label">Fastest Speed</span><strong>${saveData.bestWpm} WPM</strong></div>
      <div class="result-stat-box"><span class="result-stat-label">Badges</span><strong>${saveData.badges.length} / ${Storage.BADGE_DEFS.length}</strong></div>
    `;

    dom.trophyWorldsGrid.innerHTML = '';
    for (const wId of ['voxel', 'hop', 'quest', 'obby']) {
      const info = Words.WORLD_INFO[wId];
      const entry = saveData.worlds[wId] || { bestScore: 0, stars: 0, tiersCleared: {} };
      const clearedTiers = Object.keys(entry.tiersCleared || {})
        .map((t) => Words.TIER_CONFIG[t]?.label || t)
        .join(', ');
      const div = document.createElement('div');
      div.className = 'trophy-world-item';
      div.innerHTML = `
        <h3>${info.name} — ${'★'.repeat(entry.stars)}${'☆'.repeat(3 - entry.stars)}</h3>
        <p>Best Score: <strong>${entry.bestScore.toLocaleString()}</strong></p>
        <p>Cleared: ${clearedTiers || 'Not cleared yet'}</p>
      `;
      dom.trophyWorldsGrid.appendChild(div);
    }

    dom.trophyBadgesGrid.innerHTML = '';
    for (const b of Storage.BADGE_DEFS) {
      const unlocked = saveData.badges.includes(b.id);
      const card = document.createElement('div');
      card.className = 'badge-card ' + (unlocked ? 'is-unlocked' : 'is-locked');
      card.innerHTML = `
        <span class="badge-emoji" aria-hidden="true">${b.emoji}</span>
        <span class="badge-name">${b.name}</span>
        <span class="badge-desc">${b.desc}</span>
      `;
      dom.trophyBadgesGrid.appendChild(card);
    }

    resetResetButton();
    dom.dialogTrophies.showModal();
  }

  function resetResetButton() {
    resetConfirmPending = false;
    if (resetConfirmTimer) window.clearTimeout(resetConfirmTimer);
    dom.btnResetProgress.textContent = 'Reset Saved Progress';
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
        if (session.typingStartMs) {
          session.elapsedTypingMs += dt * 1000;
        }
        if (session.waveTimeMax > 0) {
          session.waveTimeLeft -= dt;
          if (session.waveTimeLeft <= 0) {
            session.waveTimeLeft = session.waveTimeMax;
            loseHeart();
            if (session.mode === 'playing') {
              showComboToast('⏰ Time up! Keep going!');
            }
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
    // Header & Lobby controls
    dom.brandHomeBtn.addEventListener('click', () => {
      if (session.mode === 'playing' || session.mode === 'paused') {
        if (dom.dialogPause.open) dom.dialogPause.close();
        returnToLobby();
      }
    });

    dom.playerNameInput.addEventListener('input', () => {
      saveData.playerName = dom.playerNameInput.value.trim() || 'Super Typist';
      Storage.save(saveData);
    });

    dom.tierCards.forEach((card) => {
      card.addEventListener('click', () => {
        selectTier(card.dataset.tier);
      });
    });

    dom.worldButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectWorld(btn.dataset.world);
      });
      btn.addEventListener('dblclick', () => {
        selectWorld(btn.dataset.world);
        startStage();
      });
    });

    dom.btnStartGame.addEventListener('click', startStage);

    dom.btnTrophies.addEventListener('click', () => {
      if (session.mode === 'playing') pauseGame();
      openTrophyCabinet();
    });

    dom.btnHowToPlay.addEventListener('click', () => {
      if (session.mode === 'playing') pauseGame();
      dom.dialogHelp.showModal();
    });

    dom.btnSfxToggle.addEventListener('click', () => {
      Audio.ensureContext();
      saveData.sfxEnabled = !saveData.sfxEnabled;
      Audio.setSfxEnabled(saveData.sfxEnabled);
      Storage.save(saveData);
      updateAudioButtons();
      if (saveData.sfxEnabled) Audio.playKeyHit(3);
    });

    dom.btnMusicToggle.addEventListener('click', () => {
      Audio.ensureContext();
      saveData.musicEnabled = !saveData.musicEnabled;
      Audio.setMusicEnabled(saveData.musicEnabled, session.mode === 'playing');
      Storage.save(saveData);
      updateAudioButtons();
    });

    // Gameplay HUD controls
    dom.btnPause.addEventListener('click', pauseGame);
    dom.btnToggleKb.addEventListener('click', () => {
      session.showKeyboard = !session.showKeyboard;
      applyKeyboardVisibility();
    });

    // Pause dialog controls
    dom.btnResumeGame.addEventListener('click', resumeGame);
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

    // Result dialog controls
    dom.btnPlayAgain.addEventListener('click', () => {
      dom.dialogResult.close();
      startStage();
    });
    dom.btnNextWorld.addEventListener('click', () => {
      dom.dialogResult.close();
      selectWorld(Words.WORLD_INFO[selectedWorld].nextWorld);
      startStage();
    });
    dom.btnResultLobby.addEventListener('click', () => {
      dom.dialogResult.close();
      returnToLobby();
    });
    dom.dialogResult.addEventListener('close', () => {
      dom.dialogResult.returnValue = '';
    });

    // Trophy reset (safe 2-click confirm)
    dom.btnResetProgress.addEventListener('click', () => {
      if (!resetConfirmPending) {
        resetConfirmPending = true;
        dom.btnResetProgress.textContent = 'Click Again to Confirm Reset';
        resetConfirmTimer = window.setTimeout(resetResetButton, 4000);
      } else {
        saveData = Storage.reset();
        dom.playerNameInput.value = saveData.playerName;
        Audio.setSfxEnabled(saveData.sfxEnabled);
        Audio.setMusicEnabled(saveData.musicEnabled, false);
        updateAudioButtons();
        refreshLobbyUI();
        openTrophyCabinet();
      }
    });

    // Global keyboard listener for typing & shortcuts
    window.addEventListener('keydown', (e) => {
      if (dom.dialogPause.open || dom.dialogResult.open || dom.dialogTrophies.open || dom.dialogHelp.open) {
        return;
      }

      if (session.mode === 'lobby') {
        if (e.key === 'Enter' && document.activeElement !== dom.playerNameInput && document.activeElement.tagName !== 'BUTTON') {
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

      // Ignore modifier-only keys & browser shortcuts
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1) return;

      if (e.key === ' ') {
        e.preventDefault();
      }

      handleTypedChar(e.key, false);
    });
  }

  init();
})(window.KeyQuest);
