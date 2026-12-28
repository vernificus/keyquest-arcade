# KeyQuest Arcade — Kids Typing Adventure (Ages 5–13)

**KeyQuest Arcade** is a zero-build, kid-friendly browser typing game inspired by four beloved retro and blocky game styles. It runs **100% offline** by opening `index.html` directly on your device, and deploys straight to **GitHub Pages** with zero build steps.

## Game Worlds

1. **Voxel Mine** *(Block Craft style)* — Swing your diamond pickaxe to mine sparkling ores, fend off hopping slimes, and defeat the Obsidian Golem.
2. **Super Hop** *(Retro Jumper style)* — Dash across rolling green hills, bonk floating `?` blocks for coins, stomp shroom critters, and beat the Spiky Shell King.
3. **Pixel Quest** *(Fantasy Quest style)* — Charge your glowing hero blade in an enchanted stone temple, collect emerald gems, and vanquish the Ember Dragon.
4. **Blox Obby** *(Sky Obby style)* — Parkour across neon sky platforms, activate checkpoints, dodge the Laser Sky Titan, and claim the Winner's Crown.

## 3 Skill Tiers for Ages 5–13

- **Explorer (Ages 5–7):** Single letters (starting with home row) and 3-letter phonics words, no time pressure, 5 hearts, gentle feedback, and the color-coded finger keyboard guide ON by default.
- **Adventurer (Ages 8–10):** Full world-themed vocabulary words, combo multipliers (`2x` / `3x`), 4 hearts, and 2-wave boss encounters.
- **Hero (Ages 11–13):** Full action sentences with Shift/capitalization and punctuation, live WPM & accuracy tracking, 3 hearts, and epic boss battles.

## Play Locally on This Device

Simply double-click **`index.html`** in your file explorer to open it in Chrome, Edge, Firefox, or Safari — no installation or internet connection needed!

## Host on GitHub Pages

1. Create a new public repository on GitHub (for example, `keyquest-arcade`).
2. In this folder, run:
   ```powershell
   git init
   git add .
   git commit -m "Initial KeyQuest Arcade typing game"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, then click **Save**.
5. In about a minute, your game will be live at `https://<your-username>.github.io/<your-repo>/`!
