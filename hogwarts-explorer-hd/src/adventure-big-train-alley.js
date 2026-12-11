// "השרביט והרכבת": the shopping street `bhalley` (a quest-only room, registered in BUILDERS from here; rooms.js untouched).
// A cobbled lane 8 x 32 m (x -4..4, z -16..16; Harry starts at the south end looking north), crooked shop fronts on both
// sides, each with a big hanging picture sign that faces down the street, bunting, two lamp posts, the street's name on a
// banner, and at the north end the wizards' bank: a white front with columns and a brass counter window (a hand-bell and
// a coin tray, no figure). Draws: the merged fronts (1), the cobbles (1), the sign cards (1).
import { Group, Mesh, PlaneGeometry, MeshStandardMaterial, RepeatWrapping, ConeGeometry } from 'three';
import { BUILDERS, FLOOR_Y } from './rooms.js';
import { place, paint, vmesh, quadSet, tex } from './adventure-big-treasure-build.js';
import { box, cyl, ball, vcMat, solid } from './adventure-big-train-figs.js';
import { atlas, CELL, SHOPS } from './adventure-big-train-art.js';

// the shops' places: side -1 = west (x -4), +1 = east; z = the door's middle
export const SLOT = { cauldron: [-1, -10], books: [1, -10], robes: [-1, -3.5], owls: [1, -3.5], quills: [-1, 3], brooms: [1, 3], sweets: [1, 9.5] };
export const LVSHOPS = { 1: ['cauldron', 'books', 'robes', 'owls', 'brooms'], 2: ['cauldron', 'books', 'robes', 'owls', 'brooms', 'sweets'], 3: SHOPS.slice() };
export const FX = 4.3;   // a front's face is at |x| = FX - 0.3
export const doorAt = (k) => { const [s, z] = SLOT[k]; return { x: s * (FX - 0.45), y: 1.15, z, side: s }; };
export const walkIn = (k) => { const [s, z] = SLOT[k]; return { x: s * (FX - 1.3), z }; };
export const BANK = { x: 0, z: -14.6, counterY: 1.05, stand: { x: 0, z: -12.6 } };
export const SPAWN = { x: 0, z: 11.8, yaw: Math.PI };
const FRONT = [0x7a3a5a, 0x2e6a6a, 0xc0902a, 0x8a3a2a, 0x3a6a3a, 0x5a4a8a, 0xa85a2a, 0x4a5a7a];
const ROOF = 0x3e4458, DOOR = 0x3a2416, GOLD = 0xc8a040, GLASS = 0xf0dca0, CREAM = 0xe8dcc0;

