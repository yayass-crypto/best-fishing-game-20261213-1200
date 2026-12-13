// Prism Shoal — pure game state and rules. One job: simulate.
// Phases: title -> aim -> flying -> waiting -> bite -> reeling -> caught
//         aim <-> shop / almanac ; day end -> dayend -> aim | finished
import { SPECIES, BAITS, RODS, ZONES, DAY_START, DAY_END, DAYS, TARGET_COINS, START_COINS, WATER_Y } from './config.js';
import { makeRng } from './random.js';

export function newGame(seed = 7) {
  const rng = makeRng(seed);
  const s = {
    rng, seed, t: 0, phase: 'title', paused: false, message: '', msgT: 0,
    day: 1, clock: DAY_START, coins: START_COINS, earnedTotal: 0,
    zone: 0, bait: 0, baitStock: [Infinity, 0, 0], rod: 0,
    power: 0, powerDir: 1, charging: false,
    bobber: null, hookFish: null, biteIn: 0, biteWindow: 0, nibbles: 0,
    tension: 0, distance: 0, stamina: 0, surge: 0, surgeIn: 0, reeling: false,
    basket: [], caughtCount: 0, escaped: 0, casts: 0,
    log: [],            // {day, name, kg, value, sold}
    almanac: {},        // speciesId -> {count, bestKg}
    lastCatch: null, daySales: 0, dayCaught: 0,
    ambient: [], bubbles: [], ripples: [], splashes: [],
    won: false, finished: false,
  };
  for (let i = 0; i < 14; i++) s.ambient.push(spawnAmbient(s, true));
  return s;
}

function spawnAmbient(s, anywhere = false) {
  const sp = s.rng.pick(SPECIES);
  const z = ZONES[sp.zone];
  return {
    sp, x: anywhere ? s.rng.range(380, 1240) : (s.rng.chance(0.5) ? 350 : 1260),
    y: s.rng.range(z.y0 + 26, z.y1 - 22),
    dir: s.rng.chance(0.5) ? 1 : -1, speed: s.rng.range(14, 42),
    wob: s.rng.range(0, 6.28), scale: s.rng.range(0.55, 1.0),
  };
}

export const basketValue = (s) => s.basket.reduce((a, f) => a + f.value, 0);
export const clockText = (s) => {
  const h = Math.floor(s.clock / 60), m = Math.floor(s.clock % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};
export function say(s, text) { s.message = text; s.msgT = 3.2; }

export function startDay(s) {
  s.clock = DAY_START; s.daySales = 0; s.dayCaught = 0; s.phase = 'aim';
  say(s, `Day ${s.day} — the shoal is waking. Pick a depth, hold to cast.`);
}

export function chooseZone(s, z) {
  if (s.phase !== 'aim') return;
  s.zone = Math.max(0, Math.min(2, z));
  say(s, `${ZONES[s.zone].name} selected — ${['quick, bright, small', 'steady fighters', 'slow bites, heavy coin'][s.zone]}.`);
}

export function beginCharge(s) {
  if (s.phase !== 'aim') return false;
  s.charging = true; s.power = 0; s.powerDir = 1; return true;
}

export function releaseCast(s, events) {
  if (!s.charging || s.phase !== 'aim') return;
  s.charging = false; s.casts++;
  const z = ZONES[s.zone];
  const tx = z.cast[0] + (z.cast[1] - z.cast[0]) * s.power;
  const ty = (z.y0 + z.y1) / 2;
  s.bobber = { x: 318, y: 218, tx, ty, t: 0, dur: 0.75 + s.power * 0.45, landed: false };
  s.phase = 'flying'; s.clock += 6;
  events.push('cast');
}

function drawSpecies(s) {
  const bait = BAITS[s.bait];
  const pool = SPECIES.filter((sp) => sp.zone === s.zone);
  let total = 0;
  const weights = pool.map((sp) => {
    const w = sp.rarity <= 10 ? sp.rarity * bait.rareBoost : sp.rarity;
    total += w; return w;
  });
  let r = s.rng.next() * total;
  for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) return pool[i]; }
  return pool[pool.length - 1];
}

function armBite(s) {
  const bait = BAITS[s.bait];
  s.biteIn = s.rng.range(1.6, 4.6) / bait.biteSpeed * (1 + s.zone * 0.35);
  s.nibbles = 0;
}

