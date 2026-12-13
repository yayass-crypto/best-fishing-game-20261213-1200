// Prism Shoal — canvas papercut renderer. One job: draw the world + HUD.
import { W, H, WATER_Y, ZONES, SPECIES, BAITS, RODS, TARGET_COINS, DAYS } from './config.js';
import { basketValue, clockText } from './world.js';

const INK = '#12303e', PAPER = '#fff8e7';
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function panel(c, x, y, w, h, fill = 'rgba(255,248,231,0.94)') {
  c.save(); c.shadowColor = 'rgba(6,40,54,0.35)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
  rr(c, x, y, w, h, 16); c.fillStyle = fill; c.fill(); c.restore();
  rr(c, x, y, w, h, 16); c.strokeStyle = 'rgba(18,48,62,0.25)'; c.lineWidth = 2; c.stroke();
}
function text(c, str, x, y, size = 18, color = INK, align = 'left', weight = 700) {
  c.fillStyle = color; c.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
}

export function drawFish(c, sp, x, y, dir = 1, scale = 1, alpha = 1, thrash = 0) {
  const L = sp.len * scale, bend = Math.sin(thrash) * 0.16;
  c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(bend); c.globalAlpha = alpha;
  // tail
  c.fillStyle = sp.fin; c.beginPath();
  c.moveTo(-L * 0.42, 0); c.lineTo(-L * 0.68, -L * 0.26); c.lineTo(-L * 0.6, 0); c.lineTo(-L * 0.68, L * 0.26);
  c.closePath(); c.fill();
  // body
  const g = c.createLinearGradient(0, -L * 0.24, 0, L * 0.24);
  g.addColorStop(0, sp.body); g.addColorStop(1, sp.fin);
  c.fillStyle = g; c.beginPath();
  c.moveTo(-L * 0.46, 0);
  c.quadraticCurveTo(-L * 0.1, -L * 0.30, L * 0.34, -L * 0.13);
  c.quadraticCurveTo(L * 0.52, 0, L * 0.34, L * 0.13);
  c.quadraticCurveTo(-L * 0.1, L * 0.30, -L * 0.46, 0);
  c.fill();
  // stripes / spots
  c.fillStyle = sp.stripe; c.globalAlpha = alpha * 0.75;
  for (const fx of [-0.18, 0.02, 0.2]) {
    c.beginPath(); c.ellipse(L * fx, 0, L * 0.045, L * 0.17, 0.25, 0, 6.29); c.fill();
  }
  c.globalAlpha = alpha;
  // dorsal fin + eye + mouth
  c.fillStyle = sp.fin; c.beginPath();
  c.moveTo(-L * 0.05, -L * 0.22); c.quadraticCurveTo(L * 0.1, -L * 0.42, L * 0.24, -L * 0.16);
  c.quadraticCurveTo(L * 0.08, -L * 0.14, -L * 0.05, -L * 0.22); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(L * 0.36, -L * 0.05, L * 0.055, 0, 6.29); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(L * 0.38, -L * 0.05, L * 0.03, 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(18,48,62,0.6)'; c.lineWidth = Math.max(1.5, L * 0.02);
  c.beginPath(); c.arc(L * 0.46, L * 0.04, L * 0.05, 0.4, 2.2); c.stroke();
  if (sp.id === 'lantern') { // glowing lure
    c.strokeStyle = sp.fin; c.lineWidth = 3; c.beginPath();
    c.moveTo(L * 0.3, -L * 0.16); c.quadraticCurveTo(L * 0.55, -L * 0.5, L * 0.66, -L * 0.34); c.stroke();
    const rg = c.createRadialGradient(L * 0.66, -L * 0.32, 1, L * 0.66, -L * 0.32, L * 0.22);
    rg.addColorStop(0, 'rgba(253,224,71,0.95)'); rg.addColorStop(1, 'rgba(253,224,71,0)');
    c.fillStyle = rg; c.beginPath(); c.arc(L * 0.66, -L * 0.32, L * 0.22, 0, 6.29); c.fill();
  }
  c.restore();
}

function scenery(c, s) {
  const dayK = Math.max(0, Math.min(1, (s.clock - 360) / 720)); // 06:00..18:00
  const sky = c.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, dayK > 0.8 ? '#fda4af' : '#7dd3fc');
  sky.addColorStop(0.65, dayK > 0.8 ? '#fed7aa' : '#bae6fd');
  sky.addColorStop(1, '#fef3c7');
  c.fillStyle = sky; c.fillRect(0, 0, W, WATER_Y);
  // sun travels the arc
  const sx = 180 + dayK * 920, sy = 210 - Math.sin(dayK * Math.PI) * 150;
  const sg = c.createRadialGradient(sx, sy, 8, sx, sy, 110);
  sg.addColorStop(0, 'rgba(253,224,71,0.95)'); sg.addColorStop(0.35, 'rgba(253,224,71,0.55)'); sg.addColorStop(1, 'rgba(253,224,71,0)');
  c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, 110, 0, 6.29); c.fill();
  c.fillStyle = '#fde047'; c.beginPath(); c.arc(sx, sy, 34, 0, 6.29); c.fill();
  // clouds (deterministic drift)
  c.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + s.t * (6 + i * 2)) % 1450) - 90, cy = 44 + (i % 3) * 42;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 24], [-34, 8, 22], [8, -14, 24]]) {
      c.beginPath(); c.arc(cx + dx, cy + dy, r, 0, 6.29); c.fill();
    }
  }
  // papercut hills
  const hills = [['#5eead4', 196, 46], ['#2dd4bf', 232, 60], ['#0d9488', 268, 40]];
  for (const [col, base, amp] of hills) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 80) c.lineTo(x, base - Math.abs(Math.sin(x * 0.004 + base)) * amp);
    c.lineTo(W, WATER_Y); c.closePath(); c.fill();
  }
  // water body
  const wg = c.createLinearGradient(0, WATER_Y, 0, H);
  wg.addColorStop(0, '#22d3ee'); wg.addColorStop(0.35, '#0891b2'); wg.addColorStop(1, '#1e3a8a');
  c.fillStyle = wg; c.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter + surface waves
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.5;
  for (let i = 0; i < 26; i++) {
    const x = 330 + ((i * 97 + Math.sin(s.t * 1.4 + i) * 14) % 930);
    const y = WATER_Y + 8 + (i % 4) * 9;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, y - 4, x + 34, y); c.stroke();
  }
  // god rays
  c.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 5; i++) {
    const x = 480 + i * 170 + Math.sin(s.t * 0.4 + i) * 12;
    c.beginPath(); c.moveTo(x, WATER_Y); c.lineTo(x + 54, WATER_Y); c.lineTo(x + 150, H); c.lineTo(x + 40, H); c.closePath(); c.fill();
  }
  // depth zones
  ZONES.forEach((z, i) => {
    c.fillStyle = z.tint; c.fillRect(330, z.y0, W - 330, z.y1 - z.y0);
    if (i > 0) {
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.setLineDash([8, 8]); c.lineWidth = 2;
      c.beginPath(); c.moveTo(330, z.y0); c.lineTo(W, z.y0); c.stroke(); c.setLineDash([]);
    }
    const active = s.zone === i && s.phase === 'aim';
    rr(c, 344, z.y0 + 10, 168, 30, 15);
    c.fillStyle = active ? '#f59e0b' : 'rgba(8,47,73,0.55)'; c.fill();
    text(c, `${z.key} · ${z.name}`, 428, z.y0 + 26, 16, '#fff', 'center', 800);
  });
  // seabed, coral, kelp
  c.fillStyle = '#134e4a'; c.beginPath(); c.moveTo(330, H);
  for (let x = 330; x <= W; x += 70) c.lineTo(x, 688 - Math.abs(Math.sin(x * 0.01)) * 22);
  c.lineTo(W, H); c.closePath(); c.fill();
  for (let i = 0; i < 16; i++) {
    const x = 380 + i * 56, sway = Math.sin(s.t * 1.2 + i * 1.7) * 9;
    c.strokeStyle = i % 3 ? '#10b981' : '#f472b6'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, 700);
    c.quadraticCurveTo(x + sway, 648, x + sway * 1.6, 612 + (i % 4) * 14); c.stroke();
  }
  c.fillStyle = '#fb7185';
  for (const x of [520, 830, 1120]) for (let i = 0; i < 5; i++) {
    c.beginPath(); c.arc(x + i * 13 - 26, 692 - Math.abs(i - 2) * -6, 9 - Math.abs(i - 2), 0, 6.29); c.fill();
  }
  // bubbles
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5;
  for (const b of s.bubbles) { c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.29); c.stroke(); }
  for (const r of s.ripples) {
    c.strokeStyle = `rgba(255,255,255,${Math.max(0, r.a)})`; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(r.x, r.y, r.r * 1.8, r.r * 0.5, 0, 0, 6.29); c.stroke();
  }
}

