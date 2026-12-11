// "השרביט והרכבת": two quest-only rooms registered in BUILDERS from here (rooms.js untouched).
// `bhwand` the wand shop: narrow and cosy (4.5 x 7 m, 3.4 m high), boxes floor to ceiling on three walls, a counter with the
// wand-maker beside its left end, the door and a window in the south wall (a skin the camera can look through from outside).
// `bhcar` the train carriage: one open compartment (x -1.5..1.5, z -1.9..1.0) with two red benches, a little table and the
// window (a scrolling strip: WIN.band / WIN.boost), the corridor behind it (z 1.0..2.6, x -4..4) for the sweets trolley.
// The carriage sways gently; the window is the only thing that "moves". Draws: shop 2, carriage 3 (+ the window).
import { Group, Mesh, PlaneGeometry, MeshBasicMaterial, RepeatWrapping } from 'three';
import { BUILDERS, FLOOR_Y } from './rooms.js';
import { vmesh, place, paint } from './adventure-big-treasure-build.js';
import { box, cyl, ball, vcMat, solid } from './adventure-big-train-figs.js';
import { windowTex } from './adventure-big-train-art.js';

const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const BOXC = [0x5a3a24, 0x7a5030, 0x3a2a20, 0x8a6a3a, 0x4a3a2a, 0x6a2a24, 0x2a3a4a, 0x8a7a5a];
// ---- the wand shop: narrow and cosy, x -2.25..2.25, z -4.6..2.5, 3.4 m high. The south wall (door + window) and the ceiling
// are single-sided skins: the camera may stand outside them and still look in (a doll's house), so the room stays narrow ----
export const WAND = { stand: { x: 0, z: -1.0 }, counter: { z: -3.25, y: 1.0, x: 0.4, w: 2.8 }, maker: { x: -1.5, z: -3.1 }, door: { x: 0, y: 2.75, z: 2.4 },
  lamps: [[-1.5, 2.3, -4.3], [-0.75, 2.75, -4.3], [0, 2.95, -4.3], [0.75, 2.75, -4.3], [1.5, 2.3, -4.3]],
  stool: { x: -1.35, z: -1.7 }, lamp: { x: 0.4, y: 2.62, z: -2.3 }, vase: { x: 1.5, z: -1.8 }, pile: { x: 1.65, z: -0.4 } };   // (the camera stands inside the south wall: nothing seen from behind)
