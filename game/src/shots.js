// Deterministic screenshot scenes for Petalfall. With ?shot=<name>&seed=1
// the page stages one honest moment of play — the same code path as live
// play, with the clock, score, lives and falling garden set for that
// scene — and the main loop renders it frozen, so the capture is stable.
// Names: title (title screen), play (bloom 2 mid-catch), wave (bloom 4,
// dense, one life down), gameover (final score on the panel).
import { W } from './config.js';
import { rand } from './random.js';
import { startGame } from './world.js';

function scatter(world, count, kinds) {
  const rng = world.rng;
  for (let i = 0; i < count; i++) {
    const kind = kinds[i % kinds.length];
    world.items.push({
      kind,
      x: rand(rng, 60, W - 60),
      y: rand(rng, 90, 520),
      vy: 150,
      sway: rand(rng, 20, 60),
      phase: rand(rng, 0, Math.PI * 2),
      freq: rand(rng, 0.8, 1.6),
      rot: rand(rng, 0, Math.PI * 2),
      vr: rand(rng, -0.8, 0.8),
      size: kind === 'bloom' ? 22 : kind === 'thorn' ? 20 : rand(rng, 14, 19),
      hue: [328, 45, 285, 160, 200][Math.floor(rng() * 5)],
    });
  }
}

export function stageShot(world, name) {
  world.time = 3.2; // frozen clock: wing flap and fireflies sit still
  world.toast = '';
  world.toastT = 0;
  if (name === 'title') {
    world.mode = 'title';
    world.score = 0;
    world.lives = 3;
    world.wave = 1;
    world.combo = 0;
    scatter(world, 7, ['petal', 'petal', 'petal', 'bloom']);
    return;
  }
  startGame(world);
  world.time = 3.2;
  world.toast = '';
  world.toastT = 0;
  if (name === 'play') {
    world.mode = 'play';
    world.wave = 2;
    world.score = 340;
    world.combo = 3;
    world.bestCombo = 3;
    world.caught = 21;
    world.quotaCaught = 7;
    world.lives = 3;
    world.playerX = 480;
    scatter(world, 9, ['petal', 'petal', 'petal', 'thorn', 'petal', 'bloom']);
  } else if (name === 'wave') {
    world.mode = 'play';
    world.wave = 4;
    world.score = 1250;
    world.combo = 5;
    world.bestCombo = 5;
    world.caught = 58;
    world.quotaCaught = 18;
    world.lives = 2;
    world.playerX = 820;
    world.toast = 'BLOOM 4 — the wind picks up';
    world.toastT = 99;
    scatter(world, 15, ['petal', 'petal', 'thorn', 'petal', 'thorn', 'petal', 'bloom']);
  } else if (name === 'gameover') {
    world.mode = 'over';
    world.wave = 5;
    world.score = 1870;
    world.combo = 0;
    world.bestCombo = 5;
    world.caught = 63;
    world.lives = 0;
    world.playerX = 640;
    world.over = { score: 1870, wave: 5, caught: 63, bestCombo: 5 };
    scatter(world, 5, ['petal', 'petal', 'thorn']);
  } else {
    world.mode = 'title';
  }
}