function dockAndAngler(c, s) {
  // dock
  c.fillStyle = '#92400e'; c.fillRect(0, 292, 330, 16);
  c.fillStyle = '#b45309';
  for (let x = 6; x < 330; x += 46) c.fillRect(x, 292, 40, 16);
  c.fillStyle = '#78350f';
  for (const x of [40, 160, 296]) c.fillRect(x, 308, 16, 120);
  // shop hut sign on the left
  c.fillStyle = '#7c2d12'; c.fillRect(18, 196, 118, 96);
  c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(6, 200); c.lineTo(77, 158); c.lineTo(148, 200); c.closePath(); c.fill();
  c.fillStyle = '#fef3c7'; c.fillRect(34, 224, 86, 40);
  text(c, 'FISH', 77, 238, 19, '#7c2d12', 'center', 900);
  text(c, 'MARKET', 77, 256, 15, '#7c2d12', 'center', 900);
  // basket of caught fish on dock
  c.fillStyle = '#d97706'; c.beginPath();
  c.moveTo(168, 292); c.lineTo(178, 258); c.lineTo(232, 258); c.lineTo(242, 292); c.closePath(); c.fill();
  c.strokeStyle = '#92400e'; c.lineWidth = 3;
  for (const y of [268, 280]) { c.beginPath(); c.moveTo(172, y); c.lineTo(238, y); c.stroke(); }
  s.basket.slice(-3).forEach((f, i) => drawFish(c, f.sp, 196 + i * 14, 254 - i * 4, i % 2 ? -1 : 1, 0.42));
  text(c, `basket ${s.basket.length}`, 205, 312, 14, '#fff', 'center', 800);

  // angler
  const ax = 272, ay = 292, lean = s.phase === 'reeling' ? -0.12 - s.tension / 900 : (s.charging ? -0.18 : 0.04);
  c.save(); c.translate(ax, ay); c.rotate(lean * 0.4);
  c.strokeStyle = '#1e3a8a'; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -52); c.lineTo(-12, 0); c.moveTo(0, -52); c.lineTo(16, 0); c.stroke(); // legs
  c.strokeStyle = '#f97316'; c.lineWidth = 17;
  c.beginPath(); c.moveTo(0, -52); c.lineTo(6, -98); c.stroke(); // torso
  c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(9, -116, 17, 0, 6.29); c.fill(); // head
  c.fillStyle = '#0f766e'; c.beginPath(); c.arc(9, -122, 18, Math.PI, 0); c.fill(); // cap
  c.fillRect(9, -126, 30, 6);
  c.fillStyle = INK; c.beginPath(); c.arc(17, -114, 2.6, 0, 6.29); c.fill();
  c.strokeStyle = '#f97316'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(5, -92); c.lineTo(34, -74); c.stroke(); // arm to rod
  c.restore();
  // rod, bent by tension
  const bend = s.phase === 'reeling' ? s.tension * 0.55 : (s.charging ? s.power * 34 : 8);
  const tipX = 318 + 118 - bend * 0.5, tipY = 218 - 66 + bend;
  c.strokeStyle = '#78350f'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(300, 226);
  c.quadraticCurveTo(368, 168 + bend * 0.4, tipX, tipY); c.stroke();
  c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(312, 218, 8, 0, 6.29); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  return { tipX, tipY };
}