function front(P, side, z, w, h, col, i, open) {
  const x = side * FX, tilt = ((i * 37) % 5 - 2) * 0.012, face = side * (FX - 0.3);
  box(P, 0.6, h, w, x, h / 2, z, col, 0, tilt);
  box(P, 0.9, h * 0.38, w + 0.2, x - side * 0.25, h * 0.82, z, col, 0, tilt * 1.6);   // the upper storey leans out
  for (let k = 0; k < 2; k++) box(P, 0.05, 0.8, 0.7, x - side * 0.72, h * 0.8, z + (k - 0.5) * 2.2, GLASS);   // upper windows
  P.push(paint(place(new ConeGeometry(w * 0.62, 1.8 + (i % 3) * 0.5, 4), x - side * 0.1, h + 0.8 + (i % 3) * 0.25, z, 0, Math.PI / 4, side * 0.08, 0.9, 1, 1.25), ROOF));
  box(P, 0.5, 1.4, 0.5, x + side * 0.4, h + 1.4, z + w * 0.3, 0x6a4a3a);
  if (!open) { box(P, 0.1, 2.0, 1.4, face - side * 0.05, 1.0, z, 0x5a4a3a); box(P, 0.08, 1.2, 1.8, face - side * 0.05, 1.5, z + 1.9, 0x4a4a52); return; }
  box(P, 0.12, 2.3, 1.2, face - side * 0.02, 1.15, z, DOOR);   // the door
  box(P, 0.16, 0.14, 1.5, face - side * 0.05, 2.36, z, GOLD); for (const d of [-1, 1]) box(P, 0.16, 2.3, 0.12, face - side * 0.05, 1.15, z + d * 0.66, GOLD);
  ball(P, 0.05, face - side * 0.1, 1.15, z + 0.4, GOLD, 1, 1, 1, 5);
  box(P, 0.1, 1.5, 1.9, face - side * 0.04, 1.55, z + 1.9, GLASS); box(P, 0.14, 0.1, 2.1, face - side * 0.07, 0.75, z + 1.9, col);   // the shop window
  box(P, 0.14, 0.14, 2.1, face - side * 0.07, 2.35, z + 1.9, col);
  for (let k = 0; k < 3; k++) box(P, 0.25, 0.25 + (k % 2) * 0.2, 0.3, face - side * 0.18, 0.95 + (k % 2) * 0.1, z + 1.3 + k * 0.6, FRONT[(i + k + 3) % 8]);   // things in the window
  box(P, 1.3, 0.08, 0.08, side * (FX - 0.95), 3.55, z, 0x2a2a2a); cyl(P, 0.01, 0.01, 0.5, side * (FX - 1.45), 3.3, z, 0x2a2a2a, 3);   // the sign's bracket
}
function bank(P) {
  const z = -16.2;
  box(P, 9, 8.5, 0.8, 0, 4.25, z, 0xeeeae2); box(P, 9.4, 0.6, 1.4, 0, 8.6, z + 0.2, 0xdcd6cc);
  P.push(paint(place(new ConeGeometry(5.4, 1.6, 3), 0, 9.6, z + 0.2, 0, 0, 0, 1, 1, 0.25), 0xdcd6cc));
  for (let k = 0; k < 6; k++) { const x = -3.75 + k * 1.5; if (Math.abs(x) < 1) continue; cyl(P, 0.24, 0.27, 6.6, x, 3.6, z + 0.75, 0xf4f0e8, 10); box(P, 0.66, 0.2, 0.66, x, 6.95, z + 0.75, 0xdcd6cc); box(P, 0.66, 0.2, 0.66, x, 0.3, z + 0.75, 0xdcd6cc); }
  for (let s = 0; s < 3; s++) box(P, 8.6, 0.12, 0.5, 0, 0.06 + s * 0.12, z + 1.5 - s * 0.3, 0xd8d2c8);
  box(P, 2.2, 2.4, 0.2, 0, 2.2, z + 0.45, 0x2a1e18);   // the window opening (dark)
  box(P, 2.6, 0.16, 0.9, 0, BANK.counterY, z + 0.9, 0xc89a40); box(P, 2.4, 1.0, 0.2, 0, 0.5, z + 1.25, 0x8a6a30);   // the brass counter
  for (let k = 0; k < 5; k++) cyl(P, 0.025, 0.025, 1.3, -0.8 + k * 0.4, 2.3, z + 0.6, 0xd8b050, 4);   // the grille
  cyl(P, 0.05, 0.1, 0.12, 0.85, BANK.counterY + 0.14, z + 1.0, 0xe0b840, 10); ball(P, 0.03, 0.85, BANK.counterY + 0.23, z + 1.0, 0xe0b840, 1, 1, 1, 5);   // the hand-bell
  cyl(P, 0.2, 0.18, 0.04, -0.7, BANK.counterY + 0.1, z + 1.0, 0x8a6a30, 12); for (let k = 0; k < 4; k++) cyl(P, 0.05, 0.05, 0.02, -0.75 + (k % 2) * 0.1, BANK.counterY + 0.13 + k * 0.01, z + 0.95 + (k >> 1) * 0.08, 0xf0c840, 8);
}
function cobbles() {
  const t = tex(256, 256, (x) => { x.fillStyle = '#6a625a'; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const o = r % 2 ? 16 : 0; x.fillStyle = ['#a09482', '#948a7a', '#ab9e88', '#8e8474'][(r * 3 + c * 5) % 4]; x.beginPath(); x.roundRect(c * 32 + o + 2, r * 32 + 2, 28, 28, 9); x.fill(); } });
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(4, 16);
  const m = new Mesh(new PlaneGeometry(8.4, 33), new MeshStandardMaterial({ map: t, roughness: 0.95 })); m.rotation.x = -Math.PI / 2; m.name = 'bht-cobbles'; m.raycast = () => {}; return m;
}
export function buildAlley(lv = 1) {
  const g = new Group(); g.name = 'bht-alley'; const P = [], cols = [];
  const on = LVSHOPS[lv] || LVSHOPS[1];
  const used = SHOPS.map((k, i) => { const [s, z] = SLOT[k]; front(P, s, z, 5.8, 4.6 + ((i * 53) % 4) * 0.45, FRONT[i], i, on.includes(k)); return s + ':' + z; });
  [[-1, 9.5], [-1, 15], [1, 15]].forEach(([s, z], j) => { if (!used.includes(s + ':' + z)) front(P, s, z, s === -1 && z === 9.5 ? 5.8 : 4.5, 5 + j * 0.4, FRONT[(j + 5) % 8], 9 + j, false); });
  bank(P);
  box(P, 9, 6, 0.6, 0, 3, 16.6, 0x8a7a6a);
  for (const s of [-1, 1]) { cyl(P, 0.06, 0.09, 3.4, s * 2.9, 1.7, 7, 0x2a2a2a, 6); box(P, 0.3, 0.4, 0.3, s * 2.9, 3.55, 7, 0xffe090); }   // lamp posts
  for (const zb of [-6.5, 0.5, 6.5]) for (let k = 0; k < 9; k++) P.push(paint(place(new ConeGeometry(0.2, 0.42, 3), -3.4 + k * 0.85, 4.6 - Math.sin(k / 8 * Math.PI) * 0.5, zb, Math.PI, 0, 0, 1, 1, 0.2), [0xd84a4a, 0xf0c040, 0x4a8ae0, 0x4ab060][k % 4]));   // bunting
  g.add(solid(vmesh(P, 'bht-alley-fronts', vcMat())));
  g.add(cobbles());
  const cards = [];
  for (const k of SHOPS) if (on.includes(k)) { const [s, z] = SLOT[k]; cards.push({ x: s * (FX - 1.45), y: 2.45, z, w: 1.25, h: 1.25, yaw: 0, flat: false, cell: CELL.sign(k) }); }
  cards.push({ x: 0, y: 4.9, z: 10.5, w: 3.6, h: 1.8, yaw: 0, flat: false, cell: CELL.alley });
  cards.push({ x: 0, y: 7.7, z: -14.9, w: 4.2, h: 2.1, yaw: 0, flat: false, cell: CELL.bank });   // (big, on the band above the columns)
  const q = quadSet(cards, atlas(), 8, 8, 'bht-alley-signs', { order: 1 }); g.add(q);
  for (const s of [-1, 1]) cols.push({ type: 'box', x: s * FX, z: 0, hw: 0.35, hd: 17, angle: 0 });
  cols.push({ type: 'box', x: 0, z: -16, hw: 5, hd: 0.5, angle: 0 }, { type: 'box', x: 0, z: 16.6, hw: 5, hd: 0.4, angle: 0 });
  cols.push({ type: 'box', x: 0, z: -15.3, hw: 1.4, hd: 0.5, angle: 0 });   // the counter
  return { g, cols };
}
BUILDERS.bhalley = () => {
  const { g, cols } = buildAlley(LIVE.lv()); g.position.y = FLOOR_Y;
  return { group: g, colliders: cols, portals: [], spawn: { x: SPAWN.x, z: SPAWN.z, y: FLOOR_Y, yaw: SPAWN.yaw }, update() {} };
};
// the running quest's level (set by the router), so a room is built for it
export const LIVE = { lv: () => 1 };
