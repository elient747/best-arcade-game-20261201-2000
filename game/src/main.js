// Petalfall boot: canvas, input, sound, world, and the frame loop.
// Live play runs the loop for real; with ?shot=<name>&seed=<n> the page
// stages one frozen scene instead, so a screenshot is the same every time.
import { W, H } from './config.js';
import { Input } from './input.js';
import { Sfx } from './audio.js';
import { createWorld, update } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1');

const world = createWorld(Number.isFinite(seed) ? seed : 1);
const input = new Input(canvas);
const sfx = new Sfx();

const status = document.getElementById('status');
function announce() {
  if (!status) return;
  if (world.mode === 'title') status.textContent = 'Petalfall title screen. Press Space to start.';
  else if (world.mode === 'over') status.textContent = `Game over. Final score ${world.score}. Press R to play again.`;
  else status.textContent = `Score ${world.score}, bloom ${world.wave}, ${world.lives} lives.`;
}

if (shot) {
  stageShot(world, shot);
  announce();
} else {
  // First gesture wakes the sound; browsers stay silent before one.
  const wake = () => sfx.ensure();
  window.addEventListener('keydown', wake, { once: true });
  canvas.addEventListener('mousedown', wake, { once: true });
}

let last = performance.now();
let announcedMode = world.mode;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    update(world, dt, input, sfx);
    if (world.mode !== announcedMode) {
      announcedMode = world.mode;
      announce();
    }
  }
  render(ctx, world);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
