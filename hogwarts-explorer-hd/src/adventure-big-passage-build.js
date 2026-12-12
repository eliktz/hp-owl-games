// "המעברים הסודיים": the hidden doors in the castle's own rooms, code-built with vertex colours (one or two merged meshes
// each) + the quest's atlas cards: the parchment's little table (common room, west wall under the windows), the narrow
// bookcase that swings open on a hinge (library, north wall right of the gate), two tapestries (staircase hall, west wall
// south of the classroom arch: the first already rolled up where the tunnel comes out, the second a grid of woven
// pictures that rolls up), and a suit of armour with a round shield of turning rings (entrance hall, west wall between the
// Great Hall arch and the shower door) that steps aside. Behind every door: the dark passage card. Room-local metres.
import { Group, Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, CircleGeometry, PlaneGeometry, MeshStandardMaterial, DoubleSide } from 'three';
import { place, paint, vmesh, quadSet, quiet } from './adventure-big-treasure-build.js';
import { atlas, tapestryTex, ringTex } from './adventure-big-passage-art.js';

export const cards = (items, name, opt = {}) => { const m = quadSet(items, atlas(), 8, 8, name, opt); m.material.forceSinglePass = true; return m; };
export const vmat = (em = 0x1a120a) => new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: em });
export const B = (P, w, h, d, x, y, z, col, rx = 0, ry = 0, rz = 0) => P.push(paint(place(new BoxGeometry(w, h, d), x, y, z, rx, ry, rz), col));
export const C = (P, r1, r2, h, x, y, z, col, seg = 10, rx = 0, ry = 0, rz = 0) => P.push(paint(place(new CylinderGeometry(r1, r2, h, seg), x, y, z, rx, ry, rz), col));
export const S = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, seg = 10) => P.push(paint(place(new SphereGeometry(r, seg, Math.max(4, seg * 0.6 | 0)), x, y, z, 0, 0, 0, sx, sy, sz), col));
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const OAK = 0x5a3418, OAK2 = 0x3e2410, GOLD = 0xd8a840, STEEL = 0xa8aeb8, STEEL2 = 0x6a707c;

// where everything stands (room-local), and where Harry stands for each view
export const SPOT = {
  table: { x: -7.55, z: 0.7, top: 0.82 }, s1: { x: -5.2, z: 1.0 },
  case: { x: 7.4, z: -9.84, w: 1.8, h: 2.7, rows: [0.98, 1.62] }, s2: { x: 6.35, z: -8.0 },
  tap1: { x: -9.76, z: 3.2, w: 1.4, h: 2.5 }, tap2: { x: -9.76, z: 5.55, w: 1.9, h: 2.75, y0: 0.45 }, s4: { x: -6.2, z: 4.5 },
  arm: { x: -7.2, z: 5.0, wall: -7.72 }, s5: { x: -4.3, z: 5.0 },
};

// ---- step 1: a small round table with a candle stick (the parchment is a card on it) ----
export function buildTable(name = 'bjp-table') {
  const P = [], T = SPOT.table;
  C(P, 0.44, 0.44, 0.05, T.x, T.top - 0.025, T.z, OAK, 16); C(P, 0.05, 0.07, T.top - 0.05, T.x, (T.top - 0.05) / 2, T.z, OAK2, 8);
  for (let i = 0; i < 3; i++) { const a = i * 2.094; B(P, 0.34, 0.05, 0.07, T.x + Math.cos(a) * 0.15, 0.04, T.z + Math.sin(a) * 0.15, OAK2, 0, -a); }
  C(P, 0.05, 0.06, 0.03, T.x - 0.25, T.top + 0.015, T.z - 0.22, GOLD, 8); C(P, 0.022, 0.022, 0.16, T.x - 0.25, T.top + 0.1, T.z - 0.22, 0xf4ecd8, 6);
  return vmesh(P, name, vmat(0x2a1a0a));
}

