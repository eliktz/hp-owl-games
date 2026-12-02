// Galleons piece 2 (briefs/2026-11-28-galleons-decisions.md): the Honeydukes counter sells three sweets (free play only; never
// while the b3-map quest or any other quest runs; SWEET_SPOTS, the quest sweets and the free +5 are untouched). Tapping the
// counter (not a free sweet lying on it: that stays the sweet game's tap) or the "🍬 לקנות ממתקים" button opens the shared shop
// panel, title "הדובשנרייה", 0.3 s after the touch (the touch's own click must never land on a tile). The button is DOM (0 draw
// calls): iPad low in the middle above the camera row, phone low on the left (bottom 312 px, x 78..278: below the box x 56..260, y 170..410 where the
// lens frames the counter); shown while Harry is within 4.5 m of the counter. Bought sweets go to the backpack (used up, ×1..×3).
// Debug: window.HPHoneyCounter.state() / open().
import { Vector3 } from 'three';
import { FONT } from './adventure-b3-map-build.js';
import { SWEET_SPOTS } from './adventure-b3-map-build.js';
import { B3HS } from './adventure-b3-map.js';
import { shopBusy, roomY, sayHarry } from './hogsmeade-shop.js';
import { openShop, shopOpen } from './shop-ui.js';
import { W, HONEY } from './galleons-words.js';
import { sweetFxOn } from './honey-sweets-fx.js';

const COUNTER = { x: 3.4, z: 0.6 }, NEAR = 4.5, OPEN_MS = 300;
const PTS = [[2.85, 0.95, -0.7], [2.85, 0.95, 0.6], [2.85, 0.95, 1.9], [3.3, 1.08, 0.0], [3.3, 1.08, 1.3], [2.85, 0.55, -0.4], [2.85, 0.55, 0.6], [2.85, 0.55, 1.6]];   // the counter's front (high, low) and top (room-local)
const S = { btn: null, css: false, opens: 0, taps: 0, btnTaps: 0, pend: 0, bought: [], lastOpenAt: 0, lastTouchAt: 0, refused: 0 };
const _v = new Vector3();
const G = () => window.__game, H = () => window.HPWallet;
const inHoney = () => { try { return G().interiors.active === 'b3honey'; } catch { return false; } };
export function counterFree() {
  if (!inHoney() || shopBusy() || shopOpen()) return false;
  const c = document.body.classList; if (c.contains('gBagOn') || c.contains('gShopOn')) return false;
  try { if (B3HS.HS.quest) return false; } catch { /* ok */ }
  return true;
}
const nearCounter = () => { const p = G().player.pos; return Math.hypot(p.x - COUNTER.x, p.z - COUNTER.z) < NEAR; };
export function honeyOpen(src = 'debug') {
  if (!counterFree() || S.pend) { S.refused++; return false; }
  S.lastTouchAt = performance.now();
  S.pend = setTimeout(() => {
    S.pend = 0; if (!counterFree()) return;
    S.opens++; S.lastOpenAt = performance.now(); S.src = src;
    openShop({ title: W.honeyTitle, who: '', greet: W.honeyGreet, items: HONEY.map(it => ({ ...it, multi: true })),
      onBuy: (it, q) => { if (!H()) return; H().add(it.id, q); S.bought.push(it.id + '×' + q); try { H().note(W.bought(it.name) + ' ' + W.inBag, 2600); window.HPFun.confetti(['🍬', '🍭', '✨', '🪙'], 12); } catch { /* ok */ } } });
  }, OPEN_MS);
  return true;
}
function css() {
  if (S.css) return; S.css = true; const st = document.createElement('style');
  st.textContent = `#hcBuy{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(104px + env(safe-area-inset-bottom));z-index:15;display:none;min-height:64px;padding:12px 26px;border-radius:32px;
    border:3px solid #ffd76a;background:rgba(176,52,110,.96);color:#fff6d8;font:bold 26px ${FONT};cursor:pointer;touch-action:manipulation;box-shadow:0 4px 16px rgba(0,0,0,.5);white-space:nowrap;direction:rtl}
  #hcBuy.on{display:block}
  @media (max-width:700px){#hcBuy{transform:none;bottom:calc(312px + env(safe-area-inset-bottom));left:calc(78px + env(safe-area-inset-left));width:200px;font-size:20px;min-height:60px;padding:6px 10px;white-space:normal}}`;
  document.head.appendChild(st);
}
function button() {
  if (S.btn && S.btn.isConnected) return S.btn; css();
  const b = document.createElement('button'); b.id = 'hcBuy'; b.textContent = W.honeyBtn; b.setAttribute('aria-label', W.honeyBtn);
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) b.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  b.addEventListener('click', (e) => { e.stopPropagation(); S.btnTaps++; honeyOpen('button'); });
  document.body.appendChild(b); S.btn = b; return b;
}
const tapR = () => Math.max(46, Math.min(innerWidth, innerHeight) * 0.08) * 1.6;
// a tap on the 3D view: the counter, unless a free sweet is under the finger
function tapAt(x, y) {
  if (!counterFree()) return false; const c = G().adventures && G().adventures._ctx; if (!c) return false;
  const oy = roomY(), R = tapR();
  try { const B = B3HS.curHoney(); if (B) for (let i = 0; i < SWEET_SPOTS.length; i++) { if (!B.shown[i] || B.got[i]) continue; const s = SWEET_SPOTS[i], q = c.screen(_v.set(s[0], oy + s[1] + 0.14, s[2]), { x: 0, y: 0, on: false }); if (q.on && Math.hypot(q.x - x, q.y - y) < R * 0.55) return false; } } catch { /* ok */ }   // (a finger right on a free sweet: that is the sweet game's tap)
  let bd = 1e9; for (const p of PTS) { const q = c.screen(_v.set(p[0], oy + p[1], p[2]), { x: 0, y: 0, on: false }); if (q.on) bd = Math.min(bd, Math.hypot(q.x - x, q.y - y)); }
  if (bd > R * 0.9) return false;
  S.taps++; return honeyOpen('counter');
}
export function initHoneyCounter({ hooks }) {
  const view = document.getElementById('view'); let down = null;
  if (view) {
    view.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; }, { passive: true });
    view.addEventListener('pointerup', (e) => { const d0 = down; down = null; try { if (d0 && d0.id === e.pointerId && Math.hypot(e.clientX - d0.x, e.clientY - d0.y) < 18 && performance.now() - d0.t < 900) tapAt(e.clientX, e.clientY); } catch { /* never break the game's taps */ } }, { passive: true });
  }
  hooks.push(() => { try { const on = counterFree() && nearCounter() && !sweetFxOn(); if (on || S.btn) button().classList.toggle('on', on); } catch { /* ok */ } });
  window.HPHoneyCounter = API;
}
export const counterW = (i = 1) => { const p = PTS[i]; return new Vector3(p[0], roomY() + p[1], p[2]); };
const API = {
  state: () => ({ inHoney: inHoney(), free: counterFree(), near: inHoney() ? nearCounter() : false, btn: !!(S.btn && S.btn.classList.contains('on')), opens: S.opens, taps: S.taps, btnTaps: S.btnTaps, bought: S.bought.slice(),
    delayMs: S.lastOpenAt && S.lastTouchAt ? Math.round(S.lastOpenAt - S.lastTouchAt) : null, src: S.src || null, refused: S.refused, pending: !!S.pend }),
  open: () => honeyOpen('debug'), counterW, say: (t) => sayHarry(t),
};