function lineAndFish(c, s, tip) {
  const b = s.bobber;
  if (!b) return;
  const target = s.hookFish ? { x: s.hookFish.x - s.hookFish.sp.len * 0.42, y: s.hookFish.y } : b;
  c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(tip.tipX, tip.tipY);
  const sag = s.phase === 'reeling' ? 6 : 42;
  c.quadraticCurveTo((tip.tipX + target.x) / 2, Math.max(tip.tipY, target.y) + sag, target.x, target.y);
  c.stroke();
  if (!s.hookFish) {
    // bobber + hook + bait
    c.fillStyle = '#ef4444'; c.beginPath(); c.arc(b.x, WATER_Y + 2, 9, Math.PI, 0); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, WATER_Y + 2, 9, 0, Math.PI); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(b.x, WATER_Y + 8); c.lineTo(b.x, b.y); c.stroke();
    c.fillStyle = BAITS[s.bait].id === 'glow' ? '#fde047' : '#fda4af';
    c.beginPath(); c.arc(b.x, b.y + 4, 6, 0, 6.29); c.fill();
    if (s.phase === 'bite') {
      const pu = 1 + Math.sin(s.t * 18) * 0.18;
      c.save(); c.translate(b.x, WATER_Y - 44); c.scale(pu, pu);
      c.fillStyle = '#ef4444'; c.beginPath(); c.arc(0, 0, 24, 0, 6.29); c.fill();
      text(c, '!', 0, 2, 34, '#fff', 'center', 900); c.restore();
      text(c, 'STRIKE!  Space / Click', b.x, WATER_Y - 84, 20, '#fff', 'center', 900);
    }
  } else {
    const f = s.hookFish;
    drawFish(c, f.sp, f.x, f.y, f.x > 420 ? -1 : 1, 1.05, 1, f.thrash);
    // spray where the fight breaks the surface
    if (f.y < WATER_Y + 70) {
      c.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 9; i++) {
        const px = f.x + Math.sin(s.t * 13 + i * 2.4) * 44, py = WATER_Y - Math.abs(Math.sin(s.t * 9 + i)) * 26;
        c.beginPath(); c.arc(px, py, 3.4, 0, 6.29); c.fill();
      }
    }
  }
  for (const p of s.splashes) {
    c.fillStyle = 'rgba(255,255,255,0.9)';
    c.beginPath(); c.arc(p.x, p.y, 3.2, 0, 6.29); c.fill();
  }
}

