// "הינשופה האבודה": shared 3D bits, all code-built with vertex colours or one small canvas atlas per set so a view adds only
// a few draw calls: Hedwig is ONE merged mesh in the characters.js owl look (white, round, amber eyes, a few dark flecks),
// Hermione ONE merged mesh (bushy brown hair, black robe, red-and-gold scarf), the tower's perch + beam ONE mesh, the inn's
// stool + logs ONE mesh. Cards (feathers, prints, marks, letter pieces) use the QuadSet of quest B (one mesh of many cards).
import { Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, TorusGeometry, MeshStandardMaterial } from 'three';
import { place, paint, merge, quiet, vmesh, quadSet, atlas, tex } from './adventure-big-treasure-build.js';

export { place, paint, merge, quiet, vmesh, quadSet, atlas, tex };
const WHITE = 0xf4f2ea, FLECK = 0x6a6a72, AMBER = 0xf0b020, DARK = 0x1a1410, BEAK = 0x3a3430;

// ---- Hedwig: ~700 triangles, 0.55 m tall, origin at her feet, facing +z ----
let _owlGeo = null;
export function owlParts() {
  const P = [];
  P.push(paint(place(new SphereGeometry(0.2, 12, 9), 0, 0.24, 0, 0, 0, 0, 1, 1.25, 0.95), WHITE));
  P.push(paint(place(new SphereGeometry(0.16, 12, 9), 0, 0.47, 0.02), WHITE));
  for (const sx of [-1, 1]) {
    P.push(paint(place(new SphereGeometry(0.14, 8, 6), sx * 0.15, 0.25, -0.02, 0, 0, sx * 0.15, 0.45, 1.25, 0.95), 0xeceae0));
    P.push(paint(place(new SphereGeometry(0.052, 8, 6), sx * 0.065, 0.49, 0.135), AMBER));
    P.push(paint(place(new SphereGeometry(0.026, 6, 4), sx * 0.065, 0.49, 0.178), DARK));
    P.push(paint(place(new SphereGeometry(0.01, 4, 3), sx * 0.058, 0.5, 0.2), 0xffffff));
    for (let k = 0; k < 3; k++) P.push(paint(place(new ConeGeometry(0.012, 0.05, 4), sx * 0.06 + (k - 1) * 0.02, 0.02, 0.06, Math.PI / 2, 0, 0), BEAK));
  }
  P.push(paint(place(new ConeGeometry(0.025, 0.06, 5), 0, 0.445, 0.165, Math.PI / 2, 0, 0), BEAK));
  P.push(paint(place(new ConeGeometry(0.1, 0.14, 6), 0, 0.08, -0.17, -2.2, 0, 0), 0xe8e6dc));
  // a few dark flecks on the wings and back (Hedwig's look: white with a sprinkle)
  for (const [x, y, z] of [[-0.2, 0.3, 0.02], [0.21, 0.28, 0.0], [-0.19, 0.2, -0.06], [0.2, 0.18, -0.07], [0, 0.32, -0.19], [0.06, 0.22, -0.2], [-0.07, 0.26, -0.2]]) P.push(paint(place(new SphereGeometry(0.018, 4, 3), x, y, z), FLECK));
  return P;
}
export function buildOwl() {
  if (!_owlGeo) _owlGeo = merge(owlParts());
  const m = quiet(new Mesh(_owlGeo, new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })), 'bo-owl');
  m.userData.sharedGeo = true;
  return m;
}

