// "המעברים הסודיים": the quest's two own rooms, registered in BUILDERS from here (rooms.js untouched; never on the map).
// `bjtun` the secret tunnel, 3.2 m wide, a stone barrel vault with ribs every 2 m and wall lanterns. Two dressings:
//   'forks' (step 3): NF segments of 8 m in a row along -z, each ending in a fork wall with two arched openings (the dark
//   passage card behind each); 'stream' (steps 6 and 7): a short corridor into a wider chamber with an ankle-deep stream,
//   fifteen stepping stones in a 3 x 5 grid and, on the far bank, the round door with its keyhole plate + the key hook.
// `bjvault` the treasure room: round (r 4.2 m), a stone dome, six lanterns, shelves of curios, a rug, the box on a pedestal.
// One stone material (the castle's wall map) with baked vertex light: warm pools by the lanterns. Draws: tunnel 2 + cards,
// vault 3 + cards. The lid of the box and the round door are their own meshes (they move).
import { Group, Mesh, BoxGeometry, CylinderGeometry, TorusGeometry, SphereGeometry, PlaneGeometry, CircleGeometry, MeshStandardMaterial, RepeatWrapping, DoubleSide, BackSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BUILDERS, FLOOR_Y } from './rooms.js';
import { ensureTex } from './interior-kit.js';
import { place, paint, quiet, tex } from './adventure-big-treasure-build.js';
import { vmat, B, C, S } from './adventure-big-passage-build.js';

export const LIVE = { mode: () => 'forks', nf: () => 2 };
export const TUN = { hw: 1.6, SEG: 8, z0: 2.5 };
export const zf = (k) => TUN.z0 - (k + 1) * TUN.SEG;   // fork wall k
export const ARCH = { x: 0.82, w: 1.0, h: 2.05 };
export const LAMPS = (nf) => { const L = []; for (let k = 0; k < nf; k++) { const z = TUN.z0 - k * TUN.SEG; L.push([-1.42, 1.85, z - 3.4], [1.42, 1.85, z - 6.6]); } return L; };
export const STREAM = { hw: 2.4, w0: -1.6, w1: -8.6, far: -10.2, cols: [-1.25, 0, 1.25], rows: [-2.45, -3.8, -5.15, -6.5, -7.85], door: { x: -0.85, y: 1.18, r: 0.98 }, hook: { x: 1.35, y: 1.75 } };
export const SLAMPS = [[-1.42, 1.9, 1.2], [1.42, 1.9, -0.6], [-2.22, 2.1, -4.2], [2.22, 2.1, -6.0], [-2.22, 2.1, -9.3], [2.22, 2.1, -9.3]];
export const VAULT = { r: 4.2, box: { x: 0, z: -1.3, y: 0.95 }, stand: { x: 0, z: 2.2 } };
export const VLAMPS = [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI * (0.15 + i * 0.34); return [Math.cos(a) * 3.95, 2.2, -Math.sin(a) * 3.95]; });

