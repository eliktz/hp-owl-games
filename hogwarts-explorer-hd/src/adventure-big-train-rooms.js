// "השרביט והרכבת": two quest-only rooms registered in BUILDERS from here (rooms.js untouched).
// `bhwand` the wand shop: narrow and dusty gold (x -3..3, z -6..4.5, 4.6 m high), long thin boxes on shelves to the ceiling on
// three walls, a counter across the room (z -2.6), a shop window and the door in the south wall. Harry starts at (0, 1.5).
// `bhcar` the train carriage: one open compartment (x -1.5..1.5, z -1.9..1.0) with two red benches, a little table and the
// window (a scrolling strip: WIN.band / WIN.boost), the corridor behind it (z 1.0..2.6, x -4..4) for the sweets trolley.
// The carriage sways gently; the window is the only thing that "moves". Draws: shop 2, carriage 3 (+ the window).
import { Group, Mesh, PlaneGeometry, MeshBasicMaterial, RepeatWrapping } from 'three';
import { BUILDERS, FLOOR_Y } from './rooms.js';
import { vmesh, quadSet } from './adventure-big-treasure-build.js';
import { box, cyl, ball, vcMat, solid } from './adventure-big-train-figs.js';
import { atlas, CELL, windowTex } from './adventure-big-train-art.js';

const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const BOXC = [0x5a3a24, 0x7a5030, 0x3a2a20, 0x8a6a3a, 0x4a3a2a, 0x6a2a24, 0x2a3a4a, 0x8a7a5a];
// ---- the wand shop ----
export const WAND = { stand: { x: 0, z: 0.6 }, counter: { z: -2.6, y: 1.02 }, maker: { x: 0, z: -3.7 }, door: { x: 0, y: 3.3, z: 4.2 },
  lamps: [[-2.0, 3.0, -5.5], [-1.0, 3.45, -5.5], [0, 3.75, -5.5], [1.0, 3.45, -5.5], [2.0, 3.0, -5.5]],
  stool: { x: -2.1, z: -1.2 }, lamp: { x: -1.55, z: -2.55 }, vase: { x: 1.6, z: -2.55 }, pile: { x: 2.1, z: -1.0 } };
