// "מסיבת הפתעה להרמיוני": the quest's own small 3D props (code-built, vertex colours, a few draw calls each view).
import { Group, Mesh, InstancedMesh, BoxGeometry, CylinderGeometry, SphereGeometry, PlaneGeometry, TorusGeometry, ConeGeometry, CircleGeometry, RingGeometry,
  MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, DoubleSide, AdditiveBlending, Object3D } from 'three';
import { place, paint, merge } from './adventure-b3-map-build.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

let _vc = null;
const vmat = () => _vc || (_vc = new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }));
const quiet = (o, name) => { o.name = name; o.raycast = () => {}; o.frustumCulled = false; return o; };
export const vmesh = (parts, name) => quiet(new Mesh(merge(parts), vmat()), name);
function tex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }

// ---- a torn piece of Ron's list (a little parchment card) ----
let _pieceTex = null;
export function buildPiece() {
  _pieceTex = _pieceTex || tex(128, 96, (x, w, h) => {
    x.fillStyle = '#f4e4bc'; x.beginPath(); x.moveTo(4, 8); for (let i = 0; i <= 8; i++) x.lineTo(4 + i * (w - 8) / 8, i % 2 ? 2 : 10); x.lineTo(w - 4, h - 6); x.lineTo(6, h - 4); x.closePath(); x.fill();
    x.strokeStyle = '#6a4a2a'; x.lineWidth = 3; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(18, 34 + k * 18); x.lineTo(w - 22 - k * 14, 34 + k * 18); x.stroke(); }
  });
  const m = new Mesh(new PlaneGeometry(0.36, 0.27), new MeshBasicMaterial({ map: _pieceTex, side: DoubleSide, transparent: true, alphaTest: 0.1 }));
  return quiet(m, 'bp-piece');
}

// ---- the hiding places in the common room (room-local; y from the floor) ----
export const SPOTS = {
  rug: { x: 2.6, z: 2.4, y: 0.05, spell: 'leviosa', name: 'השטיח' },
  shelf: { x: 8.25, z: 1.2, y: 2.45, spell: 'accio', name: 'המדף הגבוה' },
  dark: { x: -7.7, z: 7.7, y: 0.6, spell: 'lumos', name: 'הפינה החשוכה' },
  chair: { x: -5.0, z: -0.4, y: 0.15, spell: 'leviosa', name: 'הכרית מאחורי הכורסה' },
  basket: { x: 6.2, z: -5.6, y: 0.25, spell: 'leviosa', name: 'הסל' },
};
export const SPOT_ORDER = ['rug', 'shelf', 'dark', 'chair', 'basket'];
export function buildSpot(id) {
  const P = [];
  if (id === 'rug') { P.push(paint(place(new BoxGeometry(1.4, 0.04, 0.9), 0, 0.02, 0), 0x9a2a2a)); P.push(paint(place(new BoxGeometry(1.44, 0.045, 0.06), 0, 0.022, 0.42), 0xd8b050)); P.push(paint(place(new BoxGeometry(1.44, 0.045, 0.06), 0, 0.022, -0.42), 0xd8b050)); }
  if (id === 'chair') { P.push(paint(place(new BoxGeometry(0.6, 0.22, 0.5), 0, 0.11, 0), 0xb83030)); P.push(paint(place(new SphereGeometry(0.05, 6, 4), 0.28, 0.2, 0.23), 0xd8b050)); }
  if (id === 'basket') { P.push(paint(place(new CylinderGeometry(0.34, 0.28, 0.45, 14, 1, true), 0, 0.225, 0), 0x9a6a3a)); P.push(paint(place(new TorusGeometry(0.34, 0.03, 5, 16), 0, 0.45, 0, Math.PI / 2, 0, 0), 0x6a4a2a)); P.push(paint(place(new CylinderGeometry(0.33, 0.33, 0.03, 14), 0, 0.47, 0), 0x8a5a2a)); }
  if (id === 'shelf') { P.push(paint(place(new BoxGeometry(0.34, 0.05, 1.0), 0, -0.03, 0), 0x5a3a22)); for (const z of [-0.4, 0.4]) P.push(paint(place(new BoxGeometry(0.06, 0.3, 0.06), 0.14, -0.2, z), 0x4a2e1a)); P.push(paint(place(new BoxGeometry(0.16, 0.24, 0.12), 0, 0.12, -0.3), 0x2a5a8a)); P.push(paint(place(new BoxGeometry(0.16, 0.2, 0.1), 0, 0.1, 0.32), 0x8a2a4a)); }
  if (id === 'dark') {   // a pool of shadow in the corner: a dark, soft card on the floor and up the walls (fades when lit)
    const t = tex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.92)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
    const m = new Mesh(mergeGeometries([place(new PlaneGeometry(3.2, 3.2), 0, -0.55, 0, -Math.PI / 2, 0, 0), place(new PlaneGeometry(3.0, 2.6), -0.9, 0.7, 0, 0, Math.PI / 2, 0), place(new PlaneGeometry(3.0, 2.6), 0, 0.7, 0.9, 0, Math.PI, 0)], false),
      new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: 0x000000, opacity: 1 }));
    return quiet(m, 'bp-spot-dark');
  }
  return vmesh(P, 'bp-spot-' + id);
}

