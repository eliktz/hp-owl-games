// "חג המולד בהוגוורטס": CSS (every class starts with "bxm"), the picture strip (the elf's pictures: ornament pattern, the
// presents list, the snowman's picture, the board sign; never takes a touch, sits low beside the button column), and the
// panels in the long quests' shared bottom panel (openPanel): the candle count (1), the table (3), the crackers (7).
// The book card and the keepsake (a snow globe with the castle and a tree). Every button: tapOn.
import { openPanel, center } from './adventure-big-party-ui.js';
import { tapOn, mk, canvasIn } from './adventure-big-treasure-ui.js';
import { FONT } from './adventure-b3-map-build.js';
import { T, HOUSES, PRIZE, DISH } from './adventure-big-xmas-words.js';
import { dishArt, prizeArt } from './adventure-big-xmas-art.js';

let css = false;
export function bxmCss() {
  if (css) return; css = true;
  const s = document.createElement('style'); s.id = 'bxmCss';
  s.textContent = `
  @media (max-width:700px){html body.bxmHigh:not(:has(#advTogether.on)) #advHint{top:calc(128px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));transform:none;animation:none;max-width:calc(100vw - 120px);font-size:16px;padding-top:6px;padding-bottom:6px}}
  @media (max-width:700px){#bpPanel[data-kind="bxmcandle"]{right:calc(206px + env(safe-area-inset-right))} body.bpOn:has(#bpPanel[data-kind="bxmcandle"]) #fcBtn,body.bpOn:has(#bpPanel[data-kind="bxmcandle"]) #wandBtn{visibility:visible}}
  body.bxmHall #funPrompt,body.bxmHall #spPrompt,body.bxmYard #funPrompt,body.bxmYard #spPrompt{display:none !important}
  #bxmStrip{position:fixed;left:calc(8px + env(safe-area-inset-left));bottom:calc(10px + env(safe-area-inset-bottom));z-index:12;display:none;align-items:center;gap:4px;padding:5px 7px;border-radius:16px;
    background:rgba(60,14,20,.82);border:2px solid #e0b040;pointer-events:none;direction:ltr;font-family:${FONT};max-width:calc(100vw - 130px);flex-wrap:wrap}
  #bxmStrip.on{display:flex} body.modalOn #bxmStrip,body.inSpell #bxmStrip,body:has(#fcWheel.on) #bxmStrip,body.bpOn #bxmStrip{display:none}
  #bxmStrip .bxmT{color:#ffe9a8;font-size:17px;font-weight:bold;direction:rtl;padding:0 4px}
  #bxmStrip .bxmK{position:relative;width:52px;height:52px;border-radius:10px;background:#fff4dc}
  #bxmStrip .bxmK canvas{width:52px;height:52px;display:block} #bxmStrip .bxmK.got{background:#c8f0b0} #bxmStrip .bxmK.now{box-shadow:0 0 0 3px #ffd040}
  #bxmStrip .bxmK.got::after{content:'✔';position:absolute;right:-4px;top:-8px;font-size:20px;color:#2e8a2a;text-shadow:0 0 3px #fff}
  @media (min-width:701px){#bxmStrip{left:calc(130px + env(safe-area-inset-left));bottom:calc(20px + env(safe-area-inset-bottom))} #bxmStrip .bxmK,#bxmStrip .bxmK canvas{width:62px;height:62px}}
  #bpPanel .bxmRow{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin:3px 0;direction:rtl}
  #bpPanel .bxmSign{font-size:20px;font-weight:bold;color:#3a2410;margin:2px 0}
  #bpPanel .bxmPile{min-height:40px;display:flex;flex-wrap:wrap;gap:2px;justify-content:center;align-items:center;font-size:24px;font-weight:bold;color:#3a2410}
  #bpPanel .bxmTile{width:64px;height:64px;border-radius:14px;border:3px solid #8a2a2a;background:#fff4dc;padding:0;display:flex;align-items:center;justify-content:center;position:relative;font-family:${FONT}}
  #bpPanel .bxmTile canvas{width:50px;height:50px;display:block} #bpPanel .bxmTile b{position:absolute;bottom:-3px;left:2px;font-size:15px;color:#3a2410}
  #bpPanel .bxmCr{width:62px;height:62px;border-radius:14px;border:3px solid #8a2a2a;background:linear-gradient(90deg,#c8283a,#f0c040 50%,#c8283a);padding:0;display:flex;align-items:center;justify-content:center;font-size:26px}
  #bpPanel .bxmCr canvas{width:48px;height:48px;display:none} #bpPanel .bxmCr.open{background:#fff4dc} #bpPanel .bxmCr.open canvas{display:block}
  #bpPanel .bxmCr.pair{background:#d8f8c8;border-color:#2e7a2a}
  #bpPanel .bxmOk{min-width:110px;height:56px;border-radius:16px;border:3px solid #2e7a2a;background:#e8ffd8;font-size:24px;font-weight:bold;color:#1e4a1a;font-family:${FONT}}
  #bpPanel .bxmGl{animation:bpGlow 1s ease-in-out infinite} #bpPanel .bxmShake{animation:bpWig .5s ease-in-out 2} #bpPanel .bxmPop{animation:bpWig .35s ease-in-out}
  @media (max-width:700px){#bpPanel[data-kind^="bxm"] .tt{font-size:18px;margin-bottom:2px} #bpPanel .bxmTile{width:56px;height:56px} #bpPanel .bxmTile canvas{width:44px;height:44px} #bpPanel .bxmCr{width:54px;height:54px} #bpPanel .bxmCr canvas{width:42px;height:42px} #bpPanel .bxmRow{gap:5px} #bpPanel .bxmSign{font-size:18px}}`;
  document.head.appendChild(s);
}
const wig = (e, k = 'bxmShake') => { if (!e) return; e.classList.remove(k); void e.offsetWidth; e.classList.add(k); };
const glowEl = (list, e) => { for (const q of list) if (q) q.classList.remove('bxmGl'); if (e) e.classList.add('bxmGl'); };

