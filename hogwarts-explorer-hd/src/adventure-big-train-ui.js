// "השרביט והרכבת": CSS (every class starts with "bht"), the picture strip (the school list, the clue, the ticket; it never takes
// a touch), and the panels in the long quests' shared bottom panel (openPanel): the bank's coins (2), the run button (5),
// sweets on plates (7), the journey cards (8). The book card and the keepsake (a ticket "רציף 9¾" with a wand and a spark).
// Every button: tapOn. Free play rests through body.bhtRoom (prompts, the door / map buttons; hidden coins and toys by boStreet).
import { openPanel, center } from './adventure-big-party-ui.js';
import { tapOn, mk, canvasIn } from './adventure-big-treasure-ui.js';
import { FONT } from './adventure-b3-map-build.js';
import { T, HOUSES, PLAT } from './adventure-big-train-words.js';
import { coinArt, tripCard } from './adventure-big-train-art.js';

let css = false;
export function bhtCss() {
  if (css) return; css = true;
  const s = document.createElement('style'); s.id = 'bhtCss';
  s.textContent = `
  @media (max-width:700px){html body.bhtHigh:not(:has(#advTogether.on)) #advHint{top:calc(128px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));transform:none;animation:none;max-width:calc(100vw - 120px);font-size:16px;padding-top:6px;padding-bottom:6px}}
  body.bhtRoom #funPrompt,body.bhtRoom #spPrompt,body.bhtRoom #exitBtn,body.bhtRoom #mapBtn,body.bhtRoom #enterBtn,body.bhtRoom .funBub{display:none !important}
  #bhtStrip{position:fixed;left:calc(8px + env(safe-area-inset-left));bottom:calc(10px + env(safe-area-inset-bottom));z-index:12;display:none;align-items:center;gap:4px;padding:5px 7px;border-radius:16px;
    background:rgba(40,24,60,.84);border:2px solid #e0b040;pointer-events:none;direction:rtl;font-family:${FONT};max-width:calc(100vw - 130px);flex-wrap:wrap}
  #bhtStrip.on{display:flex} body.modalOn #bhtStrip,body.inSpell #bhtStrip,body:has(#fcWheel.on) #bhtStrip,body.bpOn #bhtStrip{display:none}
  #bhtStrip .bhtT{color:#ffe9a8;font-size:17px;font-weight:bold;padding:0 4px}
  #bhtStrip .bhtK{position:relative;width:52px;height:52px;border-radius:10px;background:#fff4dc}
  #bhtStrip .bhtK canvas{width:52px;height:52px;display:block} #bhtStrip .bhtK.got{background:#c8f0b0;opacity:.8} #bhtStrip .bhtK.now{box-shadow:0 0 0 3px #ffd040}
  #bhtStrip .bhtK.got::after{content:'✔';position:absolute;right:-4px;top:-8px;font-size:20px;color:#2e8a2a;text-shadow:0 0 3px #fff}
  #bhtStrip .bhtK.wide,#bhtStrip .bhtK.wide canvas{width:112px}
  @media (min-width:701px){#bhtStrip{left:calc(130px + env(safe-area-inset-left));bottom:calc(20px + env(safe-area-inset-bottom))} #bhtStrip .bhtK,#bhtStrip .bhtK canvas{width:64px;height:64px} #bhtStrip .bhtK.wide,#bhtStrip .bhtK.wide canvas{width:136px}}
  #bpPanel .bhtRow{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:3px 0;direction:rtl;align-items:center}
  #bpPanel .bhtSign{font-size:20px;font-weight:bold;color:#3a2410;margin:2px 0}
  #bpPanel .bhtPurse{min-height:52px;min-width:200px;display:flex;flex-wrap:wrap;gap:3px;justify-content:center;align-items:center;border:3px dashed #a87a3a;border-radius:16px;background:rgba(255,255,255,.5);padding:2px 6px}
  #bpPanel .bhtCoin{width:56px;height:56px;border-radius:50%;border:none;background:none;padding:0;position:relative}
  #bpPanel .bhtCoin canvas{width:56px;height:56px;display:block} #bpPanel .bhtCoin b{position:absolute;bottom:-6px;left:-4px;font-size:15px;background:#fff8e4;border-radius:8px;padding:0 4px;color:#3a2410}
  #bpPanel .bhtCoin:disabled{opacity:.3} #bpPanel .bhtPurse .bhtCoin,#bpPanel .bhtPurse .bhtCoin canvas{width:42px;height:42px}
  #bpPanel .bhtOk{min-width:110px;height:56px;border-radius:16px;border:3px solid #2e7a2a;background:#e8ffd8;font-size:24px;font-weight:bold;color:#1e4a1a;font-family:${FONT}}
  #bpPanel .bhtRun{min-width:200px;height:80px;border-radius:24px;border:4px solid #7a1a1a;background:linear-gradient(#e04848,#a01e28);font-size:34px;font-weight:bold;color:#fff;font-family:${FONT}}
  #bpPanel .bhtPile{min-height:40px;font-size:28px;letter-spacing:2px;direction:ltr}
  #bpPanel .bhtPlate{width:86px;min-height:86px;border-radius:50%;border:3px solid #a87a3a;background:radial-gradient(#ffffff,#e8dcc8);padding:2px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:22px;line-height:1.05;font-family:${FONT}}
  #bpPanel .bhtPlate i{font-style:normal;font-size:26px} #bpPanel .bhtPlate span{font-size:17px;direction:ltr;word-break:break-all;max-width:76px}
  #bpPanel .bhtNum{width:60px;height:56px;border-radius:14px;border:3px solid #7a3a12;background:#fff4dc;font-size:26px;font-weight:bold;color:#3a2410;font-family:${FONT}}
  #bpPanel .bhtNum.on{background:#c8f0b0;border-color:#2e7a2a}
  #bpPanel .bhtCard{width:84px;height:84px;border-radius:12px;border:3px solid #6a4a2a;padding:0;background:#fff;position:relative;overflow:hidden}
  #bpPanel .bhtCard canvas{width:78px;height:78px;display:block;margin:auto} #bpPanel .bhtCard.done{opacity:.35} #bpPanel .bhtCard b{position:absolute;top:2px;right:4px;font-size:18px;color:#fff;text-shadow:0 0 3px #000}
  #bpPanel .bhtGl{animation:bpGlow 1s ease-in-out infinite} #bpPanel .bhtShake{animation:bpWig .5s ease-in-out 2}
  @media (max-width:700px){#bpPanel[data-kind^="bht"] .tt{font-size:18px;margin-bottom:2px} #bpPanel .bhtCoin,#bpPanel .bhtCoin canvas{width:50px;height:50px} #bpPanel .bhtPlate{width:70px;min-height:70px} #bpPanel .bhtCard{width:66px;height:66px} #bpPanel .bhtCard canvas{width:60px;height:60px} #bpPanel .bhtRow{gap:4px} #bpPanel .bhtSign{font-size:18px} #bpPanel .bhtRun{min-width:150px;height:68px;font-size:28px}}`;
  document.head.appendChild(s);
}
const wig = (e) => { if (!e) return; e.classList.remove('bhtShake'); void e.offsetWidth; e.classList.add('bhtShake'); };
const glowEl = (list, e) => { for (const q of list) if (q) q.classList.remove('bhtGl'); if (e) e.classList.add('bhtGl'); };

