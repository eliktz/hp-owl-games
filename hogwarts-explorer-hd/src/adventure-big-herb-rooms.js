// "החממה של פרופסור ספראוט": the quest's own room `bkgreen`, registered in BUILDERS from here (rooms.js untouched; never
// on the map). A sunny glasshouse seen from inside: 9 m wide, 9 m deep, a low brick wall, green frames, a pitched glass
// roof, a tiled floor, the long potting bench under the north wall (the steps' cards stand over it), side benches with
// clay pots, hanging baskets. Behind the glass a painted sky-and-hills drum. Draws: shell 1, glass 1, sky 1, decor cards 1,
// the companion 1. The companion is our own little plant: a round smiling sprout in a striped pot on the bench's left end.
import { Group, Mesh, BoxGeometry, CylinderGeometry, PlaneGeometry, SphereGeometry, TorusGeometry, MeshStandardMaterial, MeshBasicMaterial, DoubleSide, BackSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BUILDERS, FLOOR_Y } from './rooms.js';
import { place, paint, quiet, tex, vmesh, quadSet } from './adventure-big-treasure-build.js';
import { vmat, B, C, S } from './adventure-big-passage-build.js';
import { atlas, CELL } from './adventure-big-herb-art.js';

export const LIVE = { room: null };
export const GH = { hw: 4.5, zN: -3, zS: 6, wall: 0.7, eave: 3.0, ridge: 4.3, bench: { z: -2.55, d: 0.8, top: 0.9, hw: 3.6 }, sprout: { x: -2.75, z: -2.4 }, spawn: { x: 0.6, z: 1.2 } };
const FRAME = 0x4a6a3e, BRICK = 0xb8735a, TILE = 0xc9b99c, TILE2 = 0xb8a68a, WOOD = 0x8a5a32, WOOD2 = 0x6a4224, CLAY = 0xc8683a, SOIL = 0x5a3a22;

