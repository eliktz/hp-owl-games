// The Shrieking Shack's hill room (b3shackhill), the code-built parts: the fallback house (when hm_shack_near is missing or
// fails), the wide snow ground out to the hills, the village's warm lights below (one card, 1 draw), the castle far away (the
// far model's Hm_Far_Castle node, unlit with the fog), and the falling snow tick. Frame: x -14..14, z -10..16, house front +z.
import { Mesh, Group, BoxGeometry, ConeGeometry, CylinderGeometry, CircleGeometry, PlaneGeometry, MeshBasicMaterial, MeshStandardMaterial, BufferAttribute, Color, Vector3, Matrix4 } from 'three';
import { place, paint, merge } from './adventure-b3-map-build.js';
import { canvasTex, quiet } from './hogsmeade-street-build.js';
import { loadModel } from './models.js';

const PLANK = 0x5e4e44, PLANK_D = 0x463a32, BOARD = 0x3e342e, SNOW = 0xd6dae6, FIR = 0x2e3e3a, WARM = 0xffc870;
const _c = new Color(), _m = new Matrix4(), _v = new Vector3(), _s = new Vector3();

// ---------------- the fallback house (same footprint as the sidecar: 7 x 6 m round (0, -5.4), door at (0, -2.4)) ----------------
export function fallbackHill() {
  const P = [], E = [];
  const box = (w, h, d, x, y, z, c, rz = 0, ry = 0) => P.push(paint(place(new BoxGeometry(w, h, d), x, y, z, 0, ry, rz), c));
  box(7.2, 3.2, 6.2, 0, 1.6, -5.4, PLANK, 0.03);                       // ground storey
  box(7.6, 3.0, 6.6, 0.15, 4.6, -5.4, PLANK_D, -0.05, 0.04);            // jettied upper storey, twisted
  P.push(paint(place(new ConeGeometry(5.6, 3.6, 4), 0.2, 7.9, -5.4, 0, Math.PI / 4, 0.06, 1, 1, 0.82), 0x3a3634));   // the sagging roof
  P.push(paint(place(new ConeGeometry(5.7, 1.2, 4), 0.2, 9.1, -5.4, 0, Math.PI / 4, 0.06, 0.7, 1, 0.58), SNOW));     // snow cap
  box(0.8, 3.2, 0.8, 2.4, 9.4, -6.2, 0x5a5048, 0.12);                   // the leaning chimney
  box(1.1, 2.1, 0.08, 0, 1.05, -2.28, BOARD);                           // the door
  for (const [x, y] of [[-2.2, 1.7], [2.2, 1.7], [-2.2, 4.6], [1.4, 4.6]]) { box(1.0, 1.1, 0.06, x, y, -2.26, 0x1e1a1c); box(1.2, 0.14, 0.05, x, y, -2.2, PLANK, 0.6); box(1.2, 0.14, 0.05, x, y, -2.19, PLANK, -0.6); }
  E.push(paint(place(new PlaneGeometry(0.9, 0.9), 2.2, 4.6, -2.15), WARM));   // the one warm window (behind the boards on the right)
  box(2.1, 0.15, 0.42, 0, 0.075, -2.19, PLANK_D);                       // the porch step
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = s * (1.6 + i * 0.85); box(0.1, 0.9 + (i % 3) * 0.12, 0.05, x, 0.45, 4, 0x6a5a4a, (i % 4 === 1 ? 0.25 : 0) * s); }
  box(7.6, 0.08, 0.05, -5.2, 0.65, 4.02, 0x5a4a3a); box(7.6, 0.08, 0.05, 5.2, 0.65, 4.02, 0x5a4a3a);
  for (const [x, z, k] of [[-10.5, 9.5, 1.25], [-8, 13.2, 1], [-9.6, -6.6, 1.35], [10.2, 10.6, 1.15], [11, 3, 1.3], [8.8, -7.2, 1.2]]) {
    P.push(paint(place(new ConeGeometry(1.6 * k, 5 * k, 7), x, 2.5 * k + 0.4, z), FIR)); P.push(paint(place(new ConeGeometry(1.1 * k, 1.6 * k, 7), x, 4.6 * k + 0.4, z), SNOW));
  }
  P.push(paint(place(new CylinderGeometry(14, 15, 0.5, 24), 0, -0.26, 3), SNOW));
  const g = new Group(); g.name = 'Shack_Near_Fallback';
  const m = quiet(new Mesh(merge(P), new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }))); m.name = 'sk-hill-fallback';
  const e = quiet(new Mesh(merge(E), new MeshBasicMaterial({ vertexColors: true }))); e.name = 'sk-hill-window';
  g.add(m, e);
  return g;
}