function hud(c, s) {
  panel(c, 16, 14, 560, 58);
  text(c, `Day ${s.day}/${DAYS}   ${clockText(s)}`, 34, 43, 23, INK, 'left', 900);
  text(c, `🪙 ${s.coins} coins`, 268, 43, 21, '#92400e', 'left', 900);
  text(c, `caught ${s.caughtCount}`, 420, 43, 20, '#0f766e', 'left', 900);
  panel(c, 592, 14, 672, 58);
  text(c, `Basket ${s.basket.length} fish · worth ${basketValue(s)}c`, 612, 34, 18, INK, 'left', 800);
  text(c, `Earned ${s.earnedTotal}c / ${TARGET_COINS}c target · ${RODS[s.rod].name} · ${BAITS[s.bait].name}${s.bait ? ` ×${s.baitStock[s.bait]}` : ''}`, 612, 57, 16, '#475569', 'left', 700);
  // progress to target
  rr(c, 1010, 26, 232, 14, 7); c.fillStyle = '#e2e8f0'; c.fill();
  rr(c, 1010, 26, 232 * Math.min(1, s.earnedTotal / TARGET_COINS), 14, 7); c.fillStyle = '#f59e0b'; c.fill();

  if (s.message && s.msgT > 0) {
    panel(c, 340, 82, 600, 40, 'rgba(8,47,73,0.88)');
    text(c, s.message, 640, 103, 18, '#fff', 'center', 800);
  }
  // controls footer
  panel(c, 16, 664, 1248, 44, 'rgba(8,47,73,0.82)');
  const hint = {
    title: 'Enter / Click — start the first day',
    aim: '1/2/3 or W/S depth · HOLD Space/Click to charge, release to cast · B shop · L almanac · P pause · M mute',
    flying: 'The lure sails…', waiting: 'Wait for the ! — striking early spooks the fish',
    bite: 'STRIKE NOW — Space / Click!', reeling: 'HOLD Space/Click to reel · RELEASE when tension nears red or the fish surges',
    caught: 'Enter / Click — back to the dock', shop: 'Click a row or press its number · B/Esc close',
    almanac: 'L / Esc — back to fishing', dayend: 'Enter / Click — next day', finished: 'R — fish a new three days',
  }[s.phase] || '';
  text(c, hint, 640, 687, 17, '#e0f2fe', 'center', 700);

  if (s.phase === 'aim') { // cast power meter
    panel(c, 872, 132, 392, 86);
    text(c, `CAST → ${ZONES[s.zone].name}`, 892, 154, 18, INK, 'left', 900);
    rr(c, 892, 172, 352, 22, 11); c.fillStyle = '#e2e8f0'; c.fill();
    const g = c.createLinearGradient(892, 0, 1244, 0);
    g.addColorStop(0, '#34d399'); g.addColorStop(0.7, '#facc15'); g.addColorStop(1, '#ef4444');
    if (s.power > 0) { rr(c, 892, 172, 352 * s.power, 22, 11); c.fillStyle = g; c.fill(); }
    text(c, s.charging ? 'release to cast!' : 'hold Space / mouse to charge', 1068, 207, 15, '#64748b', 'center', 700);
  }
  if (s.phase === 'reeling' && s.hookFish) { // tension duel meter
    panel(c, 752, 124, 512, 128);
    text(c, `${s.hookFish.sp.name} · ${s.hookFish.kg.toFixed(1)} kg · ${s.hookFish.value}c`, 772, 146, 19, INK, 'left', 900);
    text(c, s.surge > 0.25 ? 'SURGE!' : (s.reeling ? 'reeling…' : 'hold to reel'), 1244, 146, 16, s.surge > 0.25 ? '#dc2626' : '#0f766e', 'right', 900);
    rr(c, 772, 164, 472, 26, 13); c.fillStyle = '#fee2e2'; c.fill();
    rr(c, 772, 164, 472 * 0.72, 26, 13); c.fillStyle = '#bbf7d0'; c.fill();
    const tx = 772 + 472 * Math.min(1, s.tension / 100);
    c.fillStyle = s.tension > 82 ? '#dc2626' : '#12303e';
    c.beginPath(); c.moveTo(tx, 158); c.lineTo(tx - 9, 142); c.lineTo(tx + 9, 142); c.closePath(); c.fill();
    rr(c, tx - 3, 162, 6, 30, 3); c.fill();
    text(c, 'TENSION', 772, 206, 14, '#64748b', 'left', 800);
    text(c, `distance ${Math.max(0, Math.round(s.distance))} m`, 1008, 206, 15, INK, 'center', 800);
    rr(c, 1096, 198, 148, 14, 7); c.fillStyle = '#e2e8f0'; c.fill();
    rr(c, 1096, 198, 148 * Math.max(0, Math.min(1, s.stamina / 130)), 14, 7); c.fillStyle = '#38bdf8'; c.fill();
    text(c, 'fish stamina', 1170, 228, 13, '#64748b', 'center', 700);
  }
}

