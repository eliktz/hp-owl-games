// "חג המולד בהוגוורטס": the 2D art (one 8 x 8 canvas atlas of 96 px cells for the 3D cards, and the same drawings in the
// DOM strips and panels): flames, rings, the star, puffs, flakes, ornaments (3 shapes x 3 colours), presents (4 papers x 3
// ribbons), the things that are not presents, the snowman's things, number discs, cracker prizes.
import { tex, star } from './adventure-big-treasure-build.js';

export const OSH = ['ball', 'star', 'bell'], OCO = ['red', 'gold', 'blue'];
export const PAPER = ['red', 'green', 'blue', 'purple'], RIB = ['gold', 'white', 'pink'];
export const SNOWK = ['tophat', 'woolhat', 'scarf', 'gscarf', 'carrot', 'buttons', 'cone'];
export const HEX = { red: '#d8283a', gold: '#f0c030', blue: '#3a78e0', green: '#2e9a4a', purple: '#8a4ac8', white: '#f8f8f8', pink: '#ff8ac8' };
export const CELL = { flame: 0, ring: 1, star: 2, puff: 3, flake: 4, q: 5, glow: 6, snow: 7, cushion: 29, boot: 30, books: 31 };
export const ornCell = (sh, co) => 8 + OSH.indexOf(sh) * 3 + OCO.indexOf(co);
export const presCell = (p, r) => 17 + PAPER.indexOf(p) * 3 + RIB.indexOf(r);
export const snowCell = (k) => 32 + SNOWK.indexOf(k);
export const digCell = (n) => (n <= 9 ? 38 + n : 48);   // 1..9 -> 39..47, 12 -> 48
export const DISHK = ['plate', 'cup', 'pud'];
export const dishCell = (k) => 49 + DISHK.indexOf(k);
const INK = '#2a1a0a';

