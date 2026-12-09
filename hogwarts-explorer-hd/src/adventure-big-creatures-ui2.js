// "יום החיות של האגריד": the sorting panel (step 5: boxes on top, the treasure below; tap a thing, then its box), the
// weights panel (step 7: the creature's dots, the weights on the pan, the weight tiles), the book card and the keepsake
// badge "מטפל חיות של כבוד" (a paw print, a feather, a ribbon). Every button: tapOn.
import { openPanel, center } from './adventure-big-party-ui.js';
import { tapOn, mk, canvasIn } from './adventure-big-treasure-ui.js';
import { FONT } from './adventure-b3-map-build.js';
import { T, SHINIES, BOXES, HOUSES } from './adventure-big-creatures-words.js';
import { thingArt } from './adventure-big-creatures-build.js';

const wig = (e, k = 'bcrWig') => { if (!e) return; e.classList.remove(k); void e.offsetWidth; e.classList.add(k); };
const METAL = { gold: '#f0c040', silver: '#d0d4dc', copper: '#d07a40' };
function boxArt(x, w, h, k) {
  if (METAL[k]) { x.fillStyle = METAL[k]; x.beginPath(); x.arc(w / 2, h / 2, w * 0.38, 0, 7); x.fill(); x.strokeStyle = '#3a2410'; x.lineWidth = 3; x.stroke(); return; }
  if (k === 'round') { x.strokeStyle = '#3a2410'; x.lineWidth = 7; x.beginPath(); x.arc(w / 2, h / 2, w * 0.32, 0, 7); x.stroke(); return; }
  if (k === 'long') { x.fillStyle = '#3a2410'; x.fillRect(w * 0.15, h * 0.42, w * 0.7, h * 0.16); return; }
  thingArt(x, k, w);   // by kind: the kind's picture
}
// things: [{ k, metal }], boxes: [key], placed: indices already sorted
export function sortPanel(things, boxes, placed, { onThing, onBox }) {
  const b = openPanel('bcrsort', T.sortTitle);
  const top = mk('div', 'bcrRow', b), row = mk('div', 'bcrRow', b), B = [], E = [];
  boxes.forEach((k) => { const e = mk('button', 'bcrBox', top); e.dataset.b = k; e.setAttribute('aria-label', BOXES[k] || SHINIES[k] || k); canvasIn(e, 64, 64, (x, w, h) => boxArt(x, w, h, k)); mk('span', null, e, BOXES[k] || SHINIES[k] || ''); B.push(e); tapOn(e, () => onBox(k)); });
  things.forEach((t, i) => { const e = mk('button', 'bcrTile', row); e.dataset.i = i; e.setAttribute('aria-label', SHINIES[t.k]); canvasIn(e, 96, 96, (x) => thingArt(x, t.k, 96, t.metal)); if (placed.includes(i)) e.classList.add('used'); E.push(e); tapOn(e, () => { if (!e.classList.contains('used')) onThing(i); }); });
  return {
    sel: (i) => E.forEach((e, j) => e.classList.toggle('sel', j === i)),
    used: (i) => { E[i].classList.add('used'); E[i].classList.remove('sel'); },
    spit: (i) => wig(E[i]), shakeBox: (k) => wig(B[boxes.indexOf(k)]),
    glow(i, k) { [...B, ...E].forEach(e => e.classList.remove('bcrGl')); if (i != null && E[i]) E[i].classList.add('bcrGl'); if (k != null && B[boxes.indexOf(k)]) B[boxes.indexOf(k)].classList.add('bcrGl'); },
    thing: (i) => center('.bcrTile[data-i="' + i + '"]'), box: (k) => center('.bcrBox[data-b="' + k + '"]'),
  };
}
// ---- step 7: the creature on the left pan has n dots; the weight tiles; what is on the right pan ----
const dotsTxt = (n) => '●'.repeat(n);
export function weighPanel(who, n, opts, { onW }) {
  const b = openPanel('bcrweigh', T.weighTitle);
  const sign = mk('div', 'bcrSign', b, who + ': ' + n); const dots = mk('div', 'bcrDots', b, dotsTxt(n));
  const pan = mk('div', 'bcrPile', b, '·');
  const row = mk('div', 'bcrRow', b), E = [];
  opts.forEach((w, j) => { const e = mk('button', 'bcrTile', row); e.dataset.j = j; e.dataset.w = w; e.setAttribute('aria-label', T.weightAria(w)); canvasIn(e, 96, 96, (x) => { x.fillStyle = '#5a5a64'; x.beginPath(); x.moveTo(26, 30); x.lineTo(70, 30); x.lineTo(84, 86); x.lineTo(12, 86); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(w), 48, 62); x.strokeStyle = '#5a5a64'; x.lineWidth = 6; x.beginPath(); x.arc(48, 22, 10, Math.PI, 0); x.stroke(); }); E.push(e); tapOn(e, () => { if (!e.classList.contains('used')) onW(j); }); });
  return {
    set(idx) { pan.textContent = idx.length ? idx.map(j => '⚖' + opts[j]).join(' + ') : '·'; E.forEach((e, j) => e.classList.toggle('used', idx.includes(j))); },
    head(whoN, nn) { sign.textContent = whoN + ': ' + nn; dots.textContent = dotsTxt(nn); },
    slide: () => wig(pan, 'bcrShake'),
    glow: (j) => { E.forEach(e => e.classList.remove('bcrGl')); if (j != null && E[j]) E[j].classList.add('bcrGl'); },
    tile: (j) => center('.bcrTile[data-j="' + j + '"]'),
    reset(o) { opts = o; E.forEach((e, j) => { e.dataset.w = o[j]; e.classList.remove('used'); }); },
  };
}
// ---- the book card and the keepsake ----
function parchment(x, X0, Y0, w, h) { const g = x.createLinearGradient(0, Y0, 0, Y0 + h); g.addColorStop(0, '#f6ecd4'); g.addColorStop(1, '#e0cc9c'); x.fillStyle = g; x.fillRect(X0, Y0, w, h); x.strokeStyle = '#8a6a3a'; x.lineWidth = 4; x.strokeRect(X0 + 6, Y0 + 6, w - 12, h - 12); }
function paw(x, cx, cy, s, col) { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy + s * 0.18, s * 0.34, s * 0.28, 0, 0, 7); x.fill(); for (const [dx, dy] of [[-0.36, -0.22], [-0.13, -0.42], [0.13, -0.42], [0.36, -0.22]]) { x.beginPath(); x.ellipse(cx + dx * s, cy + dy * s, s * 0.12, s * 0.15, dx, 0, 7); x.fill(); } }
function feather(x, cx, cy, s) { x.save(); x.translate(cx, cy); x.rotate(-0.6); x.fillStyle = '#f4f0e4'; x.strokeStyle = '#8a7a5a'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -s); x.quadraticCurveTo(s * 0.32, -s * 0.2, 0, s * 0.8); x.quadraticCurveTo(-s * 0.32, -s * 0.2, 0, -s); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, -s * 0.9); x.lineTo(0, s); x.stroke(); x.restore(); }
export function drawCard(x, cx, cy) {
  parchment(x, cx - 120, cy - 150, 240, 290);
  x.fillStyle = '#7ab04a'; x.beginPath(); x.arc(cx, cy - 10, 86, 0, 7); x.fill();
  paw(x, cx - 10, cy - 10, 70, '#5a3a1a'); feather(x, cx + 52, cy - 40, 44);
}
export function drawKeep(x, w, h) {
  parchment(x, 0, 0, w, h);
  let key = null; try { key = window.__game.delight.sorting.house(); } catch { key = null; }
  const H = HOUSES[key] || HOUSES.gryf, k = Math.min(w / 240, h / 170), cx = w / 2, cy = h * 0.42, r = 52 * k;
  x.fillStyle = '#e8c050'; x.beginPath(); x.arc(cx, cy, r + 6 * k, 0, 7); x.fill();
  x.fillStyle = '#fbf2d8'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = '#b08a30'; x.lineWidth = 3 * k; x.stroke();
  paw(x, cx - 8 * k, cy + 2 * k, 46 * k, '#5a3a1a'); feather(x, cx + 30 * k, cy - 12 * k, 28 * k);
  x.fillStyle = H.col; x.beginPath(); x.moveTo(w * 0.1, h * 0.74); x.lineTo(w * 0.9, h * 0.74); x.lineTo(w * 0.86, h * 0.82); x.lineTo(w * 0.9, h * 0.9); x.lineTo(w * 0.1, h * 0.9); x.lineTo(w * 0.14, h * 0.82); x.closePath(); x.fill();
  x.save(); x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = H.col2; x.font = 'bold ' + Math.round(14 * k) + 'px ' + FONT; x.fillText(T.keep, w / 2, h * 0.82); x.restore();
}
