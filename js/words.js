/* ==========================================================================
   KeyQuest Arcade — Science of Reading Ladder, Chunks & Shareable Missions
   Structured Literacy across Ages 5–13:
     - Explorer (5–7): Letter-Sounds, CVC Short Vowels, Digraphs (sh/ch/th/ck)
     - Adventurer (8–10): Blends, Vowel Teams, Prefixes & Suffixes (Morphology)
     - Hero (11–13): Greek & Latin Roots, Tier 2 Academic Vocab & Comprehension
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
      timeLimitPerWave: 0,
      mistakesPerHeart: 0,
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
      timeLimitPerWave: 22,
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
      timeLimitPerWave: 26,
      mistakesPerHeart: 3,
      defaultShowKeyboard: false,
      pointsPerChar: 30,
      wordBonus: 180
    }
  };

  /* ========================================================================
     TIER 1: EXPLORER (Ages 5–7) — Letter Sounds, CVC & Digraphs
     ======================================================================== */
  const EXPLORER_LETTERS = [
    { text: 'f', speak: 'F, as in fish', cue: '🏠 Home Row! F says /f/ like fish 🐟', skill: 'Letter Sounds' },
    { text: 'j', speak: 'J, as in jump', cue: '🏠 Home Row! J says /j/ like jump 🦘', skill: 'Letter Sounds' },
    { text: 'd', speak: 'D, as in dig', cue: '✨ D says /d/ like dig ⛏️', skill: 'Letter Sounds' },
    { text: 'k', speak: 'K, as in king', cue: '✨ K says /k/ like king 👑', skill: 'Letter Sounds' },
    { text: 's', speak: 'S, as in sun', cue: '⭐ S says /s/ like sun ☀️', skill: 'Letter Sounds' },
    { text: 'l', speak: 'L, as in lamp', cue: '⭐ L says /l/ like lamp 🏮', skill: 'Letter Sounds' },
    { text: 'a', speak: 'A, as in apple', cue: '🌈 Short A says /a/ like apple 🍎', skill: 'Letter Sounds' },
    { text: 'g', speak: 'G, as in gem', cue: '👉 G says /g/ like gold 🪙', skill: 'Letter Sounds' },
    { text: 'h', speak: 'H, as in hop', cue: '👈 H says /h/ like hop 🐸', skill: 'Letter Sounds' },
    { text: 'm', speak: 'M, as in map', cue: '🗺️ M says /m/ like map 🗺️', skill: 'Letter Sounds' },
    { text: 't', speak: 'T, as in top', cue: '🚀 T says /t/ like top 🚩', skill: 'Letter Sounds' },
    { text: 'p', speak: 'P, as in pig', cue: '🐷 P says /p/ like pig 🐷', skill: 'Letter Sounds' }
  ];

  const EXPLORER_CVC = {
    voxel: [
      { text: 'dig', chunks: ['d', 'i', 'g'], cue: '⛏️ Short i: dig into the mine!', skill: 'CVC Short Vowels' },
      { text: 'gem', chunks: ['g', 'e', 'm'], cue: '💎 Short e: find a bright gem!', skill: 'CVC Short Vowels' },
      { text: 'hut', chunks: ['h', 'u', 't'], cue: '🏠 Short u: build a safe hut!', skill: 'CVC Short Vowels' },
      { text: 'pig', chunks: ['p', 'i', 'g'], cue: '🐷 Short i: friendly blocky pig!', skill: 'CVC Short Vowels' },
      { text: 'map', chunks: ['m', 'a', 'p'], cue: '🗺️ Short a: check your cave map!', skill: 'CVC Short Vowels' },
      { text: 'bed', chunks: ['b', 'e', 'd'], cue: '🛏️ Short e: cozy camp bed!', skill: 'CVC Short Vowels' },
      { text: 'log', chunks: ['l', 'o', 'g'], cue: '🪵 Short o: chop a wood log!', skill: 'CVC Short Vowels' }
    ],
    hop: [
      { text: 'hop', chunks: ['h', 'o', 'p'], cue: '🍄 Short o: big super hop!', skill: 'CVC Short Vowels' },
      { text: 'run', chunks: ['r', 'u', 'n'], cue: '🏃 Short u: fast dash run!', skill: 'CVC Short Vowels' },
      { text: 'hat', chunks: ['h', 'a', 't'], cue: '🧢 Short a: bright red hat!', skill: 'CVC Short Vowels' },
      { text: 'top', chunks: ['t', 'o', 'p'], cue: '🚩 Short o: reach the flag top!', skill: 'CVC Short Vowels' },
      { text: 'box', chunks: ['b', 'o', 'x'], cue: '❓ Short o: bonk the prize box!', skill: 'CVC Short Vowels' },
      { text: 'red', chunks: ['r', 'e', 'd'], cue: '❤️ Short e: red jumper cap!', skill: 'CVC Short Vowels' },
      { text: 'win', chunks: ['w', 'i', 'n'], cue: '🏆 Short i: big stage win!', skill: 'CVC Short Vowels' }
    ],
    quest: [
      { text: 'gem', chunks: ['g', 'e', 'm'], cue: '💎 Short e: glowing green gem!', skill: 'CVC Short Vowels' },
      { text: 'map', chunks: ['m', 'a', 'p'], cue: '🗺️ Short a: forest quest map!', skill: 'CVC Short Vowels' },
      { text: 'bat', chunks: ['b', 'a', 't'], cue: '🦇 Short a: spooky cave bat!', skill: 'CVC Short Vowels' },
      { text: 'sun', chunks: ['s', 'u', 'n'], cue: '☀️ Short u: golden sun song!', skill: 'CVC Short Vowels' },
      { text: 'fox', chunks: ['f', 'o', 'x'], cue: '🦊 Short o: clever woods fox!', skill: 'CVC Short Vowels' },
      { text: 'net', chunks: ['n', 'e', 't'], cue: '🕸️ Short e: fairy catching net!', skill: 'CVC Short Vowels' },
      { text: 'cup', chunks: ['c', 'u', 'p'], cue: '🏆 Short u: hero trophy cup!', skill: 'CVC Short Vowels' }
    ],
    obby: [
      { text: 'pad', chunks: ['p', 'a', 'd'], cue: '⚡ Short a: neon jump pad!', skill: 'CVC Short Vowels' },
      { text: 'hop', chunks: ['h', 'o', 'p'], cue: '👟 Short o: big obby hop!', skill: 'CVC Short Vowels' },
      { text: 'zip', chunks: ['z', 'i', 'p'], cue: '🚀 Short i: speed coil zip!', skill: 'CVC Short Vowels' },
      { text: 'tag', chunks: ['t', 'a', 'g'], cue: '🏁 Short a: touch the check tag!', skill: 'CVC Short Vowels' },
      { text: 'box', chunks: ['b', 'o', 'x'], cue: '🟦 Short o: floating sky box!', skill: 'CVC Short Vowels' },
      { text: 'fun', chunks: ['f', 'u', 'n'], cue: '🎮 Short u: neon tower fun!', skill: 'CVC Short Vowels' },
      { text: 'top', chunks: ['t', 'o', 'p'], cue: '👑 Short o: climb to the top!', skill: 'CVC Short Vowels' }
    ]
  };

  const EXPLORER_DIGRAPHS = {
    voxel: [
      { text: 'rock', chunks: ['r', 'o', 'ck'], cue: '🪨 Digraph ck: mine the rock!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'chop', chunks: ['ch', 'o', 'p'], cue: '🪓 Digraph ch: chop wood blocks!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'path', chunks: ['p', 'a', 'th'], cue: '🛤️ Digraph th: follow the path!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'ship', chunks: ['sh', 'i', 'p'], cue: '⛵ Digraph sh: sail a voxel ship!', skill: 'Digraphs (sh/ch/th/ck)' }
    ],
    hop: [
      { text: 'dash', chunks: ['d', 'a', 'sh'], cue: '💨 Digraph sh: super speed dash!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'duck', chunks: ['d', 'u', 'ck'], cue: '⬇️ Digraph ck: duck under pipes!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'chip', chunks: ['ch', 'i', 'p'], cue: '🧱 Digraph ch: chip the brick!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'wish', chunks: ['w', 'i', 'sh'], cue: '🌟 Digraph sh: star wish bonus!', skill: 'Digraphs (sh/ch/th/ck)' }
    ],
    quest: [
      { text: 'path', chunks: ['p', 'a', 'th'], cue: '🌲 Digraph th: secret temple path!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'lock', chunks: ['l', 'o', 'ck'], cue: '🔒 Digraph ck: open the chest lock!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'wish', chunks: ['w', 'i', 'sh'], cue: '✨ Digraph sh: magic fairy wish!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'chat', chunks: ['ch', 'a', 't'], cue: '🦉 Digraph ch: chat with the owl!', skill: 'Digraphs (sh/ch/th/ck)' }
    ],
    obby: [
      { text: 'rush', chunks: ['r', 'u', 'sh'], cue: '⚡ Digraph sh: neon speed rush!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'kick', chunks: ['k', 'i', 'ck'], cue: '👟 Digraph ck: spring kick boost!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'math', chunks: ['m', 'a', 'th'], cue: '🧠 Digraph th: brain power obby!', skill: 'Digraphs (sh/ch/th/ck)' },
      { text: 'ship', chunks: ['sh', 'i', 'p'], cue: '🚀 Digraph sh: floating sky ship!', skill: 'Digraphs (sh/ch/th/ck)' }
    ]
  };

  /* ========================================================================
     TIER 2: ADVENTURER (Ages 8–10) — Blends, Vowel Teams & Morphology
     ======================================================================== */
  const ADVENTURER_BANK = {
    voxel: [
      { text: 'craft', chunks: ['cr', 'a', 'ft'], cue: '🛠️ Blends cr/ft: build new tools!', skill: 'Blends & Vowel Teams' },
      { text: 'torch', chunks: ['t', 'or', 'ch'], cue: '🔥 Vowel-R + ch: light the cave!', skill: 'Blends & Vowel Teams' },
      { text: 'coal', chunks: ['c', 'oa', 'l'], cue: '⚫ Vowel team oa: fuel for smelting!', skill: 'Blends & Vowel Teams' },
      { text: 'steep', chunks: ['st', 'ee', 'p'], cue: '⛰️ Blend st + ee: climb the cliff!', skill: 'Blends & Vowel Teams' },
      { text: 'steam', chunks: ['st', 'ea', 'm'], cue: '💨 Blend st + ea: hot lava steam!', skill: 'Blends & Vowel Teams' },
      { text: 'rebuild', chunks: ['re', 'build'], cue: '🧱 Prefix re- (again): build it again!', skill: 'Prefixes & Suffixes' },
      { text: 'unlock', chunks: ['un', 'lock'], cue: '🔓 Prefix un- (opposite): open the gate!', skill: 'Prefixes & Suffixes' },
      { text: 'miner', chunks: ['min', 'er'], cue: '⛏️ Suffix -er (one who): one who mines!', skill: 'Prefixes & Suffixes' },
      { text: 'crafted', chunks: ['craft', 'ed'], cue: '✅ Suffix -ed (past): already built!', skill: 'Prefixes & Suffixes' },
      { text: 'brightest', chunks: ['bright', 'est'], cue: '💡 Suffix -est (most): most bright!', skill: 'Prefixes & Suffixes' },
      { text: 'helpful', chunks: ['help', 'ful'], cue: '🤝 Suffix -ful (full of): full of help!', skill: 'Prefixes & Suffixes' },
      { text: 'obsidian', chunks: ['ob', 'sid', 'i', 'an'], cue: '🟣 4 syllables: volcanic dark stone!', skill: 'Blends & Vowel Teams' }
    ],
    hop: [
      { text: 'sprint', chunks: ['spr', 'i', 'nt'], cue: '🏃 Blend spr/nt: run super fast!', skill: 'Blends & Vowel Teams' },
      { text: 'cloud', chunks: ['cl', 'ou', 'd'], cue: '☁️ Blend cl + ou: float in the sky!', skill: 'Blends & Vowel Teams' },
      { text: 'green', chunks: ['gr', 'ee', 'n'], cue: '🟢 Blend gr + ee: giant warp pipe!', skill: 'Blends & Vowel Teams' },
      { text: 'coin', chunks: ['c', 'oi', 'n'], cue: '🪙 Diphthong oi: shiny gold reward!', skill: 'Blends & Vowel Teams' },
      { text: 'leap', chunks: ['l', 'ea', 'p'], cue: '🦘 Vowel team ea: giant jump!', skill: 'Blends & Vowel Teams' },
      { text: 'jumper', chunks: ['jump', 'er'], cue: '🍄 Suffix -er: one who jumps high!', skill: 'Prefixes & Suffixes' },
      { text: 'replay', chunks: ['re', 'play'], cue: '🔄 Prefix re- (again): play once more!', skill: 'Prefixes & Suffixes' },
      { text: 'preview', chunks: ['pre', 'view'], cue: '👀 Prefix pre- (before): peek ahead!', skill: 'Prefixes & Suffixes' },
      { text: 'powerup', chunks: ['pow', 'er', 'up'], cue: '⭐ Compound word: power + up!', skill: 'Prefixes & Suffixes' },
      { text: 'rainbow', chunks: ['rain', 'bow'], cue: '🌈 Compound + ai/ow: colorful sky bridge!', skill: 'Blends & Vowel Teams' },
      { text: 'fastest', chunks: ['fast', 'est'], cue: '⚡ Suffix -est (most): speed champion!', skill: 'Prefixes & Suffixes' },
      { text: 'fearless', chunks: ['fear', 'less'], cue: '🛡️ Suffix -less (without): without fear!', skill: 'Prefixes & Suffixes' }
    ],
    quest: [
      { text: 'shield', chunks: ['sh', 'ie', 'ld'], cue: '🛡️ Digraph sh + ie: block enemy hits!', skill: 'Blends & Vowel Teams' },
      { text: 'gleam', chunks: ['gl', 'ea', 'm'], cue: '✨ Blend gl + ea: shining blade light!', skill: 'Blends & Vowel Teams' },
      { text: 'trail', chunks: ['tr', 'ai', 'l'], cue: '🌲 Blend tr + ai: secret forest path!', skill: 'Blends & Vowel Teams' },
      { text: 'crown', chunks: ['cr', 'ow', 'n'], cue: '👑 Blend cr + ow: royal treasure!', skill: 'Blends & Vowel Teams' },
      { text: 'bloom', chunks: ['bl', 'oo', 'm'], cue: '🌸 Blend bl + oo: enchanted flower!', skill: 'Blends & Vowel Teams' },
      { text: 'unlock', chunks: ['un', 'lock'], cue: '🗝️ Prefix un-: open the temple door!', skill: 'Prefixes & Suffixes' },
      { text: 'keeper', chunks: ['keep', 'er'], cue: '🦉 Suffix -er: guardian of the shrine!', skill: 'Prefixes & Suffixes' },
      { text: 'bravest', chunks: ['brav', 'est'], cue: '🗡️ Suffix -est (most): most courageous!', skill: 'Prefixes & Suffixes' },
      { text: 'hopeful', chunks: ['hope', 'ful'], cue: '🌟 Suffix -ful (full of): full of hope!', skill: 'Prefixes & Suffixes' },
      { text: 'reclaim', chunks: ['re', 'claim'], cue: '💎 Prefix re- (back): take back the light!', skill: 'Prefixes & Suffixes' },
      { text: 'unseen', chunks: ['un', 'seen'], cue: '👻 Prefix un- (not): hidden from sight!', skill: 'Prefixes & Suffixes' },
      { text: 'lantern', chunks: ['lan', 'tern'], cue: '🏮 2 syllables: glowing dungeon lamp!', skill: 'Blends & Vowel Teams' }
    ],
    obby: [
      { text: 'float', chunks: ['fl', 'oa', 't'], cue: '🎈 Blend fl + oa: hover over lava!', skill: 'Blends & Vowel Teams' },
      { text: 'boost', chunks: ['b', 'oo', 'st'], cue: '🚀 Vowel team oo + st: turbo speed!', skill: 'Blends & Vowel Teams' },
      { text: 'spark', chunks: ['sp', 'ar', 'k'], cue: '⚡ Blend sp + ar: neon lightning!', skill: 'Blends & Vowel Teams' },
      { text: 'beam', chunks: ['b', 'ea', 'm'], cue: '🔴 Vowel team ea: dodge the laser beam!', skill: 'Blends & Vowel Teams' },
      { text: 'climb', chunks: ['cl', 'i', 'mb'], cue: '🪜 Blend cl: climb to the sky pad!', skill: 'Blends & Vowel Teams' },
      { text: 'respawn', chunks: ['re', 'spawn'], cue: '🔄 Prefix re- (again): start at checkpoint!', skill: 'Prefixes & Suffixes' },
      { text: 'unstoppable', chunks: ['un', 'stop', 'pable'], cue: '🔥 Prefix un- + -able: cannot be stopped!', skill: 'Prefixes & Suffixes' },
      { text: 'winner', chunks: ['winn', 'er'], cue: '🏆 Suffix -er: first to reach the top!', skill: 'Prefixes & Suffixes' },
      { text: 'skyline', chunks: ['sky', 'line'], cue: '🌆 Compound word: sky + line!', skill: 'Prefixes & Suffixes' },
      { text: 'colorful', chunks: ['col', 'or', 'ful'], cue: '🌈 Suffix -ful: full of neon colors!', skill: 'Prefixes & Suffixes' },
      { text: 'highest', chunks: ['high', 'est'], cue: '👑 Suffix -est: tallest tower peak!', skill: 'Prefixes & Suffixes' },
      { text: 'prejump', chunks: ['pre', 'jump'], cue: '👟 Prefix pre- (before): jump early!', skill: 'Prefixes & Suffixes' }
    ]
  };

  /* ========================================================================
     TIER 3: HERO (Ages 11–13) — Greek/Latin Roots, Academic Vocab & Context
     ======================================================================== */
  const HERO_BANK = {
    voxel: [
      { text: 'Geologists study ancient layers of stone.', chunks: ['Geo', 'log', 'ists'], cue: '🪨 Root geo (earth) + logy (study of)', skill: 'Greek & Latin Roots' },
      { text: 'Construct a sturdy fortress before dusk!', chunks: ['Con', 'struct'], cue: '🧱 Root struct (to build)', skill: 'Greek & Latin Roots' },
      { text: 'Transport diamond ore in the minecart.', chunks: ['Trans', 'port'], cue: '🚂 Root port (to carry) + trans (across)', skill: 'Greek & Latin Roots' },
      { text: 'Subterranean caverns sparkle with quartz.', chunks: ['Sub', 'terr', 'anean'], cue: '⛏️ Prefix sub (under) + root terr (earth)', skill: 'Greek & Latin Roots' },
      { text: 'Inspect the dark tunnel with a lantern.', chunks: ['In', 'spect'], cue: '🔦 Root spect (to look/see)', skill: 'Greek & Latin Roots' },
      { text: 'Can you illuminate the shadow quarry?', chunks: ['il', 'lumin', 'ate'], cue: '💡 Root lumin (light)', skill: 'Greek & Latin Roots' },
      { text: 'Architects design balanced stone arches.', chunks: ['Archi', 'tects'], cue: '🏛️ Tier 2 Academic Vocabulary', skill: 'Comprehension & Fluency' },
      { text: 'Perseverance turns raw ore into armor!', chunks: ['Per', 'sever', 'ance'], cue: '💎 Tier 2 Vocab: sticking with hard goals!', skill: 'Comprehension & Fluency' }
    ],
    hop: [
      { text: 'Accelerate across the cloud platforms!', chunks: ['Ac', 'celer', 'ate'], cue: '⚡ Root celer (swift/speed)', skill: 'Greek & Latin Roots' },
      { text: 'Anticipate the moving warp pipes ahead.', chunks: ['Anti', 'cip', 'ate'], cue: '🧠 Tier 2 Vocab: predict what comes next', skill: 'Comprehension & Fluency' },
      { text: 'Gravity pulls every jumper back to earth.', chunks: ['Grav', 'ity'], cue: '🌍 Root grav (heavy/weight)', skill: 'Greek & Latin Roots' },
      { text: 'Elevate your score by chaining gold coins!', chunks: ['E', 'lev', 'ate'], cue: '🪙 Root lev (lift/rise)', skill: 'Greek & Latin Roots' },
      { text: 'Can you navigate the invisible sky bridge?', chunks: ['navi', 'gate'], cue: '🧭 Root nav (ship/steer a path)', skill: 'Greek & Latin Roots' },
      { text: 'Momentum carries heroes over wide gaps.', chunks: ['Mo', 'ment', 'um'], cue: '🚀 Root mov/mot (to move)', skill: 'Greek & Latin Roots' },
      { text: 'Synchronize your leap with the star beat!', chunks: ['Syn', 'chron', 'ize'], cue: '⏱️ Root chron (time) + syn (together)', skill: 'Greek & Latin Roots' },
      { text: 'Triumphant cheers echo from the castle!', chunks: ['Tri', 'umph', 'ant'], cue: '🚩 Tier 2 Vocab: joyful victory!', skill: 'Comprehension & Fluency' }
    ],
    quest: [
      { text: 'Chronicles tell legends of the Master Blade.', chunks: ['Chron', 'icles'], cue: '📜 Root chron (time): historical record', skill: 'Greek & Latin Roots' },
      { text: 'Biosphere temples protect forest spirits.', chunks: ['Bio', 'sphere'], cue: '🌿 Root bio (life) + sphere (globe)', skill: 'Greek & Latin Roots' },
      { text: 'Illuminate the ancient runes to proceed!', chunks: ['Il', 'lumin', 'ate'], cue: '✨ Root lumin (light): brighten up', skill: 'Greek & Latin Roots' },
      { text: 'Decipher the owl\'s mysterious riddle fast.', chunks: ['De', 'cipher'], cue: '🦉 Tier 2 Vocab: solve a secret code', skill: 'Comprehension & Fluency' },
      { text: 'Hydropower turns the sunken water wheel.', chunks: ['Hydro', 'power'], cue: '💧 Root hydro (water)', skill: 'Greek & Latin Roots' },
      { text: 'Can courage conquer the shadow labyrinth?', chunks: ['lab', 'yrinth'], cue: '🗺️ Tier 2 Vocab: complex winding maze', skill: 'Comprehension & Fluency' },
      { text: 'Resilient heroes recover after every hit!', chunks: ['Re', 'sili', 'ent'], cue: '❤️ Tier 2 Vocab: bouncing back stronger', skill: 'Comprehension & Fluency' },
      { text: 'Reflect the dragon\'s blast with your shield!', chunks: ['Re', 'flect'], cue: '🛡️ Root flect (to bend back)', skill: 'Greek & Latin Roots' }
    ],
    obby: [
      { text: 'Teleport instantly to the neon checkpoint!', chunks: ['Tele', 'port'], cue: '⚡ Root tele (far) + port (carry)', skill: 'Greek & Latin Roots' },
      { text: 'Astronauts train for low-gravity leaps.', chunks: ['Astro', 'nauts'], cue: '🚀 Root astro (star) + naut (sailor)', skill: 'Greek & Latin Roots' },
      { text: 'Microscopes reveal tiny pixel circuits.', chunks: ['Micro', 'scopes'], cue: '🔬 Root micro (small) + scope (look)', skill: 'Greek & Latin Roots' },
      { text: 'Trajectory determines where you land!', chunks: ['Tra', 'ject', 'ory'], cue: '🎯 Root ject (to throw/launch)', skill: 'Greek & Latin Roots' },
      { text: 'Can you calibrate your speed coil boost?', chunks: ['cali', 'brate'], cue: '⚙️ Tier 2 Vocab: fine-tune accurately', skill: 'Comprehension & Fluency' },
      { text: 'Autopilot won\'t clear these laser beams!', chunks: ['Auto', 'pilot'], cue: '🤖 Root auto (self)', skill: 'Greek & Latin Roots' },
      { text: 'Spectators cheer from the floating plaza.', chunks: ['Spect', 'ators'], cue: '👀 Root spect (to watch)', skill: 'Greek & Latin Roots' },
      { text: 'Velocity climbs as your streak grows!', chunks: ['Velo', 'city'], cue: '💨 Tier 2 Vocab: speed in a direction', skill: 'Comprehension & Fluency' }
    ]
  };

  /* ========================================================================
     RECALL BOSS CHALLENGES (Active Retrieval = 2x Orthographic Mapping!)
     ======================================================================== */
  const HERO_RECALL_BOSSES = {
    voxel: [
      {
        text: 'geology',
        chunks: ['geo', 'logy'],
        isBoss: true,
        isRecall: true,
        skill: 'Greek & Latin Roots',
        recallClue: '🧠 RECALL CRIT! Root "geo" (earth) + "logy" (study of) = type the word for the study of Earth & rocks!',
        speak: 'Recall boss! Geo means earth, and logy means study of. Spell geology!',
        cue: '🔥 BOSS RECALL CRIT — Use root clues or click Peek anytime!'
      },
      {
        text: 'Construct the diamond beacon to win!',
        chunks: ['Con', 'struct'],
        isBoss: true,
        isRecall: false,
        skill: 'Greek & Latin Roots',
        cue: '💥 FINAL STRIKE — Defeat the Obsidian Golem!'
      }
    ],
    hop: [
      {
        text: 'gravity',
        chunks: ['grav', 'ity'],
        isBoss: true,
        isRecall: true,
        skill: 'Greek & Latin Roots',
        recallClue: '🧠 RECALL CRIT! Root "grav" (heavy) = type the force that pulls jumpers back to Earth!',
        speak: 'Recall boss! Grav means heavy. Spell the force that pulls you down: gravity!',
        cue: '🔥 BOSS RECALL CRIT — Use root clues or click Peek anytime!'
      },
      {
        text: 'Leap past the Spiky Shell King in record time!',
        chunks: ['Spiky', 'Shell', 'King'],
        isBoss: true,
        isRecall: false,
        skill: 'Comprehension & Fluency',
        cue: '💥 FINAL STRIKE — Save the Super Hop Kingdom!'
      }
    ],
    quest: [
      {
        text: 'illuminate',
        chunks: ['il', 'lumin', 'ate'],
        isBoss: true,
        isRecall: true,
        skill: 'Greek & Latin Roots',
        recallClue: '🧠 RECALL CRIT! Root "lumin" (light) = type the verb meaning "to light up" the dark dungeon!',
        speak: 'Recall boss! Lumin means light. Spell the word that means to light up: illuminate!',
        cue: '🔥 BOSS RECALL CRIT — Use root clues or click Peek anytime!'
      },
      {
        text: 'Deflect the Ember Dragon with your Master Blade!',
        chunks: ['De', 'flect'],
        isBoss: true,
        isRecall: false,
        skill: 'Greek & Latin Roots',
        cue: '💥 FINAL STRIKE — Vanquish the Ember Dragon!'
      }
    ],
    obby: [
      {
        text: 'teleport',
        chunks: ['tele', 'port'],
        isBoss: true,
        isRecall: true,
        skill: 'Greek & Latin Roots',
        recallClue: '🧠 RECALL CRIT! Root "tele" (far) + "port" (carry) = type the word for instant travel to a checkpoint!',
        speak: 'Recall boss! Tele means far, port means carry. Spell teleport!',
        cue: '🔥 BOSS RECALL CRIT — Use root clues or click Peek anytime!'
      },
      {
        text: 'Claim the golden crown above the Laser Sky Titan!',
        chunks: ['Laser', 'Sky', 'Titan'],
        isBoss: true,
        isRecall: false,
        skill: 'Comprehension & Fluency',
        cue: '💥 FINAL STRIKE — Conquer the Blox Obby summit!'
      }
    ]
  };

  /* ========================================================================
     TEACHER / PARENT PRESET PACKS (1-Click Science of Reading Missions)
     ======================================================================== */
  const TEACHER_PRESETS = {
    cvc_short_vowels: {
      title: 'Phonics Pack: CVC Short Vowels',
      tier: 'explorer',
      skill: 'CVC Short Vowels',
      items: [
        'cat | Short a: furry pet',
        'map | Short a: treasure guide',
        'bed | Short e: cozy sleep spot',
        'gem | Short e: shiny jewel',
        'dig | Short i: scoop dirt',
        'pig | Short i: farm friend',
        'hop | Short o: big frog jump',
        'box | Short o: mystery crate',
        'sun | Short u: bright sky star',
        'run | Short u: move super fast'
      ]
    },
    digraphs_pack: {
      title: 'Phonics Pack: Digraphs (sh, ch, th, ck)',
      tier: 'explorer',
      skill: 'Digraphs (sh/ch/th/ck)',
      items: [
        'ship | sh says /sh/',
        'dash | sh at the end',
        'wish | sh at the end',
        'chop | ch says /ch/',
        'chat | ch at the start',
        'chip | ch at the start',
        'path | th says /th/',
        'math | th at the end',
        'rock | ck says /k/',
        'lock | ck at the end'
      ]
    },
    morphology_pack: {
      title: 'Morphology: Prefixes & Suffixes',
      tier: 'adventurer',
      skill: 'Prefixes & Suffixes',
      items: [
        'unlock | un- means opposite',
        'unseen | un- means not',
        'rebuild | re- means again',
        'replay | re- means again',
        'preview | pre- means before',
        'helpful | -ful means full of',
        'fearless | -less means without',
        'brightest | -est means most',
        'jumper | -er means one who',
        'crafted | -ed means past tense'
      ]
    },
    roots_pack: {
      title: 'Greek & Latin Roots Challenge',
      tier: 'hero',
      skill: 'Greek & Latin Roots',
      items: [
        'teleport | tele (far) + port (carry)',
        'geology | geo (earth) + logy (study)',
        'biosphere | bio (life) + sphere (globe)',
        'chronicle | chron (time)',
        'construct | con (together) + struct (build)',
        'microscope | micro (small) + scope (look)',
        'astronaut | astro (star) + naut (sailor)',
        'hydropower | hydro (water)',
        'illuminate | lumin (light)',
        'inspect | in (into) + spect (look)'
      ]
    }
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

  /* ========================================================================
     Adaptive Deck Builder (Weaves Spaced-Repetition Tricky Words + Recall Boss)
     ======================================================================== */
  function buildDeck(worldId, tierId, profile, customMission) {
    const world = WORLD_INFO[worldId] || WORLD_INFO.voxel;

    // 1. Custom Teacher / Parent Mission Mode!
    if (customMission && Array.isArray(customMission.items) && customMission.items.length > 0) {
      const skillLabel = customMission.skill || 'Custom Mission';
      const baseDeck = customMission.items.map((item, idx) => ({
        text: item.text,
        cue: item.cue ? `🎯 ${item.cue}` : `🎯 ${customMission.title}`,
        speak: item.text,
        skill: skillLabel,
        chunks: null,
        isBoss: idx === customMission.items.length - 1,
        isRecall: idx === customMission.items.length - 1 && customMission.items.length >= 4,
        recallClue: idx === customMission.items.length - 1
          ? `🧠 BOSS SPELL CHECK! Listen and spell the final mission word${item.cue ? ' (' + item.cue + ')' : ''}!`
          : null
      }));
      return baseDeck;
    }

    // Pull up to 2 due Tricky Words from Leitner Spaced Repetition queue (matching tier length)
    const dueTricky = (profile && KQ.Storage)
      ? KQ.Storage.getDueTrickyWords(profile, 2).filter((tw) => {
          if (tierId === 'explorer') return tw.text.length <= 5 && /^[a-z]+$/.test(tw.text);
          if (tierId === 'adventurer') return tw.text.length >= 3 && tw.text.length <= 14;
          return true;
        })
      : [];

    const deck = [];

    if (tierId === 'explorer') {
      // 3 Letter Sounds -> 3 CVC Short Vowels -> 1-2 Tricky Review -> 2 Digraphs -> 1 Recall Boss!
      const letters = shuffle(EXPLORER_LETTERS).slice(0, 3);
      const cvcs = shuffle(EXPLORER_CVC[worldId] || EXPLORER_CVC.voxel).slice(0, 4);
      const digraphs = shuffle(EXPLORER_DIGRAPHS[worldId] || EXPLORER_DIGRAPHS.voxel).slice(0, 3);

      letters.forEach((l) => deck.push(Object.assign({ isBoss: false, isRecall: false }, l)));

      const reviewCount = Math.min(dueTricky.length, 1);
      for (let i = 0; i < 3 - reviewCount; i++) {
        deck.push(Object.assign({ isBoss: false, isRecall: false, speak: cvcs[i].text }, cvcs[i]));
      }
      for (let i = 0; i < reviewCount; i++) {
        const tw = dueTricky[i];
        deck.push({
          text: tw.text,
          chunks: tw.chunks,
          cue: `🧠 Brain Review! Remember "${tw.text}"?`,
          speak: tw.text,
          skill: tw.skill || 'CVC Short Vowels',
          isBoss: false,
          isRecall: false,
          isReview: true
        });
      }

      // 3 Digraph words (last normal wave)
      deck.push(Object.assign({ isBoss: false, isRecall: false, speak: cvcs[3].text }, cvcs[3]));
      deck.push(Object.assign({ isBoss: false, isRecall: false, speak: digraphs[0].text }, digraphs[0]));
      deck.push(Object.assign({ isBoss: false, isRecall: false, speak: digraphs[1].text }, digraphs[1]));

      // Wave 10: Friendly Recall Mini-Boss (listen & spell a CVC word they just practiced!)
      const bossWord = cvcs[0];
      deck.push({
        text: bossWord.text,
        chunks: bossWord.chunks,
        cue: `👑 Mini-Boss! Beat ${world.bossName}!`,
        recallClue: `🧠 LISTEN & SPELL! Tap 🔊 to hear the word (${bossWord.cue.replace(/^[^\w]+/, '')}) or tap Peek!`,
        speak: `Mini boss! Spell the word: ${bossWord.text}`,
        skill: bossWord.skill,
        isBoss: true,
        isRecall: true
      });
      return deck.slice(0, TIER_CONFIG.explorer.totalWaves);
    }

    if (tierId === 'adventurer') {
      const pool = shuffle(ADVENTURER_BANK[worldId] || ADVENTURER_BANK.voxel);
      const reviewItems = dueTricky.slice(0, 2);
      const normalNeed = 10 - reviewItems.length;

      for (let i = 0; i < normalNeed; i++) {
        const item = pool[i % pool.length];
        deck.push(Object.assign({ isBoss: false, isRecall: false, speak: item.text }, item));
      }
      // Interleave spaced-repetition reviews right in the middle!
      reviewItems.forEach((tw, idx) => {
        const insertAt = Math.min(deck.length, 3 + idx * 3);
        deck.splice(insertAt, 0, {
          text: tw.text,
          chunks: tw.chunks,
          cue: `🧠 Brain Review! Conquer this tricky word!`,
          speak: tw.text,
          skill: tw.skill || 'Prefixes & Suffixes',
          isBoss: false,
          isRecall: false,
          isReview: true
        });
      });

      // Wave 11: Recall Boss Crit (hear & spell one of the morphology/blend words from this round!)
      const recallTarget = pool[0];
      deck.push({
        text: recallTarget.text,
        chunks: recallTarget.chunks,
        cue: `🔥 Boss Wave 1/2 — Recall Crit against ${world.bossName}!`,
        recallClue: `🧠 RECALL CRIT! Listen & type the word: ${recallTarget.cue}`,
        speak: `Boss challenge! Spell the word: ${recallTarget.text}`,
        skill: recallTarget.skill,
        isBoss: true,
        isRecall: true
      });

      // Wave 12: Final Blow phrase
      const finalWord = pool[1];
      deck.push({
        text: `${finalWord.text} ${pool[2].text}`,
        chunks: null,
        cue: `💥 Final Blow! Defeat ${world.bossName}!`,
        speak: `${finalWord.text} ${pool[2].text}`,
        skill: finalWord.skill,
        isBoss: true,
        isRecall: false
      });

      return deck.slice(0, TIER_CONFIG.adventurer.totalWaves);
    }

    // Hero (Ages 11-13)
    const sentences = shuffle(HERO_BANK[worldId] || HERO_BANK.voxel);
    const reviewItems = dueTricky.slice(0, 1);
    const normalCount = 8 - reviewItems.length;

    for (let i = 0; i < normalCount; i++) {
      const s = sentences[i % sentences.length];
      deck.push(Object.assign({ isBoss: false, isRecall: false, speak: s.text }, s));
    }
    if (reviewItems.length) {
      const tw = reviewItems[0];
      deck.splice(3, 0, {
        text: tw.text,
        chunks: tw.chunks,
        cue: `🧠 Brain Review! Master this word for bonus Gems!`,
        speak: tw.text,
        skill: tw.skill || 'Greek & Latin Roots',
        isBoss: false,
        isRecall: false,
        isReview: true
      });
    }

    const bosses = HERO_RECALL_BOSSES[worldId] || HERO_RECALL_BOSSES.voxel;
    bosses.forEach((b) => deck.push(Object.assign({ speak: b.speak || b.text }, b)));
    return deck.slice(0, TIER_CONFIG.hero.totalWaves);
  }

  /* ========================================================================
     Shareable Teacher / Parent Custom Mission URL Codec (Zero-Backend!)
     ======================================================================== */
  function toBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(b64) {
    const norm = b64.replace(/-/g, '+').replace(/_/g, '/');
    const pad = norm.length % 4 ? '='.repeat(4 - (norm.length % 4)) : '';
    const bin = atob(norm + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function parseCustomLines(rawText) {
    return (rawText || '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 15)
      .map((line) => {
        const parts = line.split('|');
        const word = (parts[0] || '').trim().replace(/[^a-zA-Z0-9 .,!?'-]/g, '').slice(0, 48);
        const cue = (parts[1] || '').trim().slice(0, 80);
        return word ? { text: word, cue } : null;
      })
      .filter(Boolean);
  }

  function encodeMissionUrl(mission) {
    const payload = {
      t: (mission.title || 'Custom Spelling Quest').slice(0, 48),
      r: mission.tier || 'adventurer',
      s: (mission.skill || 'Custom Spelling').slice(0, 36),
      w: (mission.items || []).slice(0, 15).map((i) => (i.cue ? `${i.text}|${i.cue}` : i.text))
    };
    const encoded = toBase64Url(JSON.stringify(payload));
    const base = window.location.href.split('?')[0].split('#')[0];
    return `${base}?mission=${encoded}`;
  }

  function decodeMissionFromUrl(searchStr) {
    try {
      const params = new URLSearchParams(searchStr || window.location.search);
      const raw = params.get('mission');
      if (!raw) return null;
      const parsed = JSON.parse(fromBase64Url(raw));
      if (!parsed || !Array.isArray(parsed.w) || !parsed.w.length) return null;
      const items = parseCustomLines(parsed.w.join('\n'));
      if (!items.length) return null;
      return {
        title: String(parsed.t || 'Custom Spelling Quest').slice(0, 48),
        tier: ['explorer', 'adventurer', 'hero'].includes(parsed.r) ? parsed.r : 'adventurer',
        skill: String(parsed.s || 'Custom Spelling').slice(0, 36),
        items
      };
    } catch (_err) {
      return null;
    }
  }

  KQ.Words = {
    WORLD_INFO,
    TIER_CONFIG,
    TEACHER_PRESETS,
    buildDeck,
    parseCustomLines,
    encodeMissionUrl,
    decodeMissionFromUrl
  };
})(window.KeyQuest);