export function ornArt(x, sh, co, s) {
  const c = s / 2, f = HEX[co]; x.lineWidth = s * 0.04; x.strokeStyle = INK;
  if (sh === 'ball') { x.beginPath(); x.arc(c, c + s * 0.06, s * 0.3, 0, 7); x.fillStyle = f; x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(c - s * 0.1, c - s * 0.04, s * 0.07, 0, 7); x.fill(); }
  else if (sh === 'star') { star(x, c, c + s * 0.04, s * 0.38, f, 5); x.stroke(); }
  else { x.beginPath(); x.moveTo(c - s * 0.3, s * 0.78); x.quadraticCurveTo(c - s * 0.26, s * 0.24, c, s * 0.24); x.quadraticCurveTo(c + s * 0.26, s * 0.24, c + s * 0.3, s * 0.78); x.closePath(); x.fillStyle = f; x.fill(); x.stroke(); x.beginPath(); x.arc(c, s * 0.82, s * 0.07, 0, 7); x.fill(); x.stroke(); }
  x.fillStyle = '#c8a040'; x.fillRect(c - s * 0.05, s * 0.12, s * 0.1, s * 0.1);
}
export function presArt(x, p, r, s) {
  const pad = s * 0.16, w = s - pad * 2; x.lineWidth = s * 0.035; x.strokeStyle = INK;
  x.fillStyle = HEX[p]; x.fillRect(pad, pad + s * 0.12, w, w - s * 0.1); x.strokeRect(pad, pad + s * 0.12, w, w - s * 0.1);
  x.fillStyle = HEX[r]; x.fillRect(s / 2 - s * 0.07, pad + s * 0.12, s * 0.14, w - s * 0.1); x.fillRect(pad, s * 0.52, w, s * 0.12);
  for (const d of [-1, 1]) { x.beginPath(); x.ellipse(s / 2 + d * s * 0.13, pad + s * 0.06, s * 0.13, s * 0.08, d * 0.5, 0, 7); x.fillStyle = HEX[r]; x.fill(); x.stroke(); }
}
function notPres(x, k, s) {
  const c = s / 2; x.lineWidth = s * 0.04; x.strokeStyle = INK;
  if (k === 'cushion') { x.beginPath(); x.roundRect(s * 0.14, s * 0.3, s * 0.72, s * 0.44, s * 0.16); x.fillStyle = '#c86a3a'; x.fill(); x.stroke(); x.fillStyle = '#f0c060'; x.beginPath(); x.arc(c, c + s * 0.02, s * 0.06, 0, 7); x.fill(); }
  else if (k === 'boot') { x.beginPath(); x.moveTo(s * 0.36, s * 0.16); x.lineTo(s * 0.6, s * 0.16); x.lineTo(s * 0.6, s * 0.62); x.lineTo(s * 0.84, s * 0.7); x.lineTo(s * 0.84, s * 0.84); x.lineTo(s * 0.36, s * 0.84); x.closePath(); x.fillStyle = '#6a4426'; x.fill(); x.stroke(); }
  else { for (let i = 0; i < 3; i++) { x.beginPath(); x.rect(s * (0.18 + i * 0.03), s * (0.62 - i * 0.18), s * 0.62, s * 0.16); x.fillStyle = ['#8a2a2a', '#2a5a8a', '#3a7a3a'][i]; x.fill(); x.stroke(); } }
}
export function snowArt(x, k, s) {
  const c = s / 2; x.lineWidth = s * 0.04; x.strokeStyle = INK;
  if (k === 'tophat') { x.fillStyle = '#1e1e24'; x.fillRect(s * 0.3, s * 0.2, s * 0.4, s * 0.46); x.strokeRect(s * 0.3, s * 0.2, s * 0.4, s * 0.46); x.fillRect(s * 0.16, s * 0.64, s * 0.68, s * 0.1); x.fillStyle = '#c82a2a'; x.fillRect(s * 0.3, s * 0.54, s * 0.4, s * 0.08); }
  else if (k === 'woolhat') { x.beginPath(); x.arc(c, s * 0.62, s * 0.3, Math.PI, 0); x.closePath(); x.fillStyle = '#3a8ad8'; x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillRect(s * 0.18, s * 0.6, s * 0.64, s * 0.12); x.beginPath(); x.arc(c, s * 0.26, s * 0.08, 0, 7); x.fill(); x.stroke(); }
  else if (k === 'scarf' || k === 'gscarf') { const f = k === 'scarf' ? '#d8283a' : '#2e9a4a'; x.fillStyle = f; x.beginPath(); x.roundRect(s * 0.12, s * 0.3, s * 0.76, s * 0.18, 6); x.fill(); x.stroke(); x.beginPath(); x.roundRect(s * 0.56, s * 0.4, s * 0.16, s * 0.42, 5); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillRect(s * 0.3, s * 0.3, s * 0.06, s * 0.18); x.fillRect(s * 0.56, s * 0.66, s * 0.16, s * 0.05); }
  else if (k === 'carrot') { x.beginPath(); x.moveTo(s * 0.2, c - s * 0.1); x.lineTo(s * 0.2, c + s * 0.1); x.lineTo(s * 0.86, c); x.closePath(); x.fillStyle = '#f08020'; x.fill(); x.stroke(); }
  else if (k === 'buttons') { for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(c, s * (0.24 + i * 0.26), s * 0.1, 0, 7); x.fillStyle = '#26262a'; x.fill(); } }
  else if (k === 'cone') { x.fillStyle = '#8a5a2a'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(c, s * (0.26 + i * 0.12), s * (0.12 + i * 0.03), s * 0.08, 0, 0, 7); x.fill(); x.stroke(); } }
}
export function digArt(x, n, s, ring = '#c82a2a') {
  const c = s / 2; x.beginPath(); x.arc(c, c, s * 0.46, 0, 7); x.fillStyle = '#fff8ec'; x.fill(); x.lineWidth = s * 0.08; x.strokeStyle = ring; x.stroke();
  x.beginPath(); x.arc(c, c, s * 0.3, 0, 7); x.lineWidth = s * 0.03; x.strokeStyle = '#3a78e0'; x.stroke();
  x.fillStyle = INK; x.font = 'bold ' + Math.round(s * (n > 9 ? 0.4 : 0.5)) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), c, c + s * 0.03);
}
export function dishArt(x, k, s) {
  const c = s / 2; x.lineWidth = s * 0.04; x.strokeStyle = INK;
  if (k === 'plate') { x.beginPath(); x.ellipse(c, c, s * 0.4, s * 0.4, 0, 0, 7); x.fillStyle = '#f8f4ec'; x.fill(); x.stroke(); x.beginPath(); x.arc(c, c, s * 0.26, 0, 7); x.strokeStyle = '#c8a040'; x.stroke(); }
  else if (k === 'cup') { x.beginPath(); x.moveTo(s * 0.26, s * 0.18); x.lineTo(s * 0.74, s * 0.18); x.quadraticCurveTo(s * 0.72, s * 0.56, c, s * 0.58); x.quadraticCurveTo(s * 0.28, s * 0.56, s * 0.26, s * 0.18); x.fillStyle = '#f0c030'; x.fill(); x.stroke(); x.fillRect(s * 0.46, s * 0.58, s * 0.08, s * 0.18); x.fillRect(s * 0.3, s * 0.76, s * 0.4, s * 0.07); x.strokeRect(s * 0.3, s * 0.76, s * 0.4, s * 0.07); }
  else { x.beginPath(); x.arc(c, s * 0.58, s * 0.3, Math.PI, 0); x.lineTo(s * 0.8, s * 0.7); x.lineTo(s * 0.2, s * 0.7); x.closePath(); x.fillStyle = '#6a3a1a'; x.fill(); x.stroke(); x.beginPath(); x.arc(c, s * 0.4, s * 0.16, Math.PI, 0); x.fillStyle = '#fff8ec'; x.fill(); x.fillStyle = '#c82a2a'; x.beginPath(); x.arc(c, s * 0.24, s * 0.05, 0, 7); x.fill(); x.fillStyle = '#2e8a3a'; x.beginPath(); x.ellipse(c + s * 0.08, s * 0.24, s * 0.06, s * 0.03, -0.4, 0, 7); x.fill(); }
}
export function prizeArt(x, k, s) {
  const c = s / 2; x.lineWidth = s * 0.04; x.strokeStyle = INK;
  if (k === 'hat') { x.beginPath(); x.moveTo(s * 0.16, s * 0.72); x.lineTo(s * 0.26, s * 0.3); x.lineTo(s * 0.4, s * 0.5); x.lineTo(c, s * 0.24); x.lineTo(s * 0.6, s * 0.5); x.lineTo(s * 0.74, s * 0.3); x.lineTo(s * 0.84, s * 0.72); x.closePath(); x.fillStyle = '#ff9ad0'; x.fill(); x.stroke(); }
  else if (k === 'crown') { x.beginPath(); x.moveTo(s * 0.16, s * 0.72); x.lineTo(s * 0.16, s * 0.32); x.lineTo(s * 0.33, s * 0.5); x.lineTo(c, s * 0.26); x.lineTo(s * 0.67, s * 0.5); x.lineTo(s * 0.84, s * 0.32); x.lineTo(s * 0.84, s * 0.72); x.closePath(); x.fillStyle = '#f0c030'; x.fill(); x.stroke(); }
  else if (k === 'whistle') { x.beginPath(); x.roundRect(s * 0.14, s * 0.4, s * 0.5, s * 0.22, 8); x.fillStyle = '#3a9ad8'; x.fill(); x.stroke(); x.beginPath(); x.arc(s * 0.66, s * 0.56, s * 0.16, 0, 7); x.fill(); x.stroke(); }
  else if (k === 'mouse') { x.beginPath(); x.ellipse(c, s * 0.58, s * 0.28, s * 0.18, 0, 0, 7); x.fillStyle = '#b8b0a8'; x.fill(); x.stroke(); x.beginPath(); x.arc(s * 0.32, s * 0.4, s * 0.08, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(s * 0.78, s * 0.6); x.quadraticCurveTo(s * 0.92, s * 0.4, s * 0.86, s * 0.3); x.stroke(); }
  else if (k === 'top') { x.beginPath(); x.moveTo(s * 0.2, s * 0.44); x.lineTo(s * 0.8, s * 0.44); x.lineTo(c, s * 0.86); x.closePath(); x.fillStyle = '#e05a2a'; x.fill(); x.stroke(); x.fillRect(s * 0.46, s * 0.2, s * 0.08, s * 0.24); }
  else if (k === 'bell') ornArt(x, 'bell', 'gold', s);
}
function cell(x, i, s) {
  const c = s / 2;
  if (i === CELL.flame) { const g = x.createRadialGradient(c, c + s * 0.1, 2, c, c, s * 0.42); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.35, 'rgba(255,190,70,.9)'); g.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = g; x.beginPath(); x.arc(c, c, s * 0.45, 0, 7); x.fill(); }
  else if (i === CELL.ring) { x.strokeStyle = 'rgba(255,240,160,1)'; x.lineWidth = s * 0.1; x.shadowColor = '#fff2b0'; x.shadowBlur = 12; x.beginPath(); x.arc(c, c, s * 0.36, 0, 7); x.stroke(); }
  else if (i === CELL.star) { star(x, c, c, s * 0.46, '#ffe070', 5); x.lineWidth = 3; x.strokeStyle = '#c89020'; x.stroke(); }
  else if (i === CELL.puff) { x.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(c + Math.cos(k) * s * 0.2, c + Math.sin(k) * s * 0.16, s * 0.18, 0, 7); x.fill(); } }
  else if (i === CELL.flake) { x.strokeStyle = '#ffffff'; x.lineWidth = s * 0.06; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; x.beginPath(); x.moveTo(c - Math.cos(a) * s * 0.4, c - Math.sin(a) * s * 0.4); x.lineTo(c + Math.cos(a) * s * 0.4, c + Math.sin(a) * s * 0.4); x.stroke(); } }
  else if (i === CELL.q) { x.beginPath(); x.arc(c, c, s * 0.4, 0, 7); x.fillStyle = 'rgba(255,248,220,.95)'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#c8a040'; x.stroke(); x.fillStyle = '#7a4a10'; x.font = 'bold ' + Math.round(s * 0.5) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', c, c + 2); }
  else if (i === CELL.glow) { const g = x.createRadialGradient(c, c, 1, c, c, s * 0.45); g.addColorStop(0, 'rgba(255,255,230,1)'); g.addColorStop(0.3, 'rgba(255,220,120,.8)'); g.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }
  else if (i === CELL.snow) { x.beginPath(); x.arc(c, c, s * 0.42, 0, 7); x.fillStyle = '#f4f8ff'; x.fill(); x.strokeStyle = '#a8b8d0'; x.lineWidth = 3; x.stroke(); }
  else if (i >= 8 && i <= 16) ornArt(x, OSH[Math.floor((i - 8) / 3)], OCO[(i - 8) % 3], s);
  else if (i >= 17 && i <= 28) presArt(x, PAPER[Math.floor((i - 17) / 3)], RIB[(i - 17) % 3], s);
  else if (i >= 29 && i <= 31) notPres(x, ['cushion', 'boot', 'books'][i - 29], s);
  else if (i >= 32 && i <= 38) snowArt(x, SNOWK[i - 32], s);
  else if (i >= 39 && i <= 47) digArt(x, i - 38, s);
  else if (i === 48) digArt(x, 12, s);
  else if (i >= 49 && i <= 51) dishArt(x, DISHK[i - 49], s);
}
let _atlas = null;
export function atlas() {
  if (_atlas) return _atlas;
  const S = 96;
  _atlas = tex(S * 8, S * 8, (x) => { for (let i = 0; i < 64; i++) { x.save(); x.translate((i % 8) * S, Math.floor(i / 8) * S); x.beginPath(); x.rect(0, 0, S, S); x.clip(); try { cell(x, i, S); } catch { /* ok */ } x.restore(); } });
  _atlas.userData.keep = true;
  return _atlas;
}