function shelves(P, along, fixed, a0, a1, side) {
  for (let r = 0; r < 13; r++) {
    const y = 0.35 + r * 0.33; let a = a0, i = r * 97;
    box(P, along === 'z' ? 0.42 : a1 - a0, 0.03, along === 'z' ? a1 - a0 : 0.42, along === 'z' ? fixed : (a0 + a1) / 2, y - 0.02, along === 'z' ? (a0 + a1) / 2 : fixed, 0x4a3020);
    while (a < a1 - 0.2) { const w = 0.13 + rnd(i) * 0.1, h = 0.1 + rnd(i + 1) * 0.06; i += 3; if (rnd(i) < 0.08) { a += w; continue; }
      const c = BOXC[(i * 7) % 8], tilt = rnd(i + 5) < 0.1 ? 0.25 : 0;
      if (along === 'z') box(P, 0.38, h, w - 0.015, fixed + side * 0.02, y + h / 2, a + w / 2, c, 0, 0, tilt); else box(P, w - 0.015, h, 0.38, a + w / 2, y + h / 2, fixed + side * 0.02, c, 0, tilt);
      a += w; }
  }
}
export function buildWandShop() {
  const g = new Group(); g.name = 'bht-wand'; const P = [], cols = [];
  for (let k = 0; k < 12; k++) box(P, 0.5, 0.06, 10.6, -2.75 + k * 0.5, -0.03, -0.75, [0x7a5232, 0x6e4a2c, 0x845a36][k % 3]);   // floor boards
  box(P, 6.2, 0.2, 10.6, 0, 4.7, -0.75, 0x4a3020); for (let k = 0; k < 5; k++) box(P, 0.2, 0.25, 10.6, -2.4 + k * 1.2, 4.5, -0.75, 0x3a2416);   // ceiling + beams
  for (const s of [-1, 1]) { box(P, 0.2, 4.8, 10.6, s * 3.1, 2.4, -0.75, 0xa07a40); shelves(P, 'z', s * 2.78, -5.6, 3.4, -s); }
  box(P, 6.2, 4.8, 0.2, 0, 2.4, -6.1, 0xa07a40); shelves(P, 'x', -5.78, -2.6, 2.6, 1);
  box(P, 6.2, 4.8, 0.2, 0, 2.4, 4.6, 0x9a7038);   // the south wall: the door and the window
  box(P, 1.3, 2.5, 0.12, 0, 1.25, 4.46, 0x3a2416); box(P, 1.5, 0.14, 0.16, 0, 2.55, 4.44, 0xc8a040);
  box(P, 1.6, 1.5, 0.08, -1.9, 1.6, 4.46, 0xf4e4b0); for (const dx of [-0.4, 0.4]) box(P, 0.05, 1.5, 0.12, -1.9 + dx, 1.6, 4.44, 0x3a2416);
  box(P, 4.4, 1.0, 0.7, 0, 0.5, WAND.counter.z, 0x5a3420); box(P, 4.6, 0.06, 0.85, 0, 1.0, WAND.counter.z, 0x7a4a2a);   // the counter
  box(P, 1.0, 0.04, 0.4, -0.6, 1.04, -2.5, 0x2a6a3a);   // a green cloth on it
  cyl(P, 0.05, 0.05, 0.1, 1.0, 1.08, -2.7, 0x2a2a3a, 6); for (let k = 0; k < 6; k++) box(P, 0.5, 0.07, 0.14, 1.0 + (k % 2) * 0.05, 1.08 + k * 0.07, -2.4, BOXC[k], 0.2 * (k % 3 - 1));   // a little stack
  for (const [x, y, z] of WAND.lamps) box(P, 0.08, 0.3, 0.08, x, y + 0.35, z, 0x2a2018);
  cols.push({ type: 'box', x: 0, z: WAND.counter.z, hw: 2.4, hd: 0.5, angle: 0 });
  for (const s of [-1, 1]) cols.push({ type: 'box', x: s * 3.0, z: 0, hw: 0.4, hd: 7, angle: 0 });
  cols.push({ type: 'box', x: 0, z: -6.1, hw: 4, hd: 0.3, angle: 0 }, { type: 'box', x: 0, z: 4.6, hw: 4, hd: 0.3, angle: 0 });
  g.add(solid(vmesh(P, 'bht-wand-shop', vcMat())));
  g.add(quadSet([{ x: 0, y: 4.0, z: 4.45, w: 1.3, h: 1.3, yaw: Math.PI, flat: false, cell: CELL.wand }], atlas(), 8, 8, 'bht-wand-signs'));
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
  box(P, 8.2, 0.12, 4.6, 0, 2.62, 0.35, 0xe8dcc0);   // ceiling
  box(P, 3.4, 2.7, 0.12, 0, 1.35, -1.98, PANEL);   // the window wall (the window strip sits in front of it)
  box(P, 2.5, 0.12, 0.16, 0, CAR.win.y - CAR.win.h / 2 - 0.06, -1.9, 0xc8a040); box(P, 2.5, 0.12, 0.16, 0, CAR.win.y + CAR.win.h / 2 + 0.06, -1.9, 0xc8a040);
  for (const s of [-1, 1]) {
    box(P, 0.12, 2.7, 3.0, s * 1.56, 1.35, -0.5, PANEL);   // compartment side walls
    box(P, 0.55, 0.45, 2.7, s * 1.2, 0.23, -0.5, 0x5a2a20); box(P, 0.55, 0.14, 2.7, s * 1.2, 0.5, -0.5, RED); box(P, 0.14, 0.75, 2.7, s * 1.42, 0.9, -0.5, RED);   // a bench
    for (let k = 0; k < 3; k++) box(P, 0.02, 0.6, 0.04, s * 1.35, 0.9, -1.5 + k * 0.9, 0x7a1418);   // buttoned seams
    box(P, 0.5, 0.04, 2.6, s * 1.22, 2.1, -0.5, 0xc8a040); for (let k = 0; k < 4; k++) box(P, 0.02, 0.04, 2.6, s * (1.02 + k * 0.13), 2.1, -0.5, 0xc8a040);   // luggage rack
    box(P, 2.4, 2.7, 0.12, s * 2.7, 1.35, 1.0, PANEL);   // the corridor-side partition (the door gap stays open)
    box(P, 0.1, 2.7, 1.6, s * 4.05, 1.35, 1.8, PANEL);
  }
  box(P, 0.9, 0.06, 0.5, 0, CAR.table.y, CAR.table.z, WOOD); cyl(P, 0.04, 0.05, 0.7, 0, 0.36, -1.6, WOOD, 6);
  box(P, 8.2, 2.7, 0.12, 0, 1.35, 2.62, PANEL); for (let k = 0; k < 4; k++) box(P, 1.2, 0.8, 0.06, -3 + k * 2, 1.6, 2.56, 0x9ab8d0);   // corridor windows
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
