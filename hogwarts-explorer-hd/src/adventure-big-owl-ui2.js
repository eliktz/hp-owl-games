// "הינשופה האבודה": the puzzle panels in the long quests' shared bottom panel (openPanel from adventure-big-party-ui.js):
// the letter's pieces in order (step 3), the treats by clues (step 5), the snowflakes on Hedwig (step 6), the envelopes (step 7).
import { openPanel, center } from './adventure-big-party-ui.js';
import { boCss, drawTown, treatArt, owlArt } from './adventure-big-owl-ui.js';
import { seal } from './adventure-big-owl-build.js';
import { T } from './adventure-big-owl-words.js';

const mk = (tag, cls, parent, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; parent.appendChild(e); return e; };
const wig = (e) => { if (!e) return; e.classList.remove('boWig'); void e.offsetWidth; e.classList.add('boWig'); };
const click = (e, fn) => e.addEventListener('click', (ev) => { ev.stopPropagation(); fn(); });
const glowOne = (list, i, on) => { for (const e of list) if (e) e.classList.remove('boGl'); if (on && list[i]) list[i].classList.add('boGl'); };
function canvasIn(parent, w, h, fn) { const c = mk('canvas', null, parent); c.width = w; c.height = h; try { fn(c.getContext('2d'), w, h); } catch { /* ok */ } return c; }
const slice = (n, i, alpha = 1) => (x, w, h) => { x.save(); x.globalAlpha = alpha; x.translate(-i * w, 0); drawTown(x, n * w, h); x.restore(); };

// ---- step 3: n pieces of the letter's picture; placed [bool] (kept up to date); tap a piece, then its slot (left to right) ----
export function letterJig(n, placed, { onPlace, onWrong }) {
  boCss(); const b = openPanel('bojig', T.jigTitle);
  const sr = mk('div', 'boRow', b), pr = mk('div', 'boRow', b); sr.style.direction = 'ltr'; pr.style.direction = 'ltr';
  const SL = [], PC = []; let sel = -1, glowOn = false;
  const fill = (i) => { const e = SL[i]; e.innerHTML = ''; e.classList.add('ok'); canvasIn(e, 116, 116, slice(n, i)); if (PC[i]) PC[i].classList.add('used'); };
  for (let i = 0; i < n; i++) { const e = mk('button', 'boSlot', sr); e.dataset.i = i; canvasIn(e, 116, 116, slice(n, i, 0.2)); mk('b', null, e, String(i + 1)); SL.push(e); click(e, () => tapSlot(i)); }
  const order = [...Array(n).keys()].sort(() => Math.random() - 0.5); if (n > 1 && order.every((v, k) => v === k)) order.reverse();
  for (const i of order) { const e = mk('button', 'boPc', pr); e.dataset.i = i; canvasIn(e, 116, 116, slice(n, i)); PC[i] = e; click(e, () => { if (placed[i]) return; sel = i; PC.forEach((q, k) => q.classList.toggle('sel', k === i)); }); }
  placed.forEach((p, i) => { if (p) fill(i); });
  function tapSlot(i) {
    if (placed[i] || sel < 0) return;
    if (sel !== i) { const s = sel; wig(PC[s]); PC[s].classList.remove('sel'); sel = -1; onWrong(); return; }
    placed[i] = true; sel = -1; PC.forEach(q => q.classList.remove('sel')); fill(i); onPlace(i); if (glowOn) api.glow(true);
  }
  const api = {
    glow(on) { glowOn = on; const k = placed.indexOf(false); glowOne(PC, k, on && k >= 0); glowOne(SL, k, on && k >= 0); },
    place(k) { if (placed[k]) return; sel = k; tapSlot(k); },
    slot: (i) => center('.boSlot[data-i="' + i + '"]'), pc: (i) => center('.boPc[data-i="' + i + '"]'),
  };
  return api;
}
// ---- step 5: treats [[name, colour, shape, sweet]]; clues [text] ----
export function treatPanel(list, clues, { onPick }) {
  boCss(); const b = openPanel('botreat', T.treatTitle);
  const cl = mk('div', 'boClues', b); clues.forEach((c, k) => mk('div', 'boClue', cl, (k + 1) + '. ' + c));
  const row = mk('div', 'boRow', b), E = [];
  list.forEach((t, j) => { const e = mk('button', 'boTr', row); e.dataset.i = j; e.setAttribute('aria-label', t[0]); canvasIn(e, 112, 112, (x, w, h) => treatArt(x, t, w, h)); mk('b', null, e, t[0]); E.push(e); click(e, () => onPick(j)); });
  return { wiggle: (j) => wig(E[j]), ok: (j) => E[j] && E[j].classList.add('ok'), glow: (j, on) => glowOne(E, j, on), tr: (j) => center('.boTr[data-i="' + j + '"]') };
}
// ---- step 6: Hedwig with n snowflakes on her; they light in a sequence; tap them the same way ----
const FL = [[60, 40], [170, 40], [38, 120], [192, 120], [115, 175]];
export function flakePanel(n, { onTap }) {
  boCss(); const b = openPanel('boflake', T.flakeTitle);
  const info = mk('div', 'boInfo', b, T.watch); const box = mk('div', 'boOwl', b);
  canvasIn(box, 160, 180, (x) => owlArt(x, 80, 100, 1.25));
  const E = [];
  for (let k = 0; k < n; k++) { const e = mk('button', 'boFl', box, '❄️'); e.dataset.i = k; e.style.left = FL[k][0] + 'px'; e.style.top = FL[k][1] + 'px'; E.push(e); click(e, () => onTap(k)); }
  return { info: (t) => { info.textContent = t; }, lock: (on) => E.forEach(e => { e.disabled = !!on; }), light: (k, on) => E[k] && E[k].classList.toggle('lit', !!on), glow: (k, on) => glowOne(E, k, on), fl: (k) => center('.boFl[data-i="' + k + '"]') };
}
// ---- step 7: the tower's sign + envelopes with seals; the right one shows the tie button ----
export function envPanel(lay, { onPick, onTie }) {
  boCss(); const b = openPanel('boenv', T.envTitle);
  const sg = mk('div', 'boSign', b); canvasIn(sg, 104, 104, (x, w) => seal(x, 'tower', w, '#2a3a6a', '#ffe9b0')); mk('span', null, sg, T.sign);
  const row = mk('div', 'boRow', b), E = [];
  lay.forEach((k, i) => { const e = mk('button', 'boEnv', row); e.dataset.i = i; canvasIn(e, 160, 124, (x, w, h) => { x.fillStyle = '#f4ead2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b89a6a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(w / 2, h * 0.55); x.lineTo(w, 0); x.stroke(); x.save(); x.translate(w / 2 - 32, h * 0.55 - 32); seal(x, k, 64); x.restore(); }); E.push(e); click(e, () => onPick(i)); });
  const tie = mk('button', 'boBig', b, T.tie); tie.style.display = 'none'; click(tie, () => onTie());
  return { wiggle: (i) => wig(E[i]), ok: (i) => E[i] && E[i].classList.add('ok'), tieOn: () => { tie.style.display = ''; }, glow(i, on, t) { glowOne(E, i, on && i >= 0); tie.classList.toggle('boGl', !!t); },
    env: (i) => center('.boEnv[data-i="' + i + '"]'), tie: () => center('.boBig') };
}
