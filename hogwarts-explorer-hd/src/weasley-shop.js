// Fred and George's shop inside ('b3weasley'; briefs/2026-11-29-weasleys-decisions.md), through the shop framework
// (hogsmeade-shop.js). Room frame x -3.5..3.5, z -3.0..3.0, ceiling 5.0, the street door at x -1.8 in the wall z -3.0.
// The code-built room (one merged vertex-colour mesh + one glow mesh) is the permanent fallback and stays until
// hm_weasley_int_01.glb has loaded. The game adds: six floating products bobbing over the clear circle (one instanced mesh),
// a gentle sparkle fountain under the ceiling (the shared particle pool, a few soft sparks a second, never a flash), the twins
// and the shop panel (weasley-twins.js), the room label. Debug: __game.hogsmeade.shop() (+ wz: {...}).
import { Mesh, InstancedMesh, BoxGeometry, CylinderGeometry, SphereGeometry, MeshStandardMaterial, MeshBasicMaterial, Object3D, Color } from 'three';
import { place, paint, merge } from './adventure-b3-map-build.js';
import { registerShop, fx } from './hogsmeade-shop.js';
import { signStar } from './hogsmeade-signs.js';
import { WZ } from './weasley-words.js';
import { attachTwins, tickTwins, twinTaps, twinState } from './weasley-twins.js';
import { attachUx, tickUx, uxState } from './weasley-ux.js';   // (hotfix) the two clear buttons + head labels

export const WZ_ROOM = 'b3weasley';
export const F = { x0: -3.5, x1: 3.5, z0: -3.0, z1: 3.0, h: 5.0 };
const DOOR = { x: -1.8, w: 1.2, h: 2.2 };
const WIN = { x0: 0.2, x1: 2.8, y0: 0.9, y1: 2.6 };
export const CLEAR = { x: -0.6, z: 0.6, r: 0.9 }, BASKET = { x: -2.6, z: 1.8 }, COUNTER = { x: 1.9, z: 0.8, r: 0.78 };
const ORANGE = 0xe0782a, MAGENTA = 0xb8306e, PURPLE = 0x5a2a8a, OAK = 0x6a4228, OAK_D = 0x4a2e1a, YEL = 0xe0b830, BRASS = 0xc8a04e, CREAM = 0xe0d0a8;
const GOODS = [0xd8402a, 0x2a7ad8, 0xe0b830, 0x3aa84a, 0xd84a9a, 0x8a4ad8, 0xe07a2a, 0x2ab8b0];
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const box = (P, w, h, d, x, y, z, c, ry = 0) => P.push(paint(place(new BoxGeometry(w, h, d), x, y, z, 0, ry, 0), c));
const cyl = (P, r0, r1, h, x, y, z, c, seg = 12) => P.push(paint(place(new CylinderGeometry(r0, r1, h, seg), x, y, z), c));

