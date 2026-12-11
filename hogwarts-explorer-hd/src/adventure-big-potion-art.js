// "שיעור שיקויים": the 2D art. ONE canvas atlas (8 x 8 cells of 128 px) for every world card of the quest (jars by shape +
// lid colour, the dot labels, leaves, the flame, puffs, bubbles, the flower, vials, dropper bottles, stars), and the same
// drawing functions for the panels' tiles (canvasIn). Bright, simple shapes that read against the dark dungeon.
import { atlas as mkAtlas, star } from './adventure-big-treasure-build.js';

export const LIDS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];
export const SHAPES = ['round', 'tall', 'square'];
export const CSS = { red: '#e8342a', blue: '#2e70f0', green: '#2eb050', yellow: '#f6cc1e', purple: '#a050f0', orange: '#f68a1e', white: '#f8f8f4', pink: '#f6a0c8', sky: '#9cd4f8', cream: '#faeaa0', grey: '#9a9aa4' };
export const HEX = Object.fromEntries(Object.entries(CSS).map(([k, v]) => [k, parseInt(v.slice(1), 16)]));
export const CELL = { dots: 18, leaf: 22, flame: 25, puff: 26, cloud: 27, star: 28, bubble: 29, wilt: 30, bloom: 31, vial0: 32, vial1: 33, drop: 34, ring: 38, tube: 39 };
export const jarCell = (s, c) => SHAPES.indexOf(s) * 6 + LIDS.indexOf(c);
export const leafCell = (k) => CELL.leaf + ['round', 'pointy', 'curly'].indexOf(k);
export const dropCell = (c) => CELL.drop + ['red', 'yellow', 'blue', 'white'].indexOf(c);

