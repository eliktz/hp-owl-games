// "המשחק הגדול": CSS (every class starts with "bm"), the kit list strip (step 1; pictures only, never takes a touch), the
// panels in the long quests' shared bottom panel (openPanel): the brooms (step 2), the score tiles (step 5), the team's
// things (step 7); the scoreboard face, the book card picture and the keepsake "מחפש של כבוד". Every panel button: tapOn.
import { openPanel, center } from './adventure-big-party-ui.js';
import { tapOn, mk, canvasIn } from './adventure-big-treasure-ui.js';
import { FONT } from './adventure-b3-map-build.js';
import { T, KIT, ROLES, HOUSES } from './adventure-big-match-words.js';
import { kitArt } from './adventure-big-match-build.js';

let css = false;
export function bmCss() {
  if (css) return; css = true;
  const s = document.createElement('style'); s.id = 'bmCss';
  s.textContent = `
  @media (max-width:700px){html body.bmHigh:not(:has(#advTogether.on)) #advHint{top:calc(128px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));transform:none;animation:none;max-width:calc(100vw - 120px);font-size:16px;padding-top:6px;padding-bottom:6px}}
  body.bmPitch #funPrompt{display:none !important}
  #bmKit{position:fixed;left:calc(10px + env(safe-area-inset-left));bottom:calc(12px + env(safe-area-inset-bottom));z-index:12;display:none;gap:6px;padding:6px 8px;border-radius:16px;
    background:rgba(40,24,10,.78);border:2px solid #d8a830;pointer-events:none;direction:rtl;font-family:${FONT}}
  #bmKit.on{display:flex} @media (max-width:700px){#bmKit.on{display:none}} body.modalOn #bmKit,body.inSpell #bmKit,body:has(#fcWheel.on) #bmKit{display:none}
  #bmKit .bmK{position:relative;width:54px;height:54px;border-radius:12px;background:#fff4dc}
  #bmKit .bmK canvas{width:54px;height:54px;display:block} #bmKit .bmK.got{background:#c8f0b0}
  #bmKit .bmK.got::after{content:'✔';position:absolute;right:-4px;top:-8px;font-size:22px;color:#2e8a2a;text-shadow:0 0 3px #fff}
  @media (min-width:701px){#bmKit{left:calc(130px + env(safe-area-inset-left));bottom:calc(20px + env(safe-area-inset-bottom))} #bmKit .bmK,#bmKit .bmK canvas{width:66px;height:66px}}
  #bpPanel .bmRow{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:2px 0}
  #bpPanel .bmSlot{width:52px;height:64px;border-radius:10px;border:3px dashed #a87a3a;background:rgba(255,255,255,.4);display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:bold;color:#7a5a2a}
  #bpPanel .bmSlot canvas{width:46px;height:58px} #bpPanel .bmSlot.ok{border-style:solid;border-color:#2e7a2a;background:#e8ffd8}
  #bpPanel .bmBr{width:60px;height:92px;border-radius:12px;border:3px solid #8a5a2a;background:#fff4dc;padding:0;display:flex;align-items:center;justify-content:center}
  #bpPanel .bmBr canvas{width:54px;height:86px;display:block} #bpPanel .bmBr.gone{visibility:hidden}
  #bpPanel .bmNum{min-width:96px;height:78px;border-radius:18px;border:4px solid #8a5a2a;background:#fff4dc;font-size:40px;font-weight:bold;color:#3a2410;padding:0 10px;font-family:${FONT}}
  #bpPanel .bmTh{width:76px;height:84px;border-radius:14px;border:3px solid #8a5a2a;background:#fff4dc;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:${FONT}}
  #bpPanel .bmTh canvas{width:50px;height:50px} #bpPanel .bmTh b{font-size:13px;color:#3a2410} #bpPanel .bmTh.sel{border:4px solid #e0a020;box-shadow:0 0 14px rgba(255,200,60,.95)} #bpPanel .bmTh.used{visibility:hidden}
  #bpPanel .bmGl{animation:bpGlow 1s ease-in-out infinite} #bpPanel .bmWig{animation:bpWig .5s ease-in-out}
  @media (max-width:700px){#bpPanel[data-kind^="bm"] .tt{font-size:18px;margin-bottom:2px} #bpPanel .bmNum{min-width:72px;height:68px;font-size:32px;padding:0 6px} #bpPanel .bmTh{width:60px;height:76px} #bpPanel .bmTh canvas{width:42px;height:42px} #bpPanel .bmTh b{font-size:12px} #bpPanel .bmBr{width:44px;height:84px} #bpPanel .bmBr canvas{width:40px;height:78px} #bpPanel .bmSlot{width:42px;height:56px} #bpPanel .bmSlot canvas{width:38px;height:50px} #bpPanel .bmRow{gap:5px}}`;
  document.head.appendChild(s);
}
const wig = (e) => { if (!e) return; e.classList.remove('bmWig'); void e.offsetWidth; e.classList.add('bmWig'); };
const glowOne = (list, i, on) => { for (const e of list) if (e) e.classList.remove('bmGl'); if (on && list[i]) list[i].classList.add('bmGl'); };

