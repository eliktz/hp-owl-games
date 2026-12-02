// Galleons piece 1: the coin wallet (briefs/2026-11-28-galleons-decisions.md). Save 'hpWallet1' = { v: 1, coins, earned
// { key: true | count }, inv { item: count }, worn { item: true }, log [last 20] }. Coins are whole numbers >= 0 and NOTHING
// takes them away except spend(), which only the shop panel calls after the child confirms a purchase.
// The HUD pill "🪙 n" sits in #quest beside ⭐ and 💌 (counts up and bumps; a tap opens the backpack); each earn() flies
// "+n 🪙" to it. Earning hooks (all from outside spells.js / lessons.js): adventures.js finish() / completeStep() call
// HPWallet.quest / step (one line each); quidditch.js endScreen() calls HPWallet.match (one line); a lesson finish =
// HPLessons.progress.attend (wrapped here); a course level finish = HPLessons.progress.bonus while body.inSpell (spells.js
// award(): its only bonus call); the five "first time ever" 3s by a 1 s poll. Debug: __game.wallet state() earn() set().
import { W, PAY } from './galleons-words.js';

const KEY = 'hpWallet1', FIRST = ['spell', 'buckbeak', 'floo', 'hogsmeade', 'map'];
const S = { s: null, shown: 0, el: null, t: 0, poll: 0, flies: 0, lastEarn: null, courseT: 0, errors: 0 };
const int = (n) => Math.max(0, Math.floor(Number(n) || 0));
function load() {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch { s = null; }
  const fresh = !s || typeof s !== 'object';
  if (fresh) s = {};
  s = { v: 1, coins: int(s.coins), earned: s.earned && typeof s.earned === 'object' ? s.earned : {}, inv: s.inv && typeof s.inv === 'object' ? s.inv : {},
    worn: s.worn && typeof s.worn === 'object' ? s.worn : {}, log: Array.isArray(s.log) ? s.log.slice(-20) : [],
    buys: s.buys !== undefined ? int(s.buys) : (Array.isArray(s.log) ? s.log.filter(e => e && /^buy:/.test(e.k)).length : 0), quizDay: typeof s.quizDay === 'string' ? s.quizDay : '' };   // (galleons2) purchases ever (a piece-1 save: counted from its log), the day the picker last paid
  for (const k of Object.keys(s.inv)) { s.inv[k] = int(s.inv[k]); if (!s.inv[k]) delete s.inv[k]; }
  return { s, fresh };
}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S.s)); } catch { /* private mode */ } };
const note = (e) => { S.s.log.push(e); if (S.s.log.length > 20) S.s.log.splice(0, S.s.log.length - 20); };

// ---------------- the HUD pill ----------------
function css() {
  const st = document.createElement('style');
  st.textContent = `#coins{pointer-events:auto;cursor:pointer;touch-action:manipulation;transition:transform .18s}
  #coins.bump{transform:scale(1.28);border-color:#fff3a0;box-shadow:0 0 16px rgba(255,215,90,.9)}
  .gFly{position:fixed;z-index:31;pointer-events:none;font:bold 30px 'Rubik','Arial Hebrew',sans-serif;color:#ffe27a;text-shadow:0 2px 0 #000,0 0 12px rgba(255,200,60,.9);
    transition:transform 1.1s cubic-bezier(.5,-.3,.7,1),opacity 1.1s;white-space:nowrap;direction:ltr}
  #gNote{position:fixed;left:50%;top:30%;transform:translate(-50%,0);z-index:31;pointer-events:none;padding:10px 22px;border-radius:18px;background:rgba(40,25,90,.95);
    border:3px solid #ffd76a;color:#ffe9a8;font:bold 24px 'Rubik','Arial Hebrew',sans-serif;opacity:0;transition:opacity .3s;direction:rtl;text-align:center;max-width:80vw}
  #gNote.on{opacity:1}`;
  document.head.appendChild(st);
}
function pill() {
  if (S.el && S.el.isConnected) return S.el;
  const q = document.getElementById('quest'); if (!q) return null;
  const d = document.createElement('div'); d.className = 'q'; d.id = 'coins'; d.setAttribute('role', 'button'); d.setAttribute('aria-label', W.coins);
  d.textContent = W.pill(S.shown); q.appendChild(d); S.el = d;
  d.addEventListener('click', (e) => { e.stopPropagation(); try { window.HPBackpack && window.HPBackpack.open(); } catch { /* ok */ } });
  return d;
}
function bump() { const d = pill(); if (!d) return; d.classList.remove('bump'); void d.offsetWidth; d.classList.add('bump'); setTimeout(() => d.classList.remove('bump'), 260); }
function fly(n, from) {
  const d = pill(); if (!d) return;
  const r = d.getBoundingClientRect(), f = document.createElement('div'); f.className = 'gFly'; f.textContent = W.plus(n);
  const x0 = from ? from.x : innerWidth / 2 - 40, y0 = from ? from.y : innerHeight * 0.42;
  f.style.left = x0 + 'px'; f.style.top = y0 + 'px'; document.body.appendChild(f); S.flies++;
  void f.offsetWidth; f.style.transform = 'translate(' + (r.left + r.width / 2 - x0 - 30) + 'px,' + (r.top - y0) + 'px) scale(.7)'; f.style.opacity = '0.2';
  setTimeout(() => { f.remove(); bump(); }, 1150);
}
let noteT = 0;
export function note2(text, ms = 2600) {
  let d = document.getElementById('gNote'); if (!d) { d = document.createElement('div'); d.id = 'gNote'; document.body.appendChild(d); }
  d.textContent = text; d.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => d.classList.remove('on'), ms);
}