// ---- the strip: spec { key, title, items: [{ art(x, w, h), got, now, wide }] } or null (hidden) ----
let stripE = null;
export function strip(spec) {
  if (!spec) { if (stripE) stripE.classList.remove('on'); return; }
  bhtCss(); if (!stripE) { stripE = document.createElement('div'); stripE.id = 'bhtStrip'; document.body.appendChild(stripE); }
  if (stripE.dataset.k !== spec.key) {
    stripE.innerHTML = ''; stripE.dataset.k = spec.key;
    if (spec.title) mk('span', 'bhtT', stripE, spec.title);
    for (const it of spec.items) { const e = mk('div', 'bhtK' + (it.wide ? ' wide' : ''), stripE); canvasIn(e, it.wide ? 208 : 96, 96, (x, w, h) => it.art(x, w, h)); }
  }
  const ks = [...stripE.querySelectorAll('.bhtK')]; spec.items.forEach((it, i) => { if (ks[i]) { ks[i].classList.toggle('got', !!it.got); ks[i].classList.toggle('now', !!it.now); } });
  stripE.classList.add('on');
}
export const stripOn = () => !!(stripE && stripE.classList.contains('on'));

// ---- step 2: the price, the purse (tap a coin there: it goes back), the tray (counts), ✔ ----
export function coinPanel({ onTray, onPurse, onOk }) {
  bhtCss(); const b = openPanel('bhtcoins', T.bankT);
  const sg = mk('div', 'bhtSign', b, ''); const purse = mk('div', 'bhtPurse', b); const tray = mk('div', 'bhtRow', b); const E = {};
  for (const v of [1, 2, 5]) { const e = mk('button', 'bhtCoin', tray); e.dataset.v = v; e.setAttribute('aria-label', String(v)); canvasIn(e, 96, 96, (x) => coinArt(x, v, 96)); mk('b', null, e, ''); E[v] = e; tapOn(e, () => onTray(v)); }
  const ok = mk('button', 'bhtOk', mk('div', 'bhtRow', b), T.doneBtn); tapOn(ok, onOk);
  return {
    set(price, inPurse, left) {
      sg.textContent = '🏷️ ' + T.price(price) + '   ·   ' + T.purse + inPurse.reduce((a, v) => a + v, 0);
      purse.innerHTML = ''; inPurse.forEach((v, i) => { const e = mk('button', 'bhtCoin', purse); e.dataset.i = i; canvasIn(e, 96, 96, (x) => coinArt(x, v, 96)); tapOn(e, () => onPurse(i)); });
      if (!inPurse.length) purse.textContent = '👛';
      for (const v of [1, 2, 5]) { const n = left[v]; E[v].style.display = n == null ? 'none' : ''; E[v].disabled = !n; E[v].querySelector('b').textContent = n == null ? '' : '×' + n; }
    },
    shake: () => wig(purse), glow(v) { glowEl([...Object.values(E), ok], v === 'ok' ? ok : E[v] || null); },
    coin: (v) => center('.bhtCoin[data-v="' + v + '"]'), ok: () => center('.bhtOk'),
  };
}
// ---- step 5: the run button ----
export function runPanel(onRun) { bhtCss(); const b = openPanel('bhtrun', T.runT); const r = mk('button', 'bhtRun', mk('div', 'bhtRow', b), T.runBtn); tapOn(r, onRun); return { glow: (on) => r.classList.toggle('bhtGl', !!on), btn: () => center('.bhtRun') }; }
// ---- step 7: (level 3: first "how many each?") the pile, a plate per friend, ✔ ----
const FACE = ['👦', '👧', '🧒', '⚡'];
export function sweetPanel(nPlates, sweet, { pick, onPick, onPlate, onOk }) {
  bhtCss(); const b = openPanel('bhtsweets', T.sweetT);
  const sg = mk('div', 'bhtSign', b, ''); const nums = mk('div', 'bhtRow', b); const pile = mk('div', 'bhtPile', b, ''); const row = mk('div', 'bhtRow', b), E = [], N = [];
  (pick || []).forEach((n) => { const e = mk('button', 'bhtNum', nums, String(n)); e.dataset.n = n; N.push(e); tapOn(e, () => onPick(n)); });
  for (let i = 0; i < nPlates; i++) { const e = mk('button', 'bhtPlate', row); e.dataset.i = i; mk('i', null, e, FACE[i % 4]); mk('span', null, e, ''); E.push(e); tapOn(e, () => onPlate(i)); }
  const ok = mk('button', 'bhtOk', mk('div', 'bhtRow', b), T.doneBtn); tapOn(ok, onOk);
  return {
    set(left, plates, picked) {
      sg.textContent = pick && picked == null ? T.howMany : '🍬 ' + left;
      nums.style.display = pick && picked == null ? '' : 'none'; row.style.display = pick && picked == null ? 'none' : ''; ok.style.display = row.style.display;
      pile.textContent = sweet.repeat(Math.max(0, left)) || '·'; plates.forEach((n, i) => { E[i].querySelector('span').textContent = sweet.repeat(n); });
    },
    wobble: () => E.forEach(wig), shakeNum: (n) => wig(N.find(e => +e.dataset.n === n)),
    glow(k) { glowEl([...E, ...N, ok], k === 'ok' ? ok : typeof k === 'string' ? N.find(e => e.dataset.n === k.slice(1)) : E[k] || null); },
    plate: (i) => center('.bhtPlate[data-i="' + i + '"]'), num: (n) => center('.bhtNum[data-n="' + n + '"]'), ok: () => center('.bhtOk'),
  };
}
// ---- step 8: the journey cards (shuffled), tap them in the trip's order ----
export function tripPanel(cards, { onCard }) {
  bhtCss(); const b = openPanel('bhttrip', T.tripT); const row = mk('div', 'bhtRow', b), E = [];
  cards.forEach((k, i) => { const e = mk('button', 'bhtCard', row); e.dataset.i = i; e.setAttribute('aria-label', k); canvasIn(e, 96, 96, (x) => tripCard(x, k, 96)); mk('b', null, e, ''); E.push(e); tapOn(e, () => onCard(i)); });
  return { done(i, n) { E[i].classList.add('done'); E[i].querySelector('b').textContent = String(n); }, shake: (i) => wig(E[i]), glow: (i) => glowEl(E, i == null ? null : E[i]), card: (i) => center('.bhtCard[data-i="' + i + '"]') };
}