// ---- step 1: the kit list (pictures; a tick when found). list null: hidden ----
let strip = null;
export function kitStrip(list, found = []) {
  if (!list) { if (strip) strip.classList.remove('on'); return; }
  bmCss(); if (!strip) { strip = document.createElement('div'); strip.id = 'bmKit'; document.body.appendChild(strip); }
  if (strip.dataset.k !== list.join(',')) { strip.innerHTML = ''; strip.dataset.k = list.join(','); for (const k of list) { const e = mk('div', 'bmK', strip); e.dataset.k = k; e.setAttribute('aria-label', KIT[k]); canvasIn(e, 96, 96, (x) => kitArt(x, k, 96)); } }
  for (const e of strip.children) e.classList.toggle('got', found.includes(e.dataset.k));
  strip.classList.add('on');
}
// ---- a broom picture: rings gold bands; num printed under it (L1 / L2) ----
export function broomArt(x, w, h, rings, num) {
  const len = h * (0.42 + rings * 0.1), cx = w / 2, top = h * 0.06;
  x.fillStyle = '#8a5a2a'; x.fillRect(cx - 3, top, 6, len);
  x.fillStyle = '#c8a050'; x.beginPath(); x.moveTo(cx - 4, top + len); x.lineTo(cx - 13, top + len + h * 0.2); x.lineTo(cx + 13, top + len + h * 0.2); x.lineTo(cx + 4, top + len); x.fill();
  x.fillStyle = '#e8b830'; for (let i = 0; i < rings; i++) x.fillRect(cx - 5, top + 8 + i * 9, 10, 5);
  if (num) { x.fillStyle = '#3a2410'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText(String(rings), cx + 18, top + 22); }
}
export function broomPanel(rings, placed, num, { onPick }) {
  bmCss(); const b = openPanel('bmbroom', T.broomTitle);
  const slots = mk('div', 'bmRow', b), row = mk('div', 'bmRow', b), S = [], E = [];
  const sorted = rings.slice().sort((a, c) => a - c);
  sorted.forEach((r, i) => { const s = mk('div', 'bmSlot', slots, String(i + 1)); S.push(s); });
  const fill = () => placed.forEach((r, i) => { const s = S[i]; if (!s || s.classList.contains('ok')) return; s.textContent = ''; s.classList.add('ok'); canvasIn(s, 46, 58, (x) => broomArt(x, 46, 58, r, num)); });
  rings.forEach((r, j) => { const e = mk('button', 'bmBr', row); e.dataset.i = j; e.setAttribute('aria-label', 'מטאטא ' + r); canvasIn(e, 54, 86, (x) => broomArt(x, 54, 86, r, num)); if (placed.includes(r)) e.classList.add('gone'); E.push(e); tapOn(e, () => { if (!e.classList.contains('gone')) onPick(j); }); });
  fill();
  return { ok: (j) => { E[j].classList.add('gone'); fill(); }, wiggle: (j) => wig(E[j]), glow: (j, on) => glowOne(E, j, on), br: (j) => center('.bmBr[data-i="' + j + '"]') };
}
// ---- step 5: three number tiles ----
export function scorePanel(opts, { onPick }) {
  bmCss(); const b = openPanel('bmscore', T.scoreTitle);
  const row = mk('div', 'bmRow', b), E = [];
  opts.forEach((n, j) => { const e = mk('button', 'bmNum', row, String(n)); e.dataset.n = n; E.push(e); tapOn(e, () => onPick(n, j)); });
  return { wiggle: (j) => wig(E[j]), glow: (j, on) => glowOne(E, j, on), num: (n) => center('.bmNum[data-n="' + n + '"]') };
}
// ---- step 7: the team's things ----
const THING_ART = { keeper: 'gloves', beater: 'bat', chaser: 'red', seeker: 'wings' };
export function teamPanel(roles, given, { onPick }) {
  bmCss(); const b = openPanel('bmteam', T.teamTitle);
  const row = mk('div', 'bmRow', b), E = {};
  for (const r of roles) { const e = mk('button', 'bmTh', row); e.dataset.r = r; e.setAttribute('aria-label', ROLES[r][3]); canvasIn(e, 96, 96, (x) => kitArt(x, THING_ART[r], 96)); mk('b', null, e, ROLES[r][3]); if (given.includes(r)) e.classList.add('used'); E[r] = e; tapOn(e, () => { if (!e.classList.contains('used')) onPick(r); }); }
  return { sel: (r) => { for (const k in E) E[k].classList.toggle('sel', k === r); }, used: (r) => { if (E[r]) { E[r].classList.add('used'); E[r].classList.remove('sel'); } }, glow: (r, on) => { for (const k in E) E[k].classList.remove('bmGl'); if (on && E[r]) E[r].classList.add('bmGl'); }, th: (r) => center('.bmTh[data-r="' + r + '"]') };
}
// ---- the scoreboard face: n red balls in hoops (lit up to `hi` while counting); plus: "+ 10" ----
export function drawBoard(x, w, h, n = 0, hi = -1, plus = false) {
  x.fillStyle = '#20301c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8a830'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
  const cols = plus ? n + 1 : n, gap = (w - 40) / Math.max(1, cols);
  for (let i = 0; i < cols; i++) {
    const cx = 20 + gap * (i + 0.5), cy = h * 0.46, r = Math.min(46, gap * 0.36);
    x.strokeStyle = '#e8c040'; x.lineWidth = 7; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
    if (plus && i === n) { x.fillStyle = '#fff'; x.font = 'bold ' + Math.round(r) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('+10', cx, cy); continue; }
    x.fillStyle = i <= hi ? '#ff5a4a' : '#c8282a'; x.beginPath(); x.arc(cx, cy, r * 0.62, 0, 7); x.fill();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = 'bold ' + Math.round(r * 0.55) + 'px sans-serif'; x.fillText('10', cx, cy);   // every goal is 10
    if (i <= hi) { x.fillStyle = '#ffe07a'; x.font = 'bold 34px sans-serif'; x.fillText(String((i + 1) * 10), cx, cy + r + 32); }
  }
}
// ---- the book card and the keepsake ----
function parchment(x, X0, Y0, w, h) { const g = x.createLinearGradient(0, Y0, 0, Y0 + h); g.addColorStop(0, '#f6ecd4'); g.addColorStop(1, '#e0cc9c'); x.fillStyle = g; x.fillRect(X0, Y0, w, h); x.strokeStyle = '#8a6a3a'; x.lineWidth = 4; x.strokeRect(X0 + 6, Y0 + 6, w - 12, h - 12); }
function hoopsArt(x, cx, cy, s) { x.strokeStyle = '#c89a30'; x.lineWidth = 4 * s; for (const [dx, hh] of [[-40, 60], [0, 80], [40, 60]]) { x.beginPath(); x.moveTo(cx + dx * s, cy + 50 * s); x.lineTo(cx + dx * s, cy + (50 - hh) * s + 14 * s); x.stroke(); x.beginPath(); x.arc(cx + dx * s, cy + (50 - hh) * s, 14 * s, 0, 7); x.stroke(); } }
function snitchArt(x, cx, cy, s) { x.fillStyle = '#fbf4e0'; x.strokeStyle = '#a08040'; x.lineWidth = 2; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(cx + d * 26 * s, cy - 6 * s, 24 * s, 10 * s, d * -0.4, 0, 7); x.fill(); x.stroke(); } const g = x.createRadialGradient(cx - 4 * s, cy - 4 * s, 2, cx, cy, 14 * s); g.addColorStop(0, '#fff6c0'); g.addColorStop(1, '#d8a020'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 13 * s, 0, 7); x.fill(); }
export function drawCard(x, cx, cy) {
  parchment(x, cx - 120, cy - 150, 240, 290);
  hoopsArt(x, cx, cy + 40, 1.6); snitchArt(x, cx, cy - 70, 1.7);
}
export function drawKeep(x, w, h) {
  parchment(x, 0, 0, w, h);
  let key = null; try { key = window.__game.delight.sorting.house(); } catch { key = null; }
  const H = HOUSES[key] || HOUSES.gryf, k = Math.min(w / 240, h / 170);
  hoopsArt(x, w / 2, h * 0.5, k); snitchArt(x, w / 2, h * 0.36, k * 1.1);
  x.fillStyle = H.col; x.beginPath(); x.moveTo(w * 0.12, h * 0.74); x.lineTo(w * 0.88, h * 0.74); x.lineTo(w * 0.84, h * 0.82); x.lineTo(w * 0.88, h * 0.9); x.lineTo(w * 0.12, h * 0.9); x.lineTo(w * 0.16, h * 0.82); x.closePath(); x.fill();
  x.save(); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = H.col2; x.font = 'bold ' + Math.round(15 * k) + 'px ' + FONT; x.fillText(T.keep, w / 2, h * 0.82); x.restore();
}