function titleScreen(c, s) {
  c.fillStyle = 'rgba(8,47,73,0.42)'; c.fillRect(0, 0, W, H);
  panel(c, 290, 96, 700, 470);
  text(c, 'PRISM SHOAL', 640, 162, 64, '#0f766e', 'center', 900);
  text(c, 'a fishing day in three depths', 640, 206, 24, '#b45309', 'center', 800);
  drawFish(c, SPECIES[3], 470, 262, 1, 0.9);
  drawFish(c, SPECIES[7], 640, 262, -1, 0.9);
  drawFish(c, SPECIES[10], 810, 262, 1, 0.9);
  const lines = [
    'Three days. One dock. Twelve species hiding in three depths.',
    'Charge a cast into the Shallows, Midwater or the Deep,',
    'strike on the !, then win the tension duel without snapping the line.',
    `Sell every basket at the Fish Market and earn ${TARGET_COINS} coins`,
    'before the third dusk to take the Prism Trophy.',
  ];
  lines.forEach((l, i) => text(c, l, 640, 322 + i * 30, 19, INK, 'center', 600));
  rr(c, 490, 486, 300, 52, 26); c.fillStyle = '#f59e0b'; c.fill();
  text(c, '▶  START DAY 1', 640, 513, 23, '#fff', 'center', 900);
  text(c, 'Keyboard + mouse · sound on (M mutes) · no network, all original', 640, 552, 15, '#64748b', 'center', 600);
}

function caughtCard(c, s) {
  const f = s.lastCatch; if (!f) return;
  c.fillStyle = 'rgba(8,47,73,0.38)'; c.fillRect(0, 0, W, H);
  panel(c, 390, 150, 500, 380);
  text(c, f.isNew ? '✦ NEW SPECIES! ✦' : 'CAUGHT!', 640, 196, 34, f.isNew ? '#d97706' : '#0f766e', 'center', 900);
  drawFish(c, f.sp, 640, 282, 1, 1.7, 1, Math.sin(s.t * 6) * 0.4);
  text(c, f.sp.name, 640, 356, 32, INK, 'center', 900);
  text(c, `${f.kg.toFixed(1)} kg · worth ${f.value} coins · ${ZONES[f.sp.zone].name}`, 640, 392, 19, '#475569', 'center', 700);
  text(c, `Catch #${s.caughtCount} today counted · basket now ${s.basket.length} fish worth ${basketValue(s)}c`, 640, 428, 17, '#0f766e', 'center', 800);
  text(c, `Almanac ${Object.keys(s.almanac).length}/12 species · clock ${clockText(s)}`, 640, 456, 16, '#64748b', 'center', 600);
  rr(c, 520, 478, 240, 42, 21); c.fillStyle = '#0f766e'; c.fill();
  text(c, 'Keep fishing →', 640, 500, 19, '#fff', 'center', 900);
}

