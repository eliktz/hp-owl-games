// "שיעור שיקויים": CSS (every class starts with "bpo"), the recipe strip (the jars' picture list; never takes a touch), the
// small panels in the long quests' shared bottom panel (openPanel): the basket count (2), the vials (3), the thermometer (4);
// the book card and the keepsake (a glittering vial with a ribbon). The other panels are in -ui2.js. Every button: tapOn.
// Panels stay low and short so Harry's cauldron stays in view above them.
import { openPanel, center } from './adventure-big-party-ui.js';
import { tapOn, mk, canvasIn } from './adventure-big-treasure-ui.js';
import { FONT } from './adventure-b3-map-build.js';
import { star } from './adventure-big-treasure-build.js';
import { T, HOUSES } from './adventure-big-potion-words.js';
import { vialArt } from './adventure-big-potion-art.js';

let css = false;
export function bpoCss() {
  if (css) return; css = true;
  const s = document.createElement('style'); s.id = 'bpoCss';
  s.textContent = `
  @media (max-width:700px){html body.bpoHigh:not(:has(#advTogether.on)) #advHint{top:calc(128px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));transform:none;animation:none;max-width:calc(100vw - 120px);font-size:16px;padding-top:6px;padding-bottom:6px}}
  body.bpoRoom #funPrompt,body.bpoRoom #spPrompt,body.bpoRoom #enterBtn,body.bpoYard #funPrompt,body.bpoYard #spPrompt,body.bpoYard #enterBtn,body.bpoRoom #exitBtn,body.bpoRoom #mapBtn{display:none !important}
  #bpoStrip{position:fixed;left:calc(8px + env(safe-area-inset-left));bottom:calc(10px + env(safe-area-inset-bottom));z-index:12;display:none;align-items:center;gap:4px;padding:5px 7px;border-radius:16px;
    background:rgba(20,40,34,.86);border:2px solid #9ad8a0;pointer-events:none;direction:rtl;font-family:${FONT};max-width:calc(100vw - 130px);flex-wrap:wrap}
  #bpoStrip.on{display:flex} body.modalOn #bpoStrip,body.inSpell #bpoStrip,body:has(#fcWheel.on) #bpoStrip,body.bpOn #bpoStrip{display:none}
  #bpoStrip .bpoT{color:#e8ffd8;font-size:17px;font-weight:bold;padding:0 4px}
  #bpoStrip .bpoK{position:relative;width:52px;height:52px;border-radius:10px;background:#f4f0e4}
  #bpoStrip .bpoK canvas{width:52px;height:52px;display:block} #bpoStrip .bpoK.got{background:#c8f0b0} #bpoStrip .bpoK.now{box-shadow:0 0 0 3px #ffd040}
  #bpoStrip .bpoK.got::after{content:'✔';position:absolute;right:-4px;top:-8px;font-size:20px;color:#2e8a2a;text-shadow:0 0 3px #fff}
  @media (min-width:701px){#bpoStrip{left:calc(130px + env(safe-area-inset-left));bottom:calc(96px + env(safe-area-inset-bottom))} #bpoStrip .bpoK,#bpoStrip .bpoK canvas{width:64px;height:64px}}
  #bpPanel .bpoRow{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin:3px 0;direction:rtl}
  #bpPanel .bpoLtr{direction:ltr}
  #bpPanel .bpoSign{font-size:20px;font-weight:bold;color:#2a3a20;margin:2px 0}
  #bpPanel .bpoPile{min-height:34px;display:flex;flex-wrap:wrap;gap:2px;justify-content:center;align-items:center;font-size:22px;font-weight:bold;color:#3a2410}
  #bpPanel .bpoTile{width:64px;height:72px;border-radius:14px;border:3px solid #3a6a4a;background:#f4f8ec;padding:0;display:flex;align-items:center;justify-content:center;position:relative;font-family:${FONT};font-size:26px;font-weight:bold;color:#2a2a2a}
  #bpPanel .bpoTile canvas{width:56px;height:64px;display:block} #bpPanel .bpoTile.done{opacity:.25}
  #bpPanel .bpoTile b{position:absolute;bottom:-2px;left:3px;font-size:16px;color:#2a1a0a}
  #bpPanel .bpoBig{min-width:84px;height:60px;border-radius:18px;border:3px solid #7a3a12;background:#fff0d0;font-size:30px;font-weight:bold;color:#3a2410;font-family:${FONT}}
  #bpPanel .bpoOk{min-width:110px;height:56px;border-radius:16px;border:3px solid #2e7a2a;background:#e8ffd8;font-size:24px;font-weight:bold;color:#1e4a1a;font-family:${FONT}}
  #bpPanel .bpoTh{display:flex;gap:3px;justify-content:center;direction:ltr;margin:4px 0}
  #bpPanel .bpoTh i{width:22px;height:34px;border-radius:6px;background:#e8e0d0;border:2px solid #8a6a4a;font-style:normal;font-size:12px;display:flex;align-items:flex-end;justify-content:center;color:#5a3a1a}
  #bpPanel .bpoTh i.on{background:linear-gradient(#ffb040,#e8402a)} #bpPanel .bpoTh i.goal{outline:3px solid #2e8a2a;outline-offset:1px}
  #bpPanel .bpoGl{animation:bpGlow 1s ease-in-out infinite} #bpPanel .bpoShake{animation:bpWig .5s ease-in-out 2}
  @media (max-width:700px){#bpPanel[data-kind^="bpo"] .tt{font-size:18px;margin-bottom:2px} #bpPanel .bpoTile{width:54px;height:62px} #bpPanel .bpoTile canvas{width:46px;height:54px} #bpPanel .bpoRow{gap:5px} #bpPanel .bpoSign{font-size:18px} #bpPanel .bpoBig{min-width:70px;height:54px} #bpPanel .bpoTh i{width:17px;height:30px}}`;
  document.head.appendChild(s);
}
export const shake = (e) => { if (!e) return; e.classList.remove('bpoShake'); void e.offsetWidth; e.classList.add('bpoShake'); };
export const glowEl = (list, e) => { for (const q of list) if (q) q.classList.remove('bpoGl'); if (e) e.classList.add('bpoGl'); };

