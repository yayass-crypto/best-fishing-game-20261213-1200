[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/yayass-crypto/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/yayass-crypto/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Prism Shoal — a fishing day in three depths

Built for [make.fun's "Make the best fishing game" bounty](https://make.fun/bounty/best-fishing-game-20261213-1200) ($100 USDC).
An original fishing game: plain static files, no libraries, no network requests, all art and sound drawn/synthesised in code.

Three days, one dock, twelve species hiding in three labelled depth zones — the Shallows, Midwater and the Deep.
Charge a cast, watch the bobber, strike on the **!**, then win the tension duel: hold to reel, ease off when the
fish surges or the tension needle nears red, or the line snaps. Every catch is counted in the basket and written
into the day log; the dockside Fish Market sells the basket and stocks Pink Shrimp, Glow Lures and better rods.
Earn **320 coins** before the third dusk to take the Prism Trophy, and fill the 12-species Shoal Almanac on the way.

## Controls

- **1 / 2 / 3** or **W/S** or click a depth band — choose Shallows / Midwater / the Deep
- **Hold Space / mouse, release** — charge and cast (power meter)
- **Space / click on the !** — strike and hook (too early spooks the fish)
- **Hold Space / mouse** — reel in; release to let tension fall during a surge
- **B** — Fish Market & tackle shop (sell basket, buy bait/rods, read the day log)
- **L** — Shoal Almanac · **P** pause · **M** mute · **R** restart

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Screenshots are staged deterministically: `?shot=title|duel|caught|shop&seed=7`
plays the real state forward and paints the scene (see `shots.json`).

## Layout

- `main.ts` — entry program: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`.
- `vendor/makefun-game.ts` — copied from the kit unchanged.
- `game/index.html` (840 B first load) + `game/src/` one-job modules:
  `config.js` (species/zones/shop data), `random.js` (seeded RNG), `world.js` (rules),
  `render.js` (papercut canvas art + HUD), `input.js`, `audio.js` (WebAudio), `shots.js`, `main.js`.
- `screenshots/` — real renders of the game's own code.

MIT licensed (see `LICENSE`).
