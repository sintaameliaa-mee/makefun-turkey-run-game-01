// Turkey Escape — every pixel is drawn here with canvas vector art: the
// turkey, the farmer, fences, ovens, knives, corn, and the farmyard,
// barnyard and kitchen backdrops that change as the run goes on.
import { CONFIG } from './config.js';

function sky(ctx, stage, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(1, stage.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function cloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,.92)';
  ctx.beginPath();
  ctx.ellipse(x, y, 34 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 24 * s, y + 4 * s, 24 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 26 * s, y + 5 * s, 22 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function hills(ctx, scroll, w, groundY, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= w; x += 8) {
    const y = groundY - 46 - Math.sin((x + scroll * 0.35) / 190) * 26
      - Math.sin((x + scroll * 0.35) / 61) * 8;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, groundY);
  ctx.closePath();
  ctx.fill();
}

function barn(ctx, x, baseY) {
  ctx.fillStyle = '#a93226';
  ctx.fillRect(x, baseY - 118, 150, 118);
  ctx.fillStyle = '#7e241a';
  ctx.beginPath();
  ctx.moveTo(x - 8, baseY - 118); ctx.lineTo(x + 75, baseY - 172); ctx.lineTo(x + 158, baseY - 118);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 5;
  ctx.strokeRect(x + 52, baseY - 78, 46, 78);
  ctx.beginPath(); ctx.moveTo(x + 52, baseY - 78); ctx.lineTo(x + 98, baseY);
  ctx.moveTo(x + 98, baseY - 78); ctx.lineTo(x + 52, baseY); ctx.stroke();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath(); ctx.arc(x + 75, baseY - 138, 13, 0, Math.PI * 2); ctx.fill();
}

function kitchenWall(ctx, w, h, groundY) {
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(0, 0, w, groundY);
  ctx.strokeStyle = 'rgba(120,90,60,.35)'; ctx.lineWidth = 2;
  for (let y = 24; y < groundY; y += 48) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  for (let x = 24; x < w; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, groundY); ctx.stroke();
  }
  // Window with the moonlit yard outside — freedom is out there.
  ctx.fillStyle = '#2c4a6b';
  ctx.fillRect(620, 60, 220, 150);
  ctx.fillStyle = '#f7e8b0';
  ctx.beginPath(); ctx.arc(700, 110, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(724, 60, 12, 150); ctx.fillRect(620, 128, 220, 12);
  // Hanging pots and a carving board — the kitchen means business.
  ctx.strokeStyle = '#5b4636'; ctx.lineWidth = 4;
  for (const px of [120, 190, 260]) {
    ctx.beginPath(); ctx.moveTo(px, 30); ctx.lineTo(px, 62); ctx.stroke();
    ctx.fillStyle = '#444'; ctx.beginPath(); ctx.arc(px, 78, 20, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = '#8a6b46';
  ctx.fillRect(330, 190, 190, 16);
}

function drawGround(ctx, scroll, w, groundY, h) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.fillStyle = '#a8763e';
  ctx.fillRect(0, groundY, w, 10);
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  for (let i = 0; i < 24; i++) {
    const x = ((i * 137 - scroll * 1.0) % (w + 80) + w + 80) % (w + 80) - 40;
    ctx.beginPath(); ctx.ellipse(x, groundY + 26 + (i % 3) * 18, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCorn(ctx, x, y, t) {
  const bob = Math.sin(t * 3 + x * 0.05) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#3f7a2e';
  ctx.beginPath(); ctx.ellipse(-11, 6, 5, 12, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(11, 6, 5, 12, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.ellipse(0, 0, 10, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d99e06';
  for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) {
    ctx.beginPath(); ctx.arc(c * 4, r * 7, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawFence(ctx, o) {
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(o.x, o.y - o.h, 8, o.h);
  ctx.fillRect(o.x + o.w - 8, o.y - o.h, 8, o.h);
  ctx.fillStyle = '#9c6b33';
  ctx.fillRect(o.x - 4, o.y - o.h + 8, o.w + 8, 9);
  ctx.fillRect(o.x - 4, o.y - o.h + 30, o.w + 8, 9);
}

function drawHay(ctx, o) {
  ctx.fillStyle = '#e0a92e';
  ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y - o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b57f14'; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y - o.h / 2, 12 + Math.abs(i) * 7, 0.3 * i, Math.PI - 0.3 * i);
    ctx.stroke();
  }
}

function drawOven(ctx, o, t) {
  ctx.fillStyle = '#3c3c46';
  ctx.fillRect(o.x, o.y - o.h, o.w, o.h);
  ctx.fillStyle = '#23232c';
  ctx.fillRect(o.x + 6, o.y - o.h + 34, o.w - 12, o.h - 42);
  const flick = 0.7 + Math.sin(t * 9 + o.x) * 0.3;
  ctx.fillStyle = `rgba(255,${Math.floor(120 + 60 * flick)},20,${flick})`;
  ctx.beginPath();
  ctx.moveTo(o.x + 14, o.y - 10);
  ctx.quadraticCurveTo(o.x + o.w / 2, o.y - 44, o.x + o.w - 14, o.y - 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.font = '900 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', o.x + o.w / 2, o.y - o.h + 22);
  ctx.fillStyle = '#55555f';
  ctx.fillRect(o.x + o.w / 2 - 14, o.y - o.h - 16, 28, 16);
}

function drawKnife(ctx, o, t) {
  ctx.save();
  ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
  ctx.rotate(Math.sin(t * 6 + o.x * 0.02) * 0.08);
  ctx.fillStyle = '#c0c8d0';
  ctx.beginPath();
  ctx.moveTo(-28, -5); ctx.lineTo(14, -7); ctx.lineTo(28, 0); ctx.lineTo(14, 7); ctx.lineTo(-28, 5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-28, -6, 16, 12);
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-34, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-52, 0); ctx.stroke();
  ctx.restore();
}

export function drawObstacle(ctx, o, t) {
  if (o.kind === 'fence') drawFence(ctx, o);
  else if (o.kind === 'hay') drawHay(ctx, o);
  else if (o.kind === 'oven') drawOven(ctx, o, t);
  else if (o.kind === 'knife') drawKnife(ctx, o, t);
}

export function drawTurkey(ctx, tk, t) {
  const bob = tk.grounded ? Math.abs(Math.sin(tk.runPhase)) * 3 : 0;
  const squash = tk.ducking ? 0.62 : 1;
  ctx.save();
  ctx.translate(tk.x, tk.y - bob);
  if (tk.invulnerable && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.scale(1, squash);
  const legSwing = tk.grounded ? Math.sin(tk.runPhase) * 10 : 6;
  // Legs
  ctx.strokeStyle = '#e07830'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(-6 + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -14); ctx.lineTo(6 - legSwing, 0); ctx.stroke();
  // Tail feathers
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-20, -38); ctx.rotate(i * 0.42 - 0.35);
    ctx.beginPath(); ctx.ellipse(0, -16, 8, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 === 0 ? '#c98a3d' : '#8a5a2b';
    ctx.restore();
  }
  // Body
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath(); ctx.ellipse(0, -30, 26, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a8763e';
  ctx.beginPath(); ctx.ellipse(4, -24, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
  // Wing
  ctx.fillStyle = '#5d3517';
  ctx.beginPath(); ctx.ellipse(-4, -30, 14, 9, -0.4 + Math.sin(tk.runPhase) * 0.12, 0, Math.PI * 2); ctx.fill();
  // Neck + head
  ctx.fillStyle = '#a8763e';
  ctx.fillRect(14, -62, 10, 26);
  ctx.fillStyle = '#d9a05b';
  ctx.beginPath(); ctx.arc(20, -64, 12, 0, Math.PI * 2); ctx.fill();
  // Beak + wattle + eye
  ctx.fillStyle = '#e07830';
  ctx.beginPath(); ctx.moveTo(30, -66); ctx.lineTo(42, -62); ctx.lineTo(30, -58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.ellipse(28, -54, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath(); ctx.arc(23, -67, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(24, -68, 0.9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, farmer, groundY, t) {
  const x = farmer.x;
  if (x < -90) return; // off-screen left: still chasing, just out of frame
  const bob = Math.abs(Math.sin(farmer.runPhase)) * 3;
  const legSwing = Math.sin(farmer.runPhase) * 12;
  ctx.save();
  ctx.translate(x, groundY - bob);
  // Legs (blue overalls)
  ctx.strokeStyle = '#2c4a7a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-6 + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -34); ctx.lineTo(6 - legSwing, 0); ctx.stroke();
  // Body: red shirt + blue overalls
  ctx.fillStyle = '#b3392e';
  ctx.fillRect(-16, -72, 32, 40);
  ctx.fillStyle = '#2c4a7a';
  ctx.fillRect(-13, -52, 26, 20);
  // Pitchfork arm
  ctx.strokeStyle = '#c98a3d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(10, -64); ctx.lineTo(30, -96); ctx.stroke();
  ctx.strokeStyle = '#888'; ctx.lineWidth = 3;
  for (const dx of [-5, 0, 5]) {
    ctx.beginPath(); ctx.moveTo(30 + dx, -96); ctx.lineTo(30 + dx, -108); ctx.stroke();
  }
  // Head + straw hat
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -82, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.ellipse(0, -90, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-11, -104, 22, 14);
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath(); ctx.arc(5, -84, 2, 0, Math.PI * 2); ctx.fill();
  // Mood bubble
  const shout = farmer.mood === 'CLOSING IN';
  ctx.font = '900 15px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  if (shout) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(0, -128, 74, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.fillText('COME BACK HERE!', 0, -123);
  } else if (farmer.mood === 'SEARCHING') {
    ctx.fillStyle = '#fff';
    ctx.font = '900 22px Trebuchet MS, sans-serif';
    ctx.fillText('?', 24, -118);
  }
  ctx.restore();
}

export function drawScene(ctx, game, t) {
  const { world, turkey, farmer } = game;
  const W = CONFIG.canvasWidth;
  const H = CONFIG.canvasHeight;
  const stage = world.stage;
  const groundY = CONFIG.groundY;

  if (stage.name === 'THE KITCHEN') {
    kitchenWall(ctx, W, H, groundY);
  } else {
    sky(ctx, stage, W, H);
    // Sun
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(830, 78, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,243,176,.4)';
    ctx.beginPath(); ctx.arc(830, 78, 52, 0, Math.PI * 2); ctx.fill();
    const cx = (t * 6) % 1200;
    cloud(ctx, 1200 - cx, 80, 1);
    cloud(ctx, 900 - cx, 130, 0.8);
    cloud(ctx, 500 - cx, 60, 1.2);
    hills(ctx, world.scrollX, W, groundY, stage.hill);
    if (stage.name === 'FARMYARD') barn(ctx, 640 - (world.scrollX * 0.5 % 1400), groundY);
    else barn(ctx, 700 - (world.scrollX * 0.5 % 1600), groundY);
  }
  drawGround(ctx, world.scrollX, W, groundY, H);

  for (const c of world.corns) drawCorn(ctx, c.x, c.y, t);
  for (const o of world.obstacles) drawObstacle(ctx, o, t);
  drawFarmer(ctx, farmer, groundY, t);
  drawTurkey(ctx, turkey, t);

  // Distance progress ribbon at the bottom of the world.
  const p = Math.min(1, world.distance / CONFIG.winDistance);
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.fillRect(0, H - 14, W, 14);
  ctx.fillStyle = '#f2b705';
  ctx.fillRect(0, H - 14, W * p, 14);
  ctx.fillStyle = '#fff';
  ctx.font = '900 11px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🏠 FARM', 8, H - 3);
  ctx.textAlign = 'right';
  ctx.fillText('FREEDOM 🍂', W - 8, H - 3);
}