// ---- step 2: the bookcase. A pivot at its left edge (seen from the room): pivot.rotation.y < 0 swings it open toward the
// room. Local frame: x 0..w along the wall, z 0 at the back, the front at z 0.42. bookAt(row, u) -> pivot-local point ----
export function buildCase() {
  const K = SPOT.case, P = [], w = K.w, h = K.h, D = 0.42, pivot = new Group(); pivot.name = 'bjp-case';
  pivot.position.set(K.x - w / 2, 0, K.z);
  B(P, w, h, 0.04, w / 2, h / 2, 0.02, 0x2a160a);
  for (const x of [0.04, w - 0.04]) B(P, 0.08, h, D, x, h / 2, D / 2, OAK);
  for (const y of [0.12, 0.35, ...K.rows, 2.26]) B(P, w - 0.08, 0.05, D - 0.02, w / 2, y - 0.025, D / 2, OAK2);
  B(P, w + 0.16, 0.14, D + 0.08, w / 2, h + 0.07, D / 2, OAK); B(P, w * 0.5, 0.26, 0.06, w / 2, h + 0.27, D - 0.02, OAK);
  P.push(paint(place(new CylinderGeometry(0.2, 0.2, 0.06, 12, 1, false, 0, Math.PI), w / 2, h + 0.4, D - 0.02, Math.PI / 2, 0, Math.PI / 2), OAK));
  S(P, 0.07, w / 2, h + 0.33, D + 0.02, GOLD, 1, 1, 0.4, 8);
  B(P, w + 0.1, 0.1, D + 0.06, w / 2, 0.05, D / 2, OAK2);
  for (const [y0, seed] of [[0.35, 1], [2.26, 7]]) { let x = 0.12, i = seed * 31; while (x < w - 0.2) { const bw = 0.05 + rnd(i) * 0.05, bh = 0.2 + rnd(i + 1) * 0.12; B(P, bw - 0.008, bh, 0.26, x + bw / 2, y0 + bh / 2, 0.22, [0x6a2a22, 0x2a4a6a, 0x3a5a2a, 0x7a5a2a, 0x4a2a5a][i % 5]); x += bw; i += 3; } }
  const m = vmesh(P, 'bjp-case-body', vmat()); pivot.add(m);
  return { pivot, D, bookAt: (row, u) => ({ x: w / 2 + u, y: K.rows[row] + 0.25, z: D - 0.05 }) };
}

// ---- step 4: the tapestries on the staircase hall's west wall (facing +x). Static: both rods + brackets, the first
// tapestry rolled up at its top (the tunnel's mouth below it). The second: the cloth (canvas) + its roll at the bottom ----
export function buildTapStatic(name = 'bjp-taps') {
  const P = [], A = SPOT.tap1, Bt = SPOT.tap2, x = A.x + 0.08;
  for (const t of [A, Bt]) { const top = (t.y0 || 0.4) + t.h + 0.08; C(P, 0.035, 0.035, t.w + 0.3, x, top, t.z, GOLD, 8, Math.PI / 2); for (const d of [-1, 1]) { S(P, 0.06, x, top, t.z + d * (t.w / 2 + 0.15), GOLD, 1, 1, 1, 8); B(P, 0.14, 0.05, 0.05, x - 0.06, top, t.z + d * (t.w / 2 + 0.05), 0x3a2a1a); } }
  const top1 = 0.4 + A.h - 0.1; C(P, 0.13, 0.13, A.w, x + 0.05, top1, A.z, 0x7a1a24, 12, Math.PI / 2); C(P, 0.135, 0.135, 0.06, x + 0.05, top1, A.z - A.w / 2 + 0.05, 0xe8b840, 12, Math.PI / 2); C(P, 0.135, 0.135, 0.06, x + 0.05, top1, A.z + A.w / 2 - 0.05, 0xe8b840, 12, Math.PI / 2);
  return vmesh(P, name, vmat(0x2a1010));
}
export function buildTapestry(pics, cols, rows) {
  const T = SPOT.tap2, t = tapestryTex(pics, cols, rows);
  const cloth = quiet(new Mesh(new PlaneGeometry(T.w, T.h), new MeshStandardMaterial({ map: t, roughness: 0.95, emissive: 0x140a08, emissiveMap: t, side: DoubleSide })), 'bjp-tapestry');
  cloth.rotation.y = Math.PI / 2; cloth.position.set(T.x + 0.06, T.y0 + T.h / 2, T.z);
  const P = []; C(P, 0.1, 0.1, T.w + 0.06, 0, 0, 0, 0x7a1a24, 12, Math.PI / 2); C(P, 0.105, 0.105, 0.05, 0, 0, -T.w / 2, 0xe8b840, 12, Math.PI / 2); C(P, 0.105, 0.105, 0.05, 0, 0, T.w / 2, 0xe8b840, 12, Math.PI / 2);
  const roll = vmesh(P, 'bjp-roll', vmat(0x2a1010)); roll.position.set(T.x + 0.12, T.y0, T.z);
  // up(k): 0 hanging .. 1 rolled up to the rod; the cloth shows its top part, the roll climbs with its bottom edge
  const up = (k) => { const s = Math.max(0.02, 1 - k); cloth.scale.y = s; cloth.position.y = T.y0 + T.h - T.h * s / 2; t.repeat.y = s; t.offset.y = 1 - s; roll.position.y = T.y0 + T.h * (1 - s); roll.scale.setScalar(1 + k * 0.5); };
  up(0);
  return { cloth, roll, up, tex: t };
}
// a picture's centre on the second tapestry (room-local), from its uv on the cloth
export const tapPoint = (u, v, out = { x: 0, y: 0, z: 0 }) => { const T = SPOT.tap2; out.x = T.x + 0.09; out.y = T.y0 + v * T.h; out.z = T.z + (u - 0.5) * T.w; return out; };