// ---------------- earning, spending, the inventory ----------------
// once: the key pays a single time ever; else every call pays (earned[key] counts)
export function earn(key, n, { once = false, from = null } = {}) {
  n = int(n); if (!S.s || !n) return false;
  if (once && S.s.earned[key]) return false;
  S.s.earned[key] = once ? true : (int(S.s.earned[key]) + 1);
  S.s.coins += n; note({ k: key, n, t: Date.now() }); persist(); S.lastEarn = { key, n };
  fly(n, from);
  return true;
}
export function spend(n, what) {
  n = int(n); if (!S.s || n > S.s.coins) return false;
  S.s.coins -= n; if (n > 0) S.s.buys++; note({ k: 'buy:' + what, n: -n, t: Date.now() }); persist();
  S.shown = Math.min(S.shown, S.s.coins); const d = pill(); if (d) d.textContent = W.pill(S.shown);
  return true;
}
export const coins = () => (S.s ? S.s.coins : 0);
export const has = (key) => !!(S.s && S.s.earned[key]);
export function inv(item) { return S.s ? int(S.s.inv[item]) : 0; }
export function add(item, k = 1) { if (!S.s) return; S.s.inv[item] = inv(item) + int(k); persist(); }
export function useUp(item) { if (!S.s || !inv(item)) return false; S.s.inv[item]--; if (!S.s.inv[item]) delete S.s.inv[item]; persist(); return true; }
export function worn(item, on) { if (!S.s) return false; if (on !== undefined) { if (on) S.s.worn[item] = true; else delete S.s.worn[item]; persist(); } return !!S.s.worn[item]; }
export const items = () => (S.s ? { ...S.s.inv } : {});
// (galleons2) the "how many are left?" picker: purchases ever; a right pick pays 1 coin at most once per real (local) day
export const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export const buys = () => (S.s ? S.s.buys : 0);
export function quizPay(from) { if (!S.s || S.s.quizDay === today()) return false; S.s.quizDay = today(); persist(); return earn('quiz', 1, { from }); }
export const mark = (key) => { if (S.s && !S.s.earned[key]) { S.s.earned[key] = true; persist(); } };

// the hooks' entry points
const lvOf = (lv) => Math.max(1, Math.min(3, int(lv) || 1)) - 1;
function quest(q, lv) { if (!q) return false; if (q.pay) { const d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); return earn('quest:' + q.id + (q.payDaily ? ':' + day : ''), q.pay[lvOf(lv)], { once: !!q.payDaily }); }   // (weasleys1) a quest's own pay, once per real day
  return earn('quest:' + (q.long ? 'long:' : '') + q.id, (q.long ? PAY.long : PAY.quest)[lvOf(lv)]); }