export function shopRows(s) {
  return [
    { label: `Sell basket (${s.basket.length} fish)`, detail: `+${basketValue(s)} coins`, key: '1' },
    ...BAITS.slice(1).map((b, i) => ({ label: `Buy 3× ${b.name}`, detail: `${b.cost}c · ${b.desc} (tin: ${s.baitStock[i + 1]})`, key: String(i + 2) })),
    { label: RODS[s.rod + 1] ? `Upgrade to ${RODS[s.rod + 1].name}` : 'Finest rod owned',
      detail: RODS[s.rod + 1] ? `${RODS[s.rod + 1].cost}c · reel power ×${RODS[s.rod + 1].power}` : RODS[s.rod].name, key: '4' },
  ];
}

function shopScreen(c, s) {
  c.fillStyle = 'rgba(8,47,73,0.45)'; c.fillRect(0, 0, W, H);
  panel(c, 250, 84, 780, 540);
  text(c, '🐟 FISH MARKET & TACKLE', 640, 128, 34, '#7c2d12', 'center', 900);
  text(c, `Day ${s.day} · ${clockText(s)} · you hold ${s.coins} coins · earned ${s.earnedTotal}c of ${TARGET_COINS}c`, 640, 162, 18, '#475569', 'center', 700);
  shopRows(s).forEach((r, i) => {
    const y = 196 + i * 62;
    rr(c, 300, y, 680, 52, 14); c.fillStyle = i === 0 ? '#fef3c7' : '#f1f5f9'; c.fill();
    c.strokeStyle = 'rgba(18,48,62,0.2)'; c.lineWidth = 2; c.stroke();
    rr(c, 316, y + 11, 30, 30, 8); c.fillStyle = '#0f766e'; c.fill();
    text(c, r.key, 331, y + 27, 17, '#fff', 'center', 900);
    text(c, r.label, 362, y + 27, 20, INK, 'left', 800);
    text(c, r.detail, 964, y + 27, 17, '#92400e', 'right', 800);
  });
  // the day log — what the day was worth, line by line
  text(c, `📒 Day ${s.day} log — caught ${s.dayCaught} · sold ${s.daySales}c · basket worth ${basketValue(s)}c`, 640, 462, 19, INK, 'center', 900);
  const today = s.log.filter((e) => e.day === s.day).slice(-5);
  if (!today.length) text(c, 'No catches logged yet today — the water is waiting.', 640, 494, 16, '#64748b', 'center', 600);
  today.forEach((e, i) => text(c,
    `${e.sold ? '✓ sold' : '• in basket'}  ${e.name} — ${e.kg.toFixed(1)} kg — ${e.value}c`,
    640, 492 + i * 24, 16, e.sold ? '#0f766e' : '#475569', 'center', 700));
  text(c, 'B / Esc — back to the dock', 640, 606, 15, '#64748b', 'center', 600);
}

function almanacScreen(c, s) {
  c.fillStyle = 'rgba(8,47,73,0.45)'; c.fillRect(0, 0, W, H);
  panel(c, 140, 70, 1000, 560);
  text(c, `📖 SHOAL ALMANAC — ${Object.keys(s.almanac).length}/12 discovered`, 640, 112, 32, '#0f766e', 'center', 900);
  SPECIES.forEach((sp, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 180 + col * 240, y = 150 + row * 142;
    const got = s.almanac[sp.id];
    rr(c, x, y, 224, 128, 14); c.fillStyle = got ? '#fffbeb' : '#e2e8f0'; c.fill();
    c.strokeStyle = 'rgba(18,48,62,0.18)'; c.lineWidth = 2; c.stroke();
    drawFish(c, sp, x + 112, y + 44, 1, 0.78, got ? 1 : 0.16);
    text(c, got ? sp.name : '???', x + 112, y + 88, 17, INK, 'center', 900);
    text(c, got ? `${ZONES[sp.zone].name} · ×${got.count} · best ${got.bestKg.toFixed(1)} kg`
                : `${ZONES[sp.zone].name} · undiscovered`, x + 112, y + 110, 14, '#64748b', 'center', 600);
  });
  text(c, 'L / Esc — back to fishing', 640, 606, 15, '#64748b', 'center', 600);
}

