// "טקס המיון": shared 3D bits. The Sorting Hat and its stool in the delight.js look (the same felt and oak, the same shapes
// and sizes, the same folded tip, eyes and mouth), each ONE merged vertex-colour mesh (+ the mouth, which talks); one canvas
// atlas for every card of the quest (dust puffs, cushions, rings, signs, banners, sparkles, flames, star plaques), drawn as
// QuadSets (quest B's one-mesh card set); the candle groups ONE mesh; the hook stands ONE mesh; the starry ceiling ONE quad.
import { Group, Mesh, BoxGeometry, CylinderGeometry, ConeGeometry, PlaneGeometry, MeshBasicMaterial, MeshStandardMaterial, AdditiveBlending, DoubleSide } from 'three';
import { place, paint, merge, quiet, vmesh, quadSet, tex, star } from './adventure-big-treasure-build.js';
import { HOUSES } from './adventure-big-sorting-words.js';

export { quadSet, quiet };
const FELT = 0x6b4a2a, WOOD = 0x5a3a1e, DARK = 0x1c1108;
export const SEAT_Y = 0.91, HAT_Y = 0.92;

// ---- the hat: origin at its brim's underside; facing +z (the face) ----
let _hatGeo = null, _mouthGeo = null;
function hatParts() {
  const P = [];
  P.push(paint(place(new CylinderGeometry(0.75, 0.8, 0.09, 18), 0, 0.05, 0), FELT));
  P.push(paint(place(new CylinderGeometry(0.38, 0.54, 0.6, 14), 0, 0.38, 0), FELT));
  P.push(paint(place(new CylinderGeometry(0.2, 0.38, 0.52, 12), 0, 0.9, 0), 0x664628));
  // the folded tip (delight.js: a cone on a group at y 0.68 + 0.46, turned 0.7 about z)
  const c = Math.cos(0.7), s = Math.sin(0.7);
  P.push(paint(place(new ConeGeometry(0.2, 0.6, 10), -s * 0.27, 1.14 + c * 0.27, 0, 0, 0, 0.7), 0x6e4c2c));
  for (const sx of [-1, 1]) P.push(paint(place(new BoxGeometry(0.2, 0.07, 0.05), sx * 0.18, 0.54, 0.42, 0, 0, sx * -0.35), DARK));
  return P;
}
export function buildHat() {
  if (!_hatGeo) { _hatGeo = merge(hatParts()); _mouthGeo = new BoxGeometry(0.38, 0.08, 0.05); }
  const g = new Group(); g.name = 'bs-hat';
  const m = quiet(new Mesh(_hatGeo, new MeshStandardMaterial({ vertexColors: true, roughness: 1 })), 'bs-hat-felt'); m.userData.sharedGeo = true; g.add(m);
  const mouth = quiet(new Mesh(_mouthGeo, new MeshBasicMaterial({ color: DARK })), 'bs-hat-mouth'); mouth.userData.sharedGeo = true; mouth.position.set(0, 0.28, 0.51); g.add(mouth);
  g.userData.mouth = mouth;
  return g;
}
// ---- the stool: top at 0.85 .. 0.91, three legs; origin at the floor ----
export function buildStool() {
  const P = [paint(place(new CylinderGeometry(0.55, 0.55, 0.12, 14), 0, 0.85, 0), WOOD)];
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; P.push(paint(place(new CylinderGeometry(0.05, 0.07, 0.85, 6), Math.cos(a) * 0.36, 0.42, Math.sin(a) * 0.36), WOOD)); }
  return vmesh(P, 'bs-stool');
}
// the hat sitting on its stool (a group: stool + hat; hat.userData.mouth talks)
export function buildHatStool() {
  const g = new Group(); g.name = 'bs-hatstool';
  const st = buildStool(); g.add(st);
  const hat = buildHat(); hat.position.y = HAT_Y; g.add(hat);
  g.userData.hat = hat; g.userData.stool = st;
  return g;
}

