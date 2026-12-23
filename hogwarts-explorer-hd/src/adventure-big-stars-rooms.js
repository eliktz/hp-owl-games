// "לילה במגדל האסטרונומיה": the quest's own room `bsktower`, registered in BUILDERS from here (rooms.js untouched; never
// on the map). The flat top of a tower on a clear night: a stone floor, a low parapet all round (the steps' cards float
// over its north side), two warm lanterns on posts, a brass telescope on a tripod, and far round it a deep blue sky with
// soft hills below (one mesh). Stars, a big friendly moon and the lanterns' glow are cards (one mesh). The companion is
// our own little character: a smiling yellow star that hovers by the parapet. Draws: shell 1, decor 1, companion 1.
import { Group, TorusGeometry, ConeGeometry } from 'three';
import { BUILDERS, FLOOR_Y } from './rooms.js';
import { place, paint, vmesh, quadSet } from './adventure-big-treasure-build.js';
import { vmat, B, C, S } from './adventure-big-passage-build.js';
import { atlas, CELL } from './adventure-big-stars-art.js';

export const LIVE = { room: null };
export const CR = { hw: 4.5, zN: -3, zS: 6, wall: { z: -2.55, d: 0.5, top: 0.9 }, spawn: { x: 0.6, z: 1.2 } };
const STONE = 0x8f97b0, STONE2 = 0x7a829c, SLAB = 0x6f7892, SLAB2 = 0x5f6884, SKY = 0x1a2858, SKY2 = 0x121c44, HILL = 0x1e3348, HILL2 = 0x182a3e, BRASS = 0xc89a3a, IRON = 0x3a3a48, WARM = 0xffd070;