function shell() {
  const P = [], G = GH, L = G.zS - G.zN, zc = (G.zS + G.zN) / 2;
  B(P, G.hw * 2 + 0.4, 0.12, L + 0.4, 0, -0.06, zc, TILE);
  for (let i = -4; i <= 4; i++) B(P, 0.05, 0.005, L, i, 0.003, zc, TILE2); for (let k = 0; k < 9; k++) B(P, G.hw * 2, 0.005, 0.05, 0, 0.003, G.zN + 0.5 + k, TILE2);
  for (const s of [-1, 1]) B(P, 0.24, G.wall, L, s * (G.hw + 0.1), G.wall / 2, zc, BRICK);
  for (const z of [G.zN - 0.1, G.zS + 0.1]) B(P, G.hw * 2 + 0.4, G.wall, 0.24, 0, G.wall / 2, z, BRICK);
  for (let x = -G.hw; x <= G.hw + 0.01; x += 1.5) for (const z of [G.zN, G.zS]) B(P, 0.1, G.eave - G.wall, 0.1, x, (G.eave + G.wall) / 2, z, FRAME);
  for (let z = G.zN; z <= G.zS + 0.01; z += 1.5) for (const s of [-1, 1]) B(P, 0.1, G.eave - G.wall, 0.1, s * G.hw, (G.eave + G.wall) / 2, z, FRAME);
  for (const s of [-1, 1]) { B(P, 0.12, 0.12, L, s * G.hw, G.eave, zc, FRAME); B(P, 0.08, 0.08, L, s * G.hw, 1.85, zc, FRAME); }
  for (const z of [G.zN, G.zS]) { B(P, G.hw * 2, 0.12, 0.12, 0, G.eave, z, FRAME); B(P, G.hw * 2, 0.08, 0.08, 0, 1.85, z, FRAME); }
  B(P, 0.14, 0.14, L, 0, G.ridge, zc, FRAME);
  const run = Math.hypot(G.hw, G.ridge - G.eave), a = Math.atan2(G.ridge - G.eave, G.hw);
  for (let z = G.zN; z <= G.zS + 0.01; z += 1.5) for (const s of [-1, 1]) B(P, run, 0.08, 0.08, s * G.hw / 2, (G.eave + G.ridge) / 2, z, FRAME, 0, 0, -s * a);
  // the potting bench (north) and two side benches with clay pots
  const b = G.bench; B(P, b.hw * 2, 0.08, b.d, 0, b.top - 0.04, b.z, WOOD); B(P, b.hw * 2, 0.06, b.d - 0.1, 0, 0.3, b.z, WOOD2);
  for (const x of [-b.hw + 0.1, -1.2, 1.2, b.hw - 0.1]) for (const dz of [-0.3, 0.3]) B(P, 0.09, b.top - 0.08, 0.09, x, (b.top - 0.08) / 2, b.z + dz, WOOD2);
  for (const s of [-1, 1]) { B(P, 0.7, 0.07, 4.4, s * (G.hw - 0.5), 0.8, 2.4, WOOD); for (const z of [0.4, 2.4, 4.4]) B(P, 0.6, 0.76, 0.08, s * (G.hw - 0.5), 0.38, z, WOOD2);
    for (let k = 0; k < 6; k++) { const z = 0.6 + k * 0.72, r = 0.13 + (k % 3) * 0.03; C(P, r, r * 0.75, r * 1.6, s * (G.hw - 0.5), 0.84 + r * 0.8, z, [CLAY, 0xb85a30, 0xd0784a][k % 3], 10); C(P, r * 0.9, r * 0.9, 0.02, s * (G.hw - 0.5), 0.85 + r * 1.6, z, SOIL, 10); } }
  // hanging baskets under the ridge, a sack and a barrel by the south door
  for (const [x, z] of [[-2.2, 1.0], [2.3, 2.6], [-1.6, 4.4]]) { P.push(paint(place(new SphereGeometry(0.3, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), x, 2.85, z), 0x9a7a4a)); B(P, 0.02, 0.9, 0.02, x, 3.3, z, 0x3a3a3a); }
  C(P, 0.32, 0.28, 0.75, 3.4, 0.375, 5.3, WOOD, 12); P.push(paint(place(new TorusGeometry(0.31, 0.025, 4, 14), 3.4, 0.55, 5.3, Math.PI / 2), 0x4a4a52)); S(P, 0.34, -3.5, 0.3, 5.3, 0xc8b07a, 1, 0.85, 0.8, 10);
  B(P, 1.3, 2.1, 0.08, 0, 1.05, G.zS + 0.02, WOOD2); B(P, 1.1, 1.9, 0.05, 0, 1.05, G.zS - 0.03, WOOD); S(P, 0.05, 0.4, 1.05, G.zS - 0.08, 0xd8a840, 1, 1, 1, 8);
  return vmesh(P, 'bkh-shell', vmat(0x1a1408));
}
function glass() {
  const G = GH, L = G.zS - G.zN, zc = (G.zS + G.zN) / 2, P = [], h = G.eave - G.wall, run = Math.hypot(G.hw, G.ridge - G.eave), a = Math.atan2(G.ridge - G.eave, G.hw);
  for (const s of [-1, 1]) P.push(place(new PlaneGeometry(L, h), s * G.hw, G.wall + h / 2, zc, 0, Math.PI / 2, 0));
  for (const z of [G.zN, G.zS]) P.push(place(new PlaneGeometry(G.hw * 2, h), 0, G.wall + h / 2, z));
  for (const s of [-1, 1]) { const g = new PlaneGeometry(run, L); g.rotateX(-Math.PI / 2); g.rotateZ(-s * a); g.translate(s * G.hw / 2, (G.eave + G.ridge) / 2, zc); P.push(g); }
  return quiet(new Mesh(mergeGeometries(P, false), new MeshStandardMaterial({ color: 0xcfeee6, transparent: true, opacity: 0.16, roughness: 0.1, side: DoubleSide, depthWrite: false, forceSinglePass: true })), 'bkh-glass');
}
function sky() {
  const t = tex(512, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fc6e6'); g.addColorStop(0.62, '#c4e2e6'); g.addColorStop(0.63, '#9ccc84'); g.addColorStop(1, '#7fb868'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#8cc078'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(i * 100 + 30, h * 0.64, 90, 26 + (i % 3) * 10, 0, Math.PI, 0); x.fill(); }
    x.fillStyle = 'rgba(232,240,236,.8)'; for (const [a, b, r] of [[70, 40, 22], [100, 46, 28], [300, 60, 20], [330, 54, 26], [450, 30, 18]]) { x.beginPath(); x.ellipse(a, b, r * 1.6, r * 0.6, 0, 0, 7); x.fill(); }
    x.fillStyle = '#5a9a4a'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(i * 60 + 20, h * 0.66, 14 + (i % 2) * 6, 0, 7); x.fill(); }
  });
  const m = quiet(new Mesh(new CylinderGeometry(16, 16, 14, 24, 1, true), new MeshBasicMaterial({ map: t, side: BackSide, fog: false })), 'bkh-sky'); m.position.y = 3.2; return m;
}
function decor() {
  const it = [], G = GH;
  for (const [x, z] of [[-2.2, 1.0], [2.3, 2.6], [-1.6, 4.4]]) it.push({ x, y: 2.45, z, w: 0.9, h: 0.9, yaw: 0.4, flat: false, cell: CELL.trail });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) it.push({ x: s * (G.hw - 0.5), y: 1.45, z: 0.96 + k * 1.44, w: 0.7, h: 0.8, yaw: Math.PI / 2, flat: false, cell: k % 2 ? CELL.fern : CELL.decor });
  for (const x of [-3.3, 3.2]) it.push({ x, y: 1.35, z: GH.bench.z - 0.1, w: 0.8, h: 0.9, yaw: 0, flat: false, cell: CELL.fern });
  const m = quadSet(it, atlas(), 8, 8, 'bkh-decor', { order: 1 }); m.material.forceSinglePass = true; return m;
}
// the companion: pot of four stripes, a round green body with eyes, cheeks and a smile, a little stem with two leaves
export function buildSprout() {
  const P = [], g = new Group(); g.name = 'bkh-sprout';
  for (let k = 0; k < 4; k++) C(P, 0.2 - k * 0.012, 0.188 - k * 0.012, 0.07, 0, 0.245 - k * 0.07, 0, k % 2 ? 0xf4ead0 : 0x4a7ae0, 14);
  C(P, 0.225, 0.225, 0.04, 0, 0.3, 0, 0x4a7ae0, 14); C(P, 0.19, 0.19, 0.02, 0, 0.315, 0, SOIL, 12);
  S(P, 0.2, 0, 0.47, 0, 0x7ccf5a, 1, 0.88, 0.95, 14);
  for (const d of [-0.07, 0.07]) { S(P, 0.028, d, 0.5, 0.17, 0x2a1a0a, 1, 1, 0.6, 8); S(P, 0.01, d + 0.008, 0.512, 0.19, 0xffffff, 1, 1, 0.6, 6); S(P, 0.036, d * 1.9, 0.44, 0.155, 0xf08a9a, 1, 0.7, 0.4, 8); }
  P.push(paint(place(new TorusGeometry(0.05, 0.012, 4, 10, Math.PI), 0, 0.455, 0.185, 0, 0, Math.PI), 0x2a1a0a));
  C(P, 0.014, 0.018, 0.2, 0, 0.72, 0, 0x3e8a32, 6);
  for (const s of [-1, 1]) S(P, 0.09, s * 0.085, 0.8, 0, 0x5ab04a, 1, 0.22, 0.5, 8);
  const m = vmesh(P, 'bkh-sprout-mesh', vmat(0x10180a)); g.add(m);
  g.position.set(GH.sprout.x, GH.bench.top, GH.sprout.z); return g;
}
BUILDERS.bkgreen = async () => {
  const g = new Group(), G = GH; g.name = 'bkh-room';
  g.add(shell(), glass(), sky(), decor()); const sp = buildSprout(); g.add(sp);
  const Q = []; C(Q, 0.24, 0.24, 0.05, 0, -0.025, 0, WOOD, 12); for (let k = 0; k < 3; k++) C(Q, 0.025, 0.03, 0.36, Math.cos(k * 2.1) * 0.17, -0.22, Math.sin(k * 2.1) * 0.17, WOOD2, 6);
  const stool = vmesh(Q, 'bkh-stool', vmat(0x1a1408)); stool.visible = false; sp.add(stool);   // (phones: the companion sits on a stool before the bench, in the lens)
  g.position.y = FLOOR_Y; LIVE.room = { g, sprout: sp, stool };
  const cols = [{ type: 'box', x: 0, z: G.bench.z, hw: G.bench.hw + 0.1, hd: G.bench.d / 2 + 0.05, angle: 0 }, { type: 'box', x: 0, z: G.zN - 0.2, hw: 6, hd: 0.3, angle: 0 }, { type: 'box', x: 0, z: G.zS + 0.2, hw: 6, hd: 0.3, angle: 0 }];
  for (const s of [-1, 1]) cols.push({ type: 'box', x: s * (G.hw + 0.2), z: 1.5, hw: 0.3, hd: 6, angle: 0 }, { type: 'box', x: s * (G.hw - 0.5), z: 2.4, hw: 0.4, hd: 2.3, angle: 0 });
  return { group: g, colliders: cols, portals: [], spawn: { x: G.spawn.x, z: G.spawn.z, y: FLOOR_Y, yaw: Math.PI }, update() {} };
};
