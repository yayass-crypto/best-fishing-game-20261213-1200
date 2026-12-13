// Deterministic screenshot scenes (?shot=title|duel|caught|shop&seed=7).
// Each scene plays the real state forward, then freezes for the camera.
import { SPECIES } from './config.js';
import { startDay } from './world.js';

function giveCatch(s, spIdx, kg, sold = false) {
  const sp = SPECIES[spIdx];
  const f = { sp, kg, value: Math.max(1, Math.round(kg * sp.price)) };
  if (!sold) s.basket.push(f);
  s.caughtCount++; s.dayCaught++;
  s.log.push({ day: s.day, name: sp.name, kg, value: f.value, sold });
  const a = s.almanac[sp.id] || { count: 0, bestKg: 0 };
  a.count++; a.bestKg = Math.max(a.bestKg, kg); s.almanac[sp.id] = a;
  return f;
}

export function stageShot(s, name) {
  s.t = 12.4; // fixed sun/cloud/kelp phase
  if (name === 'title') { s.phase = 'title'; s.clock = 360; return; }
  startDay(s);
  s.day = 2; s.clock = 10 * 60 + 24; s.coins = 118; s.earnedTotal = 146;
  giveCatch(s, 2, 1.4);            // Sunband Perch 17c in basket
  giveCatch(s, 4, 1.8);            // Glass Trout 25c in basket
  giveCatch(s, 1, 0.7, true);     // Coral Darter 6c sold
  s.daySales = 6; s.casts = 6; s.escaped = 1;
  s.message = ''; s.msgT = 0;

  if (name === 'duel') {
    // Mid-fight: an Ember Salmon on the line, tension near the edge.
    s.zone = 1; s.phase = 'reeling'; s.reeling = true;
    s.bobber = { x: 905, y: 494, tx: 905, ty: 494, t: 1, dur: 1, landed: true };
    const sp = SPECIES[7];
    s.hookFish = { sp, kg: 3.6, value: Math.round(3.6 * sp.price), x: 806, y: 452, dir: -1, thrash: 2.2 };
    s.tension = 68; s.distance = 46; s.stamina = 62; s.surge = 0.55;
    s.message = 'SURGE — ease off the reel!'; s.msgT = 9;
  } else if (name === 'caught') {
    const f = giveCatch(s, 10, 1.6); // Lantern Angler, 64c
    s.lastCatch = { ...f, isNew: true };
    s.phase = 'caught'; s.clock = 15 * 60 + 40;
  } else if (name === 'shop') {
    s.phase = 'shop'; s.clock = 17 * 60 + 12;
    giveCatch(s, 8, 4.2);          // Mossback Catfish 80c
    s.bait = 1; s.baitStock[1] = 2; s.rod = 1;
  }
}
