// "שיעור שיקויים": the 3D bits, code-built with vertex colours. The dungeon work place is ONE merged mesh (the desk, the
// quest's jar shelf, Harry's cauldron on its burner tripod, the vial rack, the flowerpot's pot) + the brew disc (its own
// emissive material: the colour changes) + the ladle (its own small mesh: it floats and stirs) + one QuadSet of cards per
// step (the atlas in -art.js: jars, flame, bubbles, puffs, vials, droppers, the flower). The glasshouse bench (step 2) is
// one merged mesh too. Room-local x / y / z in the dungeon (y 0 = floor); world x / z outside (y from the ground).
import { Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, CircleGeometry, MeshStandardMaterial, Color, DoubleSide } from 'three';
import { place, paint, vmesh, quadSet, quiet } from './adventure-big-treasure-build.js';
import { atlas } from './adventure-big-potion-art.js';

// (the cards always face the camera: one pass, not three.js' two for a transparent double-sided material)
export const cards = (items, name, opt) => { const m = quadSet(items, atlas(), 8, 8, name, opt); m.material.forceSinglePass = true; return m; };
// the dungeon layout: Harry's spot, his cauldron, the desk, the quest's shelf (Snape's own station is at (-2.6, -7.2))
export const ST = { x: -2.3, z: -1.5 }, CA = { x: -1.4, z: -4.05, r: 0.75, y: 1.22 }, DESK = { x: -3.15, z: -4.25, w: 1.5, d: 0.75, top: 0.86 };
export const SHELF = { x: -4.75, z: -5.1, ry: 0.45, w: 2.6, rows: [0.8, 1.56], top: 2.32 };
export const BURNER = { x: CA.x, y: 0.3, z: CA.z };
const IRON = 0x383842, WOOD = 0x8a5a32, WOOD2 = 0x6a4224, BRASS = 0xd8a840;
const mat = () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: 0x2c2218, side: DoubleSide });
// on a phone the high board sits higher above the two low ones (the 🤝 button's place lies between them on screen: the framing
// rule puts the high jar above it and the low rows below it) and the jars are a little smaller
export const shelfRows = () => (innerWidth / Math.max(1, innerHeight) < 0.8 ? { rows: [0.62, 1.2], top: 2.55, ph: 1 } : { rows: SHELF.rows, top: SHELF.top, ph: 0 });
// a point on the shelf: row r (0, 1, or 2 = the high top), slot u (-1 .. 1 across)
export function shelfAt(r, u, out = { x: 0, y: 0, z: 0 }) { const c = Math.cos(SHELF.ry), s = Math.sin(SHELF.ry), lx = u * SHELF.w * 0.4; out.x = SHELF.x + lx * c + 0.05 * s; out.z = SHELF.z - lx * s + 0.05 * c; const L = shelfRows(); out.y = (r === 2 ? L.top : L.rows[r]) + (L.ph ? 0.3 : 0.38); return out; }
export const deskAt = (u, dz = 0, out = { x: 0, y: 0, z: 0 }) => { out.x = DESK.x + u * DESK.w * 0.42; out.y = DESK.top; out.z = DESK.z + dz; return out; };

