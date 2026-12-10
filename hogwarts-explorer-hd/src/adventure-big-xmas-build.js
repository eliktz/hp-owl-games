// "חג המולד בהוגוורטס": the 3D bits, all code-built with vertex colours (one merged mesh per set) plus the quest's atlas
// cards (-art.js) as QuadSets. The house-elf (one mesh, < 500 tris; hat colour per elf), the trees (merged cones, the big
// one ~600 tris with its candles and garlands), the crate, the star box, the elves' trestle table, the snowy courtyard
// (one ground mesh that follows the terrain, drifts, snowmen, boards), the snowballs (ONE instanced mesh) and the flakes
// (ONE Points object). Positions: room-local x / y / z in the hall; world x / z (y from hAt) in the courtyard.
import { Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, TorusGeometry, PlaneGeometry, MeshStandardMaterial, DoubleSide, InstancedMesh,
  BufferGeometry, BufferAttribute, Points, PointsMaterial, Object3D } from 'three';
import { place, paint, quiet, vmesh, quadSet, tex } from './adventure-big-treasure-build.js';
import { atlas } from './adventure-big-xmas-art.js';

export { quiet };
const mat = (o = {}) => new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, ...o });
export const cards = (items, name, opt) => quadSet(items, atlas(), 8, 8, name, opt);
export const triCount = (o) => { let n = 0; o.traverse(m => { if (m.isMesh) { const g = m.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); } }); return Math.round(n); };
const FIR = 0x1f5a32, FIR2 = 0x2a7040, WOOD = 0x6a4428, GOLD = 0xe0b040, RED = 0xb8202a, WHITE = 0xf2f4f8, SNOWC = 0xb6bfce;

// ---- the house-elf: big ears, big eyes, a tea-towel tunic, a woolly hat; facing +z, origin at the feet, ~0.95 m ----
export function buildElf(hat = 0xd03a3a, name = 'bxm-elf') {
  const P = [], SK = 0xd8c0a8, TOWEL = 0xc8a064;   // a warm tea-towel: a pale one vanished against the snow
  P.push(paint(place(new CylinderGeometry(0.15, 0.24, 0.42, 8), 0, 0.36, 0), TOWEL));
  P.push(paint(place(new BoxGeometry(0.3, 0.04, 0.02), 0, 0.42, 0.18), 0xc84a4a));   // the towel's stripe
  for (const s of [-1, 1]) {
    P.push(paint(place(new CylinderGeometry(0.035, 0.035, 0.18, 5), s * 0.07, 0.08, 0), SK));
    P.push(paint(place(new SphereGeometry(0.06, 5, 3), s * 0.07, 0.03, 0.04, 0, 0, 0, 1, 0.6, 1.5), SK));
    P.push(paint(place(new CylinderGeometry(0.03, 0.03, 0.28, 5), s * 0.2, 0.42, 0.02, 0, 0, s * 0.5), SK));
    P.push(paint(place(new ConeGeometry(0.07, 0.36, 6), s * 0.27, 0.8, -0.02, 0, 0, -s * 1.25), SK));   // the ears
    P.push(paint(place(new SphereGeometry(0.07, 6, 4), s * 0.075, 0.8, 0.15), 0xffffff));
    P.push(paint(place(new SphereGeometry(0.042, 4, 3), s * 0.08, 0.8, 0.205), 0x3a6a30));
  }
  P.push(paint(place(new SphereGeometry(0.2, 8, 6), 0, 0.76, 0), SK));
  P.push(paint(place(new SphereGeometry(0.04, 4, 3), 0, 0.71, 0.2, 0, 0, 0, 1, 1, 1.5), 0xc8a088));
  P.push(paint(place(new TorusGeometry(0.05, 0.012, 3, 6, Math.PI), 0, 0.64, 0.17, 0, 0, Math.PI), 0x8a3a3a));   // a smile
  P.push(paint(place(new ConeGeometry(0.19, 0.34, 8), 0, 1.02, -0.02, -0.2), hat));
  P.push(paint(place(new CylinderGeometry(0.2, 0.2, 0.06, 8), 0, 0.88, 0), 0xffffff));
  P.push(paint(place(new SphereGeometry(0.06, 5, 4), 0, 1.18, -0.08), 0xffffff));
  return vmesh(P, name, mat());
}