// ---- footprints in the snow (one InstancedMesh per kind, flat on the street) ----
const PRINT = {
  ron: { w: 0.16, l: 0.3, col: '#3a4a6a', draw: (x, w, h) => { x.beginPath(); x.ellipse(w / 2, h * 0.32, w * 0.36, h * 0.24, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(w / 2, h * 0.76, w * 0.3, h * 0.17, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 4; k++) x.fillRect(w * 0.2, h * (0.18 + k * 0.08), w * 0.6, h * 0.025); } },
  boot: { w: 0.26, l: 0.46, col: '#2a2a34', draw: (x, w, h) => { x.fillRect(w * 0.12, h * 0.06, w * 0.76, h * 0.52); x.fillRect(w * 0.2, h * 0.66, w * 0.6, h * 0.3); } },
  paw: { w: 0.12, l: 0.12, col: '#4a3a3a', draw: (x, w, h) => { x.beginPath(); x.ellipse(w / 2, h * 0.64, w * 0.24, h * 0.2, 0, 0, 7); x.fill(); for (const [a, b] of [[0.22, 0.32], [0.42, 0.2], [0.6, 0.2], [0.8, 0.32]]) { x.beginPath(); x.arc(w * a, h * b, w * 0.09, 0, 7); x.fill(); } } },
  bird: { w: 0.14, l: 0.16, col: '#4a4a3a', draw: (x, w, h) => { x.lineWidth = w * 0.08; x.lineCap = 'round'; x.beginPath(); x.moveTo(w / 2, h * 0.92); x.lineTo(w / 2, h * 0.4); x.lineTo(w * 0.18, h * 0.1); x.moveTo(w / 2, h * 0.4); x.lineTo(w / 2, h * 0.06); x.moveTo(w / 2, h * 0.4); x.lineTo(w * 0.82, h * 0.1); x.stroke(); } },
};
export const PRINT_KINDS = Object.keys(PRINT);
export function buildPrints(kind, list, y) {
  const P = PRINT[kind];
  const t = tex(64, 112, (x, w, h) => { x.fillStyle = P.col; x.strokeStyle = P.col; P.draw(x, w, h); });
  const m = new InstancedMesh(new PlaneGeometry(P.w, P.l).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }), list.length);
  const o = new Object3D();
  list.forEach((p, i) => { o.position.set(p.x, y, p.z); o.rotation.set(0, p.yaw, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.renderOrder = 2; return quiet(m, 'bp-prints-' + kind);
}
// a track: prints along a polyline (left / right feet), every `step` metres
export function track(pts, step, side) {
  const out = []; let carry = 0, foot = 1;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz), nx = dz / L, nz = -dx / L;
    for (let s = carry; s < L; s += step) { out.push({ x: ax + dx * s / L + nx * side * foot, z: az + dz * s / L + nz * side * foot, yaw }); foot = -foot; carry = s + step - L; }
  }
  return out;
}

// ---- the Three Broomsticks: mugs (instanced), table marks (a checked cloth, a candle, flowers) ----
export function buildMugs(n) {
  const geo = merge([paint(place(new CylinderGeometry(0.075, 0.07, 0.17, 12), 0, 0.085, 0), 0xc8a060), paint(place(new TorusGeometry(0.05, 0.014, 5, 10), 0.085, 0.09, 0, 0, 0, 0), 0xa88040), paint(place(new CylinderGeometry(0.07, 0.07, 0.03, 12), 0, 0.17, 0), 0xfff4e0)]);
  const m = new InstancedMesh(geo, vmat(), n); m.count = 0; return quiet(m, 'bp-mugs');
}
export function buildMarks(T) {   // T: { fire, door, candle, flowers } -> [x, z] table centres (room-local)
  const P = [], E = [];
  const [cx, cz] = T.door;   // the checked cloth: a square of red / cream tiles on the table top (y 0.76)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) P.push(paint(place(new BoxGeometry(0.2, 0.012, 0.2), cx - 0.5 + i * 0.2, 0.775, cz - 0.5 + j * 0.2), (i + j) % 2 ? 0xc83a3a : 0xf0e6d0));
  const [kx, kz] = T.candle; P.push(paint(place(new CylinderGeometry(0.06, 0.07, 0.04, 10), kx, 0.78, kz), 0xb89040)); P.push(paint(place(new CylinderGeometry(0.035, 0.035, 0.22, 8), kx, 0.9, kz), 0xf4ecd8));
  E.push(paint(place(new ConeGeometry(0.035, 0.09, 6), kx, 1.06, kz), 0xffc860));
  const [fx, fz] = T.flowers; P.push(paint(place(new CylinderGeometry(0.06, 0.08, 0.2, 10), fx, 0.86, fz), 0x4a7ac8));
  for (let k = 0; k < 6; k++) { const a = k * 1.05; P.push(paint(place(new SphereGeometry(0.05, 6, 4), fx + Math.cos(a) * 0.07, 1.02 + (k % 2) * 0.04, fz + Math.sin(a) * 0.07), [0xe84a6a, 0xf0c040, 0xd86ad8][k % 3])); }
  const g = new Group(); g.add(vmesh(P, 'bp-marks'), quiet(new Mesh(merge(E), new MeshBasicMaterial({ vertexColors: true })), 'bp-marks-glow')); g.name = 'bp-marks';
  return g;
}