const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
// a jar: glass body by shape, a bright lid, a cream label (with n dots when n > 0), s = cell size
export function jarArt(x, shape, lid, s, dots = 0) {
  const k = s / 128; x.save(); x.scale(k, k);
  const B = shape === 'tall' ? [38, 22, 52, 98] : shape === 'square' ? [20, 42, 88, 78] : [24, 36, 80, 84];
  x.fillStyle = 'rgba(190,230,240,.92)'; x.strokeStyle = '#2a3a44'; x.lineWidth = 5;
  if (shape === 'round') { x.beginPath(); x.ellipse(64, 80, 42, 42, 0, 0, 7); x.fill(); x.stroke(); }
  else { rr(x, B[0], B[1] + 10, B[2], B[3] - 10, shape === 'tall' ? 16 : 8); x.fill(); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(B[0] + 8, B[1] + 18, 7, B[3] * 0.5);
  const lw = shape === 'tall' ? 60 : shape === 'square' ? 92 : 66; x.fillStyle = CSS[lid]; rr(x, 64 - lw / 2, B[1] - 8, lw, 22, 6); x.fill(); x.lineWidth = 4; x.stroke();
  x.fillStyle = '#fff3d0'; rr(x, 36, 66, 56, 34, 6); x.fill(); x.lineWidth = 3; x.stroke();
  if (dots) { x.fillStyle = '#2a1a0a'; for (let i = 0; i < dots; i++) { x.beginPath(); x.arc(64 + (i - (dots - 1) / 2) * 13, 83, 5, 0, 7); x.fill(); } }
  else { x.fillStyle = CSS[lid]; x.beginPath(); x.arc(64, 83, 10, 0, 7); x.fill(); }
  x.restore();
}
export function dotsArt(x, n, s) { const k = s / 128; x.save(); x.scale(k, k); x.fillStyle = '#fff3d0'; rr(x, 14, 40, 100, 48, 10); x.fill(); x.strokeStyle = '#2a1a0a'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#2a1a0a'; for (let i = 0; i < n; i++) { x.beginPath(); x.arc(64 + (i - (n - 1) / 2) * 22, 64, 9, 0, 7); x.fill(); } x.restore(); }
export function leafArt(x, kind, s) {
  const k = s / 128; x.save(); x.scale(k, k); x.translate(64, 70);
  x.fillStyle = kind === 'round' ? '#5ad04a' : kind === 'pointy' ? '#2a9a5a' : '#8ad040'; x.strokeStyle = '#1a4a1a'; x.lineWidth = 5;
  x.beginPath();
  if (kind === 'round') x.ellipse(0, -6, 40, 40, 0, 0, 7);
  else if (kind === 'pointy') { x.moveTo(0, -58); x.quadraticCurveTo(34, -10, 0, 44); x.quadraticCurveTo(-34, -10, 0, -58); }
  else { for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, r = 36 + (i % 2 ? 10 : 0); x.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.9 - 6); } }
  x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(0, -40); x.lineTo(0, 50); x.stroke(); x.restore();
}
export function vialArt(x, s, fill = 0, col = '#ffd040', marks = 0) {
  const k = s / 128; x.save(); x.scale(k, k);
  x.fillStyle = 'rgba(210,240,250,.95)'; x.strokeStyle = '#2a3a44'; x.lineWidth = 5; rr(x, 44, 22, 40, 96, 18); x.fill(); x.stroke();
  if (fill > 0) { const h = 86 * fill; x.fillStyle = col; rr(x, 49, 112 - h, 30, h, 12); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; for (const [a, b] of [[58, 100], [70, 84], [60, 70]]) if (b > 112 - h) { x.beginPath(); x.arc(a, b, 3.5, 0, 7); x.fill(); } }
  x.fillStyle = '#8a5a2a'; x.fillRect(48, 10, 32, 16); x.strokeRect(48, 10, 32, 16);
  if (marks) { x.fillStyle = '#c0281e'; for (let i = 0; i < marks; i++) x.fillRect(84, 106 - i * 9, 16, 5); }
  x.restore();
}
export function dropperArt(x, col, s) {
  const k = s / 128; x.save(); x.scale(k, k);
  x.fillStyle = CSS[col]; x.strokeStyle = '#2a2a2a'; x.lineWidth = 5; rr(x, 30, 52, 68, 66, 14); x.fill(); x.stroke();
  x.fillStyle = '#fff'; x.globalAlpha = 0.5; x.fillRect(38, 60, 9, 40); x.globalAlpha = 1;
  x.fillStyle = '#f0f0f0'; x.fillRect(54, 30, 20, 24); x.strokeRect(54, 30, 20, 24);
  x.fillStyle = '#3a3a3a'; x.beginPath(); x.ellipse(64, 22, 14, 12, 0, 0, 7); x.fill();
  x.restore();
}
export function flowerArt(x, s, up) {
  const k = s / 128; x.save(); x.scale(k, k);
  x.fillStyle = '#b8582a'; x.beginPath(); x.moveTo(34, 92); x.lineTo(94, 92); x.lineTo(86, 124); x.lineTo(42, 124); x.closePath(); x.fill();
  x.strokeStyle = '#3a8a2a'; x.lineWidth = 7; x.beginPath(); x.moveTo(64, 92);
  if (up) x.lineTo(64, 40); else x.quadraticCurveTo(66, 50, 98, 64); x.stroke();
  const [fx, fy] = up ? [64, 34] : [100, 70];
  x.fillStyle = up ? '#ffd23a' : '#b8a070'; for (let i = 0; i < 6; i++) { const a = i * 1.047; x.beginPath(); x.ellipse(fx + Math.cos(a) * 15, fy + Math.sin(a) * 15, 11, 7, a, 0, 7); x.fill(); }
  x.fillStyle = up ? '#f06a1a' : '#7a6040'; x.beginPath(); x.arc(fx, fy, 9, 0, 7); x.fill();
  if (up) { star(x, 26, 30, 10, '#fff6a0'); star(x, 102, 24, 8, '#fff6a0'); star(x, 96, 64, 7, '#fff'); }
  x.restore();
}
function puff(x, s, col, sparkle) { x.fillStyle = col; for (const [a, b, r] of [[64, 70, 34], [40, 76, 24], [88, 76, 24], [54, 50, 24], [78, 50, 22]]) { x.beginPath(); x.arc(a * s / 128, b * s / 128, r * s / 128, 0, 7); x.fill(); } if (sparkle) { star(x, s * 0.3, s * 0.3, s * 0.1, '#fff8b0'); star(x, s * 0.75, s * 0.35, s * 0.08, '#fff'); } }
function draw(x, i, s) {
  if (i < 18) return jarArt(x, SHAPES[Math.floor(i / 6)], LIDS[i % 6], s);
  if (i < 22) return dotsArt(x, i - 17, s);
  if (i < 25) return leafArt(x, ['round', 'pointy', 'curly'][i - 22], s);
  if (i === CELL.flame) { const g = x.createRadialGradient(64, 84, 6, 64, 70, 56); g.addColorStop(0, '#fff8c0'); g.addColorStop(0.4, '#ffb020'); g.addColorStop(1, 'rgba(240,70,10,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(64, 4); x.quadraticCurveTo(116, 80, 64, 124); x.quadraticCurveTo(12, 80, 64, 4); x.fill(); return; }
  if (i === CELL.puff) return puff(x, s, 'rgba(170,170,180,.9)', false);
  if (i === CELL.cloud) return puff(x, s, 'rgba(255,255,255,.92)', true);
  if (i === CELL.star) return star(x, 64, 64, 56, '#ffffff');
  if (i === CELL.bubble) { x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 7; x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(64, 64, 44, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(48, 46, 9, 0, 7); x.fill(); return; }
  if (i === CELL.wilt) return flowerArt(x, s, false);
  if (i === CELL.bloom) return flowerArt(x, s, true);
  if (i === CELL.vial0) return vialArt(x, s, 0);
  if (i === CELL.vial1) return vialArt(x, s, 0.85, '#ffd040');
  if (i < 38) return dropperArt(x, ['red', 'yellow', 'blue', 'white'][i - 34], s);
  if (i === CELL.ring) { x.strokeStyle = '#ffe070'; x.lineWidth = 10; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.stroke(); return; }
  if (i === CELL.tube) return vialArt(x, s, 0.5, '#ffffff');
}
let A = null;
export function atlas() { if (!A) { A = mkAtlas(8, 8, 128, draw); A.userData.keep = true; } return A; }