// ---- Hermione: ~900 triangles, 1.5 m, facing +z ----
let _herGeo = null;
function herParts() {
  const P = [], ROBE = 0x1e1c24, SKIN = 0xf2cfae, HAIR = 0x6a3e1e, RED = 0x9a1a22, GOLD = 0xd8a830;
  for (const sx of [-1, 1]) { P.push(paint(place(new CylinderGeometry(0.06, 0.07, 0.42, 6), sx * 0.1, 0.21, 0), 0x2a2a34)); P.push(paint(place(new BoxGeometry(0.12, 0.07, 0.19), sx * 0.1, 0.035, 0.04), 0x1a1210)); }
  P.push(paint(place(new CylinderGeometry(0.17, 0.32, 0.78, 10), 0, 0.72, 0), ROBE));
  P.push(paint(place(new BoxGeometry(0.14, 0.3, 0.02), 0, 0.95, 0.18), 0xeeeeee));
  for (let k = 0; k < 4; k++) P.push(paint(place(new TorusGeometry(0.13, 0.035, 4, 10), 0, 1.1 + k * 0.001, 0.0, Math.PI / 2, 0, 0, 1, 1, 1), k % 2 ? GOLD : RED));
  P.push(paint(place(new BoxGeometry(0.07, 0.3, 0.03), 0.06, 0.95, 0.17), RED));
  for (const sx of [-1, 1]) { P.push(paint(place(new CylinderGeometry(0.055, 0.07, 0.5, 6), sx * 0.24, 0.86, 0.02, 0, 0, sx * 0.2), ROBE)); P.push(paint(place(new SphereGeometry(0.055, 5, 4), sx * 0.29, 0.6, 0.04), SKIN)); }
  P.push(paint(place(new SphereGeometry(0.2, 10, 8), 0, 1.3, 0), SKIN));
  P.push(paint(place(new SphereGeometry(0.25, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), 0, 1.33, -0.03), HAIR));
  for (let i = 0; i < 9; i++) { const a = -1.9 + i * 0.47; P.push(paint(place(new SphereGeometry(0.11, 6, 4), Math.sin(a) * 0.22, 1.18 + Math.abs(Math.cos(a)) * 0.05, Math.cos(a) * 0.2 - 0.06), HAIR)); }
  for (const sx of [-1, 1]) P.push(paint(place(new SphereGeometry(0.025, 5, 4), sx * 0.07, 1.33, 0.18), 0x3a2410));
  P.push(paint(place(new TorusGeometry(0.05, 0.012, 3, 8, Math.PI), 0, 1.25, 0.185, 0, 0, Math.PI), 0xb04a4a));
  P.push(paint(place(new CylinderGeometry(0.008, 0.01, 0.3, 4), 0.3, 0.66, 0.14, 1.1, 0, 0), 0x5a3a20));   // her wand
  return P;
}
export function buildHermione() {
  if (!_herGeo) _herGeo = merge(herParts());
  const m = quiet(new Mesh(_herGeo, new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })), 'bo-hermione');
  m.userData.sharedGeo = true;
  return m;
}

// ---- the tower's perch (a T-stand with a water dish and the tower's sign on a plaque) + a wooden beam on brackets ----
export const PERCH_TOP = 1.32;
export function buildTowerProps(perch, beam) {
  const P = [], OAK = 0x5a3b25, OAK_L = 0x7a5232, BRASS = 0xc89a40;
  P.push(paint(place(new CylinderGeometry(0.25, 0.3, 0.06, 10), perch.x, 0.03, perch.z), OAK));
  P.push(paint(place(new CylinderGeometry(0.035, 0.045, PERCH_TOP, 6), perch.x, PERCH_TOP / 2, perch.z), OAK));
  P.push(paint(place(new CylinderGeometry(0.03, 0.03, 0.62, 6), perch.x, PERCH_TOP, perch.z, 0, 0, Math.PI / 2), OAK_L));
  P.push(paint(place(new CylinderGeometry(0.08, 0.06, 0.05, 8), perch.x + 0.27, PERCH_TOP + 0.04, perch.z), BRASS));
  P.push(paint(place(new BoxGeometry(0.22, 0.16, 0.02), perch.x, 0.75, perch.z + 0.05), BRASS));
  P.push(paint(place(new BoxGeometry(0.06, 0.1, 0.022), perch.x, 0.76, perch.z + 0.052), 0x3a2410));   // the tower on the plaque
  P.push(paint(place(new BoxGeometry(beam.w, 0.16, 0.3), beam.x, beam.y - 0.08, beam.z), OAK));
  for (const sx of [-1, 1]) P.push(paint(place(new BoxGeometry(0.1, 0.5, 0.26), beam.x + sx * (beam.w / 2 - 0.2), beam.y - 0.4, beam.z), OAK_L));
  return vmesh(P, 'bo-props');
}
// ---- the inn: a low stool by the hearth and three logs (the tap way to lay the fire) ----
export function buildInnProps(stool, logs) {
  const P = [], OAK = 0x6a4428, BARK = 0x5a3a1e;
  P.push(paint(place(new CylinderGeometry(0.22, 0.22, 0.06, 10), stool.x, 0.5, stool.z), OAK));
  for (let k = 0; k < 3; k++) { const a = k * 2.1; P.push(paint(place(new CylinderGeometry(0.03, 0.035, 0.5, 5), stool.x + Math.cos(a) * 0.13, 0.25, stool.z + Math.sin(a) * 0.13), OAK)); }
  const m = vmesh(P, 'bo-props');
  const L = logs.map((l) => { const g = merge([paint(place(new CylinderGeometry(0.07, 0.08, 0.5, 7), 0, 0, 0, 0, 0, Math.PI / 2), BARK), paint(place(new CylinderGeometry(0.055, 0.055, 0.505, 7), 0, 0, 0, 0, 0, Math.PI / 2), 0xc89a60)]);
    const lm = quiet(new Mesh(g, m.material), 'bo-log'); lm.position.set(l.x, 0.08, l.z); lm.rotation.y = l.yaw || 0; return lm; });
  return { m, logs: L };
}

