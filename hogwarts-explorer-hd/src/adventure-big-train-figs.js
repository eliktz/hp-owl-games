// "השרביט והרכבת": the figures and movable props, each ONE merged vertex-colour mesh: Harry's luggage trolley (Hedwig's
// cage on top with quest C's owl inside, the trunk below), the trunk alone (it floats into the train), the wand-maker (a
// kind old man, white hair and beard, a long coat), the sweets trolley (a bell, no figure), the compartment's friends
// (quest B2's light kid figure, sitting), and the static mesh helpers shared by the room builders.
import { BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, TorusGeometry, MeshStandardMaterial, DoubleSide } from 'three';
import { place, paint, vmesh } from './adventure-big-treasure-build.js';
import { owlParts } from './adventure-big-owl-build.js';
import { buildKid } from './adventure-b2-car-build.js';

export const vcMat = (o = {}) => new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...o });
export const box = (P, w, h, d, x, y, z, col, ry = 0, rz = 0, rx = 0) => P.push(paint(place(new BoxGeometry(w, h, d), x, y, z, rx, ry, rz), col));
export const cyl = (P, r1, r2, h, x, y, z, col, seg = 8, rx = 0, ry = 0, rz = 0) => P.push(paint(place(new CylinderGeometry(r1, r2, h, seg), x, y, z, rx, ry, rz), col));
export const ball = (P, r, x, y, z, col, sx = 1, sy = 1, sz = 1, seg = 8) => P.push(paint(place(new SphereGeometry(r, seg, Math.max(3, seg * 0.6 | 0)), x, y, z, 0, 0, 0, sx, sy, sz), col));
const IRON = 0x3a3638, WOOD = 0x6a4428, GOLD = 0xd8a830, BRASS = 0xc89a40;

// the cage (0.5 m) with Hedwig inside, origin at its floor
function cageParts(P, x, y, z) {
  cyl(P, 0.24, 0.24, 0.04, x, y + 0.02, z, BRASS, 12);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; cyl(P, 0.008, 0.008, 0.5, x + Math.cos(a) * 0.23, y + 0.27, z + Math.sin(a) * 0.23, BRASS, 3); }
  P.push(paint(place(new SphereGeometry(0.24, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2), x, y + 0.5, z, 0, 0, 0, 1, 0.5, 1), BRASS));
  P.push(paint(place(new TorusGeometry(0.06, 0.012, 3, 8), x, y + 0.66, z), BRASS));
  for (const g of owlParts()) P.push(place(g, x, y + 0.05, z, 0, 0, 0, 0.75));
}
// Harry's trolley: facing +z (the push handle at -z), ~1.2 m long; the trunk + the things he bought sit on it
export function buildTrolley(withTrunk = true, name = 'bht-trolley') {
  const P = [];
  box(P, 0.62, 0.05, 1.05, 0, 0.38, 0, IRON); box(P, 0.62, 0.05, 0.05, 0, 0.12, 0.5, IRON);
  for (const sx of [-1, 1]) { box(P, 0.04, 0.34, 0.04, sx * 0.29, 0.22, 0.5, IRON); box(P, 0.04, 0.9, 0.04, sx * 0.29, 0.8, -0.5, IRON, 0, 0, -0.15 * 0); cyl(P, 0.09, 0.09, 0.05, sx * 0.29, 0.09, 0.42, 0x1a1a1a, 10, 0, 0, Math.PI / 2); cyl(P, 0.09, 0.09, 0.05, sx * 0.29, 0.09, -0.42, 0x1a1a1a, 10, 0, 0, Math.PI / 2); }
  cyl(P, 0.03, 0.03, 0.66, 0, 1.24, -0.5, 0x8a2a2a, 6, 0, 0, Math.PI / 2);
  if (withTrunk) trunkParts(P, 0, 0.41, 0.02);
  cageParts(P, 0, withTrunk ? 0.89 : 0.41, 0.1);
  return vmesh(P, name, vcMat());
}
export function trunkParts(P, x, y, z) {
  box(P, 0.56, 0.46, 0.9, x, y + 0.23, z, 0x7a2a1e); box(P, 0.58, 0.06, 0.92, x, y + 0.44, z, 0x5a1e14);
  for (const dz of [-0.3, 0.3]) box(P, 0.6, 0.48, 0.05, x, y + 0.24, z + dz, GOLD);
  box(P, 0.12, 0.1, 0.03, x, y + 0.36, z + 0.46, GOLD);
}
export function buildTrunk(name = 'bht-trunk') { const P = []; trunkParts(P, 0, 0, 0); return vmesh(P, name, vcMat()); }
// a cage alone (the carriage's luggage rack)
export function buildCage(name = 'bht-cage') { const P = []; cageParts(P, 0, 0, 0); return vmesh(P, name, vcMat()); }