// ---- a tree: stacked cones on a trunk in a pot. T = { x, z, h, r } (h above the pot); spot() = a point on its front ----
export function treeParts(T, P, garland = true) {
  const y0 = 0.55, n = T.h > 3.5 ? 4 : 3;
  P.push(paint(place(new CylinderGeometry(0.42, 0.34, 0.55, 10), T.x, 0.275, T.z), 0x8a2a2a));
  P.push(paint(place(new CylinderGeometry(0.12, 0.14, 0.6, 6), T.x, y0 + 0.2, T.z), WOOD));
  for (let i = 0; i < n; i++) { const b = y0 + 0.3 + i * (T.h - 0.3) / (n + 0.6), h = (T.h - 0.3) * 1.5 / n, r = T.r * (1 - i / (n + 0.4)); P.push(paint(place(new ConeGeometry(r, h, 10), T.x, b + h / 2, T.z), i % 2 ? FIR2 : FIR)); }
  if (garland) for (let i = 0; i < 3; i++) { const y = y0 + T.h * (0.22 + i * 0.24), r = envR(T, y) * 1.0 + 0.04; P.push(paint(place(new TorusGeometry(r, 0.035, 3, 14), T.x, y, T.z, Math.PI / 2 + 0.12, 0, 0.1 * (i - 1)), i === 1 ? RED : GOLD)); }
}
export const envR = (T, y) => Math.max(0.05, T.r * (0.55 + T.h - y) / T.h);
export function spot(T, fy, a, out = { x: 0, y: 0, z: 0 }, k = 0.94) { const y = 0.55 + T.h * fy, r = envR(T, y) * k; out.x = T.x + Math.sin(a) * r; out.y = y; out.z = T.z + Math.cos(a) * r; return out; }
// the candles (9 white sticks) on the front of the big tree: their tops = where the flames sit
export const CANDLES = [[0.14, -0.9], [0.14, 0.05], [0.14, 0.95], [0.38, -0.6], [0.38, 0.45], [0.6, -0.95], [0.6, 0.0], [0.6, 0.9], [0.8, -0.3]];
// on a phone the candles sit lower on the tree (its top half would reach the 🤝 button's place on a short phone)
export const CFY = (fy) => (innerWidth / Math.max(1, innerHeight) < 0.8 ? fy * 0.75 : fy);
export const HOOKS = [[0.27, -1.0], [0.27, -0.35], [0.27, 0.3], [0.27, 0.95], [0.5, -0.8], [0.5, -0.15], [0.5, 0.5], [0.7, 0.35]];

// ---- the hall props: list of { k, ... } in room-local x / z; ONE merged mesh ----
export function buildHall(list, name = 'bxm-hall') {
  const P = [];
  for (const p of list) {
    if (p.k === 'tree') { treeParts(p, P, p.garland !== false); if (p.candles) for (const [fy, a] of CANDLES) { const s = spot(p, CFY(fy), a, {}, 0.98); P.push(paint(place(new CylinderGeometry(0.035, 0.035, 0.2, 5), s.x, s.y + 0.1, s.z), WHITE)); } }
    else if (p.k === 'trestle') {
      P.push(paint(place(new BoxGeometry(p.w, 0.06, p.d), p.x, 0.82, p.z, 0, p.ry || 0), WOOD));
      P.push(paint(place(new BoxGeometry(p.w + 0.08, 0.02, p.d + 0.1), p.x, 0.86, p.z, 0, p.ry || 0), 0xf4ecd8));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = Math.cos(p.ry || 0), s = Math.sin(p.ry || 0), lx = sx * (p.w / 2 - 0.1), lz = sz * (p.d / 2 - 0.1); P.push(paint(place(new BoxGeometry(0.07, 0.8, 0.07), p.x + lx * c + lz * s, 0.4, p.z - lx * s + lz * c), WOOD)); }
    } else if (p.k === 'box') {   // the star's box (open) or a present box under the small tree
      P.push(paint(place(new BoxGeometry(p.s, p.s * 0.6, p.s), p.x, (p.y || 0) + p.s * 0.3, p.z, 0, p.ry || 0), p.col || 0x3a5aa0));
      P.push(paint(place(new BoxGeometry(p.s * 1.02, p.s * 0.62, p.s * 0.16), p.x, (p.y || 0) + p.s * 0.31, p.z, 0, p.ry || 0), GOLD));
    } else if (p.k === 'crackers') { for (let i = 0; i < 3; i++) P.push(paint(place(new CylinderGeometry(0.045, 0.045, 0.34, 6), p.x + (i - 1) * 0.16, 0.92, p.z, Math.PI / 2, 0.4 + i * 0.3, 0), [RED, 0x2e9a4a, GOLD][i])); }
  }
  return vmesh(P, name, mat({ side: DoubleSide }));
}
// one small mesh with its own pivot (the crate: a box with gold bands, the lid as part of it)
export function buildCrate(name = 'bxm-crate') {
  const P = [];
  P.push(paint(place(new BoxGeometry(0.7, 0.42, 0.5), 0, 0.21, 0), 0x8a5a30));
  for (const x of [-0.25, 0.25]) P.push(paint(place(new BoxGeometry(0.06, 0.44, 0.52), x, 0.21, 0), GOLD));
  P.push(paint(place(new BoxGeometry(0.74, 0.06, 0.54), 0, 0.45, 0), 0x6a4020));
  return vmesh(P, name, mat());
}