// ---- the candle groups: n groups of 5 candles on a small iron ring (unlit; the flames are cards) ----
export const CANDLE_TOP = 0.42;
export function buildCandles(groups) {
  const P = [];
  for (const q of groups) {
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, r = k === 0 ? 0 : 0.28, h = k === 0 ? 0.42 : 0.3; P.push(paint(place(new CylinderGeometry(0.045, 0.05, h, 7), q.x + Math.cos(a) * r * (k ? 1 : 0), q.y + h / 2 + (k ? 0 : 0.0), q.z + Math.sin(a) * r * (k ? 1 : 0)), 0xf4ecd8)); }
    P.push(paint(place(new CylinderGeometry(0.34, 0.3, 0.04, 12), q.x, q.y - 0.02, q.z), 0x3a3034));
  }
  return vmesh(P, 'bs-candles');
}
// ---- four hook stands (oak posts with a gold hook arm), one by each house table ----
export function buildHooks(hooks) {
  const P = [];
  for (const h of hooks) {
    P.push(paint(place(new CylinderGeometry(0.25, 0.3, 0.08, 10), h.x, 0.04, h.z), WOOD));
    P.push(paint(place(new CylinderGeometry(0.05, 0.06, h.y + 0.1, 7), h.x, (h.y + 0.1) / 2, h.z), WOOD));
    P.push(paint(place(new BoxGeometry(0.06, 0.06, 0.8), h.x, h.y + 0.06, h.z + h.dz * 0.4), 0xc89a40));
    P.push(paint(place(new ConeGeometry(0.06, 0.14, 6), h.x, h.y - 0.02, h.z + h.dz * 0.78, Math.PI, 0, 0), 0xc89a40));
  }
  return vmesh(P, 'bs-hooks');
}
// ---- the enchanted ceiling: one starry quad under the roof, faded in by step 7 ----
export function buildSky(W = 19, D = 34, y = 14.6) {
  const t = tex(512, 512, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); for (let k = 0; k < 260; k++) { const r = Math.random() < 0.08 ? 2.4 : 1.1, a = 0.4 + Math.random() * 0.6; x.fillStyle = 'rgba(255,248,220,' + a + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, r, 0, 7); x.fill(); } });
  const m = quiet(new Mesh(new PlaneGeometry(W, D), new MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, color: 0xbfd0ff })), 'bs-sky');
  m.rotation.x = Math.PI / 2; m.position.y = y; m.renderOrder = 4;
  return m;
}

