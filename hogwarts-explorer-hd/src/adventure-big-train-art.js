// "השרביט והרכבת": the 2D art. ONE 8 x 8 atlas of 128 px cells for every 3D card of the four rooms (shop signs, the trolley's
// things, wand boxes, number discs, sums, lamps, sparkles, steam, name plates), the window's moving strip (6 tileable bands),
// and the same drawings for the DOM strip / panels (coins, sweets, journey cards, the ticket).
import { tex, atlas as atlas0, star } from './adventure-big-treasure-build.js';
import { FONT } from './adventure-b3-map-build.js';
import { ALLEY, PLAT } from './adventure-big-train-words.js';

export const SHOPS = ['cauldron', 'books', 'robes', 'owls', 'quills', 'brooms', 'sweets'];
// each sign: a frame colour and a star count; every (colour, stars) pair is unique and each needs both clues (level 3)
export const SIGN = { cauldron: ['red', 1], books: ['blue', 1], robes: ['red', 2], owls: ['blue', 3], quills: ['green', 2], brooms: ['green', 1], sweets: ['red', 3] };
export const RIBS = ['red', 'blue', 'green', 'gold', 'purple'];
export const HEX = { red: '#d03040', blue: '#3a70d8', green: '#2e9a4a', gold: '#e8b830', purple: '#8a4ac8' };
export const CELL = { sign: (k) => SHOPS.indexOf(k), box: (c) => 8 + RIBS.indexOf(c), num: (n) => 15 + n, sum: (n) => SUMCELL[n],
  lampOff: 40, lampOn: 41, ring: 42, spark: 43, steam: 44, glow: 45, item: (k) => 48 + SHOPS.indexOf(k), plate: 56, plat: 57, bank: 58, wand: 59, arrow: 60, alley: 61 };
// (num: 1..24 -> cells 16..39; the sums of level 3's pillars use spare cells, SUMCELL below)
const SUMCELL = { 7: 62, 8: 63, 9: 13, 10: 14, 11: 15, 12: 46 };
export const SUMS = { 7: '2+5', 8: '3+5', 9: '4+5', 10: '5+5', 11: '6+5', 12: '7+5' };
const INK = '#2a1a0a';