export function hookAttempt(s, events) {
  if (s.phase === 'bite') {
    const sp = drawSpecies(s);
    const kg = Math.round(s.rng.range(sp.kg[0], sp.kg[1]) * 10) / 10;
    s.hookFish = { sp, kg, value: Math.max(1, Math.round(kg * sp.price)),
      x: s.bobber.x, y: s.bobber.y + 26, dir: 1, thrash: 0 };
    s.tension = 38; s.distance = 100; s.stamina = 55 + sp.fight * 38;
    s.surge = 0; s.surgeIn = s.rng.range(1.2, 2.4);
    s.phase = 'reeling'; events.push('hook');
    say(s, 'Hooked! Hold to reel — keep tension in the green.');
    return true;
  }
  if (s.phase === 'waiting') { // struck too soon: spooked
    s.escaped++; endCast(s); say(s, 'Too soon — the shadow darted away.'); events.push('snap');
    return true;
  }
  return false;
}

function endCast(s) {
  s.bobber = null; s.hookFish = null; s.reeling = false;
  if (s.clock >= DAY_END) return endDay(s);
  s.phase = 'aim';
}

function landFish(s, events) {
  const f = s.hookFish;
  s.basket.push(f); s.caughtCount++; s.dayCaught++;
  s.log.push({ day: s.day, name: f.sp.name, kg: f.kg, value: f.value, sold: false });
  const a = s.almanac[f.sp.id] || { count: 0, bestKg: 0 };
  a.count++; a.bestKg = Math.max(a.bestKg, f.kg); s.almanac[f.sp.id] = a;
  s.lastCatch = { ...f, isNew: a.count === 1 };
  s.phase = 'caught'; s.bobber = null; s.hookFish = null; s.reeling = false;
  s.clock += 10; events.push('catch');
}

export function dismissCatch(s) {
  if (s.phase !== 'caught') return;
  if (s.clock >= DAY_END) return endDay(s);
  s.phase = 'aim';
}

export function sellBasket(s, events) {
  const v = basketValue(s);
  if (!v) { say(s, 'Basket is empty — catch something first.'); events.push('deny'); return 0; }
  s.coins += v; s.earnedTotal += v; s.daySales += v;
  for (const e of s.log) if (!e.sold && e.day === s.day) e.sold = true;
  s.basket = []; events.push('coin');
  say(s, `Sold the basket for ${v} coins.`);
  return v;
}

export function buyBait(s, i, events) {
  const b = BAITS[i];
  if (!b.cost) { s.bait = 0; say(s, 'Garden Worm equipped.'); return; }
  if (s.coins < b.cost) { say(s, `Need ${b.cost} coins for ${b.name}.`); events.push('deny'); return; }
  s.coins -= b.cost; s.baitStock[i] += 3; s.bait = i; events.push('buy');
  say(s, `Bought 3× ${b.name} (${s.baitStock[i]} in the tin).`);
}

export function buyRod(s, events) {
  const next = RODS[s.rod + 1];
  if (!next) { say(s, 'You already hold the finest rod.'); return; }
  if (s.coins < next.cost) { say(s, `${next.name} costs ${next.cost} coins.`); events.push('deny'); return; }
  s.coins -= next.cost; s.rod++; events.push('buy');
  say(s, `${next.name} in hand — reeling power up.`);
}

function endDay(s) {
  // Unsold fish still sell at dusk market, at full price, and the log shows it.
  const v = basketValue(s);
  if (v) { s.coins += v; s.earnedTotal += v; s.daySales += v;
    for (const e of s.log) if (!e.sold && e.day === s.day) e.sold = true;
    s.basket = []; }
  s.phase = 'dayend'; s.bobber = null; s.hookFish = null;
}

export function nextDay(s, events) {
  if (s.phase !== 'dayend') return;
  if (s.day >= DAYS) {
    s.finished = true; s.won = s.earnedTotal >= TARGET_COINS; s.phase = 'finished';
    events.push(s.won ? 'catch' : 'day'); return;
  }
  s.day++; startDay(s); events.push('day');
}