// ---- the strip: spec { key, title, items: [{ art(x, s), got, now }] } or null (hidden) ----
let stripE = null;
export function strip(spec) {
  if (!spec) { if (stripE) stripE.classList.remove('on'); return; }
  bpoCss(); if (!stripE) { stripE = document.createElement('div'); stripE.id = 'bpoStrip'; document.body.appendChild(stripE); }
  if (stripE.dataset.k !== spec.key) {
    stripE.innerHTML = ''; stripE.dataset.k = spec.key;
    if (spec.title) mk('span', 'bpoT', stripE, spec.title);
    for (const it of spec.items) { const e = mk('div', 'bpoK', stripE); canvasIn(e, 96, 96, (x) => it.art(x, 96)); }
  }
  const ks = [...stripE.querySelectorAll('.bpoK')]; spec.items.forEach((it, i) => { if (ks[i]) { ks[i].classList.toggle('got', !!it.got); ks[i].classList.toggle('now', !!it.now); } });
  stripE.classList.add('on');
}
export const stripOn = () => !!(stripE && stripE.classList.contains('on'));

// ---- step 2: the plant's card (how many leaves of which kind), the basket count, ✔ ----
export function countPanel(sign, { onOk }) {
  bpoCss(); const b = openPanel('bpoleaf', '🌿 ' + sign);
  const pile = mk('div', 'bpoPile', b, '');
  const ok = mk('button', 'bpoOk', mk('div', 'bpoRow', b), T.doneBtn); tapOn(ok, onOk);
  return { set(n) { pile.textContent = n ? '🍃'.repeat(n) : '🧺'; }, sign(t) { b.parentElement.querySelector('.tt').textContent = '🌿 ' + t; }, shake: () => shake(pile), glow: (on) => ok.classList.toggle('bpoGl', !!on), ok: () => center('.bpoOk') };
}
// ---- step 3: vial tiles (each draws itself: marks, a number or dots), tap from the smallest; done(i) fades it ----
export function vialPanel(list, { onPick }) {
  bpoCss(); const b = openPanel('bpovial', '🧪 ' + T.vialTitle);
  const row = mk('div', 'bpoRow', b), E = [];
  list.forEach((v, i) => { const e = mk('button', 'bpoTile', row); e.dataset.i = i; e.setAttribute('aria-label', String(v.n)); canvasIn(e, 112, 128, (x) => v.art(x)); E.push(e); tapOn(e, () => onPick(i)); });
  return { done(i) { E[i].classList.add('done'); }, shake: (i) => shake(E[i]), glow: (i) => glowEl(E, i == null ? null : E[i]), tile: (i) => center('.bpoTile[data-i="' + i + '"]') };
}
// ---- step 4: the thermometer (1 .. max), the recipe's mark, ➖ / ➕, ✔ ----
export function heatPanel(sign, max, goal, { onStep, onOk }) {
  bpoCss(); const b = openPanel('bpoheat', T.heatTitle);
  const sg = mk('div', 'bpoSign', b, sign), th = mk('div', 'bpoTh', b), C = [];
  for (let i = 1; i <= max; i++) { const c = mk('i', null, th, String(i)); C.push(c); }
  const row = mk('div', 'bpoRow bpoLtr', b), mi = mk('button', 'bpoBig', row, '➖'), ok = mk('button', 'bpoOk', row, T.doneBtn), pl = mk('button', 'bpoBig', row, '➕');
  mi.dataset.k = 'minus'; pl.dataset.k = 'plus'; tapOn(mi, () => onStep(-1)); tapOn(pl, () => onStep(1)); tapOn(ok, onOk);
  const api = {
    set(v, g = goal) { C.forEach((c, i) => { c.classList.toggle('on', i < v); c.classList.toggle('goal', i + 1 === g); }); },
    sign(t, g) { sg.textContent = t; goal = g; }, shake: () => shake(th),
    glow(k) { glowEl([mi, pl, ok], k === 'ok' ? ok : k === 1 ? pl : k === -1 ? mi : null); },
    btn: (k) => center('.bpoBig[data-k="' + k + '"]'), ok: () => center('.bpoOk'),
  };
  return api;
}
// ---- the book card and the keepsake: a glittering vial with a ribbon ----
function parchment(x, X0, Y0, w, h) { const g = x.createLinearGradient(0, Y0, 0, Y0 + h); g.addColorStop(0, '#f2ecd8'); g.addColorStop(1, '#d8cca0'); x.fillStyle = g; x.fillRect(X0, Y0, w, h); x.strokeStyle = '#3a6a4a'; x.lineWidth = 4; x.strokeRect(X0 + 6, Y0 + 6, w - 12, h - 12); }
function sparkVial(x, cx, cy, s) {
  x.save(); x.translate(cx - s / 2, cy - s / 2); vialArt(x, s, 0.8, '#ffc840'); x.restore();
  for (const [a, b, r] of [[-0.42, -0.3, 0.09], [0.4, -0.15, 0.07], [0.36, 0.3, 0.06], [-0.36, 0.25, 0.05], [0.05, -0.5, 0.06]]) star(x, cx + a * s, cy + b * s, r * s, '#fff2a0');
}
export function drawCard(x, cx, cy) { parchment(x, cx - 120, cy - 150, 240, 290); sparkVial(x, cx, cy - 20, 190); }
export function drawKeep(x, w, h) {
  parchment(x, 0, 0, w, h);
  let key = null; try { key = window.__game.delight.sorting.house(); } catch { key = null; }
  const H = HOUSES[key] || HOUSES.gryf, k = Math.min(w / 240, h / 170);
  sparkVial(x, w / 2, h * 0.38, 104 * k);
  x.fillStyle = H.css; x.beginPath(); x.moveTo(w * 0.08, h * 0.74); x.lineTo(w * 0.92, h * 0.74); x.lineTo(w * 0.88, h * 0.82); x.lineTo(w * 0.92, h * 0.9); x.lineTo(w * 0.08, h * 0.9); x.lineTo(w * 0.12, h * 0.82); x.closePath(); x.fill();
  x.strokeStyle = H.col2; x.lineWidth = 2 * k; x.stroke();
  x.save(); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff8dc'; x.font = 'bold ' + Math.round(13 * k) + 'px ' + FONT; x.fillText(T.keep, w / 2, h * 0.82); x.restore();
}
