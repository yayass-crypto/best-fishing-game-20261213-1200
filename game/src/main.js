// Prism Shoal — boot, loop, status announcements. One job: run it.
import { newGame, update } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot');

let state = newGame(seed);
const events = [];
if (shot) stageShot(state, shot);

attachInput(canvas, () => state, () => { state = newGame(seed); window.__shoal = state; }, events);
window.__shoal = state; // playtest/debug handle

let last = performance.now(), lastStatus = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(state, dt, events);
  else state.t += dt * 0.15; // gentle life in staged scenes, state stays put
  while (events.length) { const e = events.shift(); if (sfx[e]) sfx[e](); }
  render(ctx, state);
  const line = `${state.phase} day ${state.day} coins ${state.coins} caught ${state.caughtCount}`;
  if (line !== lastStatus) { status.textContent = line; lastStatus = line; }
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
