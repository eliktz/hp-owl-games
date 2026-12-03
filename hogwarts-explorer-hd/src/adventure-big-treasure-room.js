// "אוצר הקונדסאים": the small code-built treasure room 'bigtreasure' behind the staircase tapestry (step 9). Warm and candle-lit,
// never darker than the castle rooms: film stone walls (MAT.stone, swapped to the film ashlar by interiors.js), a wooden floor,
// four wall torches, a warm point light. The chest (body, lid, three lock hasps), its gold glow and the honour certificate are
// the quest's props (names bt-*); the shell is tr-*. The west doorway (walk into it) leads back to the staircase tapestry.
import { Group, Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, InstancedMesh, Object3D, PointLight, HemisphereLight, PlaneGeometry, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BUILDERS, FLOOR_Y } from './rooms.js';
import { MAT } from './interior-kit.js';
import { vmesh, vmat, paint, place, merge, quiet, glowMat, quadSet, atlas, tex, FONT } from './adventure-big-treasure-build.js';
import { T } from './adventure-big-treasure-words.js';

export const ROOM_ID = 'bigtreasure';
export const TAP = { x: 9.45, z: -5.0 };                       // the tapestry on the staircase's east wall
export const OUT_AT = { x: 8.1, z: -5.0, yaw: -Math.PI / 2 };   // back in the staircase, in front of the tapestry
export const CHEST = { x: 1.8, z: 0 };
const W = 8, D = 8, H = 4.2, SPAWN = { x: -2.6, z: 0, yaw: Math.PI / 2 };
const LOCK_Z = [-0.3, 0, 0.3];
const R = { cur: null };