// ---- the atlas: 4 x 6 cells of 128 px ----
export const CELL = { puff: 0, cushion: 1, ring: 2, dark: 3, sign: 4, banner: 8, spark: 12, flame: 13, q: 14, plaque: 16, crest: 20 };
const COLS = 4, ROWS = 6;
let _atlas = null;
export function atlas() {
  if (_atlas) return _atlas;
  _atlas = tex(COLS * 128, ROWS * 128, (x) => { for (let i = 0; i < COLS * ROWS; i++) { x.save(); x.translate((i % COLS) * 128, Math.floor(i / COLS) * 128); x.beginPath(); x.rect(0, 0, 128, 128); x.clip(); try { cell(x, i, 128); } catch { /* ok */ } x.restore(); } });
  return _atlas;
}
export const cards = (items, name, opt) => quadSet(items, atlas(), COLS, ROWS, name, opt);
export function signArt(x, k, cx, cy, r) {
  if (k === 0) star(x, cx, cy, r, '#ffd84a');
  else if (k === 1) { x.save(); x.beginPath(); x.arc(cx, cy, r * 0.85, 0, 7); x.clip(); x.fillStyle = '#e8ecff'; x.beginPath(); x.rect(cx - r, cy - r, r * 2, r * 2); x.arc(cx + r * 0.42, cy - r * 0.2, r * 0.72, 0, 7); x.fill('evenodd'); x.restore(); }   // (a crescent cut by a clip: the card's own disc stays)
  else if (k === 2) { x.fillStyle = '#ffa82a'; for (let a = 0; a < 8; a++) { x.save(); x.translate(cx, cy); x.rotate(a * Math.PI / 4); x.fillRect(-r * 0.09, -r, r * 0.18, r * 0.4); x.restore(); } x.beginPath(); x.arc(cx, cy, r * 0.55, 0, 7); x.fill(); }
  else { x.fillStyle = '#4ab0ff'; x.beginPath(); x.moveTo(cx, cy - r); x.quadraticCurveTo(cx + r * 0.8, cy + r * 0.1, cx, cy + r * 0.8); x.quadraticCurveTo(cx - r * 0.8, cy + r * 0.1, cx, cy - r); x.fill(); }
}
export function bannerArt(x, h, X0, Y0, w, hh) {
  x.fillStyle = h.col; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X0 + w, Y0); x.lineTo(X0 + w, Y0 + hh); x.lineTo(X0 + w / 2, Y0 + hh * 0.84); x.lineTo(X0, Y0 + hh); x.closePath(); x.fill();
  x.strokeStyle = h.col2; x.lineWidth = Math.max(2, w * 0.06); x.stroke();
  x.font = Math.round(w * 0.62) + 'px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(h.ico, X0 + w / 2, Y0 + hh * 0.42);
}
function cell(x, i, s) {
  const c = s / 2;
  if (i === CELL.puff) { x.strokeStyle = 'rgba(90,75,60,.9)'; x.lineWidth = 5; for (const [a, b, r] of [[0.5, 0.55, 0.26], [0.32, 0.6, 0.18], [0.68, 0.6, 0.19], [0.42, 0.4, 0.17], [0.6, 0.42, 0.16]]) { x.beginPath(); x.arc(a * s, b * s, r * s, 0, 7); x.stroke(); } x.fillStyle = 'rgba(176,160,136,.97)'; for (const [a, b, r] of [[0.5, 0.55, 0.26], [0.32, 0.6, 0.18], [0.68, 0.6, 0.19], [0.42, 0.4, 0.17], [0.6, 0.42, 0.16]]) { x.beginPath(); x.arc(a * s, b * s, r * s, 0, 7); x.fill(); } x.fillStyle = 'rgba(240,230,210,.6)'; x.beginPath(); x.arc(0.45 * s, 0.45 * s, 0.1 * s, 0, 7); x.fill(); }
  else if (i === CELL.cushion) { x.fillStyle = '#e0b030'; x.strokeStyle = '#7a5410'; x.lineWidth = 5; x.beginPath(); x.ellipse(c, c, s * 0.42, s * 0.3, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#f4d060'; x.beginPath(); x.ellipse(c - 8, c - 8, s * 0.2, s * 0.12, 0, 0, 7); x.fill(); x.fillStyle = '#7a5410'; x.beginPath(); x.arc(c, c, 5, 0, 7); x.fill(); }
  else if (i === CELL.ring) { x.strokeStyle = 'rgba(255,220,100,.95)'; x.lineWidth = 10; x.shadowColor = '#ffe9a0'; x.shadowBlur = 14; x.beginPath(); x.arc(c, c, s * 0.36, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,240,180,.28)'; x.fill(); }
  else if (i === CELL.dark) { const g = x.createRadialGradient(c, c, 4, c, c, c); g.addColorStop(0, 'rgba(6,6,14,.97)'); g.addColorStop(0.6, 'rgba(10,10,22,.9)'); g.addColorStop(1, 'rgba(10,10,22,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }
  else if (i >= CELL.sign && i < CELL.sign + 4) { x.fillStyle = 'rgba(30,40,80,.85)'; x.beginPath(); x.arc(c, c, s * 0.46, 0, 7); x.fill(); x.strokeStyle = '#b8c8ff'; x.lineWidth = 4; x.stroke(); signArt(x, i - CELL.sign, c, c, s * 0.3); }
  else if (i >= CELL.banner && i < CELL.banner + 4) bannerArt(x, HOUSES[i - CELL.banner], s * 0.18, 4, s * 0.64, s - 8);
  else if (i === CELL.spark) { const g = x.createRadialGradient(c, c, 2, c, c, c); g.addColorStop(0, 'rgba(230,255,240,1)'); g.addColorStop(0.25, 'rgba(60,220,120,.95)'); g.addColorStop(0.6, 'rgba(180,190,200,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); star(x, c, c, s * 0.3, 'rgba(220,255,230,.95)', 4); }
  else if (i === CELL.flame) { const g = x.createRadialGradient(c, c * 1.15, 2, c, c, c); g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(0.35, 'rgba(255,180,60,.9)'); g.addColorStop(1, 'rgba(255,120,20,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }
  else if (i === CELL.q) { x.fillStyle = 'rgba(30,40,80,.85)'; x.beginPath(); x.arc(c, c, s * 0.46, 0, 7); x.fill(); x.strokeStyle = '#ffe07a'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#ffe07a'; x.font = 'bold 76px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', c, c + 4); }
  else if (i >= CELL.plaque && i < CELL.plaque + 5) { const n = i - CELL.plaque + 1; x.fillStyle = '#3a2a5a'; x.strokeStyle = '#d8b050'; x.lineWidth = 6; x.beginPath(); x.roundRect(6, 22, s - 12, s - 44, 14); x.fill(); x.stroke(); const r = n > 3 ? 13 : 16, gap = (s - 24) / n; for (let k = 0; k < n; k++) star(x, 12 + gap * (k + 0.5), c, r, '#ffd84a'); }
  else if (i >= CELL.crest && i < CELL.crest + 4) { const h = HOUSES[i - CELL.crest]; x.fillStyle = h.col; x.strokeStyle = h.col2; x.lineWidth = 7; x.beginPath(); x.moveTo(14, 12); x.lineTo(s - 14, 12); x.lineTo(s - 14, s * 0.55); x.quadraticCurveTo(s - 16, s - 14, c, s - 6); x.quadraticCurveTo(16, s - 14, 14, s * 0.55); x.closePath(); x.fill(); x.stroke(); x.font = '58px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(h.ico, c, c - 2); }
}
