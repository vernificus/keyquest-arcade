/* ==========================================================================
   KeyQuest Arcade — 4-World Animated Canvas 2D Engine + Custom Gear & Pets
   Worlds: Voxel Mine, Super Hop, Pixel Quest, Blox Obby
   ========================================================================== */
window.KeyQuest = window.KeyQuest || {};

(function (KQ) {
  const W = 960;
  const H = 300;
  const GROUND_Y = 236;

  const state = {
    world: 'voxel',
    time: 0,
    scroll: 0,
    heroAction: 'idle', // idle | attack | jump | hurt | victory
    heroActionTimer: 0,
    heroJumpY: 0,
    targetProgress: 0,
    targetHitFlash: 0,
    isBoss: false,
    isRecall: false,
    bossHpRatio: 1,
    waveProgress: 0,
    waveTimerRatio: 1,
    isTimed: false,
    equipped: { hat: 'hat_none', back: 'back_none', pet: 'pet_none' },
    particles: [],
    popups: [],
    projectiles: []
  };

  function reset(worldId, equipped) {
    state.world = worldId || 'voxel';
    state.time = 0;
    state.scroll = 0;
    state.heroAction = 'idle';
    state.heroActionTimer = 0;
    state.heroJumpY = 0;
    state.targetProgress = 0;
    state.targetHitFlash = 0;
    state.isBoss = false;
    state.isRecall = false;
    state.bossHpRatio = 1;
    state.waveProgress = 0;
    state.waveTimerRatio = 1;
    state.isTimed = false;
    state.equipped = Object.assign({ hat: 'hat_none', back: 'back_none', pet: 'pet_none' }, equipped || {});
    state.particles = [];
    state.popups = [];
    state.projectiles = [];
  }

  function setEquipped(equipped) {
    state.equipped = Object.assign({ hat: 'hat_none', back: 'back_none', pet: 'pet_none' }, equipped || {});
  }

  function spawnParticles(x, y, colors, count, shape) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 4.8;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        life: 1,
        decay: 0.02 + Math.random() * 0.02,
        shape: shape || 'square'
      });
    }
  }

  function spawnPopup(x, y, text, color) {
    state.popups.push({
      x,
      y,
      text,
      color: color || '#facc15',
      life: 1
    });
  }

  function triggerLetterHit(progressRatio) {
    state.targetProgress = progressRatio;
    state.heroAction = 'attack';
    state.heroActionTimer = 0.28;
    state.targetHitFlash = 0.16;

    const palette =
      state.world === 'voxel' ? ['#38bdf8', '#4ade80', '#cbd5e1'] :
      state.world === 'hop' ? ['#facc15', '#fb7185', '#fff'] :
      state.world === 'quest' ? ['#34d399', '#38bdf8', '#fde047'] :
      ['#38bdf8', '#e879f9', '#facc15'];

    spawnParticles(640, GROUND_Y - 56, palette, 6, state.world === 'hop' ? 'circle' : 'square');

    if (state.world === 'quest' || state.world === 'obby' || state.isRecall) {
      state.projectiles.push({
        x: 245,
        y: GROUND_Y - 54,
        targetX: 635,
        color: state.isRecall ? '#facc15' : (state.world === 'quest' ? '#38bdf8' : '#e879f9'),
        life: 1
      });
    }
  }

  function triggerWordComplete(points, isBossWave, customLabel) {
    state.heroAction = 'jump';
    state.heroActionTimer = 0.55;
    state.targetProgress = 0;

    const burstColors =
      state.world === 'voxel' ? ['#38bdf8', '#22d3ee', '#4ade80', '#facc15'] :
      state.world === 'hop' ? ['#facc15', '#fbbf24', '#fb7185', '#ffffff'] :
      state.world === 'quest' ? ['#34d399', '#fbbf24', '#60a5fa', '#f472b6'] :
      ['#38bdf8', '#e879f9', '#4ade80', '#facc15'];

    spawnParticles(640, GROUND_Y - 64, burstColors, isBossWave ? 30 : 16, state.world === 'hop' ? 'circle' : 'square');

    const defaultLabel =
      state.world === 'voxel' ? `+${points} 💎` :
      state.world === 'hop' ? `+${points} 🪙` :
      state.world === 'quest' ? `+${points} ✨` :
      `+${points} ⚡`;
    spawnPopup(635, GROUND_Y - 96, customLabel || (isBossWave ? `BOSS HIT! ${defaultLabel}` : defaultLabel), '#fef08a');
  }

  function triggerMistype() {
    state.heroAction = 'hurt';
    state.heroActionTimer = 0.25;
  }

  function triggerVictory() {
    state.heroAction = 'victory';
    state.heroActionTimer = 99;
    spawnParticles(W * 0.5, 110, ['#facc15', '#4ade80', '#38bdf8', '#f472b6', '#ffffff'], 44, 'square');
  }

  function setStageMeta(meta) {
    state.isBoss = Boolean(meta.isBoss);
    state.isRecall = Boolean(meta.isRecall);
    state.bossHpRatio = typeof meta.bossHpRatio === 'number' ? meta.bossHpRatio : 1;
    state.waveProgress = typeof meta.waveProgress === 'number' ? meta.waveProgress : 0;
    state.waveTimerRatio = typeof meta.waveTimerRatio === 'number' ? meta.waveTimerRatio : 1;
    state.isTimed = Boolean(meta.isTimed);
  }

  function update(dt) {
    const step = Math.min(dt, 0.05);
    state.time += step;
    state.scroll += step * (state.heroAction === 'jump' ? 140 : 48);

    if (state.heroActionTimer > 0) {
      state.heroActionTimer -= step;
      if (state.heroAction === 'jump') {
        const t = Math.max(0, state.heroActionTimer / 0.55);
        state.heroJumpY = Math.sin(t * Math.PI) * 68;
      } else {
        state.heroJumpY = 0;
      }
      if (state.heroActionTimer <= 0 && state.heroAction !== 'victory') {
        state.heroAction = 'idle';
        state.heroJumpY = 0;
      }
    }

    if (state.targetHitFlash > 0) {
      state.targetHitFlash = Math.max(0, state.targetHitFlash - step);
    }

    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      p.x += step * 1150;
      if (p.x >= p.targetX) state.projectiles.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.16;
      p.life -= p.decay;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= 1.2;
      pop.life -= 0.018;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }
  }

  /* ========================================================================
     EQUIPPED GEAR & COMPANION PET OVERLAYS (Renders on ALL 4 Worlds!)
     ======================================================================== */
  function drawBackGear(ctx, t, equipped) {
    const back = equipped && equipped.back;
    if (!back || back === 'back_none') return;

    if (back === 'back_cape') {
      const flutter = Math.sin(t * 10) * 6;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(-14, -56);
      ctx.lineTo(-42 - flutter, -18);
      ctx.lineTo(-16, -24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-17, -58, 6, 5);
    } else if (back === 'back_jetpack') {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-30, -58, 14, 30);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-28, -54, 10, 8);
      // Animated rainbow thruster flame
      const flameH = 12 + Math.sin(t * 28) * 6;
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(-29, -28, 12, flameH);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-26, -28, 6, flameH * 0.65);
    } else if (back === 'back_wings') {
      const flap = Math.sin(t * 8) * 10;
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(-14, -52);
      ctx.lineTo(-56, -78 + flap);
      ctx.lineTo(-44, -38 + flap * 0.5);
      ctx.lineTo(-16, -36);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawHatGear(ctx, headTopY, equipped) {
    const hat = equipped && equipped.hat;
    if (!hat || hat === 'hat_none') return;

    if (hat === 'hat_diamond') {
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(-17, headTopY - 8, 34, 14);
      ctx.fillRect(-17, headTopY + 4, 8, 12);
      ctx.fillStyle = '#a5f3fc';
      ctx.fillRect(-12, headTopY - 5, 16, 4);
    } else if (hat === 'hat_crown') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-15, headTopY + 2);
      ctx.lineTo(-17, headTopY - 14);
      ctx.lineTo(-7, headTopY - 6);
      ctx.lineTo(0, headTopY - 18);
      ctx.lineTo(7, headTopY - 6);
      ctx.lineTo(17, headTopY - 14);
      ctx.lineTo(15, headTopY + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-3, headTopY - 8, 6, 5);
    } else if (hat === 'hat_wizard') {
      ctx.fillStyle = '#6366f1';
      ctx.fillRect(-22, headTopY - 2, 44, 6);
      ctx.beginPath();
      ctx.moveTo(-15, headTopY - 2);
      ctx.lineTo(2, headTopY - 34);
      ctx.lineTo(15, headTopY - 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-3, headTopY - 18, 6, 6);
    } else if (hat === 'hat_visor') {
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(-14, headTopY + 8, 30, 8);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-10, headTopY + 10, 22, 4);
    }
  }

  function drawCompanionPet(ctx, heroX, heroY, t, equipped) {
    const pet = equipped && equipped.pet;
    if (!pet || pet === 'pet_none') return;

    const px = heroX - 66;
    const hover = Math.sin(t * 5.2) * 8;

    ctx.save();
    if (pet === 'pet_slime') {
      const hop = Math.abs(Math.sin(t * 6)) * 18;
      ctx.translate(px, GROUND_Y - hop);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(-14, -26, 28, 26);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(-7, -18, 4, 5);
      ctx.fillRect(4, -18, 4, 5);
      ctx.fillRect(-3, -10, 7, 3);
    } else if (pet === 'pet_owl') {
      ctx.translate(px, heroY - 76 + hover);
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(-5, -3, 5, 0, Math.PI * 2);
      ctx.arc(5, -3, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-6, -4, 3, 3);
      ctx.fillRect(4, -4, 3, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-2, 1, 4, 4);
    } else if (pet === 'pet_bot') {
      ctx.translate(px, heroY - 78 + hover);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-14, -12, 28, 22);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-10, -7, 20, 10);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(-6, -4, 4, 4);
      ctx.fillRect(2, -4, 4, 4);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(-2, -20, 4, 8);
    } else if (pet === 'pet_dragon') {
      ctx.translate(px, heroY - 82 + hover);
      const wing = Math.sin(t * 14) * 7;
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.lineTo(-24, -14 + wing);
      ctx.lineTo(-12, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#059669';
      ctx.fillRect(-10, -10, 22, 18);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(4, -7, 4, 4);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(12, -2, 6, 4);
    }
    ctx.restore();
  }

  /* ========================================================================
     WORLD 1: VOXEL MINE
     ======================================================================== */
  function drawVoxelScene(ctx, t, scroll, opts) {
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, opts.isBoss ? '#1e1b4b' : '#38bdf8');
    grad.addColorStop(1, opts.isBoss ? '#4c1d95' : '#bae6fd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, GROUND_Y);

    ctx.fillStyle = opts.isBoss ? '#e2e8f0' : '#fef08a';
    ctx.fillRect(790, 26, 46, 46);
    ctx.fillStyle = opts.isBoss ? '#cbd5e1' : '#facc15';
    ctx.fillRect(798, 34, 30, 30);

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 270 - scroll * 0.25) % (W + 160) + (W + 160)) % (W + 160) - 80;
      const cy = 34 + (i % 2) * 26;
      ctx.fillRect(cx, cy, 84, 20);
      ctx.fillRect(cx + 16, cy - 12, 48, 14);
    }

    for (let i = 0; i < 6; i++) {
      const hx = ((i * 200 - scroll * 0.35) % (W + 200) + (W + 200)) % (W + 200) - 100;
      ctx.fillStyle = opts.isBoss ? '#1e293b' : '#166534';
      ctx.fillRect(hx, GROUND_Y - 64, 140, 64);
      ctx.fillStyle = opts.isBoss ? '#334155' : '#15803d';
      ctx.fillRect(hx + 24, GROUND_Y - 96, 86, 32);

      ctx.fillStyle = '#78350f';
      ctx.fillRect(hx + 60, GROUND_Y - 126, 16, 34);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(hx + 40, GROUND_Y - 158, 56, 36);
      ctx.fillRect(hx + 50, GROUND_Y - 172, 36, 16);
    }

    const block = 32;
    const offset = Math.floor(scroll) % block;
    for (let x = -block; x < W + block; x += block) {
      const bx = x - offset;
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(bx, GROUND_Y, block, 10);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(bx + 6, GROUND_Y + 6, 8, 6);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bx, GROUND_Y + 10, block, H - GROUND_Y);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(bx + 4, GROUND_Y + 16, 8, 8);
      ctx.fillRect(bx + 18, GROUND_Y + 32, 8, 8);
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.strokeRect(bx, GROUND_Y, block, block);
      ctx.strokeRect(bx, GROUND_Y + block, block, block);
    }

    const heroX = 200;
    const bob = Math.sin(t * 7) * 2;
    const heroY = GROUND_Y - opts.jumpY + bob;
    const swingAngle = opts.action === 'attack' ? -0.9 : opts.action === 'victory' ? -0.5 + Math.sin(t * 10) * 0.3 : 0.15;

    drawCompanionPet(ctx, heroX, heroY, t, opts.equipped);

    ctx.save();
    ctx.translate(heroX, heroY);
    if (opts.action === 'hurt') ctx.translate(Math.sin(t * 60) * 5, 0);

    drawBackGear(ctx, t, opts.equipped);

    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-14, -28, 12, 28);
    ctx.fillRect(2, -28, 12, 28);
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(-16, -62, 32, 34);
    ctx.fillStyle = '#f5cfa0';
    ctx.fillRect(-15, -90, 30, 28);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-15, -90, 30, 9);
    ctx.fillRect(-15, -82, 5, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1, -78, 6, 5);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(4, -78, 3, 5);

    drawHatGear(ctx, -90, opts.equipped);

    ctx.save();
    ctx.translate(10, -54);
    ctx.rotate(swingAngle);
    ctx.fillStyle = '#0891b2';
    ctx.fillRect(0, -5, 22, 10);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(18, -28, 6, 46);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(6, -34, 30, 8);
    ctx.fillRect(2, -28, 8, 8);
    ctx.fillRect(32, -28, 8, 8);
    ctx.restore();
    ctx.restore();

    const tx = 640;
    if (opts.isBoss) drawVoxelBoss(ctx, tx, GROUND_Y, t, opts);
    else drawVoxelTarget(ctx, tx, GROUND_Y, t, opts);
  }

  function drawVoxelTarget(ctx, tx, ty, t, opts) {
    const shake = opts.hitFlash > 0 ? Math.sin(t * 90) * 5 : 0;
    const size = 76;
    const x = tx - size / 2 + shake;
    const y = ty - size;

    ctx.fillStyle = opts.hitFlash > 0 ? '#ffffff' : '#64748b';
    ctx.fillRect(x, y, size, size);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, size, size);

    const oreColor = opts.waveProgress > 0.6 ? '#22d3ee' : opts.waveProgress > 0.3 ? '#4ade80' : '#facc15';
    ctx.fillStyle = oreColor;
    ctx.fillRect(x + 12, y + 14, 14, 12);
    ctx.fillRect(x + 44, y + 18, 16, 14);
    ctx.fillRect(x + 22, y + 46, 18, 14);
    ctx.fillRect(x + 52, y + 50, 12, 12);

    if (opts.targetProgress > 0) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 38, y + 38);
      ctx.lineTo(x + 38 - 28 * opts.targetProgress, y + 38 - 26 * opts.targetProgress);
      ctx.moveTo(x + 38, y + 38);
      ctx.lineTo(x + 38 + 30 * opts.targetProgress, y + 38 - 18 * opts.targetProgress);
      ctx.moveTo(x + 38, y + 38);
      ctx.lineTo(x + 38 + 20 * opts.targetProgress, y + 38 + 28 * opts.targetProgress);
      ctx.stroke();
    }

    const slimeHop = Math.abs(Math.sin(t * 4.5)) * 16;
    const sx = tx + 68;
    const sy = ty - 34 - slimeHop;
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(sx, sy, 34, 34);
    ctx.fillStyle = '#14532d';
    ctx.fillRect(sx + 6, sy + 10, 6, 6);
    ctx.fillRect(sx + 20, sy + 10, 6, 6);
    ctx.fillRect(sx + 12, sy + 20, 10, 6);
  }

  function drawVoxelBoss(ctx, tx, ty, t, opts) {
    const hover = Math.sin(t * 4) * 5;
    const shake = opts.hitFlash > 0 ? Math.sin(t * 90) * 6 : 0;
    const bx = tx + shake;
    const by = ty + hover;

    if (opts.isRecall) drawRecallAura(ctx, bx, by - 82, t);

    ctx.fillStyle = opts.hitFlash > 0 ? '#f8fafc' : '#1e1b4b';
    ctx.fillRect(bx - 48, by - 132, 96, 96);
    ctx.fillStyle = '#312e81';
    ctx.fillRect(bx - 64, by - 120, 20, 74);
    ctx.fillRect(bx + 44, by - 120, 20, 74);
    ctx.fillRect(bx - 36, by - 36, 26, 36);
    ctx.fillRect(bx + 10, by - 36, 26, 36);
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(bx - 26, by - 108, 16, 10);
    ctx.fillRect(bx + 10, by - 108, 16, 10);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(bx - 16, by - 78, 32, 22);

    drawBossHpBar(ctx, bx, by - 150, opts.bossHpRatio);
  }

  /* ========================================================================
     WORLD 2: SUPER HOP
     ======================================================================== */
  function drawHopScene(ctx, t, scroll, opts) {
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, opts.isBoss ? '#312e81' : '#3b82f6');
    grad.addColorStop(1, opts.isBoss ? '#7f1d1d' : '#93c5fd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, GROUND_Y);

    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 260 - scroll * 0.3) % (W + 160) + (W + 160)) % (W + 160) - 80;
      const cy = 48 + (i % 2) * 28;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy - 8, 24, 0, Math.PI * 2);
      ctx.arc(cx + 46, cy, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 4; i++) {
      const hx = ((i * 310 - scroll * 0.45) % (W + 260) + (W + 260)) % (W + 260) - 130;
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(hx, GROUND_Y, 85, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.fillRect(hx - 14, GROUND_Y - 46, 6, 14);
      ctx.fillRect(hx + 8, GROUND_Y - 46, 6, 14);
    }

    const pipeX = ((520 - scroll * 0.7) % (W + 220) + (W + 220)) % (W + 220) - 110;
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(pipeX, GROUND_Y - 58, 52, 58);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(pipeX - 6, GROUND_Y - 74, 64, 18);
    ctx.fillStyle = '#86efac';
    ctx.fillRect(pipeX + 6, GROUND_Y - 56, 8, 54);

    const bw = 36;
    const off = Math.floor(scroll) % bw;
    for (let x = -bw; x < W + bw; x += bw) {
      const bx = x - off;
      ctx.fillStyle = '#b45309';
      ctx.fillRect(bx, GROUND_Y, bw, H - GROUND_Y);
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, GROUND_Y, bw, 22);
      ctx.strokeRect(bx + bw / 2, GROUND_Y + 22, bw, 22);
    }

    const heroX = 200;
    const runBob = Math.abs(Math.sin(t * 10)) * 5;
    const heroY = GROUND_Y - opts.jumpY - runBob;

    drawCompanionPet(ctx, heroX, heroY, t, opts.equipped);

    ctx.save();
    ctx.translate(heroX, heroY);
    if (opts.action === 'hurt') ctx.translate(Math.sin(t * 60) * 5, 0);

    drawBackGear(ctx, t, opts.equipped);

    ctx.fillStyle = '#78350f';
    ctx.fillRect(-16, -12, 14, 12);
    ctx.fillRect(2, -12, 14, 12);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-14, -44, 28, 32);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-20, -44, 8, 18);
    ctx.fillRect(12, -44, 8, 18);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-8, -36, 5, 5);
    ctx.fillRect(3, -36, 5, 5);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(-13, -70, 26, 26);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(3, -63, 4, 6);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, -52, 13, 5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-15, -78, 30, 11);
    ctx.fillRect(-6, -72, 26, 5);

    drawHatGear(ctx, -78, opts.equipped);
    ctx.restore();

    const tx = 640;
    if (opts.isBoss) {
      drawHopBoss(ctx, tx, GROUND_Y, t, opts);
    } else {
      const bonkOffset = opts.hitFlash > 0 ? -12 : Math.sin(t * 4) * 3;
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(tx - 28, GROUND_Y - 148 + bonkOffset, 56, 56);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.strokeRect(tx - 28, GROUND_Y - 148 + bonkOffset, 56, 56);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 34px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('?', tx, GROUND_Y - 108 + bonkOffset);

      const wobble = Math.sin(t * 8) * 6;
      const sx = tx + wobble;
      const sy = GROUND_Y;
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.arc(sx, sy - 26, 24, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(sx - 12, sy - 26, 24, 18);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(sx - 9, sy - 22, 5, 7);
      ctx.fillRect(sx + 4, sy - 22, 5, 7);
      ctx.fillRect(sx - 14, sy - 8, 10, 8);
      ctx.fillRect(sx + 4, sy - 8, 10, 8);
    }

    const flagX = 855;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(flagX, GROUND_Y - 150, 6, 150);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(flagX + 3, GROUND_Y - 154, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(flagX + 6, GROUND_Y - 146);
    ctx.lineTo(flagX + 46, GROUND_Y - 130);
    ctx.lineTo(flagX + 6, GROUND_Y - 114);
    ctx.closePath();
    ctx.fill();
  }

  function drawHopBoss(ctx, tx, ty, t, opts) {
    const hop = Math.abs(Math.sin(t * 3.5)) * 14;
    const shake = opts.hitFlash > 0 ? Math.sin(t * 90) * 6 : 0;
    const bx = tx + shake;
    const by = ty - hop;

    if (opts.isRecall) drawRecallAura(ctx, bx, by - 60, t);

    ctx.fillStyle = opts.hitFlash > 0 ? '#ffffff' : '#15803d';
    ctx.beginPath();
    ctx.arc(bx, by - 50, 48, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(bx + i * 18 - 7, by - 88);
      ctx.lineTo(bx + i * 18, by - 108);
      ctx.lineTo(bx + i * 18 + 7, by - 88);
      ctx.fill();
    }
    ctx.fillStyle = '#facc15';
    ctx.fillRect(bx - 42, by - 50, 84, 50);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(bx - 30, by - 64, 16, 10);
    ctx.fillRect(bx + 14, by - 64, 16, 10);

    drawBossHpBar(ctx, bx, by - 126, opts.bossHpRatio);
  }

  /* ========================================================================
     WORLD 3: PIXEL QUEST
     ======================================================================== */
  function drawQuestScene(ctx, t, scroll, opts) {
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, opts.isBoss ? '#2e1065' : '#064e3b');
    grad.addColorStop(1, opts.isBoss ? '#7c2d12' : '#0f766e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, GROUND_Y);

    for (let i = 0; i < 12; i++) {
      const fx = ((i * 97 + t * 22) % W);
      const fy = 40 + Math.sin(t * 2 + i) * 35 + (i % 3) * 38;
      ctx.fillStyle = 'rgba(253, 224, 71, 0.75)';
      ctx.fillRect(fx, fy, 4, 4);
    }

    for (let i = 0; i < 5; i++) {
      const px = ((i * 230 - scroll * 0.35) % (W + 180) + (W + 180)) % (W + 180) - 90;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.fillRect(px, 46, 38, GROUND_Y - 46);
      ctx.fillRect(px - 8, 38, 54, 14);
      const flicker = Math.sin(t * 16 + i) * 3;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(px + 19, 108 + flicker, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(px + 19, 108 + flicker, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    const tile = 40;
    const off = Math.floor(scroll) % tile;
    for (let x = -tile; x < W + tile; x += tile) {
      const bx = x - off;
      ctx.fillStyle = '#334155';
      ctx.fillRect(bx, GROUND_Y, tile, H - GROUND_Y);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(bx, GROUND_Y, tile, 6);
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, GROUND_Y + 6, tile, 28);
    }

    const heroX = 200;
    const heroY = GROUND_Y - opts.jumpY;
    const slash = opts.action === 'attack' ? 0.65 : 0;

    drawCompanionPet(ctx, heroX, heroY, t, opts.equipped);

    ctx.save();
    ctx.translate(heroX, heroY);
    if (opts.action === 'hurt') ctx.translate(Math.sin(t * 60) * 5, 0);

    drawBackGear(ctx, t, opts.equipped);

    ctx.fillStyle = '#78350f';
    ctx.fillRect(-13, -16, 11, 16);
    ctx.fillRect(2, -16, 11, 16);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(-16, -54, 32, 38);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-16, -28, 32, 5);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(-13, -80, 26, 26);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-14, -82, 28, 8);
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(-16, -78);
    ctx.lineTo(-34, -68);
    ctx.lineTo(14, -78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-24, -50, 12, 26);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-21, -44, 6, 14);

    drawHatGear(ctx, -82, opts.equipped);

    ctx.save();
    ctx.translate(14, -44);
    ctx.rotate(-0.6 + slash);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-4, -2, 16, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(8, -42, 7, 44);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(10, -40, 3, 40);
    ctx.restore();
    ctx.restore();

    const tx = 640;
    if (opts.isBoss) {
      drawQuestBoss(ctx, tx, GROUND_Y, t, opts);
    } else {
      const floatY = Math.sin(t * 4) * 7;
      ctx.save();
      ctx.translate(tx, GROUND_Y - 96 + floatY);
      ctx.fillStyle = opts.hitFlash > 0 ? '#ffffff' : '#34d399';
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(16, -8);
      ctx.lineTo(16, 12);
      ctx.lineTo(0, 26);
      ctx.lineTo(-16, 12);
      ctx.lineTo(-16, -8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ecfdf5';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#92400e';
      ctx.fillRect(tx - 34, GROUND_Y - 48, 68, 48);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.strokeRect(tx - 34, GROUND_Y - 48, 68, 48);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(tx - 8, GROUND_Y - 32, 16, 16);
    }
  }

  function drawQuestBoss(ctx, tx, ty, t, opts) {
    const hover = Math.sin(t * 4) * 12;
    const shake = opts.hitFlash > 0 ? Math.sin(t * 90) * 6 : 0;
    const bx = tx + shake;
    const by = ty - 38 + hover;

    if (opts.isRecall) drawRecallAura(ctx, bx, by - 50, t);

    const wingY = Math.sin(t * 9) * 16;
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(bx - 16, by - 54);
    ctx.lineTo(bx - 90, by - 96 + wingY);
    ctx.lineTo(bx - 56, by - 36);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx + 16, by - 54);
    ctx.lineTo(bx + 90, by - 96 + wingY);
    ctx.lineTo(bx + 56, by - 36);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = opts.hitFlash > 0 ? '#ffffff' : '#dc2626';
    ctx.fillRect(bx - 34, by - 78, 68, 72);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(bx - 18, by - 66, 12, 10);
    ctx.fillRect(bx + 6, by - 66, 12, 10);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(bx - 22, by - 40, 44, 24);

    drawBossHpBar(ctx, bx, by - 102, opts.bossHpRatio);
  }

  /* ========================================================================
     WORLD 4: BLOX OBBY
     ======================================================================== */
  function drawObbyScene(ctx, t, scroll, opts) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#1e1b4b');
    grad.addColorStop(0.55, '#4c1d95');
    grad.addColorStop(1, '#be185d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 20; i++) {
      const sx = (i * 53 + 17) % W;
      const sy = (i * 29 + 13) % 130;
      ctx.fillRect(sx, sy, 3, 3);
    }

    for (let i = 0; i < 5; i++) {
      const bx = ((i * 240 - scroll * 0.25) % (W + 180) + (W + 180)) % (W + 180) - 90;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.fillRect(bx, 100 + (i % 2) * 35, 52, 140);
      ctx.fillStyle = 'rgba(232, 121, 249, 0.35)';
      ctx.fillRect(bx, 100 + (i % 2) * 35, 52, 8);
    }

    ctx.fillStyle = '#f97316';
    ctx.fillRect(0, H - 22, W, 22);
    ctx.fillStyle = '#facc15';
    for (let x = 0; x < W; x += 48) {
      const lx = (x - (scroll * 0.8) % 48);
      ctx.fillRect(lx, H - 18, 22, 6);
    }

    const neonColors = ['#38bdf8', '#4ade80', '#facc15', '#f472b6', '#a78bfa'];
    const platW = 118;
    const gap = 36;
    const stride = platW + gap;
    const off = Math.floor(scroll) % stride;
    for (let i = -1; i < 8; i++) {
      const px = i * stride - off;
      const col = neonColors[((i % neonColors.length) + neonColors.length) % neonColors.length];
      ctx.fillStyle = col;
      ctx.fillRect(px, GROUND_Y, platW, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      for (let s = 10; s < platW - 10; s += 24) {
        ctx.fillRect(px + s, GROUND_Y - 4, 14, 4);
      }
    }

    const heroX = 200;
    const bounce = Math.abs(Math.sin(t * 7)) * 6;
    const heroY = GROUND_Y - opts.jumpY - bounce;

    drawCompanionPet(ctx, heroX, heroY, t, opts.equipped);

    ctx.save();
    ctx.translate(heroX, heroY);
    if (opts.action === 'hurt') ctx.translate(Math.sin(t * 60) * 5, 0);

    drawBackGear(ctx, t, opts.equipped);

    ctx.fillStyle = '#22c55e';
    ctx.fillRect(-15, -28, 13, 28);
    ctx.fillRect(2, -28, 13, 28);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(-18, -62, 36, 34);
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(-26, -58, 10, 32);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(18, -60, 10, 26);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-14, -90, 28, 26);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(-12, -83, 26, 9);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-4, -71, 10, 3);

    drawHatGear(ctx, -90, opts.equipped);
    ctx.restore();

    const tx = 640;
    if (opts.isBoss) {
      drawObbyBoss(ctx, tx, GROUND_Y, t, opts);
    } else {
      ctx.fillStyle = opts.targetProgress > 0.5 ? '#4ade80' : '#38bdf8';
      ctx.fillRect(tx - 44, GROUND_Y - 10, 88, 10);
      const bob = Math.sin(t * 5) * 10;
      ctx.save();
      ctx.translate(tx, GROUND_Y - 68 + bob);
      ctx.rotate(Math.sin(t * 2.5) * 0.2);
      ctx.fillStyle = opts.hitFlash > 0 ? '#ffffff' : '#facc15';
      ctx.fillRect(-24, -24, 48, 48);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(-24, -24, 48, 48);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 26px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👑', 0, 9);
      ctx.restore();
    }
  }

  function drawObbyBoss(ctx, tx, ty, t, opts) {
    const hover = Math.sin(t * 5) * 10;
    const shake = opts.hitFlash > 0 ? Math.sin(t * 90) * 6 : 0;
    const bx = tx + shake;
    const by = ty - 24 + hover;

    if (opts.isRecall) drawRecallAura(ctx, bx, by - 72, t);

    ctx.fillStyle = opts.hitFlash > 0 ? '#ffffff' : '#0ea5e9';
    ctx.fillRect(bx - 40, by - 102, 80, 74);
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 4;
    ctx.strokeRect(bx - 40, by - 102, 80, 74);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(bx - 28, by - 82, 56, 16);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(bx - 22, by - 120, 44, 14);

    drawBossHpBar(ctx, bx, by - 134, opts.bossHpRatio);
  }

  function drawRecallAura(ctx, cx, cy, t) {
    const r = 68 + Math.sin(t * 5) * 6;
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, r, t, t + Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawBossHpBar(ctx, cx, y, ratio) {
    const w = 132;
    const h = 12;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(cx - w / 2 - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - w / 2, y, w * Math.max(0, Math.min(1, ratio)), h);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - w / 2 - 2, y - 2, w + 4, h + 4);
  }

  function drawTimerBar(ctx) {
    if (!state.isTimed) return;
    const barW = 240;
    const barH = 10;
    const x = W - barW - 18;
    const y = 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(x, y, barW, barH);
    const col = state.waveTimerRatio > 0.45 ? '#4ade80' : state.waveTimerRatio > 0.2 ? '#facc15' : '#f43f5e';
    ctx.fillStyle = col;
    ctx.fillRect(x, y, barW * Math.max(0, state.waveTimerRatio), barH);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, barW, barH);
  }

  function renderActive(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);
    const opts = {
      action: state.heroAction,
      jumpY: state.heroJumpY,
      targetProgress: state.targetProgress,
      hitFlash: state.targetHitFlash,
      isBoss: state.isBoss,
      isRecall: state.isRecall,
      bossHpRatio: state.bossHpRatio,
      waveProgress: state.waveProgress,
      equipped: state.equipped
    };

    if (state.world === 'voxel') drawVoxelScene(ctx, state.time, state.scroll, opts);
    else if (state.world === 'hop') drawHopScene(ctx, state.time, state.scroll, opts);
    else if (state.world === 'quest') drawQuestScene(ctx, state.time, state.scroll, opts);
    else drawObbyScene(ctx, state.time, state.scroll, opts);

    for (const p of state.projectiles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 16, p.y - 5, 32, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(p.x - 8, p.y - 2, 16, 4);
    }

    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;

    for (const pop of state.popups) {
      ctx.globalAlpha = Math.max(0, pop.life);
      ctx.font = 'bold 22px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(pop.text, pop.x + 2, pop.y + 2);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;

    drawTimerBar(ctx);
  }

  function renderPreview(canvas, worldId, equipped) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(canvas.width / W, canvas.height / H);
    const previewOpts = {
      action: 'idle',
      jumpY: 0,
      targetProgress: 0.25,
      hitFlash: 0,
      isBoss: false,
      isRecall: false,
      bossHpRatio: 1,
      waveProgress: 0.7,
      equipped: equipped || { hat: 'hat_none', back: 'back_none', pet: 'pet_none' }
    };
    if (worldId === 'voxel') drawVoxelScene(ctx, 1.2, 40, previewOpts);
    else if (worldId === 'hop') drawHopScene(ctx, 1.2, 80, previewOpts);
    else if (worldId === 'quest') drawQuestScene(ctx, 1.2, 60, previewOpts);
    else drawObbyScene(ctx, 1.2, 90, previewOpts);
    ctx.restore();
  }

  KQ.Worlds = {
    reset,
    setEquipped,
    update,
    renderActive,
    renderPreview,
    triggerLetterHit,
    triggerWordComplete,
    triggerMistype,
    triggerVictory,
    setStageMeta
  };
})(window.KeyQuest);
