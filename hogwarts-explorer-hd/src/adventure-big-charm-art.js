// "שיעור הלחשים": the 2D art. ONE canvas atlas (8 x 8 cells of 128 px) for every world card of the quest: the feather,
// cushion, book and hoop (drawn pale, tinted per card), a teacup, a hat, a candle, a key, the chest (shut / open), a
// shelf, the lift button, the scales' tray and beam, number plaques 1..9, dot cards 1..5, a tick, glows, sparkles, a size
// tag and the room's decor. A small text atlas per step for words on cards (sums, numbers over 9). Also the companion's
// drawing (book card, keepsake): our own smiling quill feather. Original simple shapes, nothing from the films.
import { atlas as mkAtlas, star, tex } from './adventure-big-treasure-build.js';
import { FONT } from './adventure-b3-map-build.js';

export const CELL = { feather: 0, cushion: 1, book: 2, hoop: 3, cup: 4, hat: 5, candle: 6, key: 7, chest: 8, chestOpen: 9, shelf: 10, up: 11, tray: 12, beam: 13, spark: 14, puff: 15, num: 16, blank: 25, tick: 26, glow: 27, button: 28, tag: 29, dots: 32, board: 40, window: 41, banner: 42, desk: 43, quill: 44 };
export const KINDS = ['feather', 'cushion', 'book', 'hoop', 'cup', 'hat', 'candle', 'key'];
export const HEX = { red: 0xe0483a, yellow: 0xf2c62a, blue: 0x4a7ae0, purple: 0xa060e0, white: 0xf4f4f0, orange: 0xf08a2a, pink: 0xf07ab0, green: 0x5ab04a };
export const CSS = { red: '#e0483a', yellow: '#f2c62a', blue: '#4a7ae0', purple: '#a060e0', white: '#f4f4f0', orange: '#f08a2a', pink: '#f07ab0', green: '#5ab04a' };
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
const IN = '#3a2a18', PALE = '#f6f2ea';
// a quill feather leaning right: a curved shaft, a pale vane with a few barbs
function feather(x, col = PALE, line = IN) {
  x.save(); x.translate(64, 66); x.rotate(0.5); x.fillStyle = col; x.strokeStyle = line; x.lineWidth = 5;
  x.beginPath(); x.moveTo(0, -58); x.bezierCurveTo(34, -40, 34, 20, 6, 40); x.lineTo(-6, 40); x.bezierCurveTo(-34, 20, -34, -40, 0, -58); x.fill(); x.stroke();
  x.lineWidth = 3; x.beginPath(); x.moveTo(0, -52); x.lineTo(0, 60); x.stroke();
  for (const [y, d] of [[-24, 1], [-4, -1], [14, 1]]) { x.beginPath(); x.moveTo(d * 24, y); x.lineTo(d * 8, y + 12); x.stroke(); }
  x.restore();
}
function draw(x, i) {
  x.strokeStyle = IN; x.lineWidth = 5; x.fillStyle = PALE;
  if (i === CELL.feather) return feather(x);
  if (i === CELL.cushion) { rr(x, 14, 34, 100, 66, 24); x.fill(); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(64, 67, 7, 0, 7); x.stroke(); for (const [a, b] of [[14, 34], [114, 34], [14, 100], [114, 100]]) { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fillStyle = '#e8c860'; x.fill(); x.stroke(); } return; }
  if (i === CELL.book) { rr(x, 18, 16, 92, 100, 8); x.fill(); x.stroke(); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(18, 16, 16, 100); x.fillStyle = '#fffdf4'; x.fillRect(36, 104, 70, 8); x.lineWidth = 3; x.strokeRect(36, 104, 70, 8); return; }
  if (i === CELL.hoop) { x.lineWidth = 18; x.strokeStyle = IN; x.beginPath(); x.ellipse(64, 64, 44, 50, 0, 0, 7); x.stroke(); x.lineWidth = 11; x.strokeStyle = PALE; x.beginPath(); x.ellipse(64, 64, 44, 50, 0, 0, 7); x.stroke(); return; }
  if (i === CELL.cup) { x.beginPath(); x.moveTo(26, 44); x.lineTo(94, 44); x.quadraticCurveTo(92, 104, 60, 104); x.quadraticCurveTo(28, 104, 26, 44); x.fill(); x.stroke(); x.beginPath(); x.arc(98, 66, 16, -1.2, 1.4); x.stroke(); x.beginPath(); x.ellipse(60, 110, 40, 8, 0, 0, 7); x.fill(); x.stroke(); return; }
  if (i === CELL.hat) { x.beginPath(); x.moveTo(64, 8); x.quadraticCurveTo(86, 50, 94, 92); x.lineTo(34, 92); x.quadraticCurveTo(46, 44, 64, 8); x.fill(); x.stroke(); x.beginPath(); x.ellipse(64, 96, 54, 14, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#e8c860'; x.fillRect(38, 76, 52, 10); return; }
  if (i === CELL.candle) { rr(x, 46, 44, 36, 74, 6); x.fill(); x.stroke(); x.fillStyle = '#f8b020'; x.beginPath(); x.moveTo(64, 6); x.quadraticCurveTo(84, 30, 64, 44); x.quadraticCurveTo(44, 30, 64, 6); x.fill(); x.lineWidth = 3; x.stroke(); return; }
  if (i === CELL.key) { x.lineWidth = 12; x.beginPath(); x.arc(40, 64, 20, 0, 7); x.stroke(); x.beginPath(); x.moveTo(60, 64); x.lineTo(116, 64); x.moveTo(96, 64); x.lineTo(96, 86); x.moveTo(112, 64); x.lineTo(112, 82); x.stroke(); x.lineWidth = 5; x.strokeStyle = PALE; x.beginPath(); x.arc(40, 64, 20, 0, 7); x.stroke(); x.beginPath(); x.moveTo(60, 64); x.lineTo(116, 64); x.stroke(); return; }
  if (i === CELL.chest || i === CELL.chestOpen) {
    const o = i === CELL.chestOpen; x.fillStyle = '#9a6a3a'; rr(x, 12, 58, 104, 62, 6); x.fill(); x.stroke();
    if (o) { x.fillStyle = '#6a4424'; x.beginPath(); x.moveTo(16, 58); x.lineTo(28, 14); x.lineTo(116, 20); x.lineTo(112, 58); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fff2a8'; x.fillRect(18, 52, 92, 8); }
    else { x.fillStyle = '#b07a44'; x.beginPath(); x.moveTo(12, 60); x.quadraticCurveTo(64, 8, 116, 60); x.closePath(); x.fill(); x.stroke(); }
    x.fillStyle = '#e8c040'; for (const a of [30, 92]) x.fillRect(a, 58, 8, 62); rr(x, 54, 62, 20, 22, 4); x.fill(); x.lineWidth = 3; x.stroke(); return;
  }
  if (i === CELL.shelf) { x.fillStyle = '#9a6a3a'; rr(x, 2, 84, 124, 18, 4); x.fill(); x.stroke(); x.fillStyle = '#6a4424'; for (const a of [16, 100]) { x.beginPath(); x.moveTo(a, 102); x.lineTo(a + 12, 102); x.lineTo(a + 6, 122); x.closePath(); x.fill(); } return; }
  if (i === CELL.up) { x.fillStyle = '#fafafa'; x.lineWidth = 8; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#3a7ad8'; x.beginPath(); x.moveTo(64, 24); x.lineTo(100, 72); x.lineTo(78, 72); x.lineTo(78, 102); x.lineTo(50, 102); x.lineTo(50, 72); x.lineTo(28, 72); x.closePath(); x.fill(); return; }
  if (i === CELL.tray) { x.lineWidth = 3; x.beginPath(); x.moveTo(64, 0); x.lineTo(14, 84); x.moveTo(64, 0); x.lineTo(114, 84); x.stroke(); x.fillStyle = '#d8b040'; x.lineWidth = 5; x.beginPath(); x.moveTo(6, 84); x.lineTo(122, 84); x.quadraticCurveTo(64, 126, 6, 84); x.fill(); x.stroke(); return; }
  if (i === CELL.beam) { x.fillStyle = '#d8b040'; rr(x, 0, 54, 128, 12, 5); x.fill(); x.stroke(); x.beginPath(); x.arc(64, 60, 13, 0, 7); x.fill(); x.stroke(); return; }
  if (i === CELL.spark) return star(x, 64, 64, 56, '#ffffff');
  if (i === CELL.puff) { x.fillStyle = 'rgba(255,255,255,.85)'; for (const [a, b, r] of [[44, 74, 28], [80, 70, 30], [62, 48, 28], [64, 84, 26]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } return; }
  if (i >= CELL.num && i < CELL.num + 9) { x.fillStyle = '#fff6dc'; x.lineWidth = 6; rr(x, 14, 14, 100, 100, 18); x.fill(); x.stroke(); x.fillStyle = '#2a1a0a'; x.font = 'bold 80px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i - CELL.num + 1), 64, 70); return; }
  if (i === CELL.blank) { x.fillStyle = '#fff8e4'; rr(x, 6, 18, 116, 92, 14); x.fill(); x.stroke(); return; }
  if (i === CELL.tick) { x.fillStyle = '#3aa84a'; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 16; x.beginPath(); x.moveTo(36, 66); x.lineTo(56, 86); x.lineTo(94, 42); x.stroke(); return; }
  if (i === CELL.glow) { const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(0.5, 'rgba(255,200,90,.4)'); g.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return; }
  if (i === CELL.button) { x.fillStyle = '#fafafa'; x.lineWidth = 9; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.stroke(); return; }
  if (i === CELL.tag) { x.fillStyle = '#f4f4f0'; x.beginPath(); x.moveTo(10, 40); x.lineTo(100, 40); x.lineTo(120, 64); x.lineTo(100, 88); x.lineTo(10, 88); x.closePath(); x.fill(); x.stroke(); return; }
  if (i >= CELL.dots && i < CELL.dots + 6) { const n = i - CELL.dots + 1; x.fillStyle = '#fff6dc'; x.lineWidth = 6; rr(x, 14, 14, 100, 100, 18); x.fill(); x.stroke(); x.fillStyle = '#2a1a0a'; const P = [[64, 64], [40, 40], [88, 88], [88, 40], [40, 88], [64, 40]]; const use = n === 1 ? [0] : n === 2 ? [1, 2] : n === 3 ? [0, 1, 2] : n === 4 ? [1, 2, 3, 4] : n === 5 ? [0, 1, 2, 3, 4] : [1, 2, 3, 4, 5, 0]; for (const k of use) { const p = n === 6 && k === 0 ? [64, 88] : P[k]; x.beginPath(); x.arc(p[0], p[1], 10, 0, 7); x.fill(); } return; }
  if (i === CELL.board) { x.fillStyle = '#6a4424'; x.fillRect(0, 8, 128, 112); x.fillStyle = '#2e4a3a'; x.fillRect(8, 16, 112, 96); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(24, 84); x.quadraticCurveTo(44, 30, 64, 60); x.lineTo(84, 34); x.stroke(); star(x, 98, 44, 12, 'rgba(255,255,255,.8)'); return; }
  if (i === CELL.window) { const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#bfe2f6'); g.addColorStop(1, '#f4ecd0'); x.fillStyle = g; x.beginPath(); x.moveTo(16, 128); x.lineTo(16, 50); x.quadraticCurveTo(64, -18, 112, 50); x.lineTo(112, 128); x.closePath(); x.fill(); x.strokeStyle = '#5a4a3a'; x.lineWidth = 7; x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(64, 14); x.lineTo(64, 128); x.moveTo(16, 74); x.lineTo(112, 74); x.stroke(); return; }
  if (i === CELL.banner) { x.fillStyle = '#3a5ab8'; x.beginPath(); x.moveTo(24, 4); x.lineTo(104, 4); x.lineTo(104, 108); x.lineTo(64, 124); x.lineTo(24, 108); x.closePath(); x.fill(); x.strokeStyle = '#d8b040'; x.lineWidth = 6; x.stroke(); feather(x, '#f4ecd0', '#d8b040'); return; }
  if (i === CELL.quill) { feather(x, '#fdfaf0'); }
}
let A = null;
export function atlas() { if (!A) { A = mkAtlas(8, 8, 128, draw); A.userData.keep = true; } return A; }
// words on cards: a 4 x 4 atlas of 256 x 128 cells, one per text (cell i = texts[i]); disposed with its step
export function textAtlas(texts) {
  return tex(1024, 512, (x) => { texts.slice(0, 16).forEach((s, i) => { const X0 = (i % 4) * 256, Y0 = Math.floor(i / 4) * 128; x.fillStyle = '#fff8e4'; x.strokeStyle = IN; x.lineWidth = 6; rr(x, X0 + 6, Y0 + 8, 244, 112, 18); x.fill(); x.stroke(); x.fillStyle = '#2a1a0a'; x.font = 'bold ' + (s.length > 6 ? 46 : 64) + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(s, X0 + 128, Y0 + 68, 228); }); });
}
// the companion drawn small: a cream quill feather with eyes, cheeks and a smile; a little star when `star1`
export function quillArt(x, cx, cy, s, star1 = true) {
  const u = s / 100; x.save(); x.translate(cx, cy); x.scale(u, u); x.rotate(0.3); x.fillStyle = '#fdf6e0'; x.strokeStyle = IN; x.lineWidth = 3;
  x.beginPath(); x.moveTo(0, -60); x.bezierCurveTo(36, -42, 36, 18, 6, 38); x.lineTo(-6, 38); x.bezierCurveTo(-36, 18, -36, -42, 0, -60); x.fill(); x.stroke();
  x.fillStyle = '#7ab0f0'; x.beginPath(); x.moveTo(0, -60); x.bezierCurveTo(14, -52, 20, -40, 22, -30); x.lineTo(-22, -30); x.bezierCurveTo(-20, -40, -14, -52, 0, -60); x.fill(); x.stroke();
  x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, 38); x.lineTo(0, 62); x.stroke();
  x.fillStyle = '#2a1a0a'; for (const d of [-10, 10]) { x.beginPath(); x.arc(d, -8, 4, 0, 7); x.fill(); } x.fillStyle = '#fff'; for (const d of [-9, 11]) { x.beginPath(); x.arc(d, -9.5, 1.3, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(240,120,140,.6)'; for (const d of [-18, 18]) { x.beginPath(); x.ellipse(d, 0, 5, 3.2, 0, 0, 7); x.fill(); }
  x.beginPath(); x.arc(0, 2, 8, 0.25, Math.PI - 0.25); x.stroke(); x.restore();
  if (star1) star(x, cx + s * 0.42, cy - s * 0.42, s * 0.16, '#f8c830');
}
