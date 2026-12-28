/* ==========================================================================
   KeyQuest Arcade — Age-Tiered Word, Letter & Sentence Banks
   ========================================================================== */
window.KeyQuest = window.KeyQuest || {};

(function (KQ) {
  const WORLD_INFO = {
    voxel: {
      id: 'voxel',
      name: 'Voxel Mine',
      badge: 'Block Craft Style',
      verb: '⛏️ Mine & craft!',
      bossName: 'Obsidian Golem',
      nextWorld: 'hop'
    },
    hop: {
      id: 'hop',
      name: 'Super Hop',
      badge: 'Retro Jumper Style',
      verb: '🍄 Jump & grab coins!',
      bossName: 'Spiky Shell King',
      nextWorld: 'quest'
    },
    quest: {
      id: 'quest',
      name: 'Pixel Quest',
      badge: 'Fantasy Quest Style',
      verb: '🗡️ Charge your hero blade!',
      bossName: 'Ember Dragon',
      nextWorld: 'obby'
    },
    obby: {
      id: 'obby',
      name: 'Blox Obby',
      badge: 'Sky Obby Style',
      verb: '⚡ Parkour to the summit!',
      bossName: 'Laser Sky Titan',
      nextWorld: 'voxel'
    }
  };

  const TIER_CONFIG = {
    explorer: {
      id: 'explorer',
      label: 'Explorer',
      ages: '5–7',
      hearts: 5,
      totalWaves: 10,
      bossWaveStart: 10,
      timeLimitPerWave: 0, // No timer stress for ages 5-7!
      loseHeartOnMistype: false,
      defaultShowKeyboard: true,
      pointsPerChar: 15,
      wordBonus: 60
    },
    adventurer: {
      id: 'adventurer',
      label: 'Adventurer',
      ages: '8–10',
      hearts: 4,
      totalWaves: 12,
      bossWaveStart: 11,
      timeLimitPerWave: 20, // Gentle 20s per word wave
      loseHeartOnMistype: false, // Heart lost only on timeout or 4 mistakes in one word
      mistakesPerHeart: 4,
      defaultShowKeyboard: true,
      pointsPerChar: 20,
      wordBonus: 100
    },
    hero: {
      id: 'hero',
      label: 'Hero',
      ages: '11–13',
      hearts: 3,
      totalWaves: 10,
      bossWaveStart: 9,
      timeLimitPerWave: 24, // Full sentence timer
      loseHeartOnMistype: false,
      mistakesPerHeart: 3,
      defaultShowKeyboard: false,
      pointsPerChar: 30,
      wordBonus: 180
    }
  };

  // Explorer (Ages 5-7): Progressive home row letters -> fun letters -> 2-3 letter phonics words
  const EXPLORER_LETTERS = [
    { text: 'f', cue: '🏠 Home Row! Find the bump on F' },
    { text: 'j', cue: '🏠 Home Row! Find the bump on J' },
    { text: 'd', cue: '✨ Left Middle Finger — Press D' },
    { text: 'k', cue: '✨ Right Middle Finger — Press K' },
    { text: 's', cue: '⭐ Left Ring Finger — Press S' },
    { text: 'l', cue: '⭐ Right Ring Finger — Press L' },
    { text: 'a', cue: '🌈 Left Pinky — Press A' },
    { text: 'g', cue: '👉 Reach Left Index — Press G' },
    { text: 'h', cue: '👈 Reach Right Index — Press H' },
    { text: 'e', cue: '🚀 Top Row — Press E' },
    { text: 'r', cue: '🚀 Top Row — Press R' },
    { text: 't', cue: '🚀 Top Row — Press T' },
    { text: 'o', cue: '⭕ Top Row — Press O' },
    { text: 'm', cue: '🎵 Bottom Row — Press M' }
  ];

  const EXPLORER_MINI_WORDS = {
    voxel: [
      { text: 'dig', cue: '⛏️ Dig the block!' },
      { text: 'ore', cue: '💎 Shiny ore!' },
      { text: 'gem', cue: '💚 Emerald gem!' },
      { text: 'axe', cue: '🪓 Wood axe!' },
      { text: 'hut', cue: '🏠 Cozy hut!' },
      { text: 'pig', cue: '🐷 Friendly pig!' },
      { text: 'cat', cue: '🐱 Mine cat!' },
      { text: 'sun', cue: '☀️ Blocky sun!' },
      { text: 'bed', cue: '🛏️ Safe bed!' },
      { text: 'map', cue: '🗺️ Cave map!' }
    ],
    hop: [
      { text: 'hop', cue: '🍄 Big hop!' },
      { text: 'run', cue: '🏃 Fast run!' },
      { text: 'hat', cue: '🧢 Red hat!' },
      { text: 'top', cue: '🚩 Flag top!' },
      { text: 'box', cue: '❓ Mystery box!' },
      { text: 'sky', cue: '☁️ Blue sky!' },
      { text: 'win', cue: '🏆 You win!' },
      { text: 'fun', cue: '🎉 So much fun!' },
      { text: 'red', cue: '❤️ Bright red!' },
      { text: 'pop', cue: '✨ Coin pop!' }
    ],
    quest: [
      { text: 'gem', cue: '💎 Green gem!' },
      { text: 'key', cue: '🗝️ Golden key!' },
      { text: 'bow', cue: '🏹 Hero bow!' },
      { text: 'map', cue: '🗺️ Quest map!' },
      { text: 'owl', cue: '🦉 Wise owl!' },
      { text: 'bat', cue: '🦇 Cave bat!' },
      { text: 'sun', cue: '☀️ Sun song!' },
      { text: 'oak', cue: '🌳 Great oak!' },
      { text: 'elf', cue: '🧝 Forest elf!' },
      { text: 'win', cue: '🛡️ Hero win!' }
    ],
    obby: [
      { text: 'pad', cue: '⚡ Jump pad!' },
      { text: 'sky', cue: '🌤️ Neon sky!' },
      { text: 'hop', cue: '👟 Obby hop!' },
      { text: 'box', cue: '🟦 Blox cube!' },
      { text: 'zip', cue: '🚀 Speed zip!' },
      { text: 'tag', cue: '🏁 Check tag!' },
      { text: 'fly', cue: '🪽 Jet fly!' },
      { text: 'fun', cue: '🎮 Obby fun!' },
      { text: 'top', cue: '👑 Tower top!' },
      { text: 'win', cue: '🏆 Crown win!' }
    ]
  };

  // Adventurer (Ages 8-10): Themed vocabulary words (lowercase)
  const ADVENTURER_WORDS = {
    voxel: [
      'pickaxe', 'diamond', 'emerald', 'crafting', 'torch', 'lantern',
      'obsidian', 'village', 'redstone', 'shelter', 'furnace', 'caverns',
      'portal', 'blocks', 'shovel', 'bedrock', 'compass', 'builder',
      'timber', 'iron', 'quarry', 'cobble', 'beacon', 'armor'
    ],
    hop: [
      'mushroom', 'kingdom', 'starman', 'fireball', 'flagpole', 'coinbox',
      'rainbow', 'castle', 'jumping', 'cloudtop', 'powerup', 'warpzone',
      'platform', 'bridges', 'secret', 'victory', 'sprint', 'turtle',
      'bricks', 'pipes', 'trophy', 'rocket', 'bounce', 'super'
    ],
    quest: [
      'dungeon', 'emerald', 'lantern', 'shield', 'temple', 'rupees',
      'compass', 'potion', 'arrows', 'forest', 'dragon', 'castle',
      'courage', 'wisdom', 'crystals', 'heroic', 'hearts', 'treasure',
      'boomerang', 'knight', 'mystic', 'sanctum', 'blade', 'shrine'
    ],
    obby: [
      'parkour', 'checkpoint', 'rainbow', 'gravity', 'speedrun', 'platform',
      'avatar', 'jetpack', 'trophy', 'summit', 'lasers', 'bouncer',
      'portal', 'winner', 'skyline', 'builder', 'spinner', 'bridge',
      'legend', 'neon', 'course', 'sprint', 'ladder', 'crown'
    ]
  };

  const ADVENTURER_BOSS = {
    voxel: ['diamond pickaxe', 'obsidian fortress', 'craft the beacon'],
    hop: ['super star power', 'leap the flagpole', 'kingdom champion'],
    quest: ['master hero blade', 'shine bright light', 'defeat the dragon'],
    obby: ['reach the summit', 'claim the crown', 'neon obby legend']
  };

  // Hero (Ages 11-13): Exciting sentences with Shift capitals & punctuation
  const HERO_SENTENCES = {
    voxel: [
      'Mine the shiny diamond ore!',
      'Craft a sturdy pickaxe fast.',
      'Light the dark cave with torches.',
      'Build a strong shelter before dusk!',
      'Watch out for the green slime!',
      'Smelt iron bars in the furnace.',
      'Can you find the hidden emerald?',
      'Stack your blocks high to the sky!',
      'Follow the compass back to camp.',
      'Redstone lamps glow in the mine!'
    ],
    hop: [
      'Leap over the tall green pipe!',
      'Grab the golden star for speed!',
      'Bonk the mystery block for coins.',
      'Stomp the grumpy shroom critter!',
      'Dash across the floating clouds.',
      'Can you reach the secret warp?',
      'Slide down the giant flagpole!',
      'Bounce off bricks to grab a 1-UP.',
      'The rainbow bridge leads to victory!',
      'Fireballs clear the rocky path.'
    ],
    quest: [
      'Raise your glowing blade, hero!',
      'Open the ancient dungeon chest.',
      'Collect three bright crystal shards!',
      'Raise your shield against fireballs.',
      'Follow the owl through the woods.',
      'Can you unlock the temple gate?',
      'Drink a red potion to heal hearts!',
      'A secret passage hides behind stone.',
      'Courage and wisdom light the way!',
      'Sparkling green gems fill your pouch.'
    ],
    obby: [
      'Jump across the neon sky tiles!',
      'Touch the glowing checkpoint pad!',
      'Dodge the spinning laser beams.',
      'Equip your speed coil and sprint!',
      'Don\'t fall into the glowing lava!',
      'Can you clear the rainbow stairs?',
      'Bounce off the mega spring pad!',
      'Race past the moving sky blocks.',
      'Only three leaps left to the top!',
      'Claim the golden crown at the summit!'
    ]
  };

  const HERO_BOSS = {
    voxel: [
      'Strike the Obsidian Golem with your diamond pickaxe!',
      'Victory! The Voxel Mine fortress is safe and sound!'
    ],
    hop: [
      'Jump over the Spiky Shell King and hit the magic switch!',
      'Hooray! You saved the Super Hop Kingdom in record time!'
    ],
    quest: [
      'Deflect the Ember Dragon\'s blast with your Master Blade!',
      'Legend unlocked! Peace returns to Pixel Quest forever!'
    ],
    obby: [
      'Sprint past the Laser Sky Titan and leap to the crown!',
      'GG! You conquered the ultimate Blox Obby sky tower!'
    ]
  };

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildDeck(worldId, tierId) {
    const tier = TIER_CONFIG[tierId] || TIER_CONFIG.explorer;
    const world = WORLD_INFO[worldId] || WORLD_INFO.voxel;
    const deck = [];

    if (tierId === 'explorer') {
      // 5 single letters + 4 short 3-letter words + 1 mini-boss 3-letter word
      const letters = shuffle(EXPLORER_LETTERS).slice(0, 5);
      const minis = shuffle(EXPLORER_MINI_WORDS[worldId] || EXPLORER_MINI_WORDS.voxel).slice(0, 5);
      for (const item of letters) {
        deck.push({ text: item.text, cue: item.cue, isBoss: false });
      }
      for (let i = 0; i < 4; i++) {
        deck.push({ text: minis[i].text, cue: minis[i].cue, isBoss: false });
      }
      deck.push({
        text: minis[4].text,
        cue: `👑 Mini-Boss! Type "${minis[4].text.toUpperCase()}" to beat ${world.bossName}!`,
        isBoss: true
      });
    } else if (tierId === 'adventurer') {
      const words = shuffle(ADVENTURER_WORDS[worldId] || ADVENTURER_WORDS.voxel).slice(0, 10);
      const bossPool = shuffle(ADVENTURER_BOSS[worldId] || ADVENTURER_BOSS.voxel).slice(0, 2);
      for (const w of words) {
        deck.push({ text: w, cue: world.verb, isBoss: false });
      }
      deck.push({ text: bossPool[0], cue: `🔥 Boss Wave 1/2 — Strike ${world.bossName}!`, isBoss: true });
      deck.push({ text: bossPool[1], cue: `💥 Final Blow! Defeat ${world.bossName}!`, isBoss: true });
    } else {
      const sentences = shuffle(HERO_SENTENCES[worldId] || HERO_SENTENCES.voxel).slice(0, 8);
      const bossLines = HERO_BOSS[worldId] || HERO_BOSS.voxel;
      for (const s of sentences) {
        deck.push({ text: s, cue: world.verb, isBoss: false });
      }
      deck.push({ text: bossLines[0], cue: `🔥 BOSS BATTLE 1/2 — ${world.bossName} attacks!`, isBoss: true });
      deck.push({ text: bossLines[1], cue: `⚡ FINAL STRIKE — Finish ${world.bossName}!`, isBoss: true });
    }

    return deck.slice(0, tier.totalWaves);
  }

  KQ.Words = {
    WORLD_INFO,
    TIER_CONFIG,
    buildDeck
  };
})(window.KeyQuest);