// ---------------- the snow ground out to the far hills (1 draw): snowy near, blue haze far ----------------
export function buildGround() {
  const geo = new CircleGeometry(150, 40, 0, Math.PI * 2).rotateX(-Math.PI / 2), p = geo.attributes.position, a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)), u = Math.min(1, r / 120); _c.setHex(0xc6cadc).lerp(new Color(0x8a90ac), u); a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
  geo.setAttribute('color', new BufferAttribute(a, 3)); geo.translate(0, -0.5, 3);
  const m = quiet(new Mesh(geo, new MeshBasicMaterial({ vertexColors: true, fog: true }))); m.name = 'sk-ground'; m.renderOrder = -1;
  return m;
}

// ---------------- the village below: a row of roofs with lit windows on one card (1 draw) ----------------
export function buildVillage() {
  const t = canvasTex(1024, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h); let s = 7; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let px = 0; px < w;) {
      const bw = 50 + R() * 70, bh = 70 + R() * 90, top = h - bh;
      x.fillStyle = R() < 0.5 ? '#3c4258' : '#343a50'; x.fillRect(px, top, bw, bh);
      x.beginPath(); x.moveTo(px - 6, top); x.lineTo(px + bw / 2, top - 28 - R() * 20); x.lineTo(px + bw + 6, top); x.closePath(); x.fillStyle = '#c4cadc'; x.fill();
      if (R() < 0.6) { x.fillStyle = '#2c3044'; x.fillRect(px + bw * 0.7, top - 34, 9, 24); }
      for (let k = 0; k < 3; k++) if (R() < 0.75) { const wx = px + 8 + R() * (bw - 22), wy = top + 14 + R() * (bh - 40); x.fillStyle = 'rgba(255,190,100,.95)'; x.fillRect(wx, wy, 10, 13); x.fillStyle = 'rgba(255,200,120,.25)'; x.fillRect(wx - 5, wy - 5, 20, 23); }
      px += bw + 2 + R() * 12;
    }
  });
  const m = quiet(new Mesh(new PlaneGeometry(64, 16), new MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.05, fog: true, depthWrite: false })));
  m.name = 'sk-village'; m.position.set(-28, 3.5, 72); m.rotation.y = Math.PI - 0.38; m.renderOrder = -1;
  return m;
}

// ---------------- the castle far away (async; never fatal; none on LOW) ----------------
export function attachCastle(g, low, S) {
  if (low) return;
  loadModel('hm_far').then(root => {
    if (!root || S.torn) return; const c = root.getObjectByName('Hm_Far_Castle'); if (!c) return;
    c.removeFromParent(); const mat = new MeshBasicMaterial({ vertexColors: true, fog: true });
    c.traverse(o => { if (o.isMesh) { o.material = mat; o.userData.sharedGeo = true; o.raycast = () => {}; } });
    c.position.set(-70, 4, -120); c.rotation.set(0, Math.PI / 2, 0); c.scale.setScalar(0.24); c.name = 'sk-castle'; g.add(c); S.castle = c;
  }).catch(() => { /* the hill reads without it */ });
}

// ---------------- falling snow round the camera (the street's snow, the same flakes) ----------------
const wrap = (v, a, s) => a + (((v - a) % s) + s) % s;
export function tickSnow(Sn, dt, T, cam, cx, cy, cz) {
  if (!Sn || !Sn.mesh.visible || !Sn.n) return;
  for (let i = 0; i < Sn.n; i++) {
    const f = Sn.flakes[i]; f.y -= f.v * dt / 8; if (f.y < 0) f.y += 1;
    const x = wrap(f.x * 20, cx - 10, 20) + Math.sin(T * 0.6 + f.ph) * 0.3, z = wrap(f.z * 20, cz - 10, 20), y = f.y * 8;
    const k = Math.hypot(x - cx, y - cy, z - cz) < 1.8 ? 0.0001 : f.s;
    _m.compose(_v.set(x, y, z), cam.quaternion, _s.set(k, k, k)); Sn.mesh.setMatrixAt(i, _m);
  }
  Sn.mesh.instanceMatrix.needsUpdate = true;
}