export function update(s, dt, events) {
  s.t += dt;
  if (s.msgT > 0) s.msgT -= dt;
  // ambient life always swims
  for (const f of s.ambient) {
    f.x += f.dir * f.speed * dt; f.wob += dt * 3;
    if (f.x < 330 || f.x > 1280) Object.assign(f, spawnAmbient(s));
  }
  if (s.rng.chance(dt * 6)) s.bubbles.push({ x: s.rng.range(360, 1250), y: 700, r: s.rng.range(1.5, 4), v: s.rng.range(18, 44) });
  s.bubbles = s.bubbles.filter((b) => (b.y -= b.v * dt) > WATER_Y + 6);
  s.ripples = s.ripples.filter((r) => (r.r += dt * 46, r.a -= dt * 0.5) > 0);
  s.splashes = s.splashes.filter((p) => (p.vy += 520 * dt, p.x += p.vx * dt, p.y += p.vy * dt, p.life -= dt) > 0);
  if (s.paused) return;

  if (s.charging && s.phase === 'aim') {
    s.power += s.powerDir * dt * 1.15;
    if (s.power >= 1) { s.power = 1; s.powerDir = -1; }
    if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
  }

  if (s.phase === 'flying' && s.bobber) {
    const b = s.bobber; b.t += dt / b.dur;
    const k = Math.min(1, b.t);
    b.x = 318 + (b.tx - 318) * k;
    b.y = 218 + (b.ty - 218) * k - Math.sin(k * Math.PI) * 150;
    if (k >= 1) {
      b.landed = true; s.phase = 'waiting'; armBite(s); events.push('splash');
      s.ripples.push({ x: b.x, y: WATER_Y + 4, r: 6, a: 0.8 });
      for (let i = 0; i < 12; i++) s.splashes.push({ x: b.x, y: WATER_Y, vx: s.rng.range(-70, 70), vy: s.rng.range(-170, -50), life: 0.55 });
      if (s.bait > 0) { s.baitStock[s.bait]--; if (s.baitStock[s.bait] <= 0) { s.bait = 0; say(s, 'Bait tin empty — back to Garden Worm.'); } }
    }
  } else if (s.phase === 'waiting') {
    s.biteIn -= dt;
    if (s.biteIn < 0.9 && s.nibbles === 0) { s.nibbles = 1; s.ripples.push({ x: s.bobber.x, y: WATER_Y + 4, r: 4, a: 0.6 }); }
    if (s.biteIn <= 0) { s.phase = 'bite'; s.biteWindow = 0.85; events.push('bite'); }
  } else if (s.phase === 'bite') {
    s.biteWindow -= dt;
    if (s.biteWindow <= 0) { s.escaped++; endCast(s); say(s, 'It spat the hook. Strike on the !'); events.push('snap'); }
  } else if (s.phase === 'reeling' && s.hookFish) {
    const f = s.hookFish, rod = RODS[s.rod];
    s.surgeIn -= dt;
    if (s.surgeIn <= 0) { s.surge = s.rng.range(0.7, 1.3); s.surgeIn = s.rng.range(1.6, 3.0); }
    s.surge = Math.max(0, s.surge - dt * 0.8);
    const fight = f.sp.fight * (1 + s.surge * 0.9);
    if (s.reeling) {
      s.tension += (26 * fight / rod.power) * dt;
      s.distance -= (15 * rod.power / f.sp.fight) * dt;
      s.stamina -= 13 * dt;
      if (s.rng.chance(dt * 9)) events.push('reel');
    } else {
      s.tension -= 34 * dt;
      s.distance += (s.surge > 0.25 ? 7.5 * f.sp.fight : 1.6) * dt;
      s.stamina -= 3.5 * dt;
    }
    s.tension = Math.max(0, s.tension);
    f.thrash += dt * (4 + s.surge * 7);
    // fish position rides the line between bobber point and dock
    const k = 1 - s.distance / 100;
    f.x = s.bobber.x + (372 - s.bobber.x) * k + Math.sin(f.thrash) * 14;
    f.y = s.bobber.y + (WATER_Y + 34 - s.bobber.y) * k + Math.cos(f.thrash * 1.3) * 10;
    if (s.tension >= 100) {
      s.escaped++; endCast(s); events.push('snap');
      say(s, 'SNAP! Tension maxed — the line gave way.');
    } else if (s.distance <= 0 || s.stamina <= 0) {
      landFish(s, events);
    } else if (s.distance > 118) {
      s.escaped++; endCast(s); events.push('snap');
      say(s, 'It ran the spool dry and was gone.');
    }
  }
}