let stoneM = null;
function stone(t) { if (!stoneM) { const m = t.wall.clone(); m.wrapS = m.wrapT = RepeatWrapping; m.needsUpdate = true; stoneM = new MeshStandardMaterial({ map: m, vertexColors: true, roughness: 0.95, color: 0xffffff, side: DoubleSide }); } return stoneM; }
// geometry pieces keep their uv (scaled to ~ metres / 2) for the stone map
const U = (g, su, sv) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * su, a.getY(i) * sv); return g; };
const keep = (g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) n.deleteAttribute(k); return n; };
const SB = (P, w, h, d, x, y, z, col, ry = 0) => P.push(paint(place(U(new BoxGeometry(w, h, d, Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), Math.max(1, Math.round(d))), Math.max(w, d) / 2, h / 2), x, y, z, 0, ry, 0), col));
// bake: each vertex gets base colour x (cool ambient + warm pools round the lamps)
function bake(geo, lamps, warm = 1) {
  const p = geo.attributes.position, c = geo.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let L = 0;
    for (const [a, b, d] of lamps) { const q = (x - a) ** 2 + (y - b) ** 2 * 1.4 + (z - d) ** 2; L += Math.exp(-q / 5.5); }
    const k = 0.42 + Math.min(1.1, L) * 0.85 * warm, h = Math.max(0, Math.min(1, 1 - (y - 1.6) / 2.4)) * 0.25 + 0.75;
    c.setXYZ(i, c.getX(i) * k * h * (1 + L * 0.12), c.getY(i) * k * h * (1 + L * 0.02), c.getZ(i) * k * h * (1 - L * 0.12));
  }
  c.needsUpdate = true; return geo;
}
const ST = 0xb8a68a, ST2 = 0x9a8a72, FLOORC = 0xa89a84;
function vaultRun(P, z1, z2, hw, h0) {   // walls + barrel vault + ribs between z1 > z2
  const L = z1 - z2, zc = (z1 + z2) / 2;
  SB(P, L, 0.12, hw * 2 + 0.6, 0, -0.06, zc, FLOORC, Math.PI / 2);
  for (const s of [-1, 1]) SB(P, L, h0, 0.3, s * (hw + 0.15), h0 / 2, zc, ST, Math.PI / 2);
  P.push(paint(place(U(new CylinderGeometry(hw + 0.15, hw + 0.15, L, 10, Math.max(2, Math.round(L)), true, -Math.PI / 2, Math.PI), L / 2, 2), 0, h0, zc, -Math.PI / 2, 0, 0), ST2));
  for (let z = z1 - 1; z > z2 + 0.5; z -= 2) { P.push(paint(place(U(new TorusGeometry(hw + 0.08, 0.1, 4, 10, Math.PI), 1, 1), 0, h0, z), ST)); for (const s of [-1, 1]) SB(P, 0.24, h0, 0.22, s * (hw + 0.02), h0 / 2, z, ST); }
}
function forkWall(P, z, hw, h0) {
  const A = ARCH, top = h0 + hw + 0.2;
  SB(P, 2 * A.x - A.w, A.h, 0.4, 0, A.h / 2, z, ST);
  for (const s of [-1, 1]) SB(P, hw + 0.3 - (A.x + A.w / 2), A.h, 0.4, s * (A.x + A.w / 2 + (hw + 0.3 - A.x - A.w / 2) / 2), A.h / 2, z, ST);
  SB(P, hw * 2 + 0.6, top - A.h, 0.4, 0, A.h + (top - A.h) / 2, z, ST);
  for (const s of [-1, 1]) P.push(paint(place(U(new TorusGeometry(A.w / 2 + 0.06, 0.08, 4, 10, Math.PI), 1, 1), s * A.x, A.h - A.w / 2 + 0.1, z + 0.22), 0xc8b89a));
}
function shell(P, lamps) { const g = keep(mergeGeometries(P.map(keep), false)); return bake(g, lamps); }
export async function buildTunnel(mode, nf) {
  const t = await ensureTex(), g = new Group(); g.name = 'bjp-tun'; const P = [], cols = [], hw = TUN.hw, h0 = 1.7;
  let lamps;
  if (mode === 'forks') {
    vaultRun(P, TUN.z0 + 3.4, zf(nf - 1), hw, h0); SB(P, hw * 2 + 0.6, 3.6, 0.4, 0, 1.8, TUN.z0 + 3.5, ST);   // (the end wall sits well behind the camera)
    for (let k = 0; k < nf; k++) { forkWall(P, zf(k), hw, h0); cols.push({ type: 'box', x: 0, z: zf(k), hw: 3, hd: 0.25, angle: 0 }); }
    lamps = LAMPS(nf); cols.push({ type: 'box', x: 0, z: TUN.z0 + 3.5, hw: 3, hd: 0.3, angle: 0 });
    for (const s of [-1, 1]) cols.push({ type: 'box', x: s * (hw + 0.2), z: zf(nf - 1) / 2, hw: 0.2, hd: 40, angle: 0 });
  } else {
    const S2 = STREAM, H2 = 2.8;   // (a tall chamber: the stones' camera looks down from high behind Harry)
    vaultRun(P, 6.2, -1.0, hw, 3.4); SB(P, hw * 2 + 0.6, 5.4, 0.4, 0, 2.7, 6.3, ST);
    vaultRun(P, -1.0, S2.far, S2.hw, H2);
    for (const s of [-1, 1]) SB(P, 0.4, 5.4, S2.hw - hw, s * (hw + (S2.hw - hw) / 2), 2.7, -1.0, ST, Math.PI / 2);
    SB(P, S2.hw * 2 + 0.6, 5.6, 0.4, 0, 2.8, S2.far - 0.2, ST);
    P.push(paint(place(U(new TorusGeometry(S2.door.r + 0.08, 0.12, 5, 20), 1, 1), S2.door.x, S2.door.y, S2.far + 0.02), 0xc8b89a));
    for (const s of [-1, 1]) SB(P, 0.3, 0.16, Math.abs(S2.w1 - S2.w0), s * (S2.hw - 0.15), 0.06, (S2.w0 + S2.w1) / 2, 0x8a7a66);
    lamps = SLAMPS;
    cols.push({ type: 'box', x: 0, z: 6.3, hw: 3, hd: 0.3, angle: 0 }, { type: 'box', x: 0, z: S2.far - 0.1, hw: 3, hd: 0.3, angle: 0 });
    for (const s of [-1, 1]) cols.push({ type: 'box', x: s * (hw + 0.2), z: 1.2, hw: 0.2, hd: 2.2, angle: 0 }, { type: 'box', x: s * (S2.hw + 0.2), z: -5.6, hw: 0.2, hd: 5, angle: 0 });
  }
  const m = new Mesh(shell(P, lamps), stone(t)); m.name = 'bjp-tun-shell'; g.add(m);
  return { g, cols, m };
}
// the water: a plane with a scrolling ripple canvas (its own small material)
export function buildWater() {
  const S2 = STREAM, t = tex(256, 256, (x) => { x.fillStyle = '#2a6a8a'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(200,240,255,.45)'; x.lineWidth = 3; for (let i = 0; i < 14; i++) { const y = i * 18 + 6; x.beginPath(); for (let k = 0; k <= 256; k += 16) x.lineTo(k, y + Math.sin(k / 24 + i) * 5); x.stroke(); } });
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(2, 3);
  const w = quiet(new Mesh(new PlaneGeometry(S2.hw * 2, Math.abs(S2.w1 - S2.w0)), new MeshStandardMaterial({ map: t, roughness: 0.25, metalness: 0.1, emissive: 0x0e3a4a, transparent: true, opacity: 0.88 })), 'bjp-water');
  w.rotation.x = -Math.PI / 2; w.position.set(0, 0.03, (S2.w0 + S2.w1) / 2); w.userData.tex = t; return w;
}
// the stepping stones (one merged mesh, fixed places: row-major i = r * 3 + c) and the round door + hook (the door swings)
export const stoneAt = (i) => ({ x: STREAM.cols[i % 3] + ((i * 37) % 5 - 2) * 0.04 * (STREAM.jit ?? 1), y: 0.15, z: STREAM.rows[Math.floor(i / 3)] });
export function buildStones(k = 1) { const P = []; for (let i = 0; i < 15; i++) { const s = stoneAt(i); C(P, 0.44 * k, 0.5 * k, 0.2, s.x, 0.05, s.z, [0x8a8478, 0x7a7468, 0x948e80][i % 3], 12); } return quiet(new Mesh(mergeGeometries(P.map(keep), false), vmat(0x14120e)), 'bjp-stones'); }
export function buildDoor() {
  const D = STREAM.door, piv = new Group(); piv.name = 'bjp-door'; piv.position.set(D.x - D.r, D.y, STREAM.far + 0.06);
  const P = []; for (let k = -3; k <= 3; k++) { const w = Math.sqrt(Math.max(0.05, 1 - (k / 3.6) ** 2)) * D.r * 2; B(P, 0.27, w, 0.1, D.r + k * 0.28, 0, 0, [0x6a4224, 0x5a361c, 0x74482a][(k + 3) % 3]); }
  P.push(paint(place(new TorusGeometry(D.r * 0.98, 0.05, 4, 24), D.r, 0, 0.05), 0x3a3a40)); for (const y of [-0.45, 0.45]) B(P, D.r * 1.7, 0.08, 0.04, D.r, y, 0.06, 0x3a3a40);
  P.push(paint(place(new TorusGeometry(0.11, 0.025, 4, 10), D.r - 0.55, -0.05, 0.1), 0xd8a840));
  piv.add(quiet(new Mesh(mergeGeometries(P.map(keep), false), vmat(0x1a1008)), 'bjp-door-leaf'));
  const H = STREAM.hook, Q = []; C(Q, 0.03, 0.03, 0.12, H.x, H.y + 0.1, STREAM.far + 0.06, 0x3a3a40, 6, Math.PI / 2); Q.push(paint(place(new TorusGeometry(0.16, 0.018, 4, 14), H.x, H.y - 0.06, STREAM.far + 0.12), 0x9a9aa4));
  for (let k = 0; k < 5; k++) { const a = -0.9 + k * 0.45; B(Q, 0.03, 0.22, 0.02, H.x + Math.sin(a) * 0.15, H.y - 0.3 + Math.cos(a) * 0.04, STREAM.far + 0.13, 0xd8a840, 0, 0, a * 0.5); }
  return { piv, hook: quiet(new Mesh(mergeGeometries(Q.map(keep), false), vmat()), 'bjp-hook') };
}
// ---- the vault ----
export async function buildVault() {
  const t = await ensureTex(), g = new Group(); g.name = 'bjp-vault'; const P = [], R = VAULT.r, Q = [];
  P.push(paint(place(U(new CylinderGeometry(R + 0.2, R + 0.2, 0.12, 24, 1), 3, 3), 0, -0.06, 0), FLOORC));
  P.push(paint(place(U(new CylinderGeometry(R + 0.2, R + 0.2, 3.2, 24, 3, true), 9, 2), 0, 1.6, 0), ST));
  P.push(paint(place(U(new SphereGeometry(R + 0.2, 24, 6, 0, Math.PI * 2, 0, Math.PI / 2), 6, 2), 0, 3.2, 0, 0, 0, 0, 1, 0.55, 1), ST2));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; SB(P, 0.3, 3.2, 0.3, Math.cos(a) * (R + 0.02), 1.6, Math.sin(a) * (R + 0.02), ST, -a); }
  const geo = shell(P, VLAMPS); geo.index = null; const m = new Mesh(geo, stone(t)); m.name = 'bjp-vault-shell'; g.add(m);
  // curios (vertex colours): two shelves on the back wall with jars, books, a globe; the rug; the pedestal and the box body
  for (const s of [-1, 1]) { B(Q, 1.5, 0.06, 0.4, s * 2.3, 1.3, -3.1, 0x5a3418, 0, s * 0.55); B(Q, 1.5, 0.06, 0.4, s * 2.3, 1.95, -3.1, 0x5a3418, 0, s * 0.55);
    for (let k = 0; k < 4; k++) { const x = s * (1.8 + k * 0.32), z = -3.1 - Math.abs(x) * 0.1 + 0.4; k % 2 ? C(Q, 0.08, 0.09, 0.22, x, 1.44, -3.0 + k * s * 0.17 * -1, [0x5a8aa8, 0xa86a3a][k % 2], 8) : B(Q, 0.1, 0.26, 0.2, x, 2.11, z - 0.6 + k * 0.05, [0x8a2a2a, 0x2a4a8a][(k >> 1) % 2]); } }
  S(Q, 0.16, -2.0, 2.18, -3.2, 0x3a7aa8, 1, 1, 1, 10); C(Q, 1.9, 1.9, 0.02, 0, 0.01, 0.4, 0x7a1a24, 24); C(Q, 1.6, 1.6, 0.025, 0, 0.012, 0.4, 0xc8962e, 24); C(Q, 1.45, 1.45, 0.03, 0, 0.014, 0.4, 0x8a2230, 24);
  const X = VAULT.box; C(Q, 0.42, 0.5, X.y - 0.25, X.x, (X.y - 0.25) / 2, X.z, 0xb8a68a, 12); C(Q, 0.5, 0.42, 0.1, X.x, X.y - 0.2, X.z, 0xa8967a, 12);
  B(Q, 0.9, 0.42, 0.55, X.x, X.y + 0.06, X.z, 0x6a3a1c); B(Q, 0.94, 0.06, 0.59, X.x, X.y - 0.12, X.z, 0xd8a840); for (const d of [-0.3, 0.3]) B(Q, 0.05, 0.44, 0.58, X.x + d, X.y + 0.06, X.z, 0xd8a840);
  B(Q, 0.16, 0.16, 0.03, X.x, X.y + 0.1, X.z + 0.29, 0xe8c050);
  g.add(quiet(new Mesh(mergeGeometries(Q.map(keep), false), vmat(0x1e140a)), 'bjp-vault-props'));
  const lid = new Group(); lid.name = 'bjp-lid'; lid.position.set(X.x, X.y + 0.27, X.z - 0.28);
  const L = []; L.push(paint(place(new CylinderGeometry(0.29, 0.29, 0.92, 12, 1, false, 0, Math.PI), 0, 0, 0.28, 0, 0, Math.PI / 2), 0x7a4420)); for (const d of [-0.3, 0.3]) L.push(paint(place(new CylinderGeometry(0.3, 0.3, 0.05, 12, 1, false, 0, Math.PI), d, 0, 0.28, 0, 0, Math.PI / 2), 0xd8a840));
  lid.add(quiet(new Mesh(mergeGeometries(L.map(keep), false), vmat(0x1e140a)), 'bjp-lid-mesh')); g.add(lid);
  return { g, lid, cols: [{ type: 'circle', x: X.x, z: X.z, r: 0.7 }, ...[...Array(16).keys()].map(i => { const a = i / 16 * Math.PI * 2; return { type: 'circle', x: Math.cos(a) * (R + 0.4), z: Math.sin(a) * (R + 0.4), r: 0.8 }; })] };
}
// the rooms' own update (the water flows); the step modules add their cards under the router's group
BUILDERS.bjtun = async () => {
  const mode = LIVE.mode(), { g, cols } = await buildTunnel(mode, LIVE.nf()); let w = null;
  if (mode !== 'forks') { w = buildWater(); g.add(w); }
  g.position.y = FLOOR_Y; return { group: g, colliders: cols, portals: [], spawn: { x: 0, z: mode === 'forks' ? TUN.z0 - 1.2 : 1.6, y: FLOOR_Y, yaw: Math.PI }, update(dt) { if (w) w.userData.tex.offset.y -= dt * 0.12; } };
};
BUILDERS.bjvault = async () => { const r = await buildVault(); r.g.position.y = FLOOR_Y; LIVE.vault = r; return { group: r.g, colliders: r.cols, portals: [], spawn: { x: VAULT.stand.x, z: VAULT.stand.z, y: FLOOR_Y, yaw: Math.PI }, update() {} }; };
export const SIDE = BackSide;