// ---- the common room party: balloons, lanterns (candles to light), the vase for the trick wand's flowers, the hide spot ----
export function buildBalloons(seed) {
  const cols = [[0xe84a6a, 0x4a8ae8, 0xf0c040], [0x6ad86a, 0xd86ad8, 0xff9a3a]][seed % 2], P = [];
  cols.forEach((c, k) => { const x = (k - 1) * 0.28, y = 0.55 + (k % 2) * 0.12; P.push(paint(place(new SphereGeometry(0.2, 12, 9), x, y, 0, 0, 0, 0, 1, 1.22, 1), c)); P.push(paint(place(new CylinderGeometry(0.004, 0.004, y - 0.05), x * 0.5, (y - 0.25) / 2 + 0.05, 0), 0xe8e0d0)); });
  P.push(paint(place(new CylinderGeometry(0.06, 0.08, 0.08, 8), 0, 0.04, 0), 0x6a4a2a));
  return vmesh(P, 'bp-balloons-' + seed);
}
export function buildLantern(seed) {
  const g = new Group(); g.name = 'bp-lantern-' + seed;
  g.add(vmesh([paint(place(new CylinderGeometry(0.03, 0.04, 1.1, 8), 0, 0.55, 0), 0x3a3030), paint(place(new CylinderGeometry(0.2, 0.22, 0.04, 10), 0, 0.02, 0), 0x3a3030),
    paint(place(new BoxGeometry(0.26, 0.04, 0.26), 0, 1.12, 0), 0x3a3030), paint(place(new BoxGeometry(0.26, 0.04, 0.26), 0, 1.46, 0), 0x3a3030), paint(place(new ConeGeometry(0.2, 0.14, 4), 0, 1.55, 0, 0, Math.PI / 4, 0), 0x3a3030),
    paint(place(new CylinderGeometry(0.035, 0.035, 0.16, 8), 0, 1.22, 0), 0xf4ecd8)], 'bp-lantern-body'));
  const flame = quiet(new Mesh(new ConeGeometry(0.05, 0.13, 6).translate(0, 1.36, 0), new MeshBasicMaterial({ color: 0xffc050 })), 'bp-lantern-flame'); flame.visible = false;
  const halo = quiet(new Mesh(new SphereGeometry(0.17, 10, 8).translate(0, 1.3, 0), new MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false })), 'bp-lantern-halo'); halo.visible = false;
  g.add(flame, halo); g.userData = { flame, halo }; return g;
}
export function buildVase() {
  const g = new Group(); g.name = 'bp-vase';
  g.add(vmesh([paint(place(new CylinderGeometry(0.42, 0.42, 0.04, 16), 0, 0.72, 0), 0x6a4228), paint(place(new CylinderGeometry(0.05, 0.07, 0.7, 8), 0, 0.35, 0), 0x4a2e1a), paint(place(new CylinderGeometry(0.22, 0.25, 0.03, 12), 0, 0.015, 0), 0x4a2e1a),
    paint(place(new CylinderGeometry(0.08, 0.1, 0.24, 10), 0, 0.86, 0), 0xe8e0f0)], 'bp-vase-body'));
  const P = []; for (let k = 0; k < 9; k++) { const a = k * 0.7, r = 0.05 + (k % 3) * 0.04; P.push(paint(place(new SphereGeometry(0.06, 7, 5), Math.cos(a) * r, 1.06 + (k % 3) * 0.06, Math.sin(a) * r), [0xe84a6a, 0xf0c040, 0xd86ad8, 0xff9a3a][k % 4])); P.push(paint(place(new CylinderGeometry(0.006, 0.006, 0.2), Math.cos(a) * r * 0.5, 0.96, Math.sin(a) * r * 0.5), 0x3a8a3a)); }
  const fl = vmesh(P, 'bp-flowers'); fl.visible = false; g.add(fl); g.userData = { fl }; return g;
}
export function buildHideRing() {
  const m = new Mesh(merge([new RingGeometry(0.42, 0.6, 32).rotateX(-Math.PI / 2), new CircleGeometry(0.42, 32).rotateX(-Math.PI / 2)]), new MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.55, depthWrite: false, blending: AdditiveBlending }));
  m.position.y = 0.03; return quiet(m, 'bp-hide');
}