function dayEndScreen(c, s) {
  c.fillStyle = 'rgba(30,27,75,0.5)'; c.fillRect(0, 0, W, H);
  panel(c, 340, 130, 600, 440);
  text(c, `🌇 Dusk on Day ${s.day}`, 640, 186, 38, '#7c2d12', 'center', 900);
  const today = s.log.filter((e) => e.day === s.day);
  const worth = today.reduce((a, e) => a + e.value, 0);
  text(c, `Caught ${s.dayCaught} fish · the day was worth ${worth}c`, 640, 232, 21, INK, 'center', 800);
  text(c, `Sold at market ${s.daySales}c · purse ${s.coins}c · earned ${s.earnedTotal}c / ${TARGET_COINS}c`, 640, 264, 18, '#475569', 'center', 700);
  today.slice(-6).forEach((e, i) => text(c, `✓ ${e.name} — ${e.kg.toFixed(1)} kg — ${e.value}c`, 640, 306 + i * 27, 17, '#0f766e', 'center', 700));
  if (!today.length) text(c, 'An empty basket, but the shoal keeps its secrets.', 640, 320, 17, '#64748b', 'center', 600);
  rr(c, 500, 492, 280, 48, 24); c.fillStyle = '#f59e0b'; c.fill();
  text(c, s.day >= DAYS ? 'See the verdict →' : `Start Day ${s.day + 1} →`, 640, 517, 20, '#fff', 'center', 900);
}

function finishedScreen(c, s) {
  c.fillStyle = 'rgba(8,47,73,0.55)'; c.fillRect(0, 0, W, H);
  panel(c, 320, 120, 640, 460);
  text(c, s.won ? '🏆 PRISM TROPHY!' : '🌊 The shoal wins this time', 640, 190, 40, s.won ? '#d97706' : '#0f766e', 'center', 900);
  text(c, s.won ? `You earned ${s.earnedTotal}c — past the ${TARGET_COINS}c mark!`
                : `You earned ${s.earnedTotal}c of ${TARGET_COINS}c. The deep still owes you.`, 640, 242, 20, INK, 'center', 700);
  const best = s.log.slice().sort((a, b) => b.value - a.value)[0];
  const lines = [
    `Fish caught ${s.caughtCount} · escaped ${s.escaped} · casts ${s.casts}`,
    `Almanac ${Object.keys(s.almanac).length}/12 species discovered`,
    best ? `Finest catch: ${best.name}, ${best.kg.toFixed(1)} kg, ${best.value}c (Day ${best.day})` : 'No fish landed.',
    `Final purse ${s.coins} coins`,
  ];
  lines.forEach((l, i) => text(c, l, 640, 300 + i * 36, 19, '#334155', 'center', 700));
  drawFish(c, SPECIES[11], 640, 486, 1, 1.1);
  text(c, 'Press R to fish a new three days', 640, 548, 17, '#64748b', 'center', 700);
}

export function render(c, s) {
  c.clearRect(0, 0, W, H);
  scenery(c, s);
  for (const f of s.ambient) drawFish(c, f.sp, f.x, f.y + Math.sin(f.wob) * 5, f.dir, f.scale * 0.8, 0.5, f.wob);
  const tip = dockAndAngler(c, s);
  lineAndFish(c, s, tip);
  hud(c, s);
  if (s.phase === 'title') titleScreen(c, s);
  if (s.phase === 'caught') caughtCard(c, s);
  if (s.phase === 'shop') shopScreen(c, s);
  if (s.phase === 'almanac') almanacScreen(c, s);
  if (s.phase === 'dayend') dayEndScreen(c, s);
  if (s.phase === 'finished') finishedScreen(c, s);
  if (s.paused) {
    c.fillStyle = 'rgba(8,47,73,0.55)'; c.fillRect(0, 0, W, H);
    panel(c, 440, 280, 400, 160);
    text(c, '⏸ PAUSED', 640, 336, 38, INK, 'center', 900);
    text(c, 'P — resume · R — restart the three days', 640, 388, 17, '#475569', 'center', 700);
  }
}
