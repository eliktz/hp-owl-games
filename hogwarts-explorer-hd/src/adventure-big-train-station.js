// "השרביט והרכבת": the station `bhplat` (a quest-only room registered in BUILDERS from here; rooms.js untouched).
// 44 x 18 m (x -22..22, z -9..9). A brick wall along z = 0 splits it: the plain side (z > 0, a grey-blue hall under an iron and
// glass roof; the numbered pillars stand against the wall, built per level by pillars()) and the hidden platform (z < 0)
// where the scarlet train waits on its track (z -6.6, doors facing +z at z -5.15, the engine at the west end).
// Draws: bricks (1, one canvas texture), the merged hall (1), the signs (1); the train is ONE merged mesh (< 6k tris).
import { Group, Mesh, PlaneGeometry, BoxGeometry, MeshStandardMaterial, RepeatWrapping, CylinderGeometry } from 'three';
import { BUILDERS, FLOOR_Y } from './rooms.js';
import { place, paint, vmesh, quadSet, tex } from './adventure-big-treasure-build.js';
import { box, cyl, vcMat } from './adventure-big-train-figs.js';
import { atlas, CELL } from './adventure-big-train-art.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const PLAT = { spawn: { x: 0, z: 6.2 }, wallZ: 0, through: 1.8, trainZ: -6.6, doorZ: -5.15, car0: -13, carW: 5.6 };
export const doorX = (i) => PLAT.car0 + (i + 0.5) * PLAT.carW;   // carriage i (0-based)
export const pillarX = (n, j) => (j - (n - 1) / 2) * 3.2;
const RED = 0x9a1418, GOLD = 0xd8a830, BLACK = 0x22201e, CREAM = 0xf0e4c0;
let _brick = null;
function brickMat(rx, ry) {
  if (!_brick) { _brick = tex(256, 256, (x) => { x.fillStyle = '#7a6a64'; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { x.fillStyle = ['#9a4a36', '#8a4030', '#a65640', '#7e3a2c'][(r * 5 + c * 3) % 4]; x.fillRect(c * 64 + (r % 2 ? 32 : 0) - 30 + 2, r * 32 + 2, 60, 28); x.fillRect(c * 64 + (r % 2 ? 32 : 0) + 34, r * 32 + 2, 60, 28); } }); _brick.wrapS = _brick.wrapT = RepeatWrapping; _brick.userData.keep = true; }
  const t = _brick.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t;
}
export function buildStation() {
  const g = new Group(); g.name = 'bht-plat'; const P = [], cols = [];
  // the brick walls: the middle wall (both faces), the plain side's back wall, the ends (ONE mesh, one texture)
  const B = [];
  const wall = (w, h, d, x, y, z) => { const b = new BoxGeometry(w, h, d), uv = b.attributes.uv, D = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];   // (a brick tile per 2 x 1 m on every face)
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * D[f][0] / 2, uv.getY(i) * D[f][1] / 1); }
    B.push(place(b, x, y, z)); };
  wall(44, 6.5, 0.8, 0, 3.25, 0); wall(44, 7, 0.6, 0, 3.5, 9.2); wall(0.6, 7, 18.6, -22.2, 3.5, 0); wall(0.6, 7, 18.6, 22.2, 3.5, 0);
  const bm = new Mesh(mergeGeometries(B), new MeshStandardMaterial({ map: brickMat(1, 1), roughness: 0.95 })); bm.name = 'bht-bricks'; bm.raycast = () => {}; g.add(bm);
  box(P, 44, 0.1, 8.8, 0, -0.05, 4.6, 0x8a8e96); for (let k = 0; k < 22; k++) box(P, 0.04, 0.01, 8.6, -21 + k * 2, 0.005, 4.6, 0x6a6e76);   // plain side floor
  box(P, 44, 0.1, 4.4, 0, -0.05, -2.4, 0x9a9488); box(P, 44, 0.02, 0.25, 0, 0.01, -4.5, 0xe8c040);   // the platform + its yellow edge
  box(P, 44, 0.1, 4.6, 0, -0.45, -7.0, 0x3a3430); for (const z of [-7.3, -5.9]) box(P, 44, 0.08, 0.1, 0, -0.32, z, 0x8a8a90);   // the track
  box(P, 44, 0.4, 0.6, 0, -0.2, -4.7, 0x7a7468);
  for (let k = 0; k < 8; k++) { const x = -19.25 + k * 5.5; box(P, 0.3, 0.3, 18.4, x, 7.2, 0, 0x3a4250); for (const z of [-8.6, 8.6]) cyl(P, 0.14, 0.14, 7.2, x, 3.6, z, 0x3a4250, 6); }   // roof ribs
  box(P, 44.5, 0.06, 18.6, 0, 7.6, 0, 0xa8bccc);   // the glass roof (pale)
  for (let k = 0; k < 5; k++) { const x = -16 + k * 8; box(P, 0.9, 0.5, 0.25, x, 4.2, 8.85, 0xe8e0c8); }   // plain side clocks / boards
  for (const x of [-14, 0, 14]) { box(P, 1.6, 0.5, 0.06, x, 4.4, -0.45, CREAM); }   // the hidden side's lamps along the wall
  for (const x of [-18, -9, 9, 18]) { box(P, 1.8, 0.45, 0.5, x, 0.45, 6.8, 0x5a3a24); box(P, 1.8, 0.5, 0.08, x, 0.85, 7.05, 0x5a3a24); }   // benches
  g.add(vmesh(P, 'bht-plat-hall', vcMat()));
  g.add(quadSet([{ x: -1, y: 5.0, z: -0.5, w: 3.2, h: 1.6, yaw: 0, flat: false, cell: CELL.plat }, { x: 12, y: 5.0, z: -0.5, w: 3.2, h: 1.6, yaw: 0, flat: false, cell: CELL.plat }], atlas(), 8, 8, 'bht-plat-signs'));
  cols.push({ type: 'box', x: 0, z: 0, hw: 23, hd: 0.45, angle: 0 }, { type: 'box', x: 0, z: 9.2, hw: 23, hd: 0.35, angle: 0 }, { type: 'box', x: 0, z: -4.95, hw: 23, hd: 0.3, angle: 0 });
  for (const s of [-1, 1]) cols.push({ type: 'box', x: s * 22.2, z: 0, hw: 0.4, hd: 10, angle: 0 });
  return { g, cols };
}
BUILDERS.bhplat = () => { const { g, cols } = buildStation(); g.position.y = FLOOR_Y; return { group: g, colliders: cols, portals: [], spawn: { x: PLAT.spawn.x, z: PLAT.spawn.z, y: FLOOR_Y, yaw: Math.PI }, update() {} }; };