// ---- the snowy courtyard: ONE ground mesh over the terrain (+5 cm), drifts, snowmen, boards; world x / z ----
export function snowSheet(cx, cz, w, d, hAt) {
  const g = new PlaneGeometry(w, d, 26, 22); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; p.setXYZ(i, x, hAt(x, z) + 0.14, z); }
  g.computeVertexNormals(); return paint(g, SNOWC);
}
// (the snow sheet is merged into the yard mesh: one draw call for snow, drifts, snowmen and boards)
export function buildYard(list, hAt, name = 'bxm-yard', sheet = null) {
  const P = sheet ? [sheet] : [];
  for (const p of list) {
    const y0 = hAt(p.x, p.z);
    if (p.k === 'drift') P.push(paint(place(new SphereGeometry(p.r || 1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), p.x, y0 - 0.02, p.z, 0, p.ry || 0, 0, 1, 0.28, 0.7), SNOWC));
    else if (p.k === 'board') {   // a round board on a post, facing ry (the number is a card)
      P.push(paint(place(new CylinderGeometry(0.04, 0.05, p.h || 1.1, 5), p.x, y0 + (p.h || 1.1) / 2, p.z), WOOD));
      P.push(paint(place(new CylinderGeometry(0.36, 0.36, 0.05, 12), p.x, y0 + (p.h || 1.1) + 0.3, p.z, Math.PI / 2, p.ry || 0, 0), 0xb8202a));
    } else if (p.k === 'snowman') {   // a built snowman with a bucket hat (the board on top is a card)
      for (const [r, y] of [[0.42, 0.36], [0.31, 0.98], [0.22, 1.42]]) P.push(paint(place(new SphereGeometry(r, 10, 7), p.x, y0 + y, p.z), SNOWC));
      if (p.bucket !== false) P.push(paint(place(new CylinderGeometry(0.17, 0.2, 0.22, 10), p.x, y0 + 1.68, p.z), 0x5a6a8a));
      P.push(paint(place(new ConeGeometry(0.035, 0.18, 5), p.x, y0 + 1.42, p.z + 0.25, Math.PI / 2), 0xf08020));
    } else if (p.k === 'bench') P.push(paint(place(new BoxGeometry(1.2, 0.08, 0.4), p.x, y0 + 0.42, p.z, 0, p.ry || 0), WOOD));
  }
  return vmesh(P, name, mat());
}
// the snowballs: ONE instanced sphere; set(i, x, y, z, r) places one (r 0 hides it)
export function buildBalls(n, name = 'bxm-balls') {
  const m = quiet(new InstancedMesh(new SphereGeometry(1, 12, 8), new MeshStandardMaterial({ color: SNOWC, roughness: 0.95 }), n), name);
  const o = new Object3D();
  m.userData.set = (i, x, y, z, r, ry = 0) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(Math.max(0.0001, r)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.instanceMatrix.needsUpdate = true; };
  for (let i = 0; i < n; i++) m.userData.set(i, 0, -999, 0, 0);
  return m;
}
// slow flakes in a box (x0..x1, y0..y1, z0..z1): ONE Points; tick(dt) drifts them down and wraps; melt: fade near the floor
let _flakeTex = null;
export function buildFlakes(n, B, name = 'bxm-flakes') {
  if (!_flakeTex) { _flakeTex = tex(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }); _flakeTex.userData.keep = true; }
  const pos = new Float32Array(n * 3), sp = [];
  for (let i = 0; i < n; i++) { pos.set([B.x0 + Math.random() * (B.x1 - B.x0), B.y0 + Math.random() * (B.y1 - B.y0), B.z0 + Math.random() * (B.z1 - B.z0)], i * 3); sp.push(0.4 + Math.random() * 0.5); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3));
  const m = quiet(new Points(g, new PointsMaterial({ size: B.size || 0.14, map: _flakeTex, transparent: true, depthWrite: false, opacity: 0.9 })), name);
  m.userData.tick = (dt, t) => { for (let i = 0; i < n; i++) { let y = pos[i * 3 + 1] - sp[i] * dt; if (y < B.y0) y = B.y1; pos[i * 3 + 1] = y; pos[i * 3] += Math.sin(t * 0.7 + i) * dt * 0.15; } g.attributes.position.needsUpdate = true; };
  return m;
}
export { place, paint };