// ---------------- the code-built room (fallback) ----------------
function shelves(P, R, alongZ, c, a0, a1) {
  const L = a1 - a0, m = (a0 + a1) / 2;
  const at = (u, y, w, h, d, col) => (alongZ ? box(P, d, h, w, c, y, u, col) : box(P, w, h, d, u, y, c, col));
  at(m, 2.5, L, F.h, 0.06, OAK_D);   // the back board
  for (const y of [0.9, 1.5, 2.1, 2.7, 3.3, 3.9, 4.5]) at(m, y - 0.02, L, 0.04, 0.25, OAK);
  at(m, 0.45, L, 0.9, 0.25, PURPLE);
  for (const y of [0.9, 1.5, 2.1, 2.7, 3.3, 3.9, 4.5]) for (let u = a0 + 0.15; u < a1 - 0.12; u += 0.24 + R() * 0.12) {
    const s = 0.12 + R() * 0.12, col = GOODS[(R() * GOODS.length) | 0];
    if (R() < 0.7) at(u, y + s / 2, s, s * (0.8 + R() * 0.6), 0.16, col);
    else { const o = alongZ ? [c, y + s / 2, u] : [u, y + s / 2, c]; P.push(paint(place(new CylinderGeometry(s * 0.35, s * 0.35, s, 6), ...o), col)); }
  }
}
function fallback(g) {
  const P = [], E = [], R = rnd(29);
  // the floor: magenta and orange diamonds (squares turned 45 degrees in a grid)
  for (let i = 0; i < 10; i++) for (let j = 0; j < 9; j++) box(P, 0.5, 0.04, 0.5, F.x0 + 0.35 + i * 0.7, -0.02, F.z0 + 0.35 + j * 0.7, (i + j) % 2 ? MAGENTA : ORANGE, Math.PI / 4);
  box(P, 7, 0.02, 6, 0, -0.05, 0, 0x7a3a2a);
  // walls: purple to 1.0 m, orange above; the door wall with the door and the window
  const wall = (x0, x1, y0, y1, z) => { if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return; const lo = Math.min(y1, 1); if (lo > y0) box(P, x1 - x0, lo - y0, 0.1, (x0 + x1) / 2, (y0 + lo) / 2, z, PURPLE); const hi = Math.max(y0, 1); if (y1 > hi) box(P, x1 - x0, y1 - hi, 0.1, (x0 + x1) / 2, (hi + y1) / 2, z, ORANGE); };
  const z0 = F.z0 - 0.05, dx0 = DOOR.x - DOOR.w / 2, dx1 = DOOR.x + DOOR.w / 2;
  wall(F.x0, dx0, 0, F.h, z0); wall(dx0, dx1, DOOR.h, F.h, z0); wall(dx1, WIN.x0, 0, F.h, z0); wall(WIN.x0, WIN.x1, 0, WIN.y0, z0); wall(WIN.x0, WIN.x1, WIN.y1, F.h, z0); wall(WIN.x1, F.x1, 0, F.h, z0);
  for (const x of [F.x0 - 0.05, F.x1 + 0.05]) { box(P, 0.1, 1, 6, x, 0.5, 0, PURPLE); box(P, 0.1, F.h - 1, 6, x, 1 + (F.h - 1) / 2, 0, ORANGE); }
  box(P, 7, 1, 0.1, 0, 0.5, F.z1 + 0.05, PURPLE); box(P, 7, F.h - 1, 0.1, 0, 1 + (F.h - 1) / 2, F.z1 + 0.05, ORANGE);
  box(P, 7, 0.06, 6, 0, F.h + 0.03, 0, 0xc8784a);
  box(P, DOOR.w, DOOR.h, 0.06, DOOR.x, DOOR.h / 2, F.z0, PURPLE); box(P, 0.08, 0.08, 0.06, DOOR.x + 0.45, 1.0, F.z0 + 0.06, BRASS);
  for (const x of [WIN.x0, (WIN.x0 + WIN.x1) / 2, WIN.x1]) box(P, 0.08, WIN.y1 - WIN.y0, 0.12, x, (WIN.y0 + WIN.y1) / 2, F.z0, MAGENTA);
  box(P, WIN.x1 - WIN.x0, 0.06, 0.3, (WIN.x0 + WIN.x1) / 2, WIN.y0 - 0.03, F.z0 + 0.15, OAK);
  E.push(paint(place(new BoxGeometry(WIN.x1 - WIN.x0, WIN.y1 - WIN.y0, 0.02), (WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, F.z0 - 0.03), 0xf0c890));
  // floor-to-ceiling shelves on three walls
  shelves(P, R, true, F.x0 + 0.13, F.z0, 2.75); shelves(P, R, false, F.z1 - 0.13, F.x0, F.x1); shelves(P, R, true, F.x1 - 0.13, -0.5, 2.75);
  // the round counter (C-shaped: a full drum here) with a brass till, the rolling ladder, the basket
  cyl(P, COUNTER.r, COUNTER.r, 1.0, COUNTER.x, 0.5, COUNTER.z, PURPLE, 20); cyl(P, COUNTER.r + 0.04, COUNTER.r + 0.04, 0.05, COUNTER.x, 1.025, COUNTER.z, OAK, 20);
  box(P, 0.26, 0.27, 0.2, 2.29, 1.19, 0.37, BRASS);
  for (const x of [-0.56, -0.14]) box(P, 0.05, 3.5, 0.05, x, 1.75, 2.3, OAK_D, 0);
  for (let k = 0; k < 10; k++) box(P, 0.46, 0.04, 0.05, -0.35, 0.3 + k * 0.33, 2.3, OAK);
  cyl(P, 0.35, 0.3, 0.28, BASKET.x, 0.14, BASKET.z, 0xb08850, 14); cyl(P, 0.3, 0.3, 0.02, BASKET.x, 0.27, BASKET.z, 0x6a4a2a, 14);
  // a spiral of hanging lanterns (glow) and bunting
  for (let k = 0; k < 7; k++) { const a = k * 0.9, r = 0.4 + k * 0.28, x = Math.cos(a) * r + 0.3, z = Math.sin(a) * r + 0.4, y = 3.4 + k * 0.18; E.push(paint(place(new SphereGeometry(0.16, 10, 7), x, y, z, 0, 0, 0, 1, 1.25, 1), [0xffb060, 0xff8ac0, 0xffd070][k % 3])); box(P, 0.01, F.h - y, 0.01, x, (F.h + y) / 2, z, OAK_D); }
  for (let i = 0; i < 14; i++) P.push(paint(place(new CylinderGeometry(0.11, 0.001, 0.2, 3), F.x0 + 0.3 + i * 0.5, F.h - 0.5 - Math.sin(Math.PI * i / 13) * 0.3, -1.2, 0, 0.5, 0), GOODS[i % GOODS.length]));
  const m = new Mesh(merge(P), new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })); m.name = 'wz-room'; m.raycast = () => {};
  const e = new Mesh(merge(E), new MeshBasicMaterial({ vertexColors: true })); e.name = 'wz-glow'; e.raycast = () => {};
  g.add(m, e);
}