function shell() {
  const P = [], G = CR, L = G.zS - G.zN, zc = (G.zS + G.zN) / 2, w = G.wall;
  B(P, G.hw * 2 + 0.6, 0.12, L + 0.6, 0, -0.06, zc, SLAB);
  for (let i = -4; i <= 4; i++) B(P, 0.04, 0.005, L, i, 0.003, zc, SLAB2);
  for (let z = G.zN + 1; z < G.zS; z += 1.5) B(P, G.hw * 2, 0.005, 0.04, 0, 0.003, z, SLAB2);
  // the parapet: a low wall all round, battlements at its corners and along the sides (the north middle stays flat)
  B(P, G.hw * 2 + 0.6, w.top, w.d, 0, w.top / 2, w.z - 0.2, STONE); B(P, G.hw * 2 + 0.6, 0.06, w.d + 0.1, 0, w.top - 0.03, w.z - 0.2, STONE2);
  B(P, G.hw * 2 + 0.6, w.top, w.d, 0, w.top / 2, G.zS + 0.2, STONE);
  for (const s of [-1, 1]) { B(P, w.d, w.top, L + 0.6, s * (G.hw + 0.2), w.top / 2, zc, STONE); for (let z = G.zN + 0.6; z < G.zS; z += 1.2) B(P, w.d, 0.4, 0.6, s * (G.hw + 0.2), w.top + 0.2, z, STONE2); }
  for (const x of [-4.3, -3.4, 3.4, 4.3]) B(P, 0.6, 0.4, w.d, x, w.top + 0.2, w.z - 0.2, STONE2);
  for (let x = -3.9; x <= 3.9; x += 1.3) B(P, 0.6, 0.4, w.d, x, w.top + 0.2, G.zS + 0.2, STONE2);
  // two lanterns on iron posts at the ends of the north wall
  for (const s of [-1, 1]) { const x = s * 3.85, z = w.z + 0.25; C(P, 0.035, 0.045, 2.1, x, 1.05, z, IRON, 8); B(P, 0.26, 0.05, 0.26, x, 2.12, z, IRON); B(P, 0.2, 0.28, 0.2, x, 2.28, z, WARM); B(P, 0.28, 0.05, 0.28, x, 2.44, z, IRON); C(P, 0.01, 0.1, 0.12, x, 2.52, z, IRON, 6); }
  // the brass telescope on its tripod, looking up over the wall
  const tx = -2.95, tz = -1.55;
  for (const a of [0.4, 2.5, 4.6]) C(P, 0.022, 0.03, 1.2, tx + Math.cos(a) * 0.2, 0.56, tz + Math.sin(a) * 0.2, 0x5a4428, 6, Math.sin(a) * 0.33, 0, -Math.cos(a) * 0.33);
  C(P, 0.05, 0.05, 0.1, tx, 1.16, tz, IRON, 8); C(P, 0.075, 0.06, 0.95, tx, 1.38, tz - 0.12, BRASS, 12, -0.95, 0, 0); C(P, 0.085, 0.085, 0.08, tx, 1.64, tz - 0.48, 0xe0b850, 12, -0.95, 0, 0); C(P, 0.035, 0.04, 0.22, tx, 1.07, tz + 0.32, 0xe0b850, 8, -0.95, 0, 0);
  // the night all round: four far sky walls, a darker top, soft hills far below the wall
  for (const [x, z, sx, sz] of [[0, -11, 26, 0.3], [0, 14, 26, 0.3], [-13, 1.5, 0.3, 26], [13, 1.5, 0.3, 26]]) B(P, sx, 16, sz, x, 6, z, SKY);
  B(P, 26, 0.3, 26, 0, 14, 1.5, SKY2); B(P, 26, 0.3, 26, 0, -2.2, 1.5, HILL2);
  for (const [x, r, h] of [[-7, 4.2, 0.55], [-1.5, 5, 0.42], [4.5, 4.4, 0.6], [9.5, 3.8, 0.46]]) S(P, r, x, -2.2, -10.2, HILL, 1, h, 0.4, 14);
  for (const s of [-1, 1]) for (const [z, r, h] of [[-5, 4, 0.5], [1, 4.6, 0.4], [7, 4, 0.55]]) S(P, r, s * 12.3, -2.2, z, HILL, 0.4, h, 1, 12);
  return vmesh(P, 'bsk-shell', vmat(0x0c1020));
}
// the sky's cards: scattered stars on the north and side skies, the moon, the lanterns' glow
function decor() {
  const it = [], G = CR, rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 34; i++) { const s = 0.12 + rnd(i, 1) * 0.2; it.push({ x: -11 + rnd(i, 2) * 22, y: 1.6 + rnd(i, 3) * 9, z: -10.7, w: s, h: s, yaw: 0, flat: false, cell: CELL.spark }); }
  for (const sd of [-1, 1]) for (let i = 0; i < 12; i++) { const s = 0.14 + rnd(i, 5 + sd) * 0.2; it.push({ x: sd * 12.7, y: 1.4 + rnd(i, 7 + sd) * 9, z: -9 + rnd(i, 9 + sd) * 18, w: s, h: s, yaw: -sd * Math.PI / 2, flat: false, cell: CELL.spark }); }
  it.push({ x: -4.6, y: 5.6, z: -10.6, w: 2.4, h: 2.4, yaw: 0, flat: false, cell: CELL.moon });
  for (const s of [-1, 1]) it.push({ x: s * 3.85, y: 2.28, z: G.wall.z + 0.4, w: 0.9, h: 0.9, yaw: 0, flat: false, cell: CELL.glow });
  const m = quadSet(it, atlas(), 8, 8, 'bsk-decor', { order: 1, depthWrite: false }); m.material.forceSinglePass = true; return m;
}
// the companion: a chubby yellow star (a flat round body, five cone points), eyes, cheeks, a smile; origin at its middle
export function buildMate() {
  const P = [], g = new Group(), Y = 0xffd84a; g.name = 'bsk-mate';
  S(P, 0.14, 0, 0, 0, Y, 1, 1, 0.5, 14);
  for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 5; P.push(paint(place(new ConeGeometry(0.085, 0.2, 8), Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0, 0, 0, a - Math.PI / 2, 1, 1, 0.5), Y)); }
  for (const d of [-0.05, 0.05]) { S(P, 0.022, d, 0.02, 0.066, 0x2a1a0a, 1, 1, 0.5, 8); S(P, 0.008, d + 0.007, 0.03, 0.075, 0xffffff, 1, 1, 0.5, 6); S(P, 0.028, d * 1.8, -0.03, 0.058, 0xf08a7a, 1, 0.7, 0.4, 8); }
  P.push(paint(place(new TorusGeometry(0.036, 0.009, 4, 10, Math.PI), 0, -0.025, 0.07, 0, 0, Math.PI), 0x2a1a0a));
  g.add(vmesh(P, 'bsk-mate-mesh', vmat(0x3a2a08))); g.position.set(2.4, 1.5, -2.3); return g;
}
BUILDERS.bsktower = async () => {
  const g = new Group(), G = CR; g.name = 'bsk-room';
  const q = buildMate(); g.add(shell(), decor(), q);
  g.position.y = FLOOR_Y; LIVE.room = { g, mate: q };
  const cols = [{ type: 'box', x: 0, z: G.wall.z - 0.1, hw: 6, hd: G.wall.d / 2 + 0.15, angle: 0 }, { type: 'box', x: 0, z: G.zS + 0.2, hw: 6, hd: 0.3, angle: 0 }];
  for (const s of [-1, 1]) cols.push({ type: 'box', x: s * (G.hw + 0.2), z: 1.5, hw: 0.3, hd: 6, angle: 0 });
  return { group: g, colliders: cols, portals: [], spawn: { x: G.spawn.x, z: G.spawn.z, y: FLOOR_Y, yaw: Math.PI }, update() {} };
};
