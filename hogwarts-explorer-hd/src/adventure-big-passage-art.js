// "המעברים הסודיים": the 2D art. ONE canvas atlas (8 x 8 cells of 128 px) for the quest's world cards (book spines, the
// lantern off / on, glows, the dark passage behind every hidden door, sparkles, footprints, the parchment, the treasure's
// toys, the keys), a small atlas of stone numbers 1..30, the woven pictures of the tapestry, the key shapes (also the
// keyhole plate), the shield's rings and the keepsake. Warm, simple shapes that read in dim tunnels.
import { atlas as mkAtlas, star, tex } from './adventure-big-treasure-build.js';

export const BOOKC = ['red', 'blue', 'green', 'yellow', 'purple', 'brown'];
export const CSS = { red: '#d8342a', blue: '#2e64d8', green: '#2e9a4a', yellow: '#f0c020', purple: '#9a4ae0', brown: '#8a5a2a', cream: '#f6ecd0', gold: '#e8b840' };
export const CELL = { book: 0, lampOff: 6, lampOn: 7, glow: 8, passage: 9, star: 10, ring: 11, feet: 12, parch: 13, bird: 14, sweet: 15, snitch: 16, coin: 17, dead: 18, key: 24, keyM: 40 };
export const KEYS = ['circ', 'sq', 'tri', 'star', 'heart', 'L', 'bolt', 'flag'];
export const keyCell = (s, dot, mir = false) => (mir ? CELL.keyM + ['L', 'bolt', 'flag'].indexOf(s) : CELL.key + KEYS.indexOf(s) * 2 + (dot ? 1 : 0));
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
// a key's bit shape as a path, centred on (0, 0) in a box of size s
const POLY = { L: [[-0.4, -0.5], [-0.05, -0.5], [-0.05, 0.15], [0.45, 0.15], [0.45, 0.5], [-0.4, 0.5]], bolt: [[-0.1, -0.5], [0.4, -0.5], [0.1, -0.05], [0.42, -0.05], [-0.25, 0.55], [-0.05, 0.08], [-0.4, 0.08]],
  flag: [[-0.4, -0.5], [0.45, -0.5], [0.2, -0.22], [0.45, 0.05], [-0.1, 0.05], [-0.1, 0.5], [-0.4, 0.5]], tri: [[0, -0.5], [0.5, 0.42], [-0.5, 0.42]], sq: [[-0.42, -0.42], [0.42, -0.42], [0.42, 0.42], [-0.42, 0.42]] };