// ---- the book card and the keepsake: a ticket "רציף 9¾" with a little wand and a spark in the house colour ----
function ticket(x, X0, Y0, w, h, H) {
  x.save(); x.fillStyle = '#f4e8c8'; x.beginPath(); x.roundRect(X0, Y0, w, h, h * 0.08); x.fill(); x.strokeStyle = '#a01e28'; x.lineWidth = Math.max(2, h * 0.04); x.strokeRect(X0 + h * 0.07, Y0 + h * 0.07, w - h * 0.14, h - h * 0.14);
  x.fillStyle = '#a01e28'; x.fillRect(X0 + h * 0.07, Y0 + h * 0.07, w - h * 0.14, h * 0.2);
  x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff4c8'; x.font = 'bold ' + Math.round(h * 0.13) + 'px ' + FONT; x.fillText('הוגוורטס', X0 + w / 2, Y0 + h * 0.17);
  x.fillStyle = '#2a1a10'; x.font = 'bold ' + Math.round(h * 0.26) + 'px ' + FONT; x.fillText(PLAT, X0 + w / 2, Y0 + h * 0.5);
  x.strokeStyle = '#5a3a1a'; x.lineWidth = h * 0.04; x.beginPath(); x.moveTo(X0 + w * 0.18, Y0 + h * 0.84); x.lineTo(X0 + w * 0.6, Y0 + h * 0.72); x.stroke();
  x.fillStyle = H.col2; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? h * 0.05 : h * 0.12; x.lineTo(X0 + w * 0.64 + Math.cos(a) * r, Y0 + h * 0.7 + Math.sin(a) * r); } x.closePath(); x.fill();
  x.fillStyle = H.col; x.beginPath(); x.arc(X0 + w * 0.64, Y0 + h * 0.7, h * 0.035, 0, 7); x.fill(); x.restore();
}
const houseNow = () => { let k = null; try { k = window.__game.delight.sorting.house(); } catch { k = null; } return HOUSES[k] || HOUSES.gryf; };
export function drawCard(x, cx, cy) {
  const g = x.createLinearGradient(0, cy - 150, 0, cy + 140); g.addColorStop(0, '#9cc0e0'); g.addColorStop(1, '#5a6a8a'); x.fillStyle = g; x.fillRect(cx - 120, cy - 150, 240, 290);
  x.fillStyle = 'rgba(255,255,255,.8)'; for (const [a, b, r] of [[-60, -110, 26], [-30, -120, 20], [50, -100, 22]]) { x.beginPath(); x.arc(cx + a, cy + b, r, 0, 7); x.fill(); }
  x.fillStyle = '#9a1418'; x.fillRect(cx - 100, cy - 40, 120, 70); x.fillRect(cx + 20, cy - 10, 80, 40); x.fillStyle = '#22201e'; x.fillRect(cx - 90, cy - 80, 22, 40);
  x.fillStyle = '#d8a830'; x.fillRect(cx - 100, cy, 200, 6); x.fillStyle = '#22201e'; for (const a of [-80, -40, 0, 40, 80]) { x.beginPath(); x.arc(cx + a, cy + 40, 14, 0, 7); x.fill(); }
  ticket(x, cx - 90, cy + 66, 180, 66, HOUSES.gryf);
}
export function drawKeep(x, w, h) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dce8f4'); g.addColorStop(1, '#9ab0cc'); x.fillStyle = g; x.fillRect(0, 0, w, h); ticket(x, w * 0.08, h * 0.14, w * 0.84, h * 0.72, houseNow()); }
