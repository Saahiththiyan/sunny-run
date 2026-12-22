# Sunny Run

A small side-scrolling browser game built with [Phaser 3](https://phaser.io/).
Collect every heart, then run to him at the end of the level.

**Play:** https://saahiththiyan.github.io/sunny-run/

## Controls

| | Keyboard | Phone / tablet |
|---|---|---|
| Start | Enter, or click Start | Tap Start |
| Run | ← → or A D | Hold ◀ ▶ |
| Jump | ↑, W or Space | ▲ |
| Restart | R | Tap the win screen |

On phones, play in landscape. Use ⛶ for fullscreen, or on iPhone, Share → Add to Home Screen.

## Files

- `index.html`: the page (open it directly, no build step). It also holds the start menu, which shows straight away and doubles as the loading screen.
- `game.js`: all game code. Speeds, sizes and animation timings are at the top.
- `assets/sprites-data.js`: the sprite sheets embedded as data URIs, so the game also works by double-clicking `index.html`
- `assets/*.png`: the processed sprite sheets (transparent background, frames in a row)
- `assets/sprites.json`, `assets/meet.json`: frame sizes for those sheets
- `assets/bg/`: background layers cut from `background-sheet-original.webp`. That's the sky-and-hills strip (made to tile seamlessly), 8 clouds, and gulmohar, mango and pine trees. Sizes are in `background.json`.
- `assets/background-data.js`: those background images embedded as data URIs
- `assets/ui/`: start-menu and ending art (logo, Start button, couple, Together at Last) cut from `ui-sheet-original.webp`
- `assets/ui-data.js`: the Together at Last art embedded for the in-game ending
- `assets/*-original.*`: the original artwork the sheets were made from

Layer settings (parallax speeds, tree spacing and sizes, cloud count) are in `BG` at the top of `game.js`.

## New in this edition — Level 2: The Date Raid ♥

This release **preserves the original level** (the girl collects hearts and runs to the boy),
and unlocks a surprise **bonus level** when she reaches him. Instead of restarting on tap,
the original win screen now has two buttons:

- **BONUS LEVEL ▶** — unlocks The Date Raid, with the boyfriend as playable character.
- **Replay Level 1** — replays the original game.

### The story

This time **he** runs through a sunset garden to **her**, collecting a ridiculous "perfect
 date kit": a coffee, a mango, a bunch of gulmohar flowers, and a love letter. Two cats and
 two puddles add harmless comic setbacks — no lives, no harsh penalties. When he has all four
 gifts and reaches her, a special illustrated sunset reunion appears along with a personal
 message and **Play Again / Level 1** buttons.

The original girl idle, boy idle, trees and clouds are reused. New assets: six-frame boy-run
sprite, illustrated collectible icons and cat/puddle obstacles, falling flower petals, and an
original romantic sunset ending. The sunset landscape itself is generated seamlessly at
runtime so it parallax-scrolls smoothly.

### Play

- Start Level 1 as normal, collect all hearts, hug the boy, then select **BONUS LEVEL**.
- For quicker testing of the new level, add **`?level=2`** to the end of the URL.
- Keyboard: **←/→** or **A/D** to move, **↑ / W / Space** to jump; **R** to restart.
- Mobile: hold the **◀ ▶** buttons to run and tap **▲** to jump (landscape recommended).

### Customise

Edit the `DATE` constant near the top of **`level2.js`**:

- `LOVE_MESSAGE`: the sentence revealed on the romantic ending screen.
- `items`: collectible positions, labels, and silly messages.
- `WORLD` / `GIRL_X`: level length and end location (adjust pickups and trees if changing these).

No installation or bundler needed. Upload the files to the same GitHub Pages repository;
**`index.html`** is still the entry point and the existing Phaser CDN stays unchanged.
Original files remain in the project; the added JavaScript and assets are self-contained.

### What changed

- Modified: `game.js`, `index.html`, `README.md`
- Added: `level2.js`, `assets/level2-data.js`, `assets/level2/*`, `CODEX_PROMPT.md`

### Development notes

The level uses `DateRaidScene`, a second Phaser 3 scene in `level2.js` loaded before `game.js`.
Level 1 transitions using `this.scene.start('date-raid')`. All bonus assets are included both
as individual PNG/JPG files and as data URIs in `assets/level2-data.js` so the game follows
the original project's no-build, local-file-friendly convention. If you modify any image,
regenerate `assets/level2-data.js` from the replaced image bytes.

Original Phaser loaded from: `https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js`.