// ---- the numbered pillars against the wall (plain side): labels = [number] in order west to east; ONE mesh + cards ----
export function pillars(labels, sums) {
  const P = [], n = labels.length, items = [];
  labels.forEach((v, j) => { const x = pillarX(n, j); box(P, 0.9, 6.4, 0.7, x, 3.2, 0.6, 0x8a5040); box(P, 1.1, 0.3, 0.9, x, 0.15, 0.6, 0x6a6a70); box(P, 1.1, 0.3, 0.9, x, 6.2, 0.6, 0x6a6a70);
    items.push({ x, y: 2.9, z: 0.98, w: 0.95, h: 0.95, yaw: 0, flat: false, cell: sums ? CELL.sum(v) : CELL.num(v) }); });
  for (let j = 0; j < n - 1; j++) { const x = (pillarX(n, j) + pillarX(n, j + 1)) / 2; box(P, 2.3, 0.18, 0.12, x, 5.2, 0.45, 0x5a3a2a); }   // an arch beam between pillars
  const m = vmesh(P, 'bht-pillars', vcMat()); const q = quadSet(items, atlas(), 8, 8, 'bht-pillar-signs', { offset: true });
  return { m, q, cols: labels.map((_, j) => ({ type: 'box', x: pillarX(n, j), z: 0.6, hw: 0.5, hd: 0.4, angle: 0 })) };
}