// ---------------- the floating products + the sparkle fountain ----------------
const _o = new Object3D(), _c = new Color();
function attachFloat(R) {
  const geo = merge([paint(new BoxGeometry(0.24, 0.24, 0.24), 0xffffff), paint(place(new BoxGeometry(0.26, 0.05, 0.26), 0, 0, 0), 0xf0e0a0), paint(place(new BoxGeometry(0.05, 0.26, 0.26), 0, 0, 0), 0xf0e0a0)]);
  const im = new InstancedMesh(geo, new MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), 6); im.name = 'wz-float'; im.frustumCulled = false; im.raycast = () => {};
  for (let i = 0; i < 6; i++) im.setColorAt(i, _c.setHex([0xd84a9a, 0xe07a2a, 0x8a4ad8, 0x2ab8b0, 0xe0b830, 0x3aa84a][i]));
  R.g.add(im); R.wzf = { im, spark: 0, sparks: 0 };
}
function tickFloat(R, dt, busy) {
  const Q = R.wzf; if (!Q) return; const T = R.T;
  for (let i = 0; i < 6; i++) { const a = T * 0.35 + i * Math.PI / 3, r = 0.55 + 0.15 * Math.sin(T * 0.5 + i);
    _o.position.set(CLEAR.x + Math.cos(a) * r, 1.5 + i * 0.16 + Math.sin(T * 1.3 + i * 1.1) * 0.12, CLEAR.z + Math.sin(a) * r); _o.rotation.set(Math.sin(T + i) * 0.3, T * 0.6 + i, 0); _o.scale.setScalar(i % 2 ? 1 : 0.8); _o.updateMatrix(); Q.im.setMatrixAt(i, _o.matrix); }
  Q.im.instanceMatrix.needsUpdate = true;
  if (busy) return;
  Q.spark += dt; const y0 = R.g.position.y;
  while (Q.spark > 0.22) { Q.spark -= 0.22; Q.sparks++; const a = Math.random() * 6.28, v = 0.3 + Math.random() * 0.4;
    fx('emit', 0.3, y0 + 4.5, 0.6, Math.cos(a) * v, 0.5 + Math.random() * 0.4, Math.sin(a) * v, 1.6, 0.12, GOODS[(Math.random() * GOODS.length) | 0], -0.5); }
}

