// "לילה במגדל האסטרונומיה": the 2D art. ONE canvas atlas (8 x 8 cells of 128 px) for every world card of the quest: a
// little lantern, a star, a moon and a ringed planet (drawn pale, tinted per card), a shooting star, the big lamp (dark /
// lit), a chart box, the lift button, the telescope's round view, a line, number plaques 1..9, dot cards, a tick, glows,
// six star pictures, stars with 3..8 points and the companion's face. A small text atlas per step for words on cards.
// Also the companion's drawing (book card, keepsake): our own smiling little star. Original simple shapes.
import { atlas as mkAtlas, star, tex } from './adventure-big-treasure-build.js';
import { FONT } from './adventure-b3-map-build.js';

export const CELL = { lantern: 0, star: 1, moon: 2, planet: 3, comet: 4, lamp: 5, lampOn: 6, box: 7, up: 8, lens: 9, line: 10, spark: 14, puff: 15, num: 16, blank: 25, tick: 26, glow: 27, button: 28, tag: 29, dots: 32, pic: 40, mate: 46, pts: 48 };
export const HEX = { red: 0xe0483a, yellow: 0xf2c62a, blue: 0x5a8af0, purple: 0xb070f0, white: 0xf4f4f0, orange: 0xf08a2a, pink: 0xf07ab0, green: 0x5ac05a };
export const CSS = { red: '#e0483a', yellow: '#f2c62a', blue: '#5a8af0', purple: '#b070f0', white: '#f4f4f0', orange: '#f08a2a', pink: '#f07ab0', green: '#5ac05a' };
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
const IN = '#2a2238', PALE = '#f6f2ea', GOLD = '#d8b040';
// a star with n points: outer radius R, inner r
function sp(x, cx, cy, R, r, n) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); }
// six star pictures: points on a 0..1 grid and the lines that join them
const PICS = [
  [[0.5, 0.12], [0.15, 0.5], [0.85, 0.5], [0.15, 0.9], [0.85, 0.9]],                      // a house
  [[0.5, 0.1], [0.82, 0.42], [0.5, 0.74], [0.18, 0.42], [0.5, 0.95]],                      // a kite
  [[0.1, 0.5], [0.4, 0.22], [0.7, 0.5], [0.4, 0.78], [0.92, 0.25], [0.92, 0.75]],          // a fish
  [[0.12, 0.3], [0.32, 0.72], [0.5, 0.3], [0.68, 0.72], [0.88, 0.3]],                      // a zigzag crown
  [[0.15, 0.2], [0.85, 0.2], [0.65, 0.62], [0.35, 0.62], [0.5, 0.92]],                     // a cup
  [[0.1, 0.85], [0.35, 0.6], [0.6, 0.6], [0.6, 0.3], [0.9, 0.12]],                         // a stair
];
const LINKS = [[[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]], [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4]], [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [2, 5], [4, 5]], [[0, 1], [1, 2], [2, 3], [3, 4]], [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [3, 4]], [[0, 1], [1, 2], [2, 3], [3, 4]]];
function pic(x, k) {
  x.fillStyle = '#1c2858'; x.strokeStyle = PALE; x.lineWidth = 6; rr(x, 6, 6, 116, 116, 18); x.fill(); x.stroke();
  const P = PICS[k].map(([a, b]) => [22 + a * 84, 22 + b * 84]); x.lineWidth = 4; x.strokeStyle = '#cfe0ff';
  for (const [a, b] of LINKS[k]) { x.beginPath(); x.moveTo(P[a][0], P[a][1]); x.lineTo(P[b][0], P[b][1]); x.stroke(); }
  for (const p of P) star(x, p[0], p[1], 11, '#ffe680');
}
function lamp(x, on) {
  if (on) { const g = x.createRadialGradient(64, 70, 4, 64, 70, 62); g.addColorStop(0, 'rgba(255,236,150,.9)'); g.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  x.strokeStyle = IN; x.lineWidth = 5; x.beginPath(); x.arc(64, 16, 10, 0, 7); x.stroke();
  x.fillStyle = '#4a4458'; x.beginPath(); x.moveTo(34, 42); x.lineTo(64, 24); x.lineTo(94, 42); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = on ? '#ffe27a' : '#7c84a0'; rr(x, 38, 42, 52, 62, 8); x.fill(); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(64, 42); x.lineTo(64, 104); x.stroke();
  x.lineWidth = 5; x.fillStyle = '#4a4458'; rr(x, 30, 104, 68, 14, 5); x.fill(); x.stroke();
  if (on) star(x, 64, 74, 12, '#ffffff');
}
function draw(x, i) {
  x.strokeStyle = IN; x.lineWidth = 5; x.fillStyle = PALE;
  if (i === CELL.lantern) { x.beginPath(); x.arc(64, 18, 9, 0, 7); x.stroke(); x.fillStyle = '#5a5468'; rr(x, 40, 28, 48, 12, 4); x.fill(); x.stroke(); x.fillStyle = PALE; rr(x, 34, 40, 60, 64, 22); x.fill(); x.stroke(); x.fillStyle = '#5a5468'; rr(x, 42, 104, 44, 12, 4); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(52, 62, 6, 14, 0.3, 0, 7); x.fill(); return; }
  if (i === CELL.star) { sp(x, 64, 68, 56, 25, 5); x.fill(); x.stroke(); return; }
  if (i === CELL.moon) { x.beginPath(); x.arc(60, 64, 50, 0.9, 5.4); x.quadraticCurveTo(50, 64, 91, 103); x.closePath(); x.fill(); x.stroke(); return; }
  if (i === CELL.planet) { x.beginPath(); x.arc(64, 64, 36, 0, 7); x.fill(); x.stroke(); x.lineWidth = 7; x.beginPath(); x.ellipse(64, 66, 60, 15, -0.3, 0, 7); x.stroke(); x.lineWidth = 3; x.strokeStyle = PALE; x.beginPath(); x.ellipse(64, 66, 60, 15, -0.3, 0, 7); x.stroke(); return; }
  if (i === CELL.comet) { const g = x.createLinearGradient(40, 0, 128, 0); g.addColorStop(0, 'rgba(255,240,170,.95)'); g.addColorStop(1, 'rgba(255,240,170,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(40, 46); x.lineTo(128, 30); x.lineTo(128, 62); x.lineTo(40, 74); x.closePath(); x.fill(); star(x, 36, 60, 30, '#fff6c0'); return; }
  if (i === CELL.lamp || i === CELL.lampOn) return lamp(x, i === CELL.lampOn);
  if (i === CELL.box) { x.fillStyle = '#243268'; x.strokeStyle = GOLD; x.lineWidth = 8; rr(x, 8, 20, 112, 96, 16); x.fill(); x.stroke(); return; }
  if (i === CELL.up) { x.fillStyle = '#fafafa'; x.lineWidth = 8; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#3a7ad8'; x.beginPath(); x.moveTo(64, 24); x.lineTo(100, 72); x.lineTo(78, 72); x.lineTo(78, 102); x.lineTo(50, 102); x.lineTo(50, 72); x.lineTo(28, 72); x.closePath(); x.fill(); return; }
  if (i === CELL.lens) { x.fillStyle = '#0c1436'; x.strokeStyle = GOLD; x.lineWidth = 9; x.beginPath(); x.arc(64, 64, 57, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#8a6a20'; x.lineWidth = 2; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.stroke(); return; }
  if (i === CELL.line) { x.fillStyle = '#ffffff'; rr(x, 2, 30, 124, 68, 30); x.fill(); return; }
  if (i === CELL.spark) return star(x, 64, 64, 56, '#ffffff');
  if (i === CELL.puff) { x.fillStyle = 'rgba(255,255,255,.85)'; for (const [a, b, r] of [[44, 74, 28], [80, 70, 30], [62, 48, 28], [64, 84, 26]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } return; }
  if (i >= CELL.num && i < CELL.num + 9) { x.fillStyle = '#fff6dc'; x.lineWidth = 6; rr(x, 14, 14, 100, 100, 18); x.fill(); x.stroke(); x.fillStyle = '#2a1a0a'; x.font = 'bold 80px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i - CELL.num + 1), 64, 70); return; }
  if (i === CELL.blank) { x.fillStyle = '#fff8e4'; rr(x, 6, 18, 116, 92, 14); x.fill(); x.stroke(); return; }
  if (i === CELL.tick) { x.fillStyle = '#3aa84a'; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 16; x.beginPath(); x.moveTo(36, 66); x.lineTo(56, 86); x.lineTo(94, 42); x.stroke(); return; }
  if (i === CELL.glow) { const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(0.5, 'rgba(255,200,90,.4)'); g.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return; }
  if (i === CELL.button) { x.fillStyle = '#fafafa'; x.lineWidth = 9; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.stroke(); return; }
  if (i === CELL.tag) { x.fillStyle = '#f4f4f0'; x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 34, 0, 7); x.fill(); x.stroke(); return; }
  if (i >= CELL.dots && i < CELL.dots + 6) { const n = i - CELL.dots + 1; x.fillStyle = '#fff6dc'; x.lineWidth = 6; rr(x, 14, 14, 100, 100, 18); x.fill(); x.stroke(); x.fillStyle = '#2a1a0a'; const P = [[64, 64], [40, 40], [88, 88], [88, 40], [40, 88], [64, 40]]; const use = n === 1 ? [0] : n === 2 ? [1, 2] : n === 3 ? [0, 1, 2] : n === 4 ? [1, 2, 3, 4] : n === 5 ? [0, 1, 2, 3, 4] : [1, 2, 3, 4, 5, 0]; for (const k of use) { const p = n === 6 && k === 0 ? [64, 88] : P[k]; x.beginPath(); x.arc(p[0], p[1], 10, 0, 7); x.fill(); } return; }
  if (i >= CELL.pic && i < CELL.pic + 6) return pic(x, i - CELL.pic);
  if (i === CELL.mate) return starArt(x, 64, 66, 112, false);
  if (i >= CELL.pts && i < CELL.pts + 6) { const n = i - CELL.pts + 3; x.fillStyle = '#ffe27a'; sp(x, 64, 66, 56, n < 5 ? 20 : 27, n); x.fill(); x.stroke(); }
}
let A = null;
export function atlas() { if (!A) { A = mkAtlas(8, 8, 128, draw); A.userData.keep = true; } return A; }
// words on cards: a 4 x 4 atlas of 256 x 128 cells, one per text (cell i = texts[i]); disposed with its step
export function textAtlas(texts) {
  return tex(1024, 512, (x) => { texts.slice(0, 16).forEach((s, i) => { const X0 = (i % 4) * 256, Y0 = Math.floor(i / 4) * 128; x.fillStyle = '#fff8e4'; x.strokeStyle = IN; x.lineWidth = 6; rr(x, X0 + 6, Y0 + 8, 244, 112, 18); x.fill(); x.stroke(); x.fillStyle = '#2a1a0a'; x.font = 'bold ' + (s.length > 6 ? 46 : s.length > 2 ? 64 : 84) + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(s, X0 + 128, Y0 + 68, 228); }); });
}
// the companion drawn small: a warm yellow star with eyes, cheeks and a smile; a tail of sparkles when `tail`
export function starArt(x, cx, cy, s, tail = true) {
  const u = s / 100; x.save(); x.translate(cx, cy); x.scale(u, u); x.fillStyle = '#ffd84a'; x.strokeStyle = IN; x.lineWidth = 3; x.lineJoin = 'round';
  sp(x, 0, 2, 50, 27, 5); x.fill(); x.stroke();
  x.fillStyle = '#2a1a0a'; for (const d of [-10, 10]) { x.beginPath(); x.arc(d, -2, 4, 0, 7); x.fill(); } x.fillStyle = '#fff'; for (const d of [-9, 11]) { x.beginPath(); x.arc(d, -3.5, 1.3, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(240,110,120,.6)'; for (const d of [-18, 18]) { x.beginPath(); x.ellipse(d, 6, 5, 3.2, 0, 0, 7); x.fill(); }
  x.lineWidth = 2.5; x.beginPath(); x.arc(0, 7, 8, 0.25, Math.PI - 0.25); x.stroke(); x.restore();
  if (tail) for (const [a, b, r] of [[0.5, -0.42, 0.13], [0.66, -0.2, 0.09], [0.6, 0.12, 0.07]]) star(x, cx + s * a, cy + s * b, s * r, '#fff0a0');
}