// ---- step 5: the suit of armour (facing +x, ~1.95 m) holding a round shield of n turning rings ----
export function buildArmour(n) {
  const A = SPOT.arm, g = new Group(); g.name = 'bjp-armour'; g.position.set(A.x, 0, A.z); const P = [];
  B(P, 0.7, 0.12, 0.7, 0, 0.06, 0, 0x6a625a); B(P, 0.6, 0.06, 0.6, 0, 0.15, 0, 0x8a8278);
  for (const s of [-1, 1]) { B(P, 0.3, 0.1, 0.16, 0.04, 0.23, s * 0.13, STEEL2); C(P, 0.075, 0.065, 0.62, 0, 0.58, s * 0.13, STEEL, 8); S(P, 0.08, 0.02, 0.88, s * 0.13, STEEL2, 1, 1, 1, 8); C(P, 0.09, 0.08, 0.3, 0, 1.06, s * 0.13, STEEL, 8); }
  C(P, 0.24, 0.2, 0.22, 0, 1.24, 0, STEEL2, 10); C(P, 0.2, 0.26, 0.42, 0, 1.52, 0, STEEL, 10); B(P, 0.06, 0.34, 0.1, 0.24, 1.52, 0, 0xc0c6d0);
  for (const s of [-1, 1]) { S(P, 0.13, 0, 1.72, s * 0.27, STEEL2, 1, 0.75, 1, 8); C(P, 0.06, 0.055, 0.5, 0.06, 1.42, s * 0.31, STEEL, 8, 0, 0, -0.2); S(P, 0.07, 0.16, 1.2, s * 0.3, STEEL2, 1, 1, 1, 6); }
  C(P, 0.07, 0.09, 0.08, 0, 1.78, 0, STEEL2, 8); S(P, 0.15, 0, 1.94, 0, STEEL, 1, 1.15, 1, 12);
  B(P, 0.02, 0.03, 0.2, 0.15, 1.95, 0, 0x1a1a1e); B(P, 0.02, 0.1, 0.03, 0.15, 1.88, 0, 0x1a1a1e);
  P.push(paint(place(new ConeGeometry(0.06, 0.28, 6), -0.02, 2.2, 0, 0, 0, -0.3), 0xb82a2a));
  C(P, 0.02, 0.02, 2.1, 0.12, 1.05, 0.42, 0x5a3a1a, 6); P.push(paint(place(new ConeGeometry(0.06, 0.22, 4), 0.12, 2.2, 0.42), STEEL));
  g.add(vmesh(P, 'bjp-armour-body', vmat(0x1a1a20)));
  const sh = new Group(); sh.name = 'bjp-shield'; sh.position.set(0.36, 1.3, -0.02); sh.rotation.y = Math.PI / 2; g.add(sh);
  const R = 0.46, rings = [];
  const bands = n === 1 ? [[0, 1]] : n === 2 ? [[0, 0.58], [0.58, 1]] : [[0, 0.48], [0.48, 0.74], [0.74, 1]];
  bands.forEach(([a, b], j) => {
    const m = quiet(new Mesh(new CircleGeometry(R, 32), new MeshStandardMaterial({ map: ringTex(a, b, j, n), transparent: true, alphaTest: 0.3, roughness: 0.5, metalness: 0.2, emissive: 0x222018 })), 'bjp-ring' + j);
    m.position.z = 0.02 + (n - j) * 0.012; sh.add(m); rings.push(m);
  });
  return { g, sh, rings, R };
}
// a point on the shield (room-local, for taps and the framing): its centre, or ring j's arrow tip
export const shieldAt = (g, out = { x: 0, y: 0, z: 0 }) => { out.x = g.position.x + 0.4; out.y = 1.3; out.z = g.position.z - 0.02; return out; };
