// Galleons piece 1: the backpack 🎒 (briefs/2026-11-28-galleons-decisions.md). A round button (iPad: beside 📖; between 561 and
// 900 px wide: beside 📜; phone portrait: the left column above the camera buttons) and the coin pill open a panel: big
// pictures, Hebrew names, counts ("×3"), the coin total on top. An item: "להשתמש" (popper, top, balloon) / "ללבוש" / "להוריד"
// (the party hat); used-up things count down. (galleons2) The ball, the trick wand (armed: "מוכן! הטיל קסם 🌸"), the surprise box
// ("לשים") and the three Honeydukes sweets; the top, the ball and the box share one ground slot (backpack-toys2.js). While a quest, a lesson, a
// course, Quidditch or the Floo runs the panel can be looked at, nothing can be used. Debug: __game.backpack.
import { W, ITEM, ZONKO, HONEY } from './galleons-words.js';
import { icon } from './galleons-icons.js';
import { usePopper, useTop, wearHat, useBalloon, tickToys, tapTop, toysState, topScreen } from './backpack-toys.js';
import { useBall, putBox, slotTake, tapToys2, tickToys2, toys2State, toys2Screens } from './backpack-toys2.js';
import { armWand, armed, tickWand, wandState } from './trick-wand.js';
import { eatSweet, tickSweets, sweetsState } from './honey-sweets-fx.js';
import { initHoneyCounter } from './honey-counter.js';
import { WZ_ITEMS, isWz } from './weasley-words.js';   // (weasleys1) Fred and George's items
import { useWz, wzLabel, tickWz, wzState } from './weasley-items2.js';   // (tickWz restores the pet / the colour hat on its first frame)