export function buildWork(name = 'bpo-work') {
  const P = [], D = DESK;
  P.push(paint(place(new BoxGeometry(D.w, 0.08, D.d), D.x, D.top - 0.04, D.z), WOOD));
  for (const a of [-1, 1]) for (const b of [-1, 1]) P.push(paint(place(new BoxGeometry(0.08, D.top - 0.08, 0.08), D.x + a * (D.w / 2 - 0.08), (D.top - 0.08) / 2, D.z + b * (D.d / 2 - 0.08)), WOOD2));
  P.push(paint(place(new BoxGeometry(D.w * 0.92, 0.04, 0.12), D.x, D.top + 0.02, D.z - D.d / 2 + 0.12), BRASS));   // the vial rack's rail
  // the shelf: two sides, three boards (the top one high: Accio), a back
  const S = { ...SHELF, ...shelfRows() }, top = S.top + 0.05;
  const at = (lx, y, lz) => [S.x + lx * Math.cos(S.ry) + lz * Math.sin(S.ry), y, S.z - lx * Math.sin(S.ry) + lz * Math.cos(S.ry)];
  for (const a of [-1, 1]) { const [x, y, z] = at(a * S.w / 2, top / 2, 0); P.push(paint(place(new BoxGeometry(0.07, top, 0.42), x, y, z, 0, S.ry), WOOD2)); }
  for (const y of [0.3, ...S.rows, S.top]) { const [x, , z] = at(0, 0, 0); P.push(paint(place(new BoxGeometry(S.w, 0.05, 0.42), x, y - 0.025, z, 0, S.ry), WOOD)); }
  { const [x, , z] = at(0, 0, -0.2); P.push(paint(place(new BoxGeometry(S.w, top, 0.03), x, top / 2, z, 0, S.ry), 0x4a3020)); }
  // Harry's cauldron on a tripod over a brass burner bowl
  P.push(paint(place(new SphereGeometry(CA.r, 18, 9, 0, Math.PI * 2, 1.0, Math.PI - 1.0), CA.x, CA.y - CA.r * 0.46, CA.z, 0, 0, 0, 1, 0.85, 1), IRON));   // (an open bowl: the brew shows)
  P.push(paint(place(new TorusGeometry(CA.r * 0.84, 0.07, 6, 24), CA.x, CA.y, CA.z, Math.PI / 2), 0xffd860));
  for (let i = 0; i < 3; i++) { const a = i * 2.094; P.push(paint(place(new CylinderGeometry(0.035, 0.035, CA.y, 5), CA.x + Math.cos(a) * 0.62, CA.y / 2, CA.z + Math.sin(a) * 0.62, Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18), 0x2e2e36)); }
  P.push(paint(place(new CylinderGeometry(0.2, 0.14, 0.12, 12), BURNER.x, 0.18, BURNER.z), BRASS));
  P.push(paint(place(new CylinderGeometry(0.04, 0.05, 0.12, 6), BURNER.x, 0.06, BURNER.z), BRASS));
  // the class's flowerpot (the flower itself is a card) on the desk's front right
  P.push(paint(place(new CylinderGeometry(0.13, 0.1, 0.22, 10), D.x + 0.62, D.top + 0.11, D.z + 0.2), 0xb8582a));
  return vmesh(P, name, mat());
}
// the brew: a glowing disc in the cauldron; set(hex) eases to a colour, tick(dt, boil, swirl) bubbles / swirls it
export function buildBrew(hex = 0x6a8ab0, name = 'bpo-brew') {
  const m = new MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.85, roughness: 0.3 });
  const b = quiet(new Mesh(new CircleGeometry(CA.r * 0.8, 20), m), name); b.rotation.x = -Math.PI / 2; b.position.set(CA.x, CA.y - 0.04, CA.z);
  const want = new Color(hex), t0 = new Color();
  b.userData.set = (h, now = false) => { want.setHex(h); if (now) { m.color.setHex(h); m.emissive.setHex(h); } };
  b.userData.tick = (dt, boil, t) => {
    t0.copy(m.color).lerp(want, Math.min(1, dt * 2.5)); m.color.copy(t0); m.emissive.copy(t0);
    b.position.y = CA.y - 0.04 + (boil > 0 ? Math.sin(t * (6 + boil * 6)) * 0.012 * boil : 0); m.emissiveIntensity = 0.75 + boil * 0.15 + Math.sin(t * 3) * 0.08;
  };
  b.userData.hex = () => want.getHex();
  return b;
}
// the ladle (its pivot at the handle's middle): rests leaning in the cauldron
export function buildLadle(name = 'bpo-ladle') {
  const P = [paint(place(new CylinderGeometry(0.025, 0.03, 1.1, 6), 0, 0, 0), 0x9a6a3a), paint(place(new SphereGeometry(0.11, 8, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0, -0.56, 0), 0xc8c8d4)];
  return vmesh(P, name, mat());
}
export function restLadle(l) { l.position.set(CA.x + 0.28, CA.y + 0.3, CA.z + 0.1); l.rotation.set(0.15, 0, -0.45); }

// ---- the glasshouse bench (world): a long bench, three pots with stems, a basket on the ground ----
export const BENCH = { x: -58, z: 57.4, w: 2.4, top: 0.8 }, YST = { x: -58, z: 54.1 }, BASKET = { x: -56.55, z: 56.6 };
export const POTX = [-0.8, 0, 0.8];
export function buildBench(n, hAt, name = 'bpo-bench') {
  const P = [], B = BENCH, y0 = hAt(B.x, B.z);
  P.push(paint(place(new BoxGeometry(B.w, 0.07, 0.6), B.x, y0 + B.top, B.z), WOOD));
  for (const a of [-1, 1]) for (const b of [-1, 1]) P.push(paint(place(new BoxGeometry(0.07, B.top, 0.07), B.x + a * (B.w / 2 - 0.1), y0 + B.top / 2, B.z + b * 0.22), WOOD2));
  for (let i = 0; i < n; i++) { const x = B.x + POTX[i]; P.push(paint(place(new CylinderGeometry(0.2, 0.15, 0.3, 10), x, y0 + B.top + 0.18, B.z), 0xc0602e)); P.push(paint(place(new CylinderGeometry(0.025, 0.03, 0.75, 5), x, y0 + B.top + 0.65, B.z), 0x3a7a2a)); }
  const yb = hAt(BASKET.x, BASKET.z);
  P.push(paint(place(new CylinderGeometry(0.34, 0.26, 0.32, 12, 1, true), BASKET.x, yb + 0.16, BASKET.z), 0xc89a52));
  P.push(paint(place(new CylinderGeometry(0.26, 0.26, 0.03, 12), BASKET.x, yb + 0.02, BASKET.z), 0xa87a3a));
  P.push(paint(place(new TorusGeometry(0.3, 0.025, 4, 12, Math.PI), BASKET.x, yb + 0.32, BASKET.z), 0x9a6a2a));
  return vmesh(P, name, mat());
}
// a leaf on pot i, leaf j of NLEAF (world x / z, y above the ground: a fan round the stem, facing Harry)
export const NLEAF = 9;
export const leafAt = (i, j) => { const a = -2.4 + (j / (NLEAF - 1)) * 4.8, r = 0.12 + (j % 3) * 0.1; return { x: BENCH.x + POTX[i] + Math.sin(a) * r, y: BENCH.top + 0.75 + Math.cos(a) * r * 1.2 + (j % 2) * 0.08, z: BENCH.z + 0.14 }; };
export { place, paint };
