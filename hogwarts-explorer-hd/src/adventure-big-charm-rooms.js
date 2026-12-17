// "שיעור הלחשים": the quest's own room `blclass`, registered in BUILDERS from here (rooms.js untouched; never on the
// map). A bright Charms classroom seen from inside: 9 m wide, 9 m deep, warm stone walls, a plank floor, a beamed ceiling,
// a big blackboard on the north wall with the teacher's long desk under it (the steps' cards float over the desk), rows
// of pupils' desks behind, tall windows and blue banners on the side walls (cards). Draws: shell 1, decor cards 1, the
// companion 1. The companion is our own little character: a smiling cream quill feather that hovers beside the desk.
import { Group, TorusGeometry } from 'three';
import { BUILDERS, FLOOR_Y } from './rooms.js';
import { place, paint, vmesh, quadSet } from './adventure-big-treasure-build.js';
import { vmat, B, C, S } from './adventure-big-passage-build.js';
import { atlas, CELL } from './adventure-big-charm-art.js';

export const LIVE = { room: null };
export const CR = { hw: 4.5, zN: -3, zS: 6, h: 4.2, desk: { z: -2.55, d: 0.8, top: 0.9, hw: 3.4 }, spawn: { x: 0.6, z: 1.2 } };
const STONE = 0xb9ab93, STONE2 = 0xa89a82, PLANK = 0x9a7a52, PLANK2 = 0x86683f, WOOD = 0x7a5230, WOOD2 = 0x5a3b25, SLATE = 0x2e4a3a, GOLD = 0xd8b040;