function shelves(P, along, fixed, a0, a1, side, rows = 9) {
  for (let r = 0; r < rows; r++) {
    const y = 0.3 + r * 0.33; let a = a0, i = r * 97 + Math.round(fixed * 13);
    box(P, along === 'z' ? 0.42 : a1 - a0, 0.03, along === 'z' ? a1 - a0 : 0.42, along === 'z' ? fixed : (a0 + a1) / 2, y - 0.02, along === 'z' ? (a0 + a1) / 2 : fixed, 0x3e2616);
    while (a < a1 - 0.2) { const w = 0.12 + rnd(i) * 0.08, h = 0.09 + rnd(i + 1) * 0.06; i += 3; if (rnd(i) < 0.06) { a += w; continue; }
      const c = BOXC[(i * 7) % 8], tilt = rnd(i + 5) < 0.1 ? 0.22 : 0;
      if (along === 'z') box(P, 0.36, h, w - 0.015, fixed + side * 0.02, y + h / 2, a + w / 2, c, 0, 0, tilt); else box(P, w - 0.015, h, 0.36, a + w / 2, y + h / 2, fixed + side * 0.02, c, 0, tilt);
      a += w; }
  }
  for (const a of [a0, a1]) box(P, along === 'z' ? 0.44 : 0.06, 3.1, along === 'z' ? 0.06 : 0.44, along === 'z' ? fixed : a, 1.55, along === 'z' ? a : fixed, 0x3a2214);   // the cases' uprights
}
const skinFace = (P, w, h, x, y, z, ry, col, rx = 0) => P.push(paint(place(new PlaneGeometry(w, h), x, y, z, rx, ry, 0), col));
export function buildWandShop() {
  const g = new Group(); g.name = 'bht-wand'; const P = [], S = [], cols = [];
  for (let k = 0; k < 9; k++) box(P, 0.5, 0.06, 7.1, -2.0 + k * 0.5, -0.03, -1.05, [0x5a3a22, 0x50341e, 0x623f25][k % 3]);   // floor boards
  for (const s of [-1, 1]) { box(P, 0.16, 3.4, 7.1, s * 2.33, 1.7, -1.05, 0x6a4a2e); shelves(P, 'z', s * 1.98, -4.35, 1.3, -s); box(P, 0.05, 1.2, 1.0, s * 2.24, 1.6, 1.95, 0x8a6a40); }
  box(P, 4.8, 3.4, 0.16, 0, 1.7, -4.68, 0x6a4a2e); shelves(P, 'x', -4.38, -1.75, 1.75, 1);
  box(P, WAND.counter.w, 0.94, 0.6, WAND.counter.x, 0.47, WAND.counter.z, 0x4a2a18); box(P, WAND.counter.w + 0.12, 0.06, 0.72, WAND.counter.x, 0.97, WAND.counter.z, 0x6e4426);   // the counter
  box(P, WAND.counter.w - 0.2, 0.08, 0.02, WAND.counter.x, 0.75, WAND.counter.z + 0.31, 0xb88a3a);   // a brass rail on its front
  for (const z of [-3.4, -1.2, 1.0]) box(P, 4.5, 0.16, 0.18, 0, 3.3, z, 0x2a180c);   // ceiling beams
  // the skins (single-sided): the ceiling, the south wall with its door, the window full of street light, a gold frame
  skinFace(S, 4.7, 7.2, 0, 3.4, -1.05, 0, 0x3a2414, Math.PI / 2);
  skinFace(S, 4.7, 3.4, 0, 1.7, 2.5, Math.PI, 0x6a4a2e);
  skinFace(S, 1.2, 2.3, 0, 1.15, 2.47, Math.PI, 0x3a2012); skinFace(S, 1.4, 0.14, 0, 2.36, 2.46, Math.PI, 0xc8a040);
  skinFace(S, 1.3, 1.3, -1.45, 1.55, 2.47, Math.PI, 0xfff2c8); skinFace(S, 0.06, 1.3, -1.45, 1.55, 2.46, Math.PI, 0x3a2012); skinFace(S, 1.3, 0.06, -1.45, 1.55, 2.46, Math.PI, 0x3a2012);
  cols.push({ type: 'box', x: WAND.counter.x, z: WAND.counter.z, hw: WAND.counter.w / 2 + 0.05, hd: 0.36, angle: 0 });
  for (const s of [-1, 1]) cols.push({ type: 'box', x: s * 2.05, z: 0, hw: 0.3, hd: 6, angle: 0 });
  cols.push({ type: 'box', x: 0, z: -4.5, hw: 3, hd: 0.3, angle: 0 }, { type: 'box', x: 0, z: 2.6, hw: 3, hd: 0.2, angle: 0 });
  g.add(solid(vmesh(P, 'bht-wand-shop', vcMat())));
  g.add(solid(vmesh(S, 'bht-wand-skin', vcMat())));   // (one-sided, yet it stops the camera arm: the camera stays in the room)
  return { g, cols };
}
BUILDERS.bhwand = () => { const { g, cols } = buildWandShop(); g.position.y = FLOOR_Y; return { group: g, colliders: cols, portals: [], spawn: { x: WAND.stand.x, z: WAND.stand.z, y: FLOOR_Y, yaw: Math.PI }, update() {} }; };

// ---- the carriage ----
export const CAR = { stand: { x: 0, z: 0.25 }, win: { y: 1.55, z: -1.86, w: 2.3, h: 1.15 }, lantern: [0, 2.3, -1.55], table: { y: 0.72, z: -1.55 },
  kids: [[-1.05, -1.15, Math.PI / 2], [-1.05, -0.2, Math.PI / 2], [1.05, -0.7, -Math.PI / 2]], cart: { z: 1.8 } };