function step(q) { return !!(q && q.long && !q.noStepPay) && earn('step:' + q.id, PAY.step); }
function match(win) { return !!win && earn('quidditch', PAY.quidditch); }
function wrapLessons() {
  const P = window.HPLessons && window.HPLessons.progress; if (!P || P.__wallet) return !!P;
  const a = P.attend.bind(P), b = P.bonus.bind(P); P.__wallet = true;
  P.attend = (key, stars) => { const r = a(key, stars); try { earn('lesson:' + key, PAY.lesson); } catch { S.errors++; } return r; };
  P.bonus = (pts) => { const r = b(pts); try { const c = document.body.classList; if (c.contains('inSpell') && !c.contains('inMatch') && performance.now() - S.courseT > 3000) { S.courseT = performance.now(); earn('course', PAY.course); } } catch { S.errors++; } return r; };
  return true;
}
// the "first time ever" 3s (a cheap 1 s poll of states the game already has)
function firstPoll() {
  const g = window.__game; if (!g || !S.s) return;
  const c = document.body.classList, got = {};
  try { const f = g.freecast; got.spell = !!(f && f.state().casts > 0); } catch { /* ok */ }
  try { const b = g.buckbeak; const s = b && b.state(); got.buckbeak = !!(s && (s.flights > 0 || s.flying)); } catch { /* ok */ }
  got.floo = c.contains('inFloo');
  try { got.hogsmeade = /^b3(hogsmeade|honey|zonko|broom|weasley)$/.test(g.interiors.active || ''); } catch { /* ok */ }
  const m = document.getElementById('map'); got.map = c.contains('mmOn') || !!(m && m.classList.contains('on'));
  for (const k of FIRST) if (got[k]) earn('first:' + k, PAY.first, { once: true });
}
function tick(dt) {
  if (!S.s) return;
  const d = pill();
  if (d && S.shown !== S.s.coins) { S.t += dt; if (S.t > 0.07) { S.t = 0; S.shown += S.shown < S.s.coins ? Math.max(1, Math.round((S.s.coins - S.shown) / 6)) : -1; if (S.shown > S.s.coins) S.shown = S.s.coins; d.textContent = W.pill(S.shown); } }
  S.poll += dt; if (S.poll > 1) { S.poll = 0; wrapLessons(); try { firstPoll(); } catch { S.errors++; } }
}
export function initWallet({ hooks }) {
  const { s, fresh } = load(); S.s = s; S.shown = s.coins; css(); pill(); wrapLessons();
  hooks.push((dt) => { try { tick(dt); } catch { S.errors++; } });
  if (fresh || !s.earned.welcome) setTimeout(() => { if (earn('welcome', PAY.welcome, { once: true })) note2(W.welcome, 3200); }, 2500);
  window.HPWallet = { earn, spend, coins, inv, add, useUp, worn, items, has, mark, quest, step, match, note: note2, buys, quizPay, today, api: API };
  return API;
}
const API = {
  state: () => ({ coins: coins(), shown: S.shown, buys: buys(), quizDay: S.s ? S.s.quizDay : '', earned: S.s ? { ...S.s.earned } : {}, inv: items(), worn: S.s ? { ...S.s.worn } : {}, log: S.s ? S.s.log.slice() : [], flies: S.flies, lastEarn: S.lastEarn, errors: S.errors,
    pill: S.el ? S.el.textContent : null }),
  earn: (key, n) => earn(key, n),
  set: (n) => { if (!S.s) return false; S.s.coins = int(n); S.shown = S.s.coins; persist(); const d = pill(); if (d) d.textContent = W.pill(S.shown); return S.s.coins; },
  setBuys: (n) => { if (!S.s) return false; S.s.buys = int(n); persist(); return S.s.buys; },   // (tests only)
  quizDay: (d) => { if (!S.s) return null; if (d !== undefined) { S.s.quizDay = String(d); persist(); } return S.s.quizDay; },   // (tests only)
  forget: (key) => { if (!S.s) return false; delete S.s.earned[key]; persist(); return true; },   // (tests only)
  reset: () => { try { localStorage.removeItem(KEY); } catch { /* ok */ } S.s = load().s; S.shown = 0; const d = pill(); if (d) d.textContent = W.pill(0); return true; },
};