// ---- the train: an engine (facing -x) and n carriages; ONE merged mesh; door i at (doorX(i), PLAT.doorZ) ----
export function buildTrain(n) {
  const P = [], z = PLAT.trainZ, x0 = PLAT.car0;
  const wheels = (x, w) => { for (const dz of [-1.15, 1.15]) for (const dx of [-w, w]) cyl(P, 0.42, 0.42, 0.16, x + dx, 0.0, z + dz, BLACK, 12, Math.PI / 2); };
  // the engine: boiler, smokebox, chimney, dome, cab, cowcatcher, buffer beam, gold bands
  cyl(P, 1.05, 1.05, 5.4, x0 - 4.6, 1.6, z, RED, 14, 0, 0, Math.PI / 2); cyl(P, 1.1, 1.1, 0.7, x0 - 7.5, 1.6, z, BLACK, 14, 0, 0, Math.PI / 2);
  cyl(P, 0.85, 0.85, 0.06, x0 - 7.88, 1.6, z, 0x3a3a3a, 14, 0, 0, Math.PI / 2);
  for (const dx of [-6.8, -5.2, -3.6, -2.2]) cyl(P, 1.08, 1.08, 0.1, x0 + dx, 1.6, z, GOLD, 14, 0, 0, Math.PI / 2);
  cyl(P, 0.3, 0.38, 1.1, x0 - 7.0, 3.05, z, BLACK, 10); cyl(P, 0.42, 0.34, 0.2, x0 - 7.0, 3.62, z, BLACK, 10);
  cyl(P, 0.38, 0.42, 0.5, x0 - 4.8, 2.75, z, GOLD, 10);
  box(P, 2.4, 2.9, 2.7, x0 - 1.3, 2.05, z, RED); box(P, 2.7, 0.2, 3.0, x0 - 1.3, 3.55, z, BLACK);
  box(P, 1.0, 0.9, 0.06, x0 - 1.3, 2.6, z + 1.36, CREAM); box(P, 2.42, 0.12, 2.72, x0 - 1.3, 1.5, z, GOLD);
  box(P, 8.0, 0.35, 2.8, x0 - 4, 0.5, z, BLACK); box(P, 0.25, 0.6, 2.8, x0 - 8.0, 0.65, z, RED);
  for (const dz of [-0.9, 0.9]) cyl(P, 0.2, 0.2, 0.25, x0 - 8.25, 0.75, z + dz, BLACK, 8, 0, 0, Math.PI / 2);
  for (const dx of [-6.3, -4.6, -2.9]) for (const dz of [-1.15, 1.15]) cyl(P, 0.65, 0.65, 0.16, x0 + dx, 0.3, z + dz, RED, 14, Math.PI / 2);
  for (const dz of [-1.25, 1.25]) box(P, 3.6, 0.1, 0.06, x0 - 4.6, 0.35, z + dz, 0xa8a8b0);
  // the carriages
  for (let i = 0; i < n; i++) {
    const cx = x0 + (i + 0.5) * PLAT.carW, L = PLAT.carW - 0.3;
    box(P, L, 2.3, 2.8, cx, 1.75, z, RED); box(P, L + 0.04, 0.12, 2.84, cx, 1.35, z, GOLD); box(P, L + 0.04, 0.08, 2.84, cx, 2.75, z, GOLD);
    P.push(paint(place(new CylinderGeometry(1.5, 1.5, L + 0.1, 12, 1, false, -Math.PI / 2, Math.PI), cx, 2.75, z, 0, 0, Math.PI / 2, 1, 1, 0.35), 0x4a4a4e));
    for (let k = 0; k < 4; k++) { const wx = cx - L / 2 + 0.6 + k * 1.25 + (k >= 2 ? 0.9 : 0); if (Math.abs(wx - cx) < 0.6) continue; box(P, 0.8, 0.7, 2.86, wx, 2.05, z, CREAM); }
    box(P, 0.95, 2.05, 0.06, cx, 1.55, z + 1.42, 0x6a0e12); box(P, 0.08, 0.08, 0.1, cx + 0.32, 1.5, z + 1.47, GOLD);   // the door
    box(P, 0.6, 0.15, 0.4, cx, 0.42, z + 1.6, 0x5a5a5a);   // the step
    box(P, L - 0.4, 0.3, 2.2, cx, 0.45, z, BLACK); wheels(cx - L / 2 + 0.9, 0.45); wheels(cx + L / 2 - 0.9, 0.45);
    if (i < n - 1) box(P, 0.5, 1.8, 1.4, cx + L / 2 + 0.15, 1.6, z, BLACK);
  }
  const m = vmesh(P, 'bht-train', vcMat({ roughness: 0.6 }));
  return m;
}