export const WIN = { band: 0, boost: 0, tex: null };
export function buildCarriage() {
  const g = new Group(); g.name = 'bht-car'; const P = [], cols = [], RED = 0x9a1e24, WOOD = 0x7a4a2a, PANEL = 0x8a5a32;
  box(P, 8.2, 0.1, 4.6, 0, -0.05, 0.35, 0x5a3a3a); box(P, 3.0, 0.02, 2.9, 0, 0.01, -0.45, 0x8a2a2a);   // floor + the compartment's rug
  box(P, 8.2, 0.12, 4.6, 0, 3.16, 0.35, 0xe8dcc0);   // ceiling (high: a phone's camera arm stays under it)
  box(P, 3.4, 3.1, 0.12, 0, 1.55, -1.98, PANEL);   // the window wall (the window strip sits in front of it)
  box(P, 2.5, 0.12, 0.16, 0, CAR.win.y - CAR.win.h / 2 - 0.06, -1.9, 0xc8a040); box(P, 2.5, 0.12, 0.16, 0, CAR.win.y + CAR.win.h / 2 + 0.06, -1.9, 0xc8a040);
  for (const s of [-1, 1]) {
    box(P, 0.12, 3.1, 3.0, s * 1.56, 1.55, -0.5, PANEL);   // compartment side walls
    box(P, 0.55, 0.45, 2.7, s * 1.2, 0.23, -0.5, 0x5a2a20); box(P, 0.55, 0.14, 2.7, s * 1.2, 0.5, -0.5, RED); box(P, 0.14, 0.75, 2.7, s * 1.42, 0.9, -0.5, RED);   // a bench
    for (let k = 0; k < 3; k++) box(P, 0.02, 0.6, 0.04, s * 1.35, 0.9, -1.5 + k * 0.9, 0x7a1418);   // buttoned seams
    box(P, 0.5, 0.04, 2.6, s * 1.22, 2.1, -0.5, 0xc8a040); for (let k = 0; k < 4; k++) box(P, 0.02, 0.04, 2.6, s * (1.02 + k * 0.13), 2.1, -0.5, 0xc8a040);   // luggage rack
    box(P, 2.4, 3.1, 0.12, s * 2.7, 1.55, 1.0, PANEL);   // the corridor-side partition (the door gap stays open)
    box(P, 0.1, 3.1, 1.6, s * 4.05, 1.55, 1.8, PANEL);
  }
  box(P, 0.9, 0.06, 0.5, 0, CAR.table.y, CAR.table.z, WOOD); cyl(P, 0.04, 0.05, 0.7, 0, 0.36, -1.6, WOOD, 6);
  box(P, 8.2, 3.1, 0.12, 0, 1.55, 2.62, PANEL); for (let k = 0; k < 4; k++) box(P, 1.2, 0.8, 0.06, -3 + k * 2, 1.6, 2.56, 0x9ab8d0);   // corridor windows
  box(P, 8.2, 0.08, 0.06, 0, 1.0, 2.55, 0xc8a040);
  ball(P, 0.09, -0.15, 0.81, -1.5, 0xfff0c0, 1, 0.4, 1, 6);
  cols.push({ type: 'box', x: 0, z: -2.05, hw: 2, hd: 0.2, angle: 0 }, { type: 'box', x: 0, z: 2.75, hw: 5, hd: 0.2, angle: 0 });
  for (const s of [-1, 1]) cols.push({ type: 'box', x: s * 1.2, z: -0.5, hw: 0.42, hd: 1.5, angle: 0 }, { type: 'box', x: s * 4.2, z: 1.8, hw: 0.2, hd: 1, angle: 0 }, { type: 'box', x: s * 2.7, z: 1.0, hw: 1.2, hd: 0.1, angle: 0 });
  cols.push({ type: 'box', x: 0, z: -1.55, hw: 0.5, hd: 0.3, angle: 0 });
  g.add(solid(vmesh(P, 'bht-car-shell', vcMat())));
  if (!WIN.tex) { WIN.tex = windowTex(); WIN.tex.wrapS = RepeatWrapping; WIN.tex.userData.keep = true; }
  WIN.tex.repeat.set(0.5, 1 / 6);
  const w = new Mesh(new PlaneGeometry(CAR.win.w, CAR.win.h), new MeshBasicMaterial({ map: WIN.tex })); w.position.set(0, CAR.win.y, CAR.win.z); w.name = 'bht-window'; w.raycast = () => {}; g.add(w);
  return { g, cols, w };
}
BUILDERS.bhcar = () => {
  const { g, cols } = buildCarriage(); g.position.y = FLOOR_Y; let band = -1, off = 0;
  return { group: g, colliders: cols, portals: [], spawn: { x: CAR.stand.x, z: CAR.stand.z, y: FLOOR_Y, yaw: Math.PI }, update(dt, t) {
    off += dt * (0.05 + WIN.boost * 0.6); if (WIN.boost > 0) WIN.boost = Math.max(0, WIN.boost - dt);
    WIN.tex.offset.x = off % 1; if (band !== WIN.band) { band = WIN.band; WIN.tex.offset.y = 1 - (band + 1) / 6; }
    g.rotation.z = Math.sin(t * 1.3) * 0.004; g.position.y = FLOOR_Y + Math.abs(Math.sin(t * 5.2)) * 0.008;
  } };
};
