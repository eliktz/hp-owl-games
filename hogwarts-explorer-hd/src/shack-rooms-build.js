// The Shrieking Shack's two floors, code-built fallback rooms (kept until hm_shack_int has loaded, and forever if it fails):
// one merged vertex-colour mesh per floor, same frame as the model (x -4..4, z -3.5..3.5, ceiling 3.2), same keep-clear zones.
import { Mesh, BoxGeometry, CylinderGeometry, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial } from 'three';
import { place, paint, merge } from './adventure-b3-map-build.js';

export const F = { x0: -4, x1: 4, z0: -3.5, z1: 3.5, h: 3.2 };
const FLOOR = 0x7a6656, FLOOR_D = 0x5e4c40, WALL = 0x9a8c7a, PAPER = 0x8a8a74, BEAM = 0x5a4636, DARK = 0x3e322a, CLOTH = 0x7a3a3a, MOON = 0xb8ccff;
function room(P, E, doorS, winN) {
  const box = (w, h, d, x, y, z, c, rz = 0, ry = 0) => P.push(paint(place(new BoxGeometry(w, h, d), x, y, z, 0, ry, rz), c));
  for (let i = 0; i < 16; i++) box(0.48, 0.04, 7, F.x0 + 0.25 + i * 0.5, -0.02, 0, i % 3 ? FLOOR : FLOOR_D);      // floorboards
  box(8, 0.06, 7, 0, F.h + 0.03, 0, 0x6a5a4c);                                                                     // ceiling
  for (const x of [F.x0 - 0.05, F.x1 + 0.05]) box(0.1, F.h, 7, x, F.h / 2, 0, PAPER);
  box(8, F.h, 0.1, 0, F.h / 2, F.z0 - 0.05, WALL);
  if (doorS) { box(3.45, F.h, 0.1, -2.275, F.h / 2, F.z1 + 0.05, WALL); box(3.45, F.h, 0.1, 2.275, F.h / 2, F.z1 + 0.05, WALL); box(1.1, F.h - 2.1, 0.1, 0, 2.1 + (F.h - 2.1) / 2, F.z1 + 0.05, WALL); box(1.1, 2.1, 0.04, 0, 1.05, F.z1 + 0.4, 0x2a3044); }
  else box(8, F.h, 0.1, 0, F.h / 2, F.z1 + 0.05, WALL);
  for (const x of [-3, -1, 1, 3]) box(0.16, 0.16, 7, x, F.h - 0.1, 0, BEAM);                                     // ceiling beams
  for (const [x, z] of winN) { box(1.0, 1.1, 0.04, x, 1.6, z, 0x1e2232); for (let k = 0; k < 4; k++) box(1.1, 0.16, 0.05, x, 1.2 + k * 0.28, z + (z > 0 ? -0.04 : 0.04), BEAM); E.push(paint(place(new PlaneGeometry(0.95, 0.06), x, 1.33, z + (z > 0 ? -0.02 : 0.02), 0, z > 0 ? Math.PI : 0, 0), MOON)); }
}
export function fallbackGround(g) {
  const P = [], E = [];
  const box = (w, h, d, x, y, z, c, rz = 0, ry = 0) => P.push(paint(place(new BoxGeometry(w, h, d), x, y, z, 0, ry, rz), c));
  room(P, E, true, [[1.2, F.z0 + 0.02]]);
  for (let i = 0; i < 16; i++) box(1.1, 0.2 * (i + 1), 0.25, 3.45, 0.1 * (i + 1), 1.4 - i * 0.25, i % 2 ? BEAM : DARK);   // the crooked stairs (up towards -z)
  box(1.7, 1.3, 0.5, -1.2, 0.65, -3.15, 0x6a625a); box(0.8, 0.72, 0.1, -1.2, 0.36, -2.9, 0x1a1614);                    // the cold fireplace
  box(0.5, 1.3, 1.5, -3.7, 0.65, -0.8, 0x3a2a22); box(0.1, 0.1, 1.3, -3.42, 0.8, -0.8, 0xd8d0b8);                    // the broken piano
  P.push(paint(place(new CylinderGeometry(0.55, 0.55, 0.06, 14), -0.6, 0.75, 0.9, 0.06, 0, 0), BEAM)); box(0.08, 0.72, 0.08, -0.6, 0.36, 0.9, DARK);   // the cracked table
  box(0.45, 0.45, 0.45, 0.63, 0.25, 1.6, BEAM, 1.4); box(0.45, 0.06, 0.45, -1.6, 0.45, 1.5, BEAM);                   // the chairs
  box(1.2, 0.8, 1.1, 3.2, 0.4, 2.85, CLOTH); box(1.0, 0.03, 1.0, -1.45, 0.01, -0.9, 0x6a3a30);                       // armchair, rug
  box(1.0, 0.8, 1.0, -3.4, 0.4, -2.95, 0x6a5440, 0.1); box(0.2, 1.7, 0.2, -3.75, 0.85, 1.0, DARK);                   // crate, coat stand
  box(7, 0.18, 0.2, -0.55, 2.5, 0.4, BEAM); box(0.24, 2.6, 0.24, 2.75, 1.3, 0.4, BEAM);                              // the beam and its post
  finish(g, P, E, 'sk-ground-fallback');
}
export function fallbackUpper(g) {
  const P = [], E = [];
  const box = (w, h, d, x, y, z, c, rz = 0, ry = 0) => P.push(paint(place(new BoxGeometry(w, h, d), x, y, z, 0, ry, rz), c));
  room(P, E, false, []);
  box(1.1, 0.02, 2.5, 3.45, 0.005, -1.25, 0x14100e);                                                               // the stair hole
  for (const z of [-1.6, 0]) box(0.06, 0.9, 0.06, 2.88, 0.45, z, BEAM); box(0.06, 0.06, 1.7, 2.88, 0.9, -0.8, BEAM);
  box(1.6, 0.4, 2.1, -1.4, 0.5, -2.1, 0x8a7a6a); for (const [x, z] of [[-2.15, -3.1], [-0.65, -3.1], [-2.15, -1.1], [-0.65, -1.1]]) box(0.1, 2.4, 0.1, x, 1.2, z, BEAM);
  box(1.6, 0.06, 2.1, -1.4, 2.4, -2.1, CLOTH, 0.08);                                                                 // the dented four-poster
  box(0.08, 1.65, 0.5, -3.3, 0.83, 0.6, 0x9aa6b2); box(0.9, 0.5, 0.5, 0.9, 0.25, -2.9, 0x5a3a24);                    // mirror, trunk
  box(0.6, 1.9, 0.8, -4.3, 0.95, 2.4, 0x2a2420); box(0.06, 1.9, 0.8, -3.98, 0.95, 2.4, BEAM);                        // the closet (fallback: shut)
  box(1.6, 1.3, 0.04, 0, 1.65, F.z1 - 0.02, 0x2a3450); E.push(paint(place(new PlaneGeometry(1.4, 0.3), 0, 1.3, F.z1 - 0.04, 0, Math.PI, 0), 0xffc070));   // the window, Hogsmeade's lights
  finish(g, P, E, 'sk-upper-fallback');
}
function finish(g, P, E, name) {
  const m = new Mesh(merge(P), new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); m.name = name; m.raycast = () => {};
  g.add(m);
  if (E.length) { const e = new Mesh(merge(E), new MeshBasicMaterial({ vertexColors: true })); e.name = name + '-glow'; e.raycast = () => {}; g.add(e); }
}
