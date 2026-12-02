// Petalfall's world: the moth, the falling garden, the waves, the score.
// Pure state + update; nothing here touches the canvas, so the same code
// runs live play and the staged screenshot scenes.
import {
  W, H, GROUND_Y, PLAYER_Y, PLAYER_SPEED, PLAYER_HALF, MAX_LIVES,
  COMBO_MAX, FALL_BASE, FALL_PER_WAVE, WAVE_QUOTA, WAVE_CLEAR_BONUS,
  PETAL_POINTS, BLOOM_POINTS, SPAWN_BASE, SPAWN_PER_WAVE, SPAWN_MIN,
  SLOW_SECONDS,
} from './config.js';
import { mulberry32, rand, weighted } from './random.js';

const PETAL_HUES = [328, 45, 285, 160, 200]; // pink, gold, violet, mint, sky

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const fireflies = [];
  for (let i = 0; i < 42; i++) {
    fireflies.push({
      x: rand(rng, 0, W),
      y: rand(rng, 40, 560),
      r: rand(rng, 1.2, 2.6),
      phase: rand(rng, 0, Math.PI * 2),
      speed: rand(rng, 0.4, 1.4),
    });
  }
  return {
    seed,
    rng,
    mode: 'title', // 'title' | 'play' | 'paused' | 'over'
    time: 0,
    score: 0,
    lives: MAX_LIVES,
    wave: 1,
    combo: 0,
    bestCombo: 0,
    caught: 0,
    missed: 0,
    quotaCaught: 0,
    items: [],
    parts: [],
    floats: [],
    fireflies,
    playerX: W / 2,
    playerVX: 0,
    spawnT: 0.5,
    shake: 0,
    slowUntil: -1,
    toast: '',
    toastT: 0,
    over: null, // { score, wave, caught, bestCombo } at game over
    muted: false,
  };
}

export function startGame(world) {
  world.mode = 'play';
  world.time = 0;
  world.score = 0;
  world.lives = MAX_LIVES;
  world.wave = 1;
  world.combo = 0;
  world.bestCombo = 0;
  world.caught = 0;
  world.missed = 0;
  world.quotaCaught = 0;
  world.items = [];
  world.parts = [];
  world.floats = [];
  world.playerX = W / 2;
  world.spawnT = 0.6;
  world.shake = 0;
  world.slowUntil = -1;
  world.toast = 'BLOOM 1 — catch the petals';
  world.toastT = 2.2;
  world.over = null;
}

function spawnItem(world) {
  const rng = world.rng;
  const kind = weighted(rng, [['petal', 0.62], ['thorn', 0.3], ['bloom', 0.08]]);
  const speed = FALL_BASE + FALL_PER_WAVE * (world.wave - 1) + rand(rng, 0, 50);
  const item = {
    kind,
    x: rand(rng, 40, W - 40),
    y: -30,
    vy: speed,
    sway: rand(rng, 20, 70),
    phase: rand(rng, 0, Math.PI * 2),
    freq: rand(rng, 0.8, 1.8),
    rot: rand(rng, 0, Math.PI * 2),
    vr: rand(rng, -1.2, 1.2),
    size: kind === 'bloom' ? 22 : kind === 'thorn' ? 20 : rand(rng, 14, 19),
    hue: PETAL_HUES[Math.floor(rng() * PETAL_HUES.length)],
  };
  world.items.push(item);
}

function burst(world, x, y, hue, n) {
  for (let i = 0; i < n; i++) {
    const a = world.rng() * Math.PI * 2;
    const sp = rand(world.rng, 40, 170);
    world.parts.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: rand(world.rng, 0.35, 0.7), max: 0.7, hue, size: rand(world.rng, 2, 4.5),
    });
  }
}

function floatText(world, x, y, text, hue) {
  world.floats.push({ x, y, text, hue, life: 0.9 });
}