// the wand-maker: ~1.6 m, facing +z, origin at the feet (< 700 triangles)
export function buildMaker(name = 'bht-maker') {
  const P = [], COAT = 0x4a3a5a, SKIN = 0xf0d0b0, HAIR = 0xf4f4f0;
  cyl(P, 0.2, 0.34, 1.05, 0, 0.53, 0, COAT, 10);
  cyl(P, 0.21, 0.21, 0.04, 0, 0.62, 0, 0x8a6a2a, 10);
  box(P, 0.08, 0.5, 0.02, 0, 0.8, 0.2, 0xd8c8a0);
  for (const sx of [-1, 1]) { cyl(P, 0.06, 0.08, 0.55, sx * 0.25, 0.9, 0.05, COAT, 6, 0.3, 0, sx * 0.25); ball(P, 0.06, sx * 0.31, 0.66, 0.18, SKIN, 1, 1, 1, 6); }
  ball(P, 0.17, 0, 1.3, 0, SKIN, 1, 1.08, 1, 10);
  P.push(paint(place(new SphereGeometry(0.19, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), 0, 1.33, -0.02), HAIR));
  for (const sx of [-1, 1]) ball(P, 0.09, sx * 0.15, 1.3, -0.03, HAIR, 1, 1.3, 1, 6);
  P.push(paint(place(new ConeGeometry(0.12, 0.3, 8), 0, 1.08, 0.12, Math.PI, 0, 0), HAIR));   // the beard
  ball(P, 0.035, 0, 1.28, 0.17, 0xe0a890, 1, 1, 1, 5);
  for (const sx of [-1, 1]) { ball(P, 0.022, sx * 0.06, 1.34, 0.155, 0x3a5a8a, 1, 1, 1, 5); P.push(paint(place(new TorusGeometry(0.035, 0.007, 3, 8), sx * 0.06, 1.34, 0.165), GOLD)); box(P, 0.07, 0.015, 0.01, sx * 0.06, 1.4, 0.16, HAIR); }
  P.push(paint(place(new TorusGeometry(0.04, 0.01, 3, 6, Math.PI), 0, 1.22, 0.16, 0, 0, Math.PI), 0xa05050));
  return vmesh(P, name, vcMat());
}
// the sweets trolley: a cart with trays of sweets and a little bell, facing +x (it rolls along the corridor)
export function buildSweetCart(name = 'bht-cart') {
  const P = [];
  box(P, 1.0, 0.06, 0.55, 0, 0.3, 0, 0x8a5a30); box(P, 1.0, 0.06, 0.55, 0, 0.75, 0, 0x8a5a30);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(P, 0.025, 0.025, 0.95, sx * 0.47, 0.5, sz * 0.25, BRASS, 5);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(P, 0.06, 0.06, 0.04, sx * 0.42, 0.06, sz * 0.24, 0x1a1a1a, 8, Math.PI / 2);
  const C = [0xd84a6a, 0x5a3a1a, 0x4ab0e0, 0xf0c040, 0x8ad060, 0xe07a2a];
  for (let i = 0; i < 12; i++) box(P, 0.12, 0.08, 0.12, -0.38 + (i % 6) * 0.15, i < 6 ? 0.82 : 0.37, i < 6 ? -0.1 : 0.1, C[i % 6]);
  cyl(P, 0.03, 0.06, 0.07, 0.4, 0.82, 0.18, GOLD, 8); ball(P, 0.015, 0.4, 0.87, 0.18, GOLD, 1, 1, 1, 4);
  return vmesh(P, name, vcMat());
}
// a friend in the compartment: the kid figure, seated (the robe sinks into the bench), facing +z
export function buildFriend(hair, scarf) { const k = buildKid(hair, false, scarf); k.scale.setScalar(0.92); return k; }
export const FRIENDS = [[0xc85a20, 0x8a1a1a], [0x6a3e1e, 0x1a3a6a], [0xe8d070, 0xb08a1a]];
export const DS = DoubleSide;
// a room's walls: the camera arm's ray must hit them (quiet() switched raycasting off)
export const solid = (m) => { delete m.raycast; return m; };