function shell(g) {
  const st = MAT.stone, walls = [];
  const box = (w, h, d, x, y, z) => { const geo = new BoxGeometry(w, h, d), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(w, d) / 2, uv.getY(i) * h / 2); const m = new Mesh(geo, st); m.position.set(x, y, z); return m; };   // (the stone repeats every 2 m)
  walls.push(box(W, H, 0.3, 0, H / 2, -D / 2), box(W, H, 0.3, 0, H / 2, D / 2), box(0.3, H, D, W / 2, H / 2, 0));
  walls.push(box(0.3, H, (D - 1.6) / 2, -W / 2, H / 2, -(D + 1.6) / 4), box(0.3, H, (D - 1.6) / 2, -W / 2, H / 2, (D + 1.6) / 4), box(0.3, H - 2.5, 1.6, -W / 2, 2.5 + (H - 2.5) / 2, 0));
  const sg = mergeGeometries(walls.map(m => { m.updateMatrix(); return m.geometry.clone().applyMatrix4(m.matrix); }), false);
  const wm = new Mesh(sg, st); wm.name = 'tr-walls'; g.add(wm);
  const fg = new BoxGeometry(W, 0.1, D), fu = fg.attributes.uv; for (let i = 0; i < fu.count; i++) fu.setXY(i, fu.getX(i) * 4, fu.getY(i) * 4);
  const fl = new Mesh(fg, MAT.wood); fl.position.y = -0.05; fl.name = 'tr-floor'; g.add(fl);
  const P = [paint(place(new BoxGeometry(W, 0.2, D), 0, H, 0), 0x4a3a30)], E = [];
  for (const [x, z, ry] of [[-1.8, -D / 2 + 0.2, 0], [1.8, -D / 2 + 0.2, 0], [-1.8, D / 2 - 0.2, Math.PI], [1.8, D / 2 - 0.2, Math.PI]]) {
    const dz = ry ? -1 : 1; P.push(paint(place(new BoxGeometry(0.08, 0.4, 0.08), x, 2.1, z + dz * 0.1), 0x2e2b30), paint(place(new CylinderGeometry(0.07, 0.05, 0.16, 6), x, 2.35, z + dz * 0.18), 0x2e2b30));
    E.push(paint(place(new ConeGeometry(0.07, 0.22, 6), x, 2.53, z + dz * 0.18), 0xffb040), paint(place(new SphereGeometry(0.05, 5, 4), x, 2.47, z + dz * 0.18), 0xfff0a0));
  }
  P.push(paint(place(new BoxGeometry(2.6, 0.02, 1.8), 0.6, 0.012, 0), 0x7a1e2a), paint(place(new BoxGeometry(2.7, 0.018, 1.9), 0.6, 0.008, 0), 0xd8a830));   // a rug before the chest
  const dec = vmesh(P, 'tr-decor'); g.add(dec);
  const fl2 = quiet(new Mesh(merge(E), new MeshBasicMaterial({ vertexColors: true })), 'tr-flames'); g.add(fl2);
  // never dark (owner, 3 Dec): a warm fill for the whole room (about the common room's brightness) + two candle-warm points
  const fill = new HemisphereLight(0xffe4bc, 0x8a6440, 1.5); fill.position.set(0, H, 0); g.add(fill);
  const L2 = new PointLight(0xffd8a0, 1.6, 12, 1.2); L2.position.set(-2.4, 3.2, 0); g.add(L2);
  const L = new PointLight(0xffc070, 2.4, 14, 1.2); L.position.set(0.8, 3.0, 0); g.add(L);
  return L;
}
function chest(g) {
  const B = [paint(place(new BoxGeometry(0.8, 0.56, 1.1), 0, 0.28, 0), 0x7a4a22)];
  for (const z of [-0.45, 0.45]) B.push(paint(place(new BoxGeometry(0.84, 0.58, 0.06), 0, 0.29, z), 0xd8a830));
  B.push(paint(place(new BoxGeometry(0.84, 0.05, 1.14), 0, 0.56, 0), 0xd8a830));
  for (let i = 0; i < 9; i++) B.push(paint(place(new SphereGeometry(0.08, 6, 4), (i % 3 - 1) * 0.2, 0.58, (Math.floor(i / 3) - 1) * 0.28), i % 2 ? 0xffd84a : 0xf0c030));   // gold inside
  const body = vmesh(B, 'bt-chest'); body.position.set(CHEST.x, 0, CHEST.z); g.add(body);
  const lg = merge([paint(place(new BoxGeometry(0.82, 0.2, 1.12), -0.41, 0.1, 0), 0x8a5428), paint(place(new BoxGeometry(0.86, 0.04, 0.06), -0.41, 0.2, -0.45), 0xd8a830), paint(place(new BoxGeometry(0.86, 0.04, 0.06), -0.41, 0.2, 0.45), 0xd8a830)]);
  const lid = quiet(new Mesh(lg, vmat()), 'bt-lid'); lid.position.set(CHEST.x + 0.41, 0.58, CHEST.z); g.add(lid);
  const hg = merge([paint(place(new BoxGeometry(0.04, 0.18, 0.13), 0, 0, 0), 0xe8c040), paint(place(new CylinderGeometry(0.03, 0.03, 0.05, 8), -0.03, 0.02, 0, 0, 0, Math.PI / 2), 0x3a2a10)]);
  const locks = quiet(new InstancedMesh(hg, vmat(), 3), 'bt-locks'); g.add(locks);
  const gm = glowMat(0xffd070, 0.0); gm.map = tex(128, 128, (x, w) => { const r = x.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,240,180,1)'); r.addColorStop(0.5, 'rgba(255,200,90,.5)'); r.addColorStop(1, 'rgba(255,180,60,0)'); x.fillStyle = r; x.fillRect(0, 0, w, w); });
  const glow = quiet(new Mesh(new PlaneGeometry(2.2, 2.0), gm), 'bt-glow'); glow.position.set(CHEST.x, 1.1, CHEST.z); glow.rotation.y = -Math.PI / 2; glow.visible = false; g.add(glow);
  const A = atlas(1, 1, 256, (x, i, w, h) => { x.fillStyle = '#f4e2b4'; x.fillRect(10, 30, w - 20, h - 60); x.strokeStyle = '#8a5a2a'; x.lineWidth = 6; x.strokeRect(20, 40, w - 40, h - 80); x.fillStyle = '#c83a3a'; x.beginPath(); x.arc(w - 60, h - 70, 18, 0, 7); x.fill();
    x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#4a2a10'; x.font = 'bold 26px ' + FONT; x.fillText('תעודת קונדסאי', w / 2, 100); x.fillText('של כבוד', w / 2, 134); x.font = '40px serif'; x.fillText('🔑', w / 2, 186); });
  const cert = quadSet([{ x: CHEST.x, y: 0.7, z: CHEST.z, w: 0.7, h: 0.7, yaw: -Math.PI / 2, flat: false, cell: 0 }], A, 1, 1, 'bt-cert'); cert.visible = false; g.add(cert);
  return { body, lid, locks, glow, cert };
}
function setLocks(C, open) { const o = new Object3D(); LOCK_Z.forEach((z, j) => { o.position.set(CHEST.x - 0.42, 0.45, CHEST.z + z); o.scale.setScalar(open[j] ? 0 : 1); o.updateMatrix(); C.locks.setMatrixAt(j, o.matrix); }); C.locks.instanceMatrix.needsUpdate = true; }

BUILDERS[ROOM_ID] = () => {
  const g = new Group(); g.name = ROOM_ID; g.position.y = FLOOR_Y;
  const light = shell(g), C = chest(g);
  const S = { g, C, light, open: [false, false, false], opening: -1, won: false, T: 0 };
  setLocks(C, S.open);
  const marker = new Object3D(); marker.name = 'bt-room-marker'; marker.userData.onTeardown = () => { if (R.cur === S) R.cur = null; }; g.add(marker);
  R.cur = S;
  const t = 0.15, cols = [{ type: 'box', x: 0, z: -D / 2 - t, hw: W / 2, hd: 0.3, angle: 0 }, { type: 'box', x: 0, z: D / 2 + t, hw: W / 2, hd: 0.3, angle: 0 }, { type: 'box', x: W / 2 + t, z: 0, hw: 0.3, hd: D / 2, angle: 0 },
    { type: 'box', x: -W / 2 - t, z: -2.4, hw: 0.3, hd: 1.6, angle: 0 }, { type: 'box', x: -W / 2 - t, z: 2.4, hw: 0.3, hd: 1.6, angle: 0 }, { type: 'box', x: CHEST.x, z: CHEST.z, hw: 0.45, hd: 0.6, angle: 0 }];
  const portals = [{ x: -W / 2 + 0.4, z: 0, r: 0.7, to: 'staircase', at: { ...OUT_AT } }];
  for (const p of portals) p.armed = false;
  return { group: g, colliders: cols, portals, spawn: { ...SPAWN, y: FLOOR_Y }, update(dt) {
    S.T += dt; light.intensity = (S.won ? 3.6 : 2.4) + Math.sin(S.T * 7) * 0.12;
    if (S.opening >= 0) { S.opening = Math.min(1, S.opening + dt / 1.4); const u = S.opening; C.lid.rotation.z = -1.9 * u * u * (3 - 2 * u); C.glow.visible = true; C.glow.material.opacity = 0.5 * u + Math.sin(S.T * 4) * 0.08 * u; C.cert.visible = u > 0.5; C.cert.position.y = Math.min(0.9, (u - 0.5) * 2) * 0.9; }
  } };
};
export const roomApi = {
  lock(j, on) { const S = R.cur; if (!S) return; S.open[j] = !on; setLocks(S.C, S.open); },
  sync(open, won) { const S = R.cur; if (!S) return; S.open = open.slice(); setLocks(S.C, S.open); if (won) { S.won = true; S.opening = 1; } },
  openChest() { const S = R.cur; if (!S) return; S.won = true; S.opening = 0; },
  state: () => { const S = R.cur; return S ? { open: S.open.slice(), won: S.won, lid: +S.C.lid.rotation.z.toFixed(2), glow: S.C.glow.visible } : null; },
};
void T;
