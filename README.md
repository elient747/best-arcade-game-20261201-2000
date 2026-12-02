# Petalfall — a moon-moth arcade

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/elient747/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/elient747/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original arcade game that plays offline in a desktop browser from
static files — no network, no build step, no libraries. Luma the
moon-moth glides across a night garden, catching falling petals,
dodging thorns, and clearing one bloom after another. Entry for
make.fun's
[Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000)
bounty ($100, 50 places).

## Play

Serve `game/` with any static server and open `index.html`. Controls:

- **← → / A D** — glide left and right
- **Mouse** — the moth glides toward the pointer
- **Space / click** — start, restart after game over
- **P** — pause · **M** — mute

## The loop

- **Catch petals** (+10 × combo, up to ×5) to fill the bloom's quota.
  Missing a petal breaks the combo; a thorn costs a life.
- **Golden blooms** (+50) give a life back and slow the falling garden
  for 5 seconds.
- **Clear a bloom** (+100 × bloom number) and the wind picks up: faster
  drops, denser garden, higher stakes.
- **Three lives.** When the last wing is lost, the garden sleeps and the
  game-over panel shows the final score.
- **Score:** petals caught, combo, blooms cleared, golden blooms.

## Files

- `main.ts` — the hand-in program (Node 22, stdlib only): empties the
  output folder's contents (never the folder itself), copies `game/` and
  `screenshots/` to it, and writes `dossier.json` with the vendored
  make.fun library.
- `game/index.html` — the page; `game/src/` — the game, one file per job:
  `main.js` (loop + boot), `world.js` (state, spawning, waves, scoring),
  `render.js` (all drawing + HUD + screens), `input.js` (keyboard +
  mouse), `audio.js` (procedural WebAudio sounds), `shots.js`
  (deterministic screenshot scenes), `random.js` (seeded RNG),
  `config.js` (tuning).
- `screenshots/` — 4 real renders of the game's own code in desktop
  Chrome: bloom 2 mid-catch, bloom 4 in a storm, the game-over panel,
  and the title screen.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Screenshot scenes

The game reads `?shot=play|wave|gameover|title&seed=1` to stage one
honest moment of play deterministically — the same code path as live
play, with the clock, score, lives and falling garden set for that
scene, rendered frozen so the capture is stable.

## Licence

MIT — see `LICENSE`.