function shell() {
  const P = [], G = CR, L = G.zS - G.zN, zc = (G.zS + G.zN) / 2;
  B(P, G.hw * 2 + 0.4, 0.12, L + 0.4, 0, -0.06, zc, PLANK);
  for (let i = -4; i <= 4; i++) B(P, 0.04, 0.005, L, i + 0.5, 0.003, zc, PLANK2);
  for (const s of [-1, 1]) { B(P, 0.3, G.h, L, s * (G.hw + 0.15), G.h / 2, zc, STONE); B(P, 0.05, 0.9, L, s * (G.hw - 0.02), 0.45, zc, STONE2); }
  for (const z of [G.zN - 0.15, G.zS + 0.15]) B(P, G.hw * 2 + 0.6, G.h, 0.3, 0, G.h / 2, z, STONE);
  B(P, G.hw * 2 + 0.6, 0.2, L + 0.6, 0, G.h + 0.1, zc, 0x8a7a62);
  for (let z = G.zN + 1; z < G.zS; z += 2) B(P, G.hw * 2, 0.22, 0.22, 0, G.h - 0.11, z, WOOD2);
  // the blackboard behind the desk: a calm dark backdrop for the cards
  B(P, 6.6, 2.5, 0.06, 0, 2.25, G.zN + 0.04, WOOD); B(P, 6.3, 2.2, 0.04, 0, 2.25, G.zN + 0.08, SLATE); B(P, 6.4, 0.06, 0.14, 0, 1.1, G.zN + 0.12, WOOD2);
  // the teacher's desk (north) with a little pile of books and an inkwell at its ends
  const d = G.desk; B(P, d.hw * 2, 0.08, d.d, 0, d.top - 0.04, d.z, WOOD); B(P, d.hw * 2 - 0.2, d.top - 0.12, 0.06, 0, (d.top - 0.12) / 2, d.z + d.d / 2 - 0.06, WOOD2);
  for (const x of [-d.hw + 0.1, d.hw - 0.1]) for (const dz of [-0.3, 0.3]) B(P, 0.1, d.top - 0.08, 0.1, x, (d.top - 0.08) / 2, d.z + dz, WOOD2);
  for (let k = 0; k < 3; k++) B(P, 0.34 - k * 0.03, 0.07, 0.26, -d.hw + 0.35, d.top + 0.035 + k * 0.07, d.z - 0.1, [0x8a3a3a, 0x3a5a8a, 0x4a7a4a][k], 0, k * 0.2);
  C(P, 0.06, 0.07, 0.09, d.hw - 0.3, d.top + 0.045, d.z - 0.12, 0x2a2a3a, 10);
  // pupils' desks and benches in three rows
  for (let r = 0; r < 3; r++) for (const x of [-2.3, 2.3]) { const z = 1.6 + r * 1.5; B(P, 3.2, 0.07, 0.55, x, 0.78, z, WOOD); B(P, 3.0, 0.7, 0.05, x, 0.38, z - 0.2, WOOD2); B(P, 3.0, 0.06, 0.3, x, 0.45, z + 0.55, WOOD2); for (const dx of [-1.4, 1.4]) B(P, 0.07, 0.42, 0.26, x + dx, 0.21, z + 0.55, WOOD2); }
  // a door in the south wall, candle brackets
  B(P, 1.3, 2.2, 0.08, 0, 1.1, G.zS - 0.02, WOOD2); B(P, 1.1, 2.0, 0.05, 0, 1.05, G.zS - 0.07, WOOD); S(P, 0.05, 0.4, 1.05, G.zS - 0.12, GOLD, 1, 1, 1, 8);
  for (const s of [-1, 1]) for (const z of [-1.2, 4.6]) { B(P, 0.16, 0.05, 0.16, s * (G.hw - 0.12), 2.3, z, 0x3a3a42); C(P, 0.035, 0.035, 0.2, s * (G.hw - 0.12), 2.42, z, 0xf4ead0, 8); }
  return vmesh(P, 'blc-shell', vmat(0x1a1408));
}
function decor() {
  const it = [], G = CR;
  for (const s of [-1, 1]) { for (const z of [0.2, 3.2]) it.push({ x: s * (G.hw - 0.03), y: 2.3, z, w: 1.5, h: 2.2, yaw: -s * Math.PI / 2, flat: false, cell: CELL.window }); it.push({ x: s * (G.hw - 0.03), y: 2.5, z: 1.7, w: 0.8, h: 1.3, yaw: -s * Math.PI / 2, flat: false, cell: CELL.banner }); }
  for (const x of [-3.9, 3.9]) it.push({ x, y: 2.6, z: G.zN + 0.05, w: 0.8, h: 1.3, yaw: 0, flat: false, cell: CELL.banner });
  const m = quadSet(it, atlas(), 8, 8, 'blc-decor', { order: 1 }); m.material.forceSinglePass = true; return m;
}
// the companion: a tall flat cream body with a blue tip, eyes, cheeks, a smile and a short shaft; origin at its middle
export function buildQuill() {
  const P = [], g = new Group(); g.name = 'blc-quill';
  S(P, 0.2, 0, 0, 0, 0xfdf6e0, 0.7, 1.5, 0.3, 14); S(P, 0.15, 0, 0.2, 0, 0x7ab0f0, 0.74, 0.8, 0.34, 12);
  C(P, 0.012, 0.016, 0.22, 0, -0.38, 0, 0x8a6a3a, 6);
  for (const d of [-0.055, 0.055]) { S(P, 0.024, d, -0.02, 0.058, 0x2a1a0a, 1, 1, 0.5, 8); S(P, 0.009, d + 0.007, -0.01, 0.068, 0xffffff, 1, 1, 0.5, 6); S(P, 0.03, d * 1.75, -0.075, 0.05, 0xf08a9a, 1, 0.7, 0.4, 8); }
  P.push(paint(place(new TorusGeometry(0.04, 0.01, 4, 10, Math.PI), 0, -0.07, 0.06, 0, 0, Math.PI), 0x2a1a0a));
  g.add(vmesh(P, 'blc-quill-mesh', vmat(0x18140a))); g.position.set(2.4, 1.5, -2.3); return g;
}
BUILDERS.blclass = async () => {
  const g = new Group(), G = CR; g.name = 'blc-room';
  const q = buildQuill(); g.add(shell(), decor(), q);
  g.position.y = FLOOR_Y; LIVE.room = { g, quill: q };
  const cols = [{ type: 'box', x: 0, z: G.desk.z, hw: G.desk.hw + 0.1, hd: G.desk.d / 2 + 0.05, angle: 0 }, { type: 'box', x: 0, z: G.zN - 0.2, hw: 6, hd: 0.3, angle: 0 }, { type: 'box', x: 0, z: G.zS + 0.2, hw: 6, hd: 0.3, angle: 0 }];
  for (const s of [-1, 1]) cols.push({ type: 'box', x: s * (G.hw + 0.2), z: 1.5, hw: 0.3, hd: 6, angle: 0 });
  return { group: g, colliders: cols, portals: [], spawn: { x: G.spawn.x, z: G.spawn.z, y: FLOOR_Y, yaw: Math.PI }, update() {} };
};
