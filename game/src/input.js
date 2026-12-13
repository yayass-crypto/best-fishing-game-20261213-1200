// Keyboard + mouse. One job: turn events into game actions.
import { chooseZone, beginCharge, releaseCast, hookAttempt, dismissCatch,
         sellBasket, buyBait, buyRod, nextDay, startDay } from './world.js';
import { setMuted, isMuted } from './audio.js';

export function attachInput(canvas, getState, reset, events) {
  const press = () => {
    const s = getState();
    if (s.paused) return;
    if (s.phase === 'title') { startDay(s); events.push('day'); }
    else if (s.phase === 'aim') beginCharge(s);
    else if (s.phase === 'waiting' || s.phase === 'bite') hookAttempt(s, events);
    else if (s.phase === 'reeling') s.reeling = true;
    else if (s.phase === 'caught') dismissCatch(s);
    else if (s.phase === 'dayend') nextDay(s, events);
  };
  const release = () => {
    const s = getState();
    if (s.phase === 'aim' && s.charging) releaseCast(s, events);
    s.reeling = false;
  };
  const shopAction = (n) => {
    const s = getState();
    if (n === 1) sellBasket(s, events);
    else if (n === 2 || n === 3) buyBait(s, n - 1, events);
    else if (n === 4) buyRod(s, events);
  };

  window.addEventListener('keydown', (e) => {
    const s = getState();
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
    if (e.repeat) return;
    if (k === 'p') { if (s.phase !== 'title') s.paused = !s.paused; return; }
    if (k === 'm') { setMuted(!isMuted()); return; }
    if (k === 'r' && (s.paused || s.phase === 'finished' || s.phase === 'title')) { reset(); return; }
    if (s.paused) return;
    if (k === 'b') { if (s.phase === 'aim') s.phase = 'shop'; else if (s.phase === 'shop') s.phase = 'aim'; return; }
    if (k === 'l' || k === 'tab') { e.preventDefault();
      if (s.phase === 'aim') s.phase = 'almanac'; else if (s.phase === 'almanac') s.phase = 'aim'; return; }
    if (k === 'escape') { if (s.phase === 'shop' || s.phase === 'almanac') s.phase = 'aim'; return; }
    if (s.phase === 'shop' && ['1', '2', '3', '4'].includes(k)) { shopAction(Number(k)); return; }
    if (s.phase === 'aim') {
      if (k === '1' || k === '2' || k === '3') { chooseZone(s, Number(k) - 1); return; }
      if (k === 'w' || k === 'arrowup') { chooseZone(s, s.zone - 1); return; }
      if (k === 's' || k === 'arrowdown') { chooseZone(s, s.zone + 1); return; }
    }
    if (k === ' ' || k === 'enter') press();
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') release();
  });

  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * 1280, y: (e.clientY - r.top) / r.height * 720 };
  };
  canvas.addEventListener('pointerdown', (e) => {
    const s = getState(), p = toGame(e);
    if (s.phase === 'shop') {
      for (let i = 0; i < 4; i++) {
        const y = 196 + i * 62;
        if (p.x >= 300 && p.x <= 980 && p.y >= y && p.y <= y + 52) { shopAction(i + 1); return; }
      }
      return;
    }
    if (s.phase === 'aim' && p.x > 330 && p.y > 300) {
      // click a depth band to select it, then the same press starts charging
      const z = p.y < 432 ? 0 : p.y < 556 ? 1 : 2;
      chooseZone(s, z);
    }
    press();
  });
  window.addEventListener('pointerup', release);
}
