// "החממה של פרופסור ספראוט": the 2D art. ONE canvas atlas (8 x 8 cells of 128 px) for every world card of the quest:
// the tools, seeds (drawn pale and tinted per card), the paper packet, seedlings with 1..8 leaves, number plaques, drops,
// the burp bubble, the sun card, cord handles, buds and flowers (pale, tinted), colour buttons, the tall plants' parts,
// puffs, sparkles, petals, butterflies, the room's decor plants and the lamp glow. A small text atlas per step for words
// on cards (sums, rules). Also the companion's drawing (book card, keepsake). Original simple shapes, nothing from films.
import { atlas as mkAtlas, star, tex } from './adventure-big-treasure-build.js';
import { FONT } from './adventure-b3-map-build.js';

export const TOOLK = ['trowel', 'can', 'gloves', 'seeds', 'fork', 'shears', 'pot', 'basket'];
export const CELL = { tool: 0, seed: 8, packet: 13, sprig: 14, seedling: 16, num: 24, drop: 33, dropO: 34, bubble: 35, sun: 36, handle: 37, shutter: 38, blank: 39, bud: 40, flower: 41, button: 42, tpot: 43, stem: 44, crown: 45, puff: 46, spark: 47, petal: 48, fly: 49, decor: 50, fern: 51, trail: 52, glow: 53, tick: 54, tag: 55 };
export const SEEDK = { round: 0, long: 1, flat: 2, striped: 3, plain: 4 };
export const HEX = { red: 0xe0483a, yellow: 0xf2c62a, blue: 0x4a7ae0, purple: 0xa060e0, white: 0xf4f4f0, orange: 0xf08a2a, pink: 0xf07ab0, brown: 0x9a6a3a, green: 0x5ab04a };
export const CSS = { red: '#e0483a', yellow: '#f2c62a', blue: '#4a7ae0', purple: '#a060e0', white: '#f4f4f0', orange: '#f08a2a', pink: '#f07ab0', brown: '#9a6a3a' };
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
const IN = '#3a2a18';
function leaf(x, cx, cy, l, w, a, col = '#5ab04a') { x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle = col; x.beginPath(); x.ellipse(0, -l / 2, w, l / 2, 0, 0, 7); x.fill(); x.strokeStyle = '#2e6a24'; x.lineWidth = 2; x.stroke(); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -l * 0.85); x.stroke(); x.restore(); }
function tool(x, k) {
  x.lineWidth = 5; x.strokeStyle = IN;
  if (k === 'trowel') { x.fillStyle = '#8a5a32'; rr(x, 56, 6, 16, 50, 6); x.fill(); x.stroke(); x.fillStyle = '#b8c0c8'; x.beginPath(); x.moveTo(64, 120); x.quadraticCurveTo(30, 80, 46, 58); x.lineTo(82, 58); x.quadraticCurveTo(98, 80, 64, 120); x.fill(); x.stroke(); return; }
  if (k === 'can') { x.fillStyle = '#4aa0d8'; rr(x, 22, 46, 64, 62, 10); x.fill(); x.stroke(); x.beginPath(); x.moveTo(84, 66); x.lineTo(118, 32); x.lineTo(124, 40); x.lineTo(86, 84); x.fill(); x.stroke(); x.beginPath(); x.arc(54, 46, 24, Math.PI, 0); x.stroke(); x.fillStyle = '#9ad0f0'; x.fillRect(30, 56, 12, 40); return; }
  if (k === 'gloves') { for (const [dx, c] of [[-14, '#f08a8a'], [14, '#f0b040']]) { x.save(); x.translate(64 + dx, 70); x.rotate(dx * 0.012); x.fillStyle = c; rr(x, -20, -20, 40, 56, 12); x.fill(); x.stroke(); for (let f = 0; f < 4; f++) { rr(x, -20 + f * 10, -46, 9, 30, 4); x.fill(); x.stroke(); } x.beginPath(); x.ellipse(24, 0, 8, 16, 0.5, 0, 7); x.fill(); x.stroke(); x.restore(); } return; }
  if (k === 'seeds') { x.fillStyle = '#d8b07a'; x.beginPath(); x.moveTo(30, 30); x.lineTo(98, 30); x.lineTo(108, 118); x.lineTo(20, 118); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#7a4a22'; for (const [a, b] of [[48, 78], [64, 88], [80, 76], [56, 100], [74, 102]]) { x.beginPath(); x.ellipse(a, b, 7, 10, 0.3, 0, 7); x.fill(); } x.fillStyle = '#5ab04a'; leaf(x, 64, 44, 26, 8, 0.6); leaf(x, 64, 44, 26, 8, -0.6); return; }
  if (k === 'fork') { x.fillStyle = '#8a5a32'; rr(x, 56, 4, 16, 54, 6); x.fill(); x.stroke(); x.strokeStyle = '#8a929a'; x.lineWidth = 9; for (const d of [-20, 0, 20]) { x.beginPath(); x.moveTo(64, 60); x.lineTo(64 + d, 70); x.lineTo(64 + d, 122); x.stroke(); } return; }
  if (k === 'shears') { x.fillStyle = '#e05a3a'; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(64 + d * 22, 98, 16, 22, d * 0.3, 0, 7); x.fill(); x.stroke(); } x.fillStyle = '#c0c8d0'; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(64 + d * 14, 78); x.lineTo(64 - d * 10, 8); x.lineTo(64 - d * 2, 8); x.lineTo(64 + d * 4, 74); x.fill(); x.stroke(); } return; }
  if (k === 'pot') { x.fillStyle = '#c8683a'; x.beginPath(); x.moveTo(26, 44); x.lineTo(102, 44); x.lineTo(90, 120); x.lineTo(38, 120); x.closePath(); x.fill(); x.stroke(); rr(x, 18, 30, 92, 20, 6); x.fill(); x.stroke(); return; }
  x.fillStyle = '#c89a52'; x.beginPath(); x.moveTo(14, 60); x.lineTo(114, 60); x.lineTo(100, 120); x.lineTo(28, 120); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.ellipse(64, 60, 46, 40, 0, Math.PI, 0); x.stroke(); x.strokeStyle = '#8a6a32'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(20 + i * 4, 76 + i * 12); x.lineTo(108 - i * 4, 76 + i * 12); x.stroke(); }
}
function seed(x, k) {
  x.fillStyle = '#f2ece0'; x.strokeStyle = IN; x.lineWidth = 6; x.beginPath();
  if (k === 1) x.ellipse(64, 64, 22, 52, 0.25, 0, 7); else if (k === 2) x.ellipse(64, 66, 50, 30, 0, 0, 7); else x.ellipse(64, 64, 44, 46, 0, 0, 7);
  x.fill(); x.stroke();
  if (k === 3) { x.save(); x.clip(); x.fillStyle = '#3a3028'; for (let i = -3; i <= 3; i++) x.fillRect(58 + i * 16, 0, 7, 128); x.restore(); x.beginPath(); x.ellipse(64, 64, 44, 46, 0, 0, 7); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(48, 46, 9, 6, -0.5, 0, 7); x.fill();
}
function seedling(x, n) {   // n leaves on a stem in a little soil plug
  x.fillStyle = '#6a4224'; x.beginPath(); x.ellipse(64, 116, 30, 10, 0, 0, 7); x.fill();
  x.strokeStyle = '#3e8a32'; x.lineWidth = 7; x.beginPath(); x.moveTo(64, 116); x.lineTo(64, 30); x.stroke();
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, y = 104 - Math.floor(i / 2) * 22 - (i % 2) * 8; leaf(x, 64, y, 34, 10, s * 1.05, i === n - 1 && n % 2 ? '#7ad05a' : '#5ab04a'); }
  if (n % 2) leaf(x, 64, 30, 30, 10, 0, '#7ad05a');
}
function draw(x, i, s) {
  if (i < 8) return tool(x, TOOLK[i]);
  if (i >= 8 && i < 13) return seed(x, i - 8);
  if (i === CELL.packet) { x.fillStyle = '#e8d2a4'; x.strokeStyle = IN; x.lineWidth = 5; rr(x, 14, 10, 100, 112, 8); x.fill(); x.stroke(); x.fillStyle = '#fff8e8'; rr(x, 26, 44, 76, 66, 10); x.fill(); x.strokeStyle = '#a07a4a'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#c8a070'; x.beginPath(); x.moveTo(14, 26); for (let k = 0; k <= 10; k++) x.lineTo(14 + k * 10, k % 2 ? 18 : 26); x.lineTo(114, 30); x.fill(); return; }
  if (i === CELL.sprig) return seedling(x, 2);
  if (i >= CELL.seedling && i < CELL.seedling + 8) return seedling(x, i - CELL.seedling + 1);
  if (i >= CELL.num && i < CELL.num + 9) { x.fillStyle = '#fff6dc'; x.strokeStyle = IN; x.lineWidth = 6; rr(x, 14, 14, 100, 100, 18); x.fill(); x.stroke(); x.fillStyle = '#2a1a0a'; x.font = 'bold 80px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i - CELL.num + 1), 64, 70); return; }
  if (i === CELL.drop || i === CELL.dropO) { x.beginPath(); x.moveTo(64, 10); x.bezierCurveTo(100, 60, 104, 80, 104, 86); x.arc(64, 86, 40, 0, Math.PI); x.bezierCurveTo(24, 80, 28, 60, 64, 10); x.closePath(); if (i === CELL.drop) { x.fillStyle = '#3a8ae8'; x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(48, 82, 8, 14, 0.3, 0, 7); x.fill(); x.strokeStyle = '#1a4a9a'; } else { x.fillStyle = 'rgba(255,255,255,.75)'; x.fill(); x.strokeStyle = '#3a6ab8'; x.setLineDash([10, 8]); } x.lineWidth = 7; x.beginPath(); x.moveTo(64, 10); x.bezierCurveTo(100, 60, 104, 80, 104, 86); x.arc(64, 86, 40, 0, Math.PI); x.bezierCurveTo(24, 80, 28, 60, 64, 10); x.stroke(); x.setLineDash([]); return; }
  if (i === CELL.bubble) { x.strokeStyle = 'rgba(120,200,255,.95)'; x.lineWidth = 7; x.fillStyle = 'rgba(200,240,255,.35)'; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(46, 44, 12, 7, -0.6, 0, 7); x.fill(); return; }
  if (i === CELL.sun) { x.fillStyle = '#fff6d8'; x.strokeStyle = IN; x.lineWidth = 5; rr(x, 8, 8, 112, 112, 16); x.fill(); x.stroke(); x.strokeStyle = '#f0a020'; x.lineWidth = 8; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.beginPath(); x.moveTo(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30); x.lineTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); x.stroke(); } x.fillStyle = '#f8c020'; x.beginPath(); x.arc(64, 64, 24, 0, 7); x.fill(); return; }
  if (i === CELL.handle) { x.strokeStyle = '#f2ece0'; x.lineWidth = 6; x.beginPath(); x.moveTo(64, 0); x.lineTo(64, 40); x.stroke(); x.fillStyle = '#b8642a'; x.strokeStyle = IN; x.lineWidth = 5; x.beginPath(); x.ellipse(64, 84, 26, 40, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(52, 56, 6, 50); return; }
  if (i === CELL.shutter) { x.fillStyle = '#e8ece6'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#7a8a9a'; for (let k = 0; k < 6; k++) x.fillRect(8, 10 + k * 19, 112, 12); x.strokeStyle = '#4a5a6a'; x.lineWidth = 6; x.strokeRect(3, 3, 122, 122); return; }
  if (i === CELL.blank) { x.fillStyle = '#fff8e4'; x.strokeStyle = IN; x.lineWidth = 5; rr(x, 6, 18, 116, 92, 14); x.fill(); x.stroke(); return; }
  if (i === CELL.bud) { x.strokeStyle = '#3e8a32'; x.lineWidth = 6; x.beginPath(); x.moveTo(64, 128); x.lineTo(64, 90); x.stroke(); x.fillStyle = '#5ab04a'; x.beginPath(); x.moveTo(40, 92); x.quadraticCurveTo(64, 110, 88, 92); x.lineTo(64, 80); x.fill(); x.fillStyle = '#f4f0ea'; x.strokeStyle = IN; x.lineWidth = 4; x.beginPath(); x.ellipse(64, 60, 22, 34, 0, 0, 7); x.fill(); x.stroke(); return; }
  if (i === CELL.flower || i === CELL.crown) { x.fillStyle = '#f8f6f2'; x.strokeStyle = '#5a4a3a'; x.lineWidth = 3; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; x.beginPath(); x.ellipse(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30, 24, 16, a, 0, 7); x.fill(); x.stroke(); } x.fillStyle = '#d8c8a0'; x.beginPath(); x.arc(64, 64, 17, 0, 7); x.fill(); x.stroke(); return; }
  if (i === CELL.button) { x.fillStyle = '#fafafa'; x.strokeStyle = '#3a2a18'; x.lineWidth = 9; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(46, 42, 16, 9, -0.6, 0, 7); x.fill(); return; }
  if (i === CELL.tpot) { x.fillStyle = '#c8683a'; x.strokeStyle = IN; x.lineWidth = 5; x.beginPath(); x.moveTo(20, 24); x.lineTo(108, 24); x.lineTo(94, 124); x.lineTo(34, 124); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#f8f8f4'; x.fillRect(24, 50, 80, 26); x.strokeRect(24, 50, 80, 26); rr(x, 12, 8, 104, 22, 6); x.fillStyle = '#b85a2e'; x.fill(); x.stroke(); return; }
  if (i === CELL.stem) { x.strokeStyle = '#3e8a32'; x.lineWidth = 12; x.beginPath(); x.moveTo(64, 0); x.lineTo(64, 128); x.stroke(); for (const y of [30, 80]) { leaf(x, 64, y + 20, 34, 9, 1.1); leaf(x, 64, y, 34, 9, -1.1); } return; }
  if (i === CELL.puff) { x.fillStyle = 'rgba(255,255,255,.85)'; for (const [a, b, r] of [[44, 74, 28], [80, 70, 30], [62, 48, 28], [64, 84, 26]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } return; }
  if (i === CELL.spark) return star(x, 64, 64, 56, '#ffffff');
  if (i === CELL.petal) { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(64, 64, 22, 44, 0.4, 0, 7); x.fill(); return; }
  if (i === CELL.fly) { x.fillStyle = '#ffffff'; x.strokeStyle = '#3a2a18'; x.lineWidth = 4; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(64 + d * 28, 50, 26, 30, d * 0.4, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.ellipse(64 + d * 22, 92, 16, 20, -d * 0.4, 0, 7); x.fill(); x.stroke(); } x.fillStyle = '#3a2a18'; rr(x, 59, 30, 10, 76, 5); x.fill(); return; }
  if (i === CELL.decor) { for (let k = 0; k < 7; k++) leaf(x, 64 + (k - 3) * 6, 124, 70 + (k % 3) * 18, 15, (k - 3) * 0.32, k % 2 ? '#4a9a3e' : '#62b24a'); return; }
  if (i === CELL.fern) { x.strokeStyle = '#3e8a32'; x.lineWidth = 4; for (const a of [-0.5, 0, 0.5]) { x.save(); x.translate(64, 128); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -116); x.stroke(); for (let y = 14; y < 112; y += 12) { leaf(x, 0, -y, 26 - y * 0.15, 6, 1.3, '#5aa84a'); leaf(x, 0, -y, 26 - y * 0.15, 6, -1.3, '#5aa84a'); } x.restore(); } return; }
  if (i === CELL.trail) { x.fillStyle = '#c8683a'; x.beginPath(); x.ellipse(64, 20, 44, 18, 0, 0, Math.PI); x.fill(); for (let k = 0; k < 6; k++) { const xx = 30 + k * 13; x.strokeStyle = '#3e8a32'; x.lineWidth = 3; x.beginPath(); x.moveTo(xx, 24); x.quadraticCurveTo(xx + (k % 2 ? 10 : -10), 70, xx, 116 - (k % 3) * 14); x.stroke(); for (let y = 36; y < 110 - (k % 3) * 14; y += 16) leaf(x, xx, y, 16, 6, k % 2 ? 2.2 : -2.2, '#5ab04a'); } x.fillStyle = '#f07ab0'; for (const [a, b] of [[40, 70], [86, 90], [60, 100]]) { x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); } return; }
  if (i === CELL.glow) { const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(0.5, 'rgba(255,200,90,.4)'); g.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return; }
  if (i === CELL.tick) { x.fillStyle = '#3aa84a'; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 16; x.beginPath(); x.moveTo(36, 66); x.lineTo(56, 86); x.lineTo(94, 42); x.stroke(); return; }
  if (i === CELL.tag) { x.fillStyle = '#f4f4f0'; x.strokeStyle = IN; x.lineWidth = 5; x.beginPath(); x.moveTo(10, 40); x.lineTo(100, 40); x.lineTo(120, 64); x.lineTo(100, 88); x.lineTo(10, 88); x.closePath(); x.fill(); x.stroke(); }
}
let A = null;
export function atlas() { if (!A) { A = mkAtlas(8, 8, 128, draw); A.userData.keep = true; } return A; }
// words on cards: a 4 x 4 atlas of 256 x 128 cells, one per text (cell i = texts[i]); disposed with its step
export function textAtlas(texts) {
  const t = tex(1024, 512, (x) => { texts.slice(0, 16).forEach((s, i) => { const X0 = (i % 4) * 256, Y0 = Math.floor(i / 4) * 128; x.fillStyle = '#fff8e4'; x.strokeStyle = IN; x.lineWidth = 6; rr(x, X0 + 6, Y0 + 8, 244, 112, 18); x.fill(); x.stroke(); x.fillStyle = '#2a1a0a'; x.font = 'bold ' + (s.length > 6 ? 46 : 64) + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(s, X0 + 128, Y0 + 68, 228); }); });
  return t;
}
// the companion drawn small: a round smiling sprout in a blue-and-cream striped pot, in flower when bloom
export function sproutArt(x, cx, cy, s, bloom = true) {
  const u = s / 100; x.save(); x.translate(cx, cy); x.scale(u, u); x.strokeStyle = IN; x.lineWidth = 3;
  for (let k = 0; k < 4; k++) { x.fillStyle = k % 2 ? '#f4ead0' : '#4a7ae0'; x.beginPath(); x.moveTo(-30 + k * 1.5, 10 + k * 10); x.lineTo(30 - k * 1.5, 10 + k * 10); x.lineTo(28.5 - k * 1.5, 20 + k * 10); x.lineTo(-28.5 + k * 1.5, 20 + k * 10); x.closePath(); x.fill(); }
  x.beginPath(); x.moveTo(-30, 10); x.lineTo(30, 10); x.lineTo(24, 50); x.lineTo(-24, 50); x.closePath(); x.stroke(); x.fillStyle = '#4a7ae0'; rr(x, -34, 2, 68, 10, 4); x.fill(); x.stroke();
  x.strokeStyle = '#3e8a32'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -20); x.quadraticCurveTo(-6, -46, 0, -62); x.stroke();
  leaf(x, 0, -32, 22, 7, -1.0); leaf(x, 0, -40, 22, 7, 1.0);
  if (bloom) for (const [a, b, c] of [[0, -66, '#f07ab0'], [-16, -54, '#f2c62a'], [15, -52, '#e0483a']]) { x.fillStyle = c; for (let k = 0; k < 5; k++) { const t = k * 1.256; x.beginPath(); x.arc(a + Math.cos(t) * 6, b + Math.sin(t) * 6, 5, 0, 7); x.fill(); } x.fillStyle = '#fff0a0'; x.beginPath(); x.arc(a, b, 3.5, 0, 7); x.fill(); }
  x.fillStyle = '#7ccf5a'; x.strokeStyle = '#2e6a24'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, -8, 26, 22, 0, 0, 7); x.fill(); x.stroke();
  x.fillStyle = '#2a1a0a'; for (const d of [-9, 9]) { x.beginPath(); x.arc(d, -12, 3.6, 0, 7); x.fill(); } x.fillStyle = '#fff'; for (const d of [-8, 10]) { x.beginPath(); x.arc(d, -13.5, 1.2, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(240,120,140,.6)'; for (const d of [-16, 16]) { x.beginPath(); x.ellipse(d, -4, 4.5, 3, 0, 0, 7); x.fill(); }
  x.strokeStyle = '#2a1a0a'; x.lineWidth = 2.5; x.beginPath(); x.arc(0, -6, 7, 0.25, Math.PI - 0.25); x.stroke();
  x.restore();
}