export function shapePath(x, k, s, mir = false) {
  x.beginPath(); const m = mir ? -1 : 1;
  if (k === 'circ') { x.arc(0, 0, s * 0.45, 0, 7); return; }
  if (k === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 0.22 : 0.52) * s; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); return; }
  if (k === 'heart') { x.moveTo(0, s * 0.45); x.bezierCurveTo(-s * 0.7, -s * 0.05, -s * 0.3, -s * 0.6, 0, -s * 0.22); x.bezierCurveTo(s * 0.3, -s * 0.6, s * 0.7, -s * 0.05, 0, s * 0.45); x.closePath(); return; }
  POLY[k].forEach(([a, b], i) => (i ? x.lineTo(a * s * m, b * s) : x.moveTo(a * s * m, b * s))); x.closePath();
}
// a whole key: bow ring at the top, the shaft, the bit shape at the bottom (+ a hole when dot)
export function keyArt(x, k, dot, s, mir = false, col = '#e8b840') {
  const u = s / 128; x.save(); x.scale(u, u); x.lineWidth = 5; x.strokeStyle = '#5a3a10'; x.fillStyle = col;
  x.beginPath(); x.arc(64, 22, 16, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#3a2410'; x.beginPath(); x.arc(64, 22, 6, 0, 7); x.fill();
  x.fillStyle = col; x.fillRect(58, 36, 12, 42); x.strokeRect(58, 36, 12, 42);
  x.save(); x.translate(64, 96); shapePath(x, k, 50, mir); x.fill(); x.stroke(); if (dot) { x.fillStyle = '#3a2410'; x.beginPath(); x.arc(0, 2, 6, 0, 7); x.fill(); } x.restore();
  x.restore();
}
function lantern(x, on) {
  if (on) { const g = x.createRadialGradient(64, 66, 4, 64, 66, 62); g.addColorStop(0, 'rgba(255,230,150,.95)'); g.addColorStop(0.45, 'rgba(255,170,60,.45)'); g.addColorStop(1, 'rgba(255,140,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  x.fillStyle = '#2a2420'; x.fillRect(58, 4, 12, 18); x.beginPath(); x.moveTo(36, 30); x.lineTo(92, 30); x.lineTo(82, 22); x.lineTo(46, 22); x.fill();
  x.fillStyle = on ? '#ffe9a0' : '#9fb4d0'; rr(x, 34, 30, 60, 64, 8); x.fill(); x.strokeStyle = '#2a2420'; x.lineWidth = 8; x.stroke();
  if (!on) { x.fillStyle = 'rgba(235,245,255,.85)'; rr(x, 42, 36, 10, 36, 4); x.fill(); x.fillStyle = 'rgba(200,220,245,.6)'; rr(x, 58, 40, 6, 16, 3); x.fill(); }
  x.beginPath(); x.moveTo(64, 30); x.lineTo(64, 94); x.stroke(); x.fillStyle = '#2a2420'; x.fillRect(30, 92, 68, 12);
  if (on) { x.fillStyle = '#fff6d0'; x.beginPath(); x.ellipse(64, 62, 7, 12, 0, 0, 7); x.fill(); }
}
function passage(x) {   // a dark arch with steps going down into a faint warm glow: the opening behind every hidden door
  x.fillStyle = '#1a1420'; x.beginPath(); x.moveTo(6, 128); x.lineTo(6, 52); x.arc(64, 52, 58, Math.PI, 0); x.lineTo(122, 128); x.fill();
  const g = x.createRadialGradient(64, 70, 2, 64, 70, 40); g.addColorStop(0, 'rgba(255,190,110,.55)'); g.addColorStop(1, 'rgba(60,40,60,0)'); x.fillStyle = g; x.fillRect(10, 20, 108, 108);
  for (let i = 0; i < 5; i++) { const w = 100 - i * 16, y = 122 - i * 9; x.fillStyle = `rgb(${64 - i * 8},${52 - i * 7},${60 - i * 7})`; x.fillRect(64 - w / 2, y, w, 6); }
  x.strokeStyle = '#6a5a4a'; x.lineWidth = 6; x.beginPath(); x.moveTo(6, 128); x.lineTo(6, 52); x.arc(64, 52, 58, Math.PI, 0); x.lineTo(122, 128); x.stroke();
}
function feet(x) { x.fillStyle = '#5a3a1a'; for (const [a, b, r] of [[44, 96, 0.3], [80, 70, -0.2], [46, 40, 0.25], [82, 14, -0.15]]) { x.save(); x.translate(a, b); x.rotate(r); x.beginPath(); x.ellipse(0, -4, 7, 11, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, 12, 5.5, 5, 0, 0, 7); x.fill(); x.restore(); } }
function draw(x, i, s) {
  if (i < 6) { const c = CSS[BOOKC[i]]; x.fillStyle = c; rr(x, 20, 4, 88, 120, 8); x.fill(); x.strokeStyle = '#2a1a0a'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#f0c850'; x.fillRect(24, 22, 80, 9); x.fillRect(24, 98, 80, 9); x.beginPath(); x.arc(64, 62, 12, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(34, 10, 10, 108); return; }
  if (i === CELL.lampOff || i === CELL.lampOn) return lantern(x, i === CELL.lampOn);
  if (i === CELL.glow) { const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,220,150,.9)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return; }
  if (i === CELL.passage) return passage(x);
  if (i === CELL.star) return star(x, 64, 64, 56, '#ffffff');
  if (i === CELL.ring) { x.strokeStyle = '#ffe070'; x.lineWidth = 12; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.stroke(); return; }
  if (i === CELL.feet) return feet(x);
  if (i === CELL.parch) { x.fillStyle = '#efdcae'; x.beginPath(); x.moveTo(12, 30); x.lineTo(116, 22); x.lineTo(120, 100); x.lineTo(10, 108); x.closePath(); x.fill(); x.strokeStyle = '#8a6a3a'; x.lineWidth = 4; x.stroke(); x.strokeStyle = '#7a5a30'; x.lineWidth = 3; for (const [a, b, c, d] of [[24, 46, 70, 40], [30, 64, 96, 58], [26, 84, 64, 82]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); } x.save(); x.translate(64, 6); x.scale(0.5, 0.5); feet(x); x.restore(); return; }
  if (i === CELL.bird) { x.fillStyle = '#fafaf4'; x.strokeStyle = '#8a8a9a'; x.lineWidth = 3; x.beginPath(); x.moveTo(10, 70); x.lineTo(64, 56); x.lineTo(118, 30); x.lineTo(76, 74); x.lineTo(64, 104); x.lineTo(54, 74); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(64, 56); x.lineTo(64, 104); x.stroke(); return; }
  if (i === CELL.sweet) { x.fillStyle = '#f04a8a'; x.beginPath(); x.ellipse(64, 64, 30, 22, 0, 0, 7); x.fill(); for (const d of [-1, 1]) { x.beginPath(); x.moveTo(64 + d * 26, 64); x.lineTo(64 + d * 58, 40); x.lineTo(64 + d * 58, 88); x.fill(); } x.fillStyle = '#fff'; x.fillRect(50, 52, 8, 24); return; }
  if (i === CELL.snitch) { x.fillStyle = '#f8f4e8'; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(64 + d * 36, 52, 32, 13, d * 0.4, 0, 7); x.fill(); } x.fillStyle = '#f0c030'; x.beginPath(); x.arc(64, 68, 22, 0, 7); x.fill(); x.strokeStyle = '#a07a10'; x.lineWidth = 3; x.stroke(); return; }
  if (i === CELL.coin) { x.fillStyle = '#f0c030'; x.beginPath(); x.arc(64, 64, 44, 0, 7); x.fill(); x.strokeStyle = '#a07a10'; x.lineWidth = 6; x.stroke(); star(x, 64, 64, 22, '#fff0a0'); return; }
  if (i === CELL.dead) { x.fillStyle = '#5a4a40'; for (const [a, b, r] of [[34, 104, 22], [70, 96, 26], [100, 108, 18], [54, 76, 18], [86, 70, 14]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } return; }
  if (i >= CELL.key && i < CELL.key + 16) { const j = i - CELL.key; return keyArt(x, KEYS[j >> 1], j % 2 === 1, s); }
  if (i >= CELL.keyM && i < CELL.keyM + 3) return keyArt(x, ['L', 'bolt', 'flag'][i - CELL.keyM], false, s, true);
}
let A = null, N = null;
export function atlas() { if (!A) { A = mkAtlas(8, 8, 128, draw); A.userData.keep = true; } return A; }
// stone numbers 1..30 (cell n - 1), carved in a pale stone disc
export function numAtlas() {
  if (!N) { N = mkAtlas(8, 4, 128, (x, i) => { if (i >= 30) return; x.fillStyle = '#e8e0cc'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.strokeStyle = '#6a5a48'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#3a2a1a'; x.font = 'bold 70px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), 64, 68); }); N.userData.keep = true; }
  return N;
}
// ---- the tapestry's woven pictures: kind, colour, detail (a white dot) ----
export const PICS = ['star', 'moon', 'heart', 'flower', 'fish', 'hat', 'ball', 'tree'];
export const PCOL = ['#d8342a', '#2e64d8', '#2e9a4a', '#e8a020', '#9a4ae0'];
export function picArt(x, p, s) {
  const u = s / 128; x.save(); x.scale(u, u); x.fillStyle = '#efe2c0'; rr(x, 6, 6, 116, 116, 12); x.fill(); x.strokeStyle = '#8a5a2a'; x.lineWidth = 6; x.stroke();
  x.translate(64, 66); x.fillStyle = PCOL[p.c]; x.strokeStyle = '#3a2410'; x.lineWidth = 4; x.beginPath();
  const k = p.k;
  if (k === 'star') star(x, 0, 0, 40, PCOL[p.c]);
  else if (k === 'moon') { x.arc(0, 0, 38, 0.6, Math.PI * 2 - 0.6); x.arc(16, 0, 28, Math.PI * 2 - 0.9, 0.9, true); x.fill(); }
  else if (k === 'heart') { shapePath(x, 'heart', 90); x.fill(); }
  else if (k === 'flower') { for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(Math.cos(i * 1.047) * 22, Math.sin(i * 1.047) * 22, 16, 11, i * 1.047, 0, 7); x.fill(); } x.fillStyle = '#ffe070'; x.beginPath(); x.arc(0, 0, 12, 0, 7); x.fill(); }
  else if (k === 'fish') { x.ellipse(-6, 0, 34, 20, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(22, 0); x.lineTo(44, -20); x.lineTo(44, 20); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-24, -4, 5, 0, 7); x.fill(); }
  else if (k === 'hat') { x.moveTo(-40, 30); x.lineTo(40, 30); x.lineTo(6, -42); x.closePath(); x.fill(); x.fillRect(-46, 24, 92, 10); }
  else if (k === 'ball') { x.fillStyle = '#f8f4e8'; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(d * 30, -12, 24, 10, d * 0.4, 0, 7); x.fill(); } x.fillStyle = PCOL[p.c]; x.beginPath(); x.arc(0, 4, 22, 0, 7); x.fill(); }
  else { x.fillStyle = '#7a4a1a'; x.fillRect(-7, 6, 14, 34); x.fillStyle = PCOL[p.c]; x.beginPath(); x.arc(0, -12, 32, 0, 7); x.fill(); }
  if (p.d) { x.fillStyle = '#ffffff'; x.strokeStyle = '#3a2410'; x.lineWidth = 3; x.beginPath(); x.arc(p.d === 1 ? -26 : 26, -34, 9, 0, 7); x.fill(); x.stroke(); }
  x.restore();
}
// the tapestry: cols x rows pictures on a woven red cloth with a gold border (canvas texture, w x h px)
export function tapestryTex(pics, cols, rows) {
  const W = 512, H = Math.round(512 * 1.45);
  return tex(W, H, (x) => {
    x.fillStyle = '#7a1a24'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 2);
    x.strokeStyle = '#e8b840'; x.lineWidth = 14; x.strokeRect(14, 14, W - 28, H - 28);
    for (let k = 0; k < 9; k++) { x.fillStyle = '#e8b840'; x.beginPath(); x.moveTo(30 + k * 54, H - 2); x.lineTo(57 + k * 54, H - 30); x.lineTo(84 + k * 54, H - 2); x.fill(); }
    const g = tapGrid(cols, rows); pics.forEach((p, i) => { const [u, v] = g(i); x.save(); x.translate(u * W - 62, (1 - v) * H - 62); picArt(x, p, 124); x.restore(); });
  });
}
// picture i's centre on the cloth in uv (0..1, v up): a grid inside the border
export const tapGrid = (cols, rows) => (i) => [0.5 + ((i % cols) - (cols - 1) / 2) * (cols > 3 ? 0.235 : 0.29), 0.54 + ((rows - 1) / 2 - Math.floor(i / cols)) * (rows > 3 ? 0.2 : 0.26)];
// ---- the shield's rings: each ring is a full disc whose texture shows only its band (a..b of the radius, the rest clear),
// with an arrow pointing up across the band; the innermost (a = 0) gets the big arrow ----
const RCOL = ['#c8ccd8', '#d8a840', '#a83030'];
export function ringTex(a, b, j, n) {
  return tex(256, 256, (x) => {
    const r0 = a * 124, r1 = b * 124, col = RCOL[n === 1 ? 0 : (j + (n === 2 ? 1 : 0)) % 3], k = a > 0;
    x.translate(128, 128); x.fillStyle = col; x.beginPath(); x.arc(0, 0, r1, 0, 7); if (k) x.arc(0, 0, r0, 0, 7, true); x.fill('evenodd');
    x.strokeStyle = '#2a2a30'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, r1 - 3, 0, 7); x.stroke(); if (k) { x.beginPath(); x.arc(0, 0, r0 + 2, 0, 7); x.stroke(); }
    for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4 + 0.39, rm = (r0 + r1) / 2; x.fillStyle = 'rgba(40,30,20,.35)'; x.beginPath(); x.arc(Math.cos(t) * rm, Math.sin(t) * rm, 4, 0, 7); x.fill(); }
    const hw = k ? 11 : 24, sw = k ? 5 : 10, ah = k ? Math.min(26, (r1 - r0) * 0.8) : 44, tip = -r1 + 6, base = k ? -r0 - 2 : 30;
    x.fillStyle = k ? '#fff4d0' : '#2a3a9a'; x.strokeStyle = '#1a1a1a'; x.lineWidth = 3; x.beginPath();
    x.moveTo(0, tip); x.lineTo(hw, tip + ah); x.lineTo(sw, tip + ah); x.lineTo(sw, base); x.lineTo(-sw, base); x.lineTo(-sw, tip + ah); x.lineTo(-hw, tip + ah); x.closePath(); x.fill(); x.stroke();
  });
}
// a small drawing of the shield with each ring's arrow turned by q[j] quarter turns clockwise (the map's picture)
export function shieldArt(x, s, q, n) {
  const bands = n === 1 ? [[0, 1]] : n === 2 ? [[0, 0.58], [0.58, 1]] : [[0, 0.48], [0.48, 0.74], [0.74, 1]], R = s * 0.46;
  x.save(); x.translate(s / 2, s / 2);
  for (let j = bands.length - 1; j >= 0; j--) { const [a, b] = bands[j], k = a > 0; x.fillStyle = RCOL[n === 1 ? 0 : (j + (n === 2 ? 1 : 0)) % 3]; x.beginPath(); x.arc(0, 0, b * R, 0, 7); x.fill(); x.strokeStyle = '#2a2a30'; x.lineWidth = 2; x.stroke();
    x.save(); x.rotate((q[j] || 0) * Math.PI / 2); x.fillStyle = k ? '#fff4d0' : '#2a3a9a'; x.strokeStyle = '#1a1a1a'; x.lineWidth = 1.5; const tip = -b * R + 2, w = k ? R * 0.1 : R * 0.22, base = k ? -a * R : R * 0.3, ah = k ? (b - a) * R * 0.8 : R * 0.4;
    x.beginPath(); x.moveTo(0, tip); x.lineTo(w, tip + ah); x.lineTo(w * 0.4, tip + ah); x.lineTo(w * 0.4, base); x.lineTo(-w * 0.4, base); x.lineTo(-w * 0.4, tip + ah); x.lineTo(-w, tip + ah); x.closePath(); x.fill(); x.stroke(); x.restore(); }
  x.restore();
}
