# Optional Codex handoff: polish the Sunny Run bonus level

Copy this prompt into ChatGPT Codex along with this repository (or push the ZIP to GitHub first):

> You're improving an existing static Phaser 3.80.1 game for GitHub Pages. **Do not rebuild or replace Level 1.** Preserve the current character artwork and keyboard/touch controls. The original level is `MainScene` in `game.js`. A new romantic, funny **Level 2: The Date Raid** is already implemented as `DateRaidScene` in `level2.js`. The `game.js` celebration screen has a Bonus Level button; the HTML loads `assets/level2-data.js` and `level2.js` before `game.js`.
>
> Inspect the actual code before editing. Run the app in a browser and check the full flow: start menu → collect all hearts in Level 1 → original hug → Bonus Level button → boy runs → collect coffee, mango, gulmohar flowers and love letter → cat/puddle setbacks → meet girlfriend → sunset finale → replay buttons. Also test `?level=2`, landscape phone controls, and fresh reload on GitHub Pages.
>
> Fix bugs, animation transitions, Phaser lifecycle issues, collisions, pickup hitboxes, and responsive layouts. Keep the 6-frame boy running animation from `assets/level2/boy-run.png`, existing girl and boy sprite sheets, and sunset ending art. Ensure every pickup is reachable (without requiring pixel-perfect jumps), no obstacle permanently traps the player, and players can restart both levels. Keep the tone cute and funny without making the game frustrating.
>
> Optional improvements after core QA: add a short original cheerful sound effect at gift pickup (with mute toggle), a funny two-line dialogue exchange at the ending, an actual animated hug using the existing `meet` sprite sheet, a progress bar, and light confetti. Respect reduced motion and mute preferences. No backend or build pipeline is required. Keep assets static and GitHub Pages-compatible. Add a short verification checklist and document any files changed.

## A personal touch

The romantic ending text is editable in `level2.js` under `DATE.LOVE_MESSAGE`.
It is currently:

`Every road, every silly detour… I would still choose you. ♥`

You could replace it with a private line your girlfriend will recognise, but keep it short
(around 70 characters) so it fits on a phone in landscape.

## Suggested acceptance checks

- [ ] Original level still runs, jumps, collects all hearts and plays the existing hug.
- [ ] The Bonus Level button transitions without a page reload.
- [ ] Boy runs right with the new 6-frame animation, and can idle, turn and jump.
- [ ] Four gifts are visible, collectible and accounted for in the date-kit HUD.
- [ ] Cats and puddles create funny, nonfatal obstacles.
- [ ] The girlfriend cannot be reached for the finale until all four gifts are collected.
- [ ] Final overlay displays the sunset art, romantic message and functional replay buttons.
- [ ] Controls work with keyboard and multiple fingers on mobile landscape.
- [ ] `?level=2` loads directly; returning to Level 1 does not redirect back.
- [ ] No console errors or missing image assets on GitHub Pages.