// ---- the strip: spec { key, title, items: [{ art(x, s), got, now }] } or null (hidden) ----
let stripE = null;
export function strip(spec) {
  if (!spec) { if (stripE) stripE.classList.remove('on'); return; }
  bxmCss(); if (!stripE) { stripE = document.createElement('div'); stripE.id = 'bxmStrip'; document.body.appendChild(stripE); }
  if (stripE.dataset.k !== spec.key) {
    stripE.innerHTML = ''; stripE.dataset.k = spec.key;
    if (spec.title) mk('span', 'bxmT', stripE, spec.title);
    for (const it of spec.items) { const e = mk('div', 'bxmK', stripE); canvasIn(e, 96, 96, (x) => it.art(x, 96)); }
  }
  const ks = [...stripE.querySelectorAll('.bxmK')]; spec.items.forEach((it, i) => { if (ks[i]) { ks[i].classList.toggle('got', !!it.got); ks[i].classList.toggle('now', !!it.now); } });
  stripE.classList.add('on');
}
export const stripOn = () => !!(stripE && stripE.classList.contains('on'));

// ---- step 1: the elf's card (how many flames), the count lit so far, ✔ ----
export function candlePanel(sign, { onOk }) {
  bxmCss(); const b = openPanel('bxmcandle', '🕯️ ' + sign);
  const pile = mk('div', 'bxmPile', b, '');
  const ok = mk('button', 'bxmOk', mk('div', 'bxmRow', b), T.doneBtn); tapOn(ok, onOk);
  return { set(n) { pile.textContent = n ? '🔥'.repeat(n) : '·'; }, sign(t) { b.parentElement.querySelector('.tt').textContent = '🕯️ ' + t; }, shake: () => wig(pile), glow: (on) => ok.classList.toggle('bxmGl', !!on), ok: () => center('.bxmOk') };
}
// ---- step 3: the order card, the dishes put so far, a tray tile per kind, ✔ ----
export function tablePanel(sign, kinds, { onDish, onOk }) {
  bxmCss(); const b = openPanel('bxmtable', T.tableTitle);
  const sg = mk('div', 'bxmSign', b, sign); const pile = mk('div', 'bxmPile', b, '·');
  const row = mk('div', 'bxmRow', b), E = [];
  kinds.forEach((k) => { const e = mk('button', 'bxmTile', row); e.dataset.k = k; e.setAttribute('aria-label', DISH[k]); canvasIn(e, 96, 96, (x) => dishArt(x, k, 96)); mk('b', null, e, ''); E.push(e); tapOn(e, () => onDish(k)); });
  const ok = mk('button', 'bxmOk', mk('div', 'bxmRow', b), T.doneBtn); tapOn(ok, onOk);
  const EMO = { plate: '🍽️', cup: '🏆', pud: '🍮' };
  return {
    set(n) { pile.textContent = kinds.map(k => (n[k] ? EMO[k] + '×' + n[k] : '')).filter(Boolean).join('  ') || '·'; E.forEach(e => { e.querySelector('b').textContent = n[e.dataset.k] || ''; }); },
    sign(t) { sg.textContent = t; }, shake: () => wig(pile),
    glow(k) { glowEl([...E, ok], k === 'ok' ? ok : E.find(e => e.dataset.k === k) || null); },
    tile: (k) => center('.bxmTile[data-k="' + k + '"]'), ok: () => center('.bxmOk'),
  };
}
// ---- step 7: closed crackers; open(i, prize) shows its prize, close(i), pair(i) keeps it open ----
export function crackerPanel(n, { onPick }) {
  bxmCss(); const b = openPanel('bxmcrack', T.crTitle);
  const rows = n > 8 ? [n / 3, n / 3, n / 3] : n > 6 ? [4, 4] : [3, 3], E = []; let i0 = 0;
  for (const c of rows) { const row = mk('div', 'bxmRow', b); for (let k = 0; k < c; k++) { const i = i0 + k, e = mk('button', 'bxmCr', row); e.dataset.i = i; e.setAttribute('aria-label', T.crAria); mk('span', null, e, '🎉'); E.push(e); tapOn(e, () => onPick(i)); } i0 += c; }
  return {
    open(i, prize) { const e = E[i]; e.classList.add('open'); e.querySelector('span').style.display = 'none'; let c = e.querySelector('canvas'); if (!c) c = canvasIn(e, 96, 96, (x) => prizeArt(x, prize, 96)); e.setAttribute('aria-label', PRIZE[prize]); wig(e, 'bxmPop'); },
    close(i) { const e = E[i]; e.classList.remove('open'); e.querySelector('span').style.display = ''; const c = e.querySelector('canvas'); if (c) c.remove(); e.setAttribute('aria-label', T.crAria); },
    pair(i) { E[i].classList.add('pair'); },
    glow: (i) => glowEl(E, i == null ? null : E[i]), tile: (i) => center('.bxmCr[data-i="' + i + '"]'),
  };
}
// ---- the book card and the keepsake: a snow globe with the castle, a tiny tree, the ribbon ----
function parchment(x, X0, Y0, w, h) { const g = x.createLinearGradient(0, Y0, 0, Y0 + h); g.addColorStop(0, '#f6ecd4'); g.addColorStop(1, '#e0cc9c'); x.fillStyle = g; x.fillRect(X0, Y0, w, h); x.strokeStyle = '#8a6a3a'; x.lineWidth = 4; x.strokeRect(X0 + 6, Y0 + 6, w - 12, h - 12); }
function globe(x, cx, cy, r) {
  x.fillStyle = '#6a3a1a'; x.beginPath(); x.moveTo(cx - r * 0.8, cy + r * 0.78); x.lineTo(cx + r * 0.8, cy + r * 0.78); x.lineTo(cx + r * 0.95, cy + r * 1.12); x.lineTo(cx - r * 0.95, cy + r * 1.12); x.closePath(); x.fill();
  const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r); g.addColorStop(0, '#e8f4ff'); g.addColorStop(1, '#7aa8d8'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip();
  x.fillStyle = '#fbfdff'; x.beginPath(); x.ellipse(cx, cy + r * 0.75, r * 1.1, r * 0.35, 0, 0, 7); x.fill();
  x.fillStyle = '#5a5a74'; for (const [dx, w, h] of [[-0.42, 0.18, 0.55], [-0.2, 0.22, 0.4], [0.05, 0.16, 0.7], [0.25, 0.2, 0.45]]) { x.fillRect(cx + dx * r, cy + (0.5 - h) * r, w * r, h * r); x.beginPath(); x.moveTo(cx + dx * r - 0.02 * r, cy + (0.5 - h) * r); x.lineTo(cx + (dx + w / 2) * r, cy + (0.5 - h - 0.22) * r); x.lineTo(cx + (dx + w + 0.02) * r, cy + (0.5 - h) * r); x.fill(); }
  x.fillStyle = '#ffe070'; for (const [dx, dy] of [[-0.36, 0.1], [0.1, -0.05], [0.3, 0.2], [-0.12, 0.25]]) x.fillRect(cx + dx * r, cy + dy * r, r * 0.05, r * 0.07);
  x.fillStyle = '#2e7a3a'; x.beginPath(); x.moveTo(cx + r * 0.62, cy - r * 0.05); x.lineTo(cx + r * 0.42, cy + r * 0.55); x.lineTo(cx + r * 0.82, cy + r * 0.55); x.closePath(); x.fill();
  x.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(cx + Math.cos(i * 2.4) * r * (0.2 + (i % 5) * 0.15), cy + Math.sin(i * 1.7) * r * 0.6 - r * 0.1, r * 0.025, 0, 7); x.fill(); }
  x.restore(); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = r * 0.05; x.beginPath(); x.arc(cx, cy, r * 0.82, 3.6, 4.4); x.stroke();
}
export function drawCard(x, cx, cy) { parchment(x, cx - 120, cy - 150, 240, 290); globe(x, cx, cy - 20, 80); }
export function drawKeep(x, w, h) {
  parchment(x, 0, 0, w, h);
  let key = null; try { key = window.__game.delight.sorting.house(); } catch { key = null; }
  const H = HOUSES[key] || HOUSES.gryf, k = Math.min(w / 240, h / 170);
  globe(x, w / 2, h * 0.36, 44 * k);
  x.fillStyle = '#b8202a'; x.beginPath(); x.moveTo(w * 0.08, h * 0.74); x.lineTo(w * 0.92, h * 0.74); x.lineTo(w * 0.88, h * 0.82); x.lineTo(w * 0.92, h * 0.9); x.lineTo(w * 0.08, h * 0.9); x.lineTo(w * 0.12, h * 0.82); x.closePath(); x.fill();
  x.strokeStyle = H.col2; x.lineWidth = 2 * k; x.stroke();
  x.save(); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff4c8'; x.font = 'bold ' + Math.round(13 * k) + 'px ' + FONT; x.fillText(T.keep, w / 2, h * 0.82); x.restore();
}