const S = { btn: null, el: null, open: false, sel: null, used: [], opens: 0, refused: 0, lastMsg: '' };
const H = () => window.HPWallet;
export function bagBusy() {
  const c = document.body.classList;
  if (c.contains('inSpell') || c.contains('inMatch') || c.contains('inFloo') || c.contains('inAdv') || c.contains('modalOn') || c.contains('advBus') || c.contains('gShopOn')) return true;
  try { const g = window.__game; if (g.takeover || g.adventures.state().quest) return true; } catch { /* ok */ }
  return false;
}
function css() {
  const st = document.createElement('style');
  st.textContent = `#bagBtn{right:calc(114px + env(safe-area-inset-right));bottom:calc(224px + env(safe-area-inset-bottom));font-size:38px;padding:0;cursor:pointer;touch-action:manipulation}
  @media (max-width:900px){#bagBtn{bottom:calc(320px + env(safe-area-inset-bottom))}}
  @media (max-width:560px){#bagBtn{right:calc(18px + env(safe-area-inset-right));left:auto;bottom:calc(512px + env(safe-area-inset-bottom))}}   /* (art, 29 Nov) phone: the free slot of the right column between 🚪 and ⏳; on the left it sat over the 3D view where a shop toy is tapped */
  body.inSpell #bagBtn,body.inAdv #bagBtn,body.inMatch #bagBtn,body.inFloo #bagBtn,body.modalOn #bagBtn,body.mmOn #bagBtn,body.advBus #bagBtn,body.gShopOn #bagBtn,body.bpOn #bagBtn{display:none !important}
  #gBag{position:fixed;inset:0;z-index:36;display:none;align-items:center;justify-content:center;background:rgba(10,6,24,.45);direction:rtl;font-family:'Rubik','Arial Hebrew',sans-serif;
    padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom))}
  body.gBagOn #gBag{display:flex}
  #gBag .card{width:min(94vw,720px);max-height:calc(100% - 8px);overflow:auto;box-sizing:border-box;border-radius:24px;border:4px solid #ffd76a;background:linear-gradient(#5a3a22,#3a2414);
    box-shadow:0 10px 40px rgba(0,0,0,.6);padding:14px 16px 18px;color:#fff}
  #gBag .hd{display:flex;align-items:center;gap:10px;margin-bottom:10px} #gBag .ttl{flex:1;font-size:28px;font-weight:bold;color:#ffe08a;text-shadow:0 2px 0 #000}
  #gBag .have{font-size:24px;font-weight:bold;padding:4px 14px;border-radius:18px;background:rgba(0,0,0,.3);border:2px solid #ffd76a;color:#ffe9a8;white-space:nowrap}
  #gBag .x{width:64px;height:64px;border-radius:50%;border:3px solid #ffd76a;background:rgba(90,60,30,.95);color:#fff;font-size:28px;flex:none;cursor:pointer}
  #gBag .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px} @media (max-width:560px){#gBag .grid{grid-template-columns:repeat(3,1fr);gap:8px}}
  #gBag .t{position:relative;min-height:120px;border-radius:18px;border:3px solid #ffd76a;background:rgba(120,80,40,.85);display:flex;flex-direction:column;align-items:center;justify-content:center;
    gap:4px;padding:8px 4px;cursor:pointer;color:#fff;font:inherit;touch-action:manipulation} #gBag .t.sel{background:#8a5a2a;box-shadow:0 0 0 4px #fff3a0 inset}
  #gBag .t .nm{font-size:18px;font-weight:bold;line-height:1.1;text-align:center} #gBag .t .ct{position:absolute;top:4px;left:8px;font-size:20px;font-weight:bold;color:#ffe08a;direction:ltr}
  #gBag .act{display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:14px;min-height:20px} #gBag .msg{font-size:22px;color:#ffe9a8;text-align:center}
  #gBag .act button{min-height:76px;min-width:170px;border-radius:22px;border:4px solid #ffd76a;background:#2f8a4a;color:#fff;font-weight:bold;font-size:26px;font-family:inherit;cursor:pointer}
  #gBag .act button:disabled{opacity:.45} #gBag .empty{font-size:22px;text-align:center;padding:20px 6px;color:#ffe9a8}`;
  document.head.appendChild(st);
}
function build() {
  if (S.el) return; css();
  const b = document.createElement('button'); b.id = 'bagBtn'; b.className = 'gamebtn'; b.textContent = '🎒'; b.setAttribute('aria-label', W.bag); document.body.appendChild(b); S.btn = b;
  b.addEventListener('click', (e) => { e.stopPropagation(); open(); });
  const d = document.createElement('div'); d.id = 'gBag';
  d.innerHTML = '<div class="card"><div class="hd"><div class="ttl">🎒 ' + W.bag + '</div><div class="have"></div><button class="x" aria-label="' + W.close + '">✖</button></div><div class="grid"></div><div class="act"></div></div>';
  for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'click']) d.addEventListener(ev, (e) => e.stopPropagation());
  d.querySelector('.x').addEventListener('click', () => close()); d.addEventListener('click', (e) => { if (e.target === d) close(); });
  document.body.appendChild(d); S.el = d;
}
const list = () => { const inv = H() ? H().items() : {}; return [...ZONKO, ...HONEY, ...WZ_ITEMS].filter(i => inv[i.id] > 0).map(i => ({ ...i, n: inv[i.id] })); };
function render() {
  const d = S.el; d.querySelector('.have').textContent = W.pill(H() ? H().coins() : 0);
  const g = d.querySelector('.grid'), L = list(); g.innerHTML = '';
  if (!L.length) { g.innerHTML = '<div class="empty" style="grid-column:1/-1">' + W.bagEmpty + '</div>'; }
  for (const it of L) { const b = document.createElement('button'); b.className = 't' + (S.sel === it.id ? ' sel' : ''); b.dataset.id = it.id;
    b.innerHTML = (it.kept ? '' : '<div class="ct">×' + it.n + '</div>') + icon(it.id, 56) + '<div class="nm">' + it.name + '</div>'; b.addEventListener('click', () => select(it.id)); g.appendChild(b); }
  const a = d.querySelector('.act'); a.innerHTML = '';
  const it = S.sel && L.find(i => i.id === S.sel); if (!it) return;
  if (!it.play) { a.innerHTML = '<div class="msg">' + W.soon + '</div>'; return; }
  if (it.id === 'wand' && armed()) { a.innerHTML = '<div class="msg">' + W.wandReady + '</div>'; return; }
  const busy = bagBusy(), btn = document.createElement('button');
  btn.textContent = isWz(it.id) ? wzLabel(it.id) : it.id === 'box' ? W.put : it.wear ? (H().worn(it.id) ? W.takeOff : W.wear) : W.use; btn.disabled = busy; btn.addEventListener('click', () => use(it.id)); a.appendChild(btn);
  if (busy) { const m = document.createElement('div'); m.className = 'msg'; m.textContent = W.bagBusy; a.appendChild(m); }
}
function select(id) { S.sel = id; render(); return id; }
export function open() { build(); S.open = true; S.opens++; S.sel = null; render(); document.body.classList.add('gBagOn'); return true; }
export function close() { if (!S.open) return false; S.open = false; document.body.classList.remove('gBagOn'); return true; }
export function use(id) {
  if (isWz(id)) { if (!H() || H().inv(id) <= 0) return false; if (bagBusy()) { S.refused++; return false; } const r = useWz(id); if (!r) return false; S.used.push(id); if (r === 'stay') { if (S.open) render(); return 'stay'; } close(); return true; }   // (weasleys1)
  const it = ITEM[id]; if (!it || !H() || H().inv(id) <= 0 || !it.play) return false;
  if (bagBusy()) { S.refused++; return false; }
  if (id === 'popper') { if (!H().useUp('popper')) return false; usePopper(); }
  else if (id === 'balloon') { if (!H().useUp('balloon')) return false; useBalloon(); }
  else if (id === 'top') { slotTake('top'); useTop(); }
  else if (id === 'ball') { close(); if (!useBall()) return false; }   // (the panel goes first: a ground toy picks a spot the child can tap, which the open panel would cover)
  else if (id === 'box') { close(); if (!putBox()) return false; }
  else if (id === 'wand') { if (!armWand()) return false; }   // (armed: the bag closes so the 🪄 button is free; opened again it shows "מוכן! הטיל קסם 🌸")
  else if (it.fx && HONEY.includes(it)) { if (!H().useUp(id)) return false; eatSweet(it.fx); }
  else if (id === 'hat') { const on = !H().worn('hat'); H().worn('hat', on); wearHat(on); if (S.open) render(); S.used.push(id); return on ? 'on' : 'off'; }
  S.used.push(id); close(); return true;
}
export function initBackpack({ hooks }) {
  build();
  if (H() && H().worn('hat')) wearHat(true);
  const view = document.getElementById('view'); let down = null;
  if (view) {
    view.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { passive: true });
    view.addEventListener('pointerup', (e) => { const d0 = down; down = null; try { if (d0 && Math.hypot(e.clientX - d0.x, e.clientY - d0.y) < 18 && performance.now() - d0.t < 900) { if (!tapToys2(e.clientX, e.clientY)) tapTop(e.clientX, e.clientY); } } catch { /* never break the game's taps */ } }, { passive: true });
  }
  try { initHoneyCounter({ hooks }); } catch (e) { console.warn('[honey-counter] disabled -', e && e.message || e); }
  hooks.push((dt) => { try { tickToys(dt); } catch { /* ok */ } try { tickWz(dt); } catch { /* ok */ } try { tickToys2(dt); } catch { /* ok */ } try { tickWand(dt); } catch { /* ok */ } try { tickSweets(dt); } catch { /* ok */ } });
  window.HPBackpack = { open, close, use, api: API };
}
const API = { state: () => ({ open: S.open, sel: S.sel, items: list().map(i => ({ id: i.id, n: i.n })), used: S.used.slice(), opens: S.opens, refused: S.refused, busy: bagBusy(), ...toysState(), ...toys2State(), wand: wandState(), sweets: sweetsState(), wz: wzState(),
  btn: S.btn ? getComputedStyle(S.btn).display !== 'none' : false }), open, close, use, select: (id) => (S.open ? select(id) : null), topScreen, screens: toys2Screens };
