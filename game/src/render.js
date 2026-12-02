// Every pixel of Petalfall: dusk sky, moon, garden floor, the moth, the
// falling petals and thorns, the particles, and the HUD — score across the
// top, lives as wings in the top-right corner, bloom number top-left, and
// the title / pause / game-over screens. Nothing here changes state.
import { W, H, GROUND_Y, PLAYER_Y, MAX_LIVES, WAVE_QUOTA } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPetal(ctx, x, y, size, rot, hue, glow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  if (glow) {
    ctx.shadowColor = `hsl(${hue} 90% 65%)`;
    ctx.shadowBlur = 14;
  }
  ctx.fillStyle = `hsl(${hue} 85% 68%)`;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i / 5) * Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.62, size * 0.42, size * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = `hsl(${hue} 90% 82%)`;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawThorn(ctx, x, y, size, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#241a33';
  ctx.strokeStyle = '#8b7bb8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r1 = size;
    const r2 = size * 0.42;
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a + Math.PI / 8) * r2, Math.sin(a + Math.PI / 8) * r2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c9b8ff';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBloom(ctx, x, y, size, t) {
  const pulse = 1 + Math.sin(t * 5) * 0.12;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#ffd166';
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i / 8) * Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.7, size * 0.34, size * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Luma the moon-moth: cream wings with teal spots, a dark body, antennae
// that lean into the glide. `flap` is 0..1 through the wingbeat.
function drawMoth(ctx, x, y, flap, vx, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const lean = Math.max(-0.22, Math.min(0.22, vx * 0.0004));
  ctx.rotate(lean);
  const open = 0.55 + Math.sin(flap * Math.PI * 2) * 0.45;
  const wing = (side) => {
    ctx.save();
    ctx.scale(side, 1);
    ctx.rotate(-open * 0.5);
    ctx.fillStyle = '#f5e9c8';
    ctx.beginPath();
    ctx.ellipse(26, -14, 30, 20, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(24, 16, 24, 14, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2ec4b6';
    ctx.beginPath();
    ctx.arc(30, -14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(22, 14, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  wing(1);
  wing(-1);
  ctx.fillStyle = '#3a2d4d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2d4d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-3, -20);
  ctx.quadraticCurveTo(-12, -32, -18, -30);
  ctx.moveTo(3, -20);
  ctx.quadraticCurveTo(12, -32, 18, -30);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-3, -8, 2, 0, Math.PI * 2);
  ctx.arc(3, -8, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWingIcon(ctx, x, y, alive) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alive ? 1 : 0.25;
  ctx.fillStyle = alive ? '#f5e9c8' : '#8b7bb8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 7, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = alive ? '#2ec4b6' : '#8b7bb8';
  ctx.beginPath();
  ctx.arc(2, -1, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#17102e');
  g.addColorStop(0.45, '#2c1a4d');
  g.addColorStop(0.8, '#4a2a63');
  g.addColorStop(1, '#5b3358');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // The moon, high on the right.
  ctx.save();
  ctx.shadowColor = '#ffeec2';
  ctx.shadowBlur = 60;
  ctx.fillStyle = '#ffedbe';
  ctx.beginPath();
  ctx.arc(1080, 118, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(214, 186, 140, 0.5)';
  ctx.beginPath();
  ctx.arc(1062, 104, 10, 0, Math.PI * 2);
  ctx.arc(1096, 132, 7, 0, Math.PI * 2);
  ctx.arc(1078, 146, 5, 0, Math.PI * 2);
  ctx.fill();

  // Stars.
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 137.5) % W;
    const sy = (i * 71.3) % 320;
    ctx.globalAlpha = 0.25 + ((i * 13) % 10) / 16;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Fireflies.
  for (const f of world.fireflies) {
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(world.time * f.speed + f.phase));
    ctx.globalAlpha = tw * 0.9;
    ctx.fillStyle = '#ffe66d';
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Garden floor: dark hill, grass blades, sleepy flowers.
  ctx.fillStyle = '#1d1428';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.quadraticCurveTo(W * 0.3, GROUND_Y - 26, W * 0.55, GROUND_Y - 6);
  ctx.quadraticCurveTo(W * 0.8, GROUND_Y + 10, W, GROUND_Y - 12);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f7d5b';
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const gx = (i * 29.7) % W;
    const gh = 10 + ((i * 7) % 16);
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 6);
    ctx.quadraticCurveTo(gx + 4, GROUND_Y - gh, gx + 8, GROUND_Y - gh - 4);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const fx = (i * 107.3 + 40) % W;
    ctx.fillStyle = `hsl(${(i * 47) % 360} 70% 65%)`;
    ctx.beginPath();
    ctx.arc(fx, GROUND_Y + 22, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHud(ctx, world) {
  ctx.save();
  ctx.textBaseline = 'middle';
  // Bloom number, top-left.
  ctx.fillStyle = '#c9b8ff';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`BLOOM ${world.wave}`, 28, 40);
  ctx.fillStyle = '#8b7bb8';
  ctx.font = '500 17px system-ui, sans-serif';
  ctx.fillText(`petals ${world.quotaCaught}/${WAVE_QUOTA(world.wave)}`, 28, 68);
  // Score, top-centre, big.
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 46px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(world.score.toLocaleString('en-US'), W / 2, 42);
  ctx.fillStyle = '#c9b8ff';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('SCORE', W / 2, 76);
  if (world.combo > 1) {
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText(`COMBO ×${Math.min(world.combo, 5)}`, W / 2, 104);
  }
  // Lives as wings, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#c9b8ff';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('LIVES', W - 28, 28);
  for (let i = 0; i < MAX_LIVES; i++) {
    drawWingIcon(ctx, W - 44 - i * 32, 52, i < world.lives);
  }
  if (world.time < world.slowUntil) {
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText('SLOW — golden bloom', W - 28, 82);
  }
  ctx.restore();
}

function drawItems(ctx, world) {
  for (const it of world.items) {
    if (it.kind === 'petal') drawPetal(ctx, it.x, it.y, it.size, it.rot, it.hue, false);
    else if (it.kind === 'thorn') drawThorn(ctx, it.x, it.y, it.size, it.rot);
    else drawBloom(ctx, it.x, it.y, it.size, world.time);
  }
  for (const p of world.parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = `hsl(${p.hue} 90% 70%)`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of world.floats) {
    ctx.globalAlpha = Math.max(0, f.life / 0.9);
    ctx.fillStyle = `hsl(${f.hue} 95% 75%)`;
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawToast(ctx, world) {
  if (world.toastT <= 0 || !world.toast) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, world.toastT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(world.toast, W / 2, 150);
  ctx.restore();
}

function drawTitle(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 10, 36, 0.45)';
  ctx.fillRect(0, 0, W, H);
  drawMoth(ctx, W / 2, 250, world.time * 1.2, 0, 2.1);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 92px system-ui, sans-serif';
  ctx.fillText('PETALFALL', W / 2, 420);
  ctx.fillStyle = '#ffd166';
  ctx.font = '600 28px system-ui, sans-serif';
  ctx.fillText('a moon-moth arcade', W / 2, 462);
  ctx.fillStyle = '#e8ddff';
  ctx.font = '500 22px system-ui, sans-serif';
  ctx.fillText('Catch the falling petals. Dodge the thorns. Golden blooms slow the night.', W / 2, 522);
  ctx.fillText('← → or mouse to glide · P pauses · M mutes', W / 2, 556);
  if (Math.floor(world.time * 2) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 30px system-ui, sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO START', W / 2, 622);
  }
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 10, 36, 0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText('PAUSED', W / 2, 340);
  ctx.fillStyle = '#c9b8ff';
  ctx.font = '500 24px system-ui, sans-serif';
  ctx.fillText('Press P or click to keep flying', W / 2, 396);
  ctx.restore();
}

function drawGameOver(ctx, world) {
  const over = world.over || { score: world.score, wave: world.wave, caught: world.caught, bestCombo: world.bestCombo };
  ctx.save();
  ctx.fillStyle = 'rgba(18, 10, 36, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#241a33';
  roundRect(ctx, W / 2 - 320, 150, 640, 420, 24);
  ctx.fill();
  ctx.strokeStyle = '#8b7bb8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText('THE GARDEN SLEEPS', W / 2, 210);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillText('GAME OVER', W / 2, 258);
  ctx.fillStyle = '#c9b8ff';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', W / 2, 306);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 72px system-ui, sans-serif';
  ctx.fillText(over.score.toLocaleString('en-US'), W / 2, 372);
  ctx.fillStyle = '#e8ddff';
  ctx.font = '500 22px system-ui, sans-serif';
  ctx.fillText(`Bloom reached ${over.wave}  ·  Petals caught ${over.caught}  ·  Best combo ×${over.bestCombo}`, W / 2, 436);
  if (Math.floor(world.time * 2) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText('PRESS R TO PLAY AGAIN', W / 2, 512);
  }
  ctx.restore();
}

export function render(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake * 7;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawSky(ctx, world);
  drawItems(ctx, world);
  if (world.mode !== 'title') {
    drawMoth(ctx, world.playerX, PLAYER_Y, world.time * 1.6, world.playerVX, 1);
  }
  drawHud(ctx, world);
  drawToast(ctx, world);
  if (world.mode === 'title') drawTitle(ctx, world);
  else if (world.mode === 'paused') drawPaused(ctx);
  else if (world.mode === 'over') drawGameOver(ctx, world);
  ctx.restore();
}