export function shopPic(x, k, s) {
  const c = s / 2; x.lineWidth = s * 0.035; x.strokeStyle = INK; x.lineJoin = 'round';
  const P = (f, fn) => { x.beginPath(); fn(); x.fillStyle = f; x.fill(); x.stroke(); };
  if (k === 'cauldron') { P('#2a2a30', () => x.ellipse(c, c + s * 0.08, s * 0.3, s * 0.24, 0, 0, 7)); P('#6ae070', () => x.ellipse(c, c - s * 0.12, s * 0.26, s * 0.07, 0, 0, 7)); for (const [dx, r] of [[-0.1, 0.05], [0.06, 0.04], [0.14, 0.03]]) P('#a8f8a0', () => x.arc(c + dx * s, c - s * (0.22 + r), r * s, 0, 7)); }
  else if (k === 'books') { const C = ['#c03030', '#3a60c0', '#e0a020']; C.forEach((f, i) => P(f, () => x.rect(s * 0.2 + i * s * 0.03, s * (0.66 - i * 0.18), s * 0.6, s * 0.16))); x.fillStyle = '#f8f0d8'; for (let i = 0; i < 3; i++) x.fillRect(s * 0.74 + i * s * 0.03, s * (0.69 - i * 0.18), s * 0.04, s * 0.1); }
  else if (k === 'robes') { P('#2a2440', () => { x.moveTo(c - s * 0.12, s * 0.16); x.lineTo(c + s * 0.12, s * 0.16); x.lineTo(c + s * 0.36, s * 0.84); x.lineTo(c - s * 0.36, s * 0.84); x.closePath(); }); P('#c03030', () => x.rect(c - s * 0.03, s * 0.2, s * 0.06, s * 0.5)); P('#2a2440', () => { x.moveTo(c - s * 0.12, s * 0.18); x.lineTo(c - s * 0.42, s * 0.5); x.lineTo(c - s * 0.32, s * 0.56); x.closePath(); }); P('#2a2440', () => { x.moveTo(c + s * 0.12, s * 0.18); x.lineTo(c + s * 0.42, s * 0.5); x.lineTo(c + s * 0.32, s * 0.56); x.closePath(); }); }
  else if (k === 'owls') { P('#f4f2ea', () => x.ellipse(c, c + s * 0.06, s * 0.27, s * 0.32, 0, 0, 7)); for (const d of [-1, 1]) { P('#f0b020', () => x.arc(c + d * s * 0.11, c - s * 0.06, s * 0.08, 0, 7)); x.fillStyle = INK; x.beginPath(); x.arc(c + d * s * 0.11, c - s * 0.06, s * 0.035, 0, 7); x.fill(); } P('#6a5a40', () => { x.moveTo(c - s * 0.04, c + s * 0.04); x.lineTo(c + s * 0.04, c + s * 0.04); x.lineTo(c, c + s * 0.12); x.closePath(); }); }
  else if (k === 'quills') { P('#3a3a4a', () => x.rect(c - s * 0.2, s * 0.62, s * 0.3, s * 0.22)); P('#f8f8f0', () => { x.moveTo(c - s * 0.05, s * 0.66); x.quadraticCurveTo(c + s * 0.4, s * 0.3, c + s * 0.3, s * 0.1); x.quadraticCurveTo(c + s * 0.05, s * 0.3, c - s * 0.05, s * 0.66); }); }
  else if (k === 'brooms') { x.lineWidth = s * 0.06; x.strokeStyle = '#7a4a20'; x.beginPath(); x.moveTo(s * 0.18, s * 0.2); x.lineTo(s * 0.62, s * 0.64); x.stroke(); x.lineWidth = s * 0.035; x.strokeStyle = INK; P('#d8a848', () => { x.moveTo(s * 0.56, s * 0.56); x.lineTo(s * 0.88, s * 0.62); x.lineTo(s * 0.8, s * 0.86); x.lineTo(s * 0.64, s * 0.88); x.closePath(); }); }
  else if (k === 'sweets') { P('#ff7ab0', () => x.arc(c - s * 0.1, c - s * 0.08, s * 0.2, 0, 7)); x.strokeStyle = '#fff'; x.beginPath(); x.arc(c - s * 0.1, c - s * 0.08, s * 0.1, 0, 5); x.stroke(); x.strokeStyle = INK; x.fillStyle = '#c8a060'; x.fillRect(c - s * 0.12, c + s * 0.12, s * 0.04, s * 0.3); P('#6ad0ff', () => x.ellipse(c + s * 0.22, c + s * 0.22, s * 0.14, s * 0.09, 0, 0, 7)); }
}
export function signArt(x, k, s, stars = true) {
  const [col, n] = SIGN[k];
  x.fillStyle = HEX[col]; x.beginPath(); x.roundRect(s * 0.03, s * 0.03, s * 0.94, s * 0.94, s * 0.12); x.fill();
  x.fillStyle = '#fbf2d8'; x.beginPath(); x.roundRect(s * 0.11, s * 0.11, s * 0.78, s * 0.62, s * 0.08); x.fill();
  x.save(); x.translate(s * 0.15, s * 0.12); x.scale(0.7, 0.62); shopPic(x, k, s); x.restore();
  if (stars) for (let i = 0; i < n; i++) star(x, s / 2 + (i - (n - 1) / 2) * s * 0.22, s * 0.84, s * 0.09, '#ffe060');
}
// level 3's riddle sign: only the frame colour and the stars, no picture
export function riddleArt(x, k, s) { const [col, n] = SIGN[k]; x.fillStyle = HEX[col]; x.beginPath(); x.roundRect(s * 0.05, s * 0.05, s * 0.9, s * 0.9, s * 0.12); x.fill(); x.fillStyle = '#fbf2d8'; x.fillRect(s * 0.14, s * 0.14, s * 0.72, s * 0.5); x.fillStyle = '#7a5a2a'; x.font = 'bold ' + (s * 0.4) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', s / 2, s * 0.4); for (let i = 0; i < n; i++) star(x, s / 2 + (i - (n - 1) / 2) * s * 0.24, s * 0.8, s * 0.1, '#ffe060'); }
export function boxArt(x, col, s) {
  x.fillStyle = '#5a3a24'; x.fillRect(s * 0.05, s * 0.3, s * 0.9, s * 0.4); x.fillStyle = '#7a5434'; x.fillRect(s * 0.05, s * 0.3, s * 0.9, s * 0.08);
  x.fillStyle = HEX[col]; x.fillRect(s * 0.44, s * 0.3, s * 0.14, s * 0.4); x.beginPath(); x.ellipse(s * 0.44, s * 0.28, s * 0.12, s * 0.07, 0.5, 0, 7); x.ellipse(s * 0.58, s * 0.28, s * 0.12, s * 0.07, -0.5, 0, 7); x.fill();
  x.strokeStyle = INK; x.lineWidth = s * 0.025; x.strokeRect(s * 0.05, s * 0.3, s * 0.9, s * 0.4);
}
// a wand box for the counter: the long dark box, its ribbon and bow, its length on its own white label
export function boxLabelArt(x, col, n, s) {
  x.fillStyle = '#4a2c18'; x.fillRect(s * 0.03, s * 0.42, s * 0.94, s * 0.36); x.fillStyle = '#6a4226'; x.fillRect(s * 0.03, s * 0.42, s * 0.94, s * 0.07);
  x.strokeStyle = INK; x.lineWidth = s * 0.025; x.strokeRect(s * 0.03, s * 0.42, s * 0.94, s * 0.36);
  x.fillStyle = HEX[col]; x.fillRect(s * 0.16, s * 0.42, s * 0.12, s * 0.36); x.beginPath(); x.ellipse(s * 0.15, s * 0.39, s * 0.1, s * 0.06, 0.5, 0, 7); x.ellipse(s * 0.29, s * 0.39, s * 0.1, s * 0.06, -0.5, 0, 7); x.fill(); x.stroke();
  x.fillStyle = '#fbf4e0'; x.beginPath(); x.roundRect(s * 0.4, s * 0.45, s * 0.5, s * 0.3, s * 0.04); x.fill(); x.stroke();
  x.fillStyle = '#2a1a0a'; x.font = 'bold ' + (s * 0.26) + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), s * 0.65, s * 0.61);
}
export function numArt(x, t, s, bg = '#fff4d0', fg = '#3a2410') {
  x.fillStyle = bg; x.strokeStyle = '#8a6a2a'; x.lineWidth = s * 0.06; x.beginPath(); x.arc(s / 2, s / 2, s * 0.44, 0, 7); x.fill(); x.stroke();
  x.fillStyle = fg; x.font = 'bold ' + (String(t).length > 2 ? s * 0.34 : s * 0.5) + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(t), s / 2, s * 0.53);
}
function lampArt(x, on, s) {
  if (on) { const g = x.createRadialGradient(s / 2, s * 0.5, 2, s / 2, s * 0.5, s * 0.5); g.addColorStop(0, 'rgba(255,240,170,1)'); g.addColorStop(0.45, 'rgba(255,200,90,.7)'); g.addColorStop(1, 'rgba(255,180,60,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }
  x.fillStyle = '#3a2a1a'; x.fillRect(s * 0.4, s * 0.1, s * 0.2, s * 0.1);
  x.fillStyle = on ? '#fff0a0' : '#8a7a5a'; x.beginPath(); x.moveTo(s * 0.32, s * 0.22); x.lineTo(s * 0.68, s * 0.22); x.lineTo(s * 0.62, s * 0.7); x.lineTo(s * 0.38, s * 0.7); x.closePath(); x.fill();
  x.strokeStyle = '#3a2a1a'; x.lineWidth = s * 0.04; x.stroke(); x.fillStyle = '#3a2a1a'; x.fillRect(s * 0.34, s * 0.7, s * 0.32, s * 0.06);
}
// a 2:1 plate drawn squeezed into a square cell (its quad is twice as wide as tall)
function plate(x, s, text, bg, fg, rim) {
  x.save(); x.scale(1, 1); x.fillStyle = rim; x.fillRect(0, s * 0.08, s, s * 0.84); x.fillStyle = bg; x.fillRect(s * 0.05, s * 0.16, s * 0.9, s * 0.68);
  x.scale(0.5, 1); x.fillStyle = fg; x.font = 'bold ' + (s * 0.4) + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(text, s, s * 0.52, s * 1.66); x.restore();
}
function cell(x, i, s) {
  if (i < 7) return signArt(x, SHOPS[i], s);
  if (i >= 8 && i < 13) return boxArt(x, RIBS[i - 8], s);
  if (i >= 16 && i < 40) return numArt(x, i - 15, s);
  if (i === 40 || i === 41) return lampArt(x, i === 41, s);
  if (i === 42) { x.strokeStyle = 'rgba(255,230,120,.95)'; x.lineWidth = s * 0.07; x.beginPath(); x.arc(s / 2, s / 2, s * 0.4, 0, 7); x.stroke(); return; }
  if (i === 43) { star(x, s / 2, s / 2, s * 0.42, '#fff6b0', 4); return; }
  if (i === 44) { const g = x.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.6, 'rgba(240,244,250,.5)'); g.addColorStop(1, 'rgba(240,244,250,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); return; }
  if (i === 45) { const g = x.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,240,160,.9)'); g.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); return; }
  if (i >= 48 && i < 55) { x.fillStyle = '#fbf2d8'; x.beginPath(); x.arc(s / 2, s / 2, s * 0.46, 0, 7); x.fill(); return shopPic(x, SHOPS[i - 48], s); }
  if (i === 56) return plate(x, s, 'הוגוורטס', '#2a1a10', '#f0c850', '#c89a30');
  if (i === 57) return plate(x, s, PLAT, '#1a2a5a', '#ffffff', '#c8c8d0');
  if (i === 58) return plate(x, s, 'גרינגוטס', '#f4f0e8', '#3a2a10', '#c8a040');
  if (i === 59) { x.fillStyle = '#3a2416'; x.fillRect(0, s * 0.2, s, s * 0.6); x.strokeStyle = '#f0c850'; x.lineWidth = s * 0.05; x.beginPath(); x.moveTo(s * 0.15, s * 0.65); x.lineTo(s * 0.8, s * 0.35); x.stroke(); star(x, s * 0.82, s * 0.33, s * 0.1, '#fff0a0'); return; }
  if (i === 60) { x.fillStyle = '#ffd040'; x.beginPath(); x.moveTo(s * 0.5, s * 0.9); x.lineTo(s * 0.15, s * 0.45); x.lineTo(s * 0.35, s * 0.45); x.lineTo(s * 0.35, s * 0.1); x.lineTo(s * 0.65, s * 0.1); x.lineTo(s * 0.65, s * 0.45); x.lineTo(s * 0.85, s * 0.45); x.closePath(); x.fill(); return; }
  if (i === 61) return plate(x, s, ALLEY, '#5a2a6a', '#ffe9a8', '#c89a30');
}
// sums for level 3's pillars: 7..12 -> cells 62, 63 and the six spare cells 13, 14, 15, 46, 47, 55
let _atlas = null;
export function atlas() {
  if (_atlas) return _atlas;
  _atlas = atlas0(8, 8, 128, (x, i, s) => { const sm = Object.entries(SUMCELL).find(([, c]) => c === i); if (sm) return numArt(x, SUMS[sm[0]], s, '#fff4d0'); cell(x, i, s); });
  _atlas.userData.keep = true; return _atlas;
}

// ---- the window's strip: 6 bands (city, fields, hills, lake, dusk, castle), each 1024 px wide and tileable ----
export const BANDS = ['city', 'fields', 'hills', 'lake', 'dusk', 'castle'];
export function tripArt(x, k, w, h, ox = 0) {
  const sky = { city: ['#9cc8f0', '#e8f0f8'], fields: ['#8ac0f0', '#e0f0f8'], hills: ['#90c4f0', '#e8f4f0'], lake: ['#88bcf0', '#e0f0f8'], dusk: ['#5a4a8a', '#f0a070'], castle: ['#101a40', '#3a3a7a'] }[k];
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const wave = (y0, a, n, col, ph = 0) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 64; i++) { const u = i / 64; x.lineTo(u * w, y0 - a * (0.5 + 0.5 * Math.sin((u * n + ph) * Math.PI * 2 + ox))); } x.lineTo(w, h); x.closePath(); x.fill(); };
  if (k === 'city') { for (let i = 0; i < 16; i++) { const bw = w / 16, bh = h * (0.3 + ((i * 37) % 7) / 14); x.fillStyle = ['#8a6a5a', '#a07a60', '#7a6a6a', '#9a8a7a'][i % 4]; x.fillRect(i * bw, h - bh, bw - 2, bh); x.fillStyle = '#ffe8a0'; for (let r = 0; r < 4; r++) x.fillRect(i * bw + bw * 0.3, h - bh + 8 + r * h * 0.1, bw * 0.15, h * 0.05); } }
  else if (k === 'fields') { wave(h * 0.6, h * 0.08, 2, '#9ac860'); x.fillStyle = '#d8c060'; x.fillRect(0, h * 0.72, w, h * 0.1); wave(h * 0.95, h * 0.05, 4, '#6aa040', 0.3); for (let i = 0; i < 8; i++) { x.fillStyle = '#3a7a30'; x.beginPath(); x.arc((i + 0.5) * w / 8, h * 0.6, h * 0.06, 0, 7); x.fill(); } }
  else if (k === 'hills') { wave(h * 0.4, h * 0.25, 2, '#7aa860'); wave(h * 0.65, h * 0.2, 3, '#5a8a48', 0.4); wave(h * 0.9, h * 0.1, 4, '#4a7a3a', 0.2); }
  else if (k === 'lake' || k === 'dusk') { wave(h * 0.45, h * 0.15, 2, k === 'lake' ? '#5a8a60' : '#3a3a50'); x.fillStyle = k === 'lake' ? '#4a90d0' : '#c07070'; x.fillRect(0, h * 0.55, w, h * 0.45); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 12; i++) x.fillRect(i * w / 12 + 10, h * (0.65 + (i % 3) * 0.1), w / 30, 3); if (k === 'dusk') { x.fillStyle = '#ffd890'; x.beginPath(); x.arc(w * 0.5, h * 0.42, h * 0.1, 0, 7); x.fill(); } }
  else if (k === 'castle') { x.fillStyle = '#fff6d0'; for (let i = 0; i < 30; i++) x.fillRect((i * 97) % w, (i * 53) % (h * 0.5), 2, 2); wave(h * 0.75, h * 0.1, 2, '#1a2030'); x.fillStyle = '#2a2a40'; for (const [cx, tw, th] of [[0.42, 0.04, 0.5], [0.47, 0.06, 0.38], [0.53, 0.035, 0.6], [0.58, 0.05, 0.42]]) { x.fillRect(cx * w, h * (0.8 - th), tw * w, th * h); x.beginPath(); x.moveTo(cx * w - 4, h * (0.8 - th)); x.lineTo((cx + tw / 2) * w, h * (0.8 - th - 0.14)); x.lineTo((cx + tw) * w + 4, h * (0.8 - th)); x.fill(); } x.fillStyle = '#ffd860'; for (let i = 0; i < 14; i++) x.fillRect(w * (0.43 + (i % 7) * 0.025), h * (0.4 + Math.floor(i / 7) * 0.12 + (i % 3) * 0.04), 4, 6); x.fillStyle = '#20304a'; x.fillRect(0, h * 0.8, w, h * 0.2); }
}
export function windowTex() { const t = tex(1024, 1536, (x) => { BANDS.forEach((k, i) => { x.save(); x.translate(0, i * 256); x.beginPath(); x.rect(0, 0, 1024, 256); x.clip(); tripArt(x, k, 1024, 256); x.restore(); }); }); return t; }
// a journey card for the panel (s x s): the band's look with a frame; L3's look-alike pair differs by the sky
export function tripCard(x, k, s) { x.save(); tripArt(x, k, s, s); x.restore(); x.strokeStyle = '#6a4a2a'; x.lineWidth = s * 0.05; x.strokeRect(0, 0, s, s); }

// ---- coins (step 2) and sweets (step 7), for the DOM ----
export function coinArt(x, v, s) {
  const f = { 1: ['#c87a3a', '#8a4a1a'], 2: ['#d8dce4', '#8a8a9a'], 5: ['#f0c840', '#a07a10'] }[v];
  const g = x.createRadialGradient(s * 0.4, s * 0.35, 2, s / 2, s / 2, s * 0.46); g.addColorStop(0, '#fff8e0'); g.addColorStop(0.3, f[0]); g.addColorStop(1, f[1]);
  x.fillStyle = g; x.beginPath(); x.arc(s / 2, s / 2, s * 0.44, 0, 7); x.fill(); x.strokeStyle = f[1]; x.lineWidth = s * 0.05; x.stroke();
  x.fillStyle = '#3a2410'; x.font = 'bold ' + (s * 0.46) + 'px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(v), s / 2, s * 0.53);
}