// ---- canvas drawings ----
export function feather(x, cx, cy, h, col = '#f8f8f4', edge = '#c8ccd8', ang = -0.35) {
  x.save(); x.translate(cx, cy); x.rotate(ang);
  x.shadowColor = 'rgba(255,255,255,.8)'; x.shadowBlur = h * 0.08;
  x.fillStyle = col; x.beginPath(); x.moveTo(0, -h * 0.5); x.quadraticCurveTo(h * 0.2, -h * 0.15, h * 0.08, h * 0.32); x.lineTo(0, h * 0.36); x.lineTo(-h * 0.08, h * 0.32); x.quadraticCurveTo(-h * 0.2, -h * 0.15, 0, -h * 0.5); x.fill();
  x.shadowBlur = 0; x.strokeStyle = edge; x.lineWidth = Math.max(1, h * 0.02);
  for (let k = 1; k < 7; k++) { const y = -h * 0.42 + k * h * 0.1; x.beginPath(); x.moveTo(0, y); x.lineTo(h * 0.13, y - h * 0.05); x.moveTo(0, y); x.lineTo(-h * 0.13, y - h * 0.05); x.stroke(); }
  x.strokeStyle = '#a8a8a0'; x.lineWidth = Math.max(1.5, h * 0.025); x.beginPath(); x.moveTo(0, -h * 0.45); x.lineTo(0, h * 0.5); x.stroke();
  x.restore();
}
export const FEATHER_COLS = { white: ['#fbfbf8', '#c8ccd8'], brown: ['#8a5a32', '#5a3418'], grey: ['#8a8a94', '#5a5a64'] };
// the seal shapes (step 7): the tower's sign is 'tower' (a tower with a star); the others look alike more on higher levels
export function seal(x, kind, s, col = '#8a1a1a', fg = '#ffe9b0') {
  x.save(); x.fillStyle = col; x.beginPath(); x.arc(s / 2, s / 2, s * 0.44, 0, 7); x.fill(); x.fillStyle = fg; x.strokeStyle = fg; x.lineWidth = s * 0.05;
  const tw = (cx, w, h, roof = true) => { x.fillRect(cx - w / 2, s * 0.78 - h, w, h); if (roof) { x.beginPath(); x.moveTo(cx - w * 0.7, s * 0.78 - h); x.lineTo(cx, s * 0.78 - h - w * 0.9); x.lineTo(cx + w * 0.7, s * 0.78 - h); x.fill(); } };
  const st = (cx, cy, r) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); };
  if (kind === 'tower') { tw(s / 2, s * 0.2, s * 0.36); st(s * 0.72, s * 0.24, s * 0.08); }
  else if (kind === 'towerNoStar') tw(s / 2, s * 0.2, s * 0.36);
  else if (kind === 'twoTowers') { tw(s * 0.38, s * 0.16, s * 0.32); tw(s * 0.64, s * 0.16, s * 0.24); st(s * 0.78, s * 0.24, s * 0.07); }
  else if (kind === 'house') { x.fillRect(s * 0.32, s * 0.5, s * 0.36, s * 0.28); x.beginPath(); x.moveTo(s * 0.26, s * 0.5); x.lineTo(s / 2, s * 0.3); x.lineTo(s * 0.74, s * 0.5); x.fill(); st(s * 0.74, s * 0.24, s * 0.08); }
  else if (kind === 'moon') { x.beginPath(); x.arc(s / 2, s / 2, s * 0.22, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(s * 0.58, s * 0.45, s * 0.2, 0, 7); x.fill(); }
  else if (kind === 'tree') { x.fillRect(s * 0.46, s * 0.56, s * 0.08, s * 0.2); x.beginPath(); x.moveTo(s / 2, s * 0.22); x.lineTo(s * 0.7, s * 0.6); x.lineTo(s * 0.3, s * 0.6); x.fill(); }
  else if (kind === 'starOnly') st(s / 2, s / 2, s * 0.22);
  else if (kind === 'towerFlag') { tw(s / 2, s * 0.2, s * 0.36, false); x.fillRect(s * 0.49, s * 0.2, s * 0.03, s * 0.22); x.fillRect(s * 0.52, s * 0.2, s * 0.14, s * 0.08); }
  x.restore();
}