const decoStars = (x, r) => { for (const [sx, sy, sr, col] of [[60, 50, 26, '#d4b42e'], [110, 112, 16, '#a8306a'], [r.w - 60, 50, 26, '#d4b42e'], [r.w - 110, 112, 16, '#a8306a']]) signStar(x, r.x + sx, r.y + sy, sr, col); };
registerShop({
  id: WZ_ROOM, key: 'weasley', model: 'hm_weasley_int', node: 'Weasley_Interior', frame: F, door: DOOR,
  light: { amb: 0.95, ambC: 0xfff0dc, hemi: 0.85, sky: 0xfff0f4, ground: 0xa06a7a, fogC: 0xf6dcd0, fogD: 0.004, bg: 0xf0d0c0 },
  cols: [{ type: 'box', x: F.x0 + 0.13, z: -0.12, hw: 0.14, hd: 2.88 }, { type: 'box', x: 0, z: F.z1 - 0.13, hw: 3.5, hd: 0.14 }, { type: 'box', x: F.x1 - 0.13, z: 1.12, hw: 0.14, hd: 1.63 },
    { type: 'circle', x: COUNTER.x, z: COUNTER.z, r: 0.8 }, { type: 'box', x: 2.45, z: 1.95, hw: 0.8, hd: 0.8 }, { type: 'box', x: -0.35, z: 2.28, hw: 0.26, hd: 0.47 }, { type: 'circle', x: BASKET.x, z: BASKET.z, r: 0.35 },
    { type: 'circle', x: 1.9, z: 1.9, r: 0.4 }, { type: 'circle', x: 2.7, z: 0.9, r: 0.4 }],
  cam: { yaw: -2.35, pitch: 0.3, dist: 3.1 },
  camPhone: { yaw: -2.2, pitch: 0.42, dist: 3.4 },
  spawn: { x: -1.2, z: -0.7, yaw: 1.05 },   // (art, 29 Nov) a step into the room, facing the twins: the lens has room behind him (and the exit door is armed at once)   // (art, 29 Nov) on a phone from higher up: both twins and the counter over Harry's head
  codeBuilt: ['wz-room', 'wz-glow'],
  // (art, 29 Nov) no white hot spot on the floor: the diamond floor (and the paint) stay matte under the room's lights
  onModel: (R) => R.model.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && /^MAT_Weasley_(Floor|Paint)/.test(m.name || '') && m.roughness !== undefined && !m.userData.wzMatte) { m.userData.wzMatte = true; m.roughness = Math.max(m.roughness, 0.9); m.metalness = 0; m.needsUpdate = true; } }),
  fallback,
  signs: [{ text: WZ.shop, w: 2.2, h: 0.5, x: F.x1 - 0.04, y: 2.5, z: -1.75, ry: -Math.PI / 2, base: '#a8306a', dark: '#7a1e4c', deco: decoStars, px: 84, pad: 230 }],
  attach: (R) => { attachFloat(R); attachTwins(R); attachUx(R); },
  tick: (R, dt, busy) => { tickFloat(R, dt, busy); tickTwins(R, dt, busy); tickUx(R); },
  taps: (R) => twinTaps(R),
  state: (R) => ({ wz: { float: R.wzf ? R.wzf.im.count : 0, sparks: R.wzf ? R.wzf.sparks : 0, ...twinState(R), ...uxState() } }),
});