export function update(world, dt, input, sfx) {
  world.time += dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 3);
  if (world.toastT > 0) world.toastT -= dt;

  // Fireflies always drift, whatever the screen.
  for (const f of world.fireflies) {
    f.x += Math.sin(world.time * f.speed + f.phase) * 12 * dt;
    f.y += Math.cos(world.time * f.speed * 0.7 + f.phase) * 8 * dt;
  }

  if (world.mode === 'title') {
    if (input.confirm()) {
      sfx.ensure();
      sfx.startJingle();
      startGame(world);
    }
    return;
  }

  if (world.mode === 'over') {
    if (input.consume('r') || input.confirm()) {
      sfx.ensure();
      sfx.startJingle();
      startGame(world);
    }
    return;
  }

  if (world.mode === 'paused') {
    if (input.consume('p') || input.consume('escape') || input.confirm()) world.mode = 'play';
    return;
  }

  // ---- play ----
  if (input.consume('p') || input.consume('escape')) {
    world.mode = 'paused';
    return;
  }
  if (input.consume('m')) {
    world.muted = sfx.toggleMute();
  }

  const slowed = world.time < world.slowUntil;
  const step = slowed ? dt * 0.55 : dt;

  // Steer: keyboard wins while held; otherwise glide toward the mouse.
  const target = input.mouseSeen ? input.mouseX : null;
  if (input.left()) {
    world.playerX -= PLAYER_SPEED * dt;
    world.playerVX = -PLAYER_SPEED;
  } else if (input.right()) {
    world.playerX += PLAYER_SPEED * dt;
    world.playerVX = PLAYER_SPEED;
  } else if (target !== null) {
    const dx = target - world.playerX;
    world.playerX += dx * Math.min(1, dt * 10);
    world.playerVX = dx * 10;
  } else {
    world.playerVX = 0;
  }
  world.playerX = Math.max(PLAYER_HALF, Math.min(W - PLAYER_HALF, world.playerX));

  // Spawn drops; faster and denser as blooms pass.
  world.spawnT -= step;
  if (world.spawnT <= 0) {
    spawnItem(world);
    const interval = Math.max(SPAWN_MIN, SPAWN_BASE - SPAWN_PER_WAVE * (world.wave - 1));
    world.spawnT = interval * rand(world.rng, 0.7, 1.3);
  }

  // Fall, sway, collide.
  for (let i = world.items.length - 1; i >= 0; i--) {
    const it = world.items[i];
    it.y += it.vy * step;
    it.x += Math.sin(world.time * it.freq + it.phase) * it.sway * step;
    it.rot += it.vr * step;
    if (it.y > H + 30) {
      if (it.kind === 'petal') {
        world.missed += 1;
        if (world.combo > 0) world.combo = 0;
      }
      world.items.splice(i, 1);
      continue;
    }
    const nearY = it.y > PLAYER_Y - 34 && it.y < PLAYER_Y + 34;
    const nearX = Math.abs(it.x - world.playerX) < PLAYER_HALF + 6;
    if (nearY && nearX) {
      if (it.kind === 'petal') {
        world.combo += 1;
        world.bestCombo = Math.max(world.bestCombo, world.combo);
        const gained = PETAL_POINTS * Math.min(world.combo, COMBO_MAX);
        world.score += gained;
        world.caught += 1;
        world.quotaCaught += 1;
        burst(world, it.x, it.y, it.hue, 8);
        floatText(world, it.x, it.y - 14, `+${gained}`, it.hue);
        sfx.catchNote(world.combo);
        if (world.quotaCaught >= WAVE_QUOTA(world.wave)) {
          const bonus = WAVE_CLEAR_BONUS(world.wave);
          world.score += bonus;
          world.wave += 1;
          world.quotaCaught = 0;
          world.toast = `BLOOM ${world.wave} — the wind picks up  (+${bonus})`;
          world.toastT = 2.4;
          sfx.waveClear();
        }
      } else if (it.kind === 'bloom') {
        world.score += BLOOM_POINTS;
        if (world.lives < MAX_LIVES) world.lives += 1;
        world.slowUntil = world.time + SLOW_SECONDS;
        burst(world, it.x, it.y, 45, 14);
        floatText(world, it.x, it.y - 14, `+${BLOOM_POINTS} SLOW`, 45);
        sfx.bloomNote();
      } else {
        // Thorn: a life lost, combo gone, a shake and a thud.
        world.lives -= 1;
        world.combo = 0;
        world.shake = 1;
        burst(world, it.x, it.y, 280, 10);
        sfx.thornHit();
        if (world.lives <= 0) {
          world.mode = 'over';
          world.over = {
            score: world.score,
            wave: world.wave,
            caught: world.caught,
            bestCombo: world.bestCombo,
          };
          sfx.gameOver();
        }
      }
      world.items.splice(i, 1);
    }
  }

  // Particles and floating texts fade out.
  for (let i = world.parts.length - 1; i >= 0; i--) {
    const p = world.parts[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 60 * dt;
    p.life -= dt;
    if (p.life <= 0) world.parts.splice(i, 1);
  }
  for (let i = world.floats.length - 1; i >= 0; i--) {
    const f = world.floats[i];
    f.y -= 46 * dt;
    f.life -= dt;
    if (f.life <= 0) world.floats.splice(i, 1);
  }
}
