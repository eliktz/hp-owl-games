// Galleons piece 2 (briefs/2026-11-28-galleons-decisions.md): the surprise box in free play. "לשים" puts it down (the shared
// ground slot, backpack-toys2.js); a tap pops the lid and a smiling star jumps out on a spring (1.2 s, sparkles); people within
// 6 m (the shopkeepers, Madam Rosmerta, the twins, roaming teachers, students) turn to it for a few seconds and the nearest one
// says "חה חה! 😄" (nobody near: Harry laughs); a tap again closes it and re-arms it. ONE mesh (1 draw): the body, the lid, the
// star with its face and the spring are one merged geometry whose parts are moved on the CPU while it animates (~600 vertices).
// The turning: after every other system ran (the backpack's hook comes after the rooms, roam.js and students.js), each person's
// yaw is set to a smoothed angle towards the box; when the look ends their own code turns them back. 180 s life, gone on leaving the room.
import { Mesh, BoxGeometry, SphereGeometry, CylinderGeometry, TorusGeometry, ExtrudeGeometry, Shape, MeshStandardMaterial, Vector3, BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { place, paint, merge } from './adventure-b3-map-build.js';
import { groundSpot } from './backpack-toys.js';
import { W } from './galleons-words.js';

const LIFE = 180, POP = 1.2, LOOK_S = 3.5, LOOK_R = 6;
const HINGE_Y = 0.32, HINGE_Z = -0.2;
const PEOPLE = /^(wz-fred|wz-george|zonko-shopkeeper|broom-rosmerta|roam-(?!glb|sparkle)[a-z0-9_-]+|student-[\w-]+)$/;
const _v = new Vector3();
const G = () => window.__game;
const fx = (k, ...a) => { try { const fi = G().freecast && G().freecast._internal; if (fi && fi[k]) fi[k](...a); } catch { /* ok */ } };
const sfx = (k, ...a) => { try { const s = window.HPFun && window.HPFun.sfx; if (s && s[k]) s[k](...a); } catch { /* no audio */ } };
const room = () => { try { return G().interiors.active || 'outdoors'; } catch { return 'outdoors'; } };
const X = { mesh: null, base: null, nbase: null, part: null, on: false, room: null, life: 0, open: false, t: 0, k: 0, pops: 0, closes: 0, looks: [], lookT: 0, said: null, turned: [], at: null };

function starShape() { const s = new Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.055 : 0.13, a = Math.PI / 2 + i * Math.PI / 5; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; }
function build() {
  if (X.mesh) return X.mesh;
  const body = merge([paint(place(new BoxGeometry(0.4, 0.32, 0.4), 0, 0.16, 0), 0x7a3ab8), paint(place(new BoxGeometry(0.41, 0.33, 0.07), 0, 0.165, 0), 0xe8c040), paint(place(new BoxGeometry(0.07, 0.33, 0.41), 0, 0.165, 0), 0xe8c040)]);
  const lid = merge([paint(place(new BoxGeometry(0.44, 0.07, 0.44), 0, 0.355, 0), 0x8a4ad8), paint(place(new BoxGeometry(0.45, 0.075, 0.08), 0, 0.355, 0), 0xe8c040),
    paint(place(new SphereGeometry(0.045, 8, 6), -0.04, 0.41, 0, 0, 0, 0, 1.3, 0.8, 0.8), 0xd84a9a), paint(place(new SphereGeometry(0.045, 8, 6), 0.04, 0.41, 0, 0, 0, 0, 1.3, 0.8, 0.8), 0xd84a9a)]);
  const star = merge([paint(new ExtrudeGeometry(starShape(), { depth: 0.04, bevelEnabled: false }).translate(0, 0.62, -0.02), 0xffd84a),
    paint(place(new SphereGeometry(0.014, 6, 4), -0.03, 0.645, 0.025), 0x2a1a10), paint(place(new SphereGeometry(0.014, 6, 4), 0.03, 0.645, 0.025), 0x2a1a10),
    paint(place(new TorusGeometry(0.03, 0.007, 4, 10, Math.PI), 0, 0.615, 0.024, 0, 0, Math.PI), 0xb8301a)]);
  const coils = []; for (let i = 0; i < 5; i++) coils.push(paint(place(new TorusGeometry(0.04, 0.007, 4, 12), 0, 0.06 + i * 0.1, 0, Math.PI / 2, 0, 0), 0xc8c8d0));
  coils.push(paint(new CylinderGeometry(0.006, 0.006, 0.5, 4).translate(0, 0.3, 0), 0xc8c8d0));
  const spring = merge(coils), parts = [body, lid, star, spring];
  const geo = mergeGeometries(parts, false), n = geo.attributes.position.count, part = new Uint8Array(n);
  let o = 0; parts.forEach((g, i) => { part.fill(i, o, o + g.attributes.position.count); o += g.attributes.position.count; });
  X.base = Float32Array.from(geo.attributes.position.array); X.nbase = Float32Array.from(geo.attributes.normal.array); X.part = part;
  geo.attributes.position.setUsage(35048); geo.attributes.normal.setUsage(35048);   // (DynamicDrawUsage)
  const m = new Mesh(geo, new MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })); m.name = 'bag-box'; m.raycast = () => {}; m.frustumCulled = false; m.visible = false;
  G().scene.add(m); X.mesh = m; pose(0); return m;
}
// k: 0 closed .. 1 open (the lid swings back, the star rises on its spring with an overshoot)
function pose(k) {
  const P = X.mesh.geometry.attributes.position, N = X.mesh.geometry.attributes.normal, b = X.base, nb = X.nbase;
  const th = -1.9 * Math.min(1, k * 1.6), c = Math.cos(th), s = Math.sin(th);
  const t = X.open ? Math.min(1, X.t / POP) : 0, ext = k <= 0 ? 0 : X.open ? 1 - Math.exp(-5 * t) * Math.cos(9 * t) : k, sc = 0.25 + 0.75 * Math.min(1.2, ext);
  for (let i = 0; i < X.part.length; i++) {
    const j = i * 3, pt = X.part[i]; let x = b[j], y = b[j + 1], z = b[j + 2], nx = nb[j], ny = nb[j + 1], nz = nb[j + 2];
    if (pt === 1) { const yy = y - HINGE_Y, zz = z - HINGE_Z; y = HINGE_Y + yy * c - zz * s; z = HINGE_Z + yy * s + zz * c; const n1 = ny * c - nz * s, n2 = ny * s + nz * c; ny = n1; nz = n2; }
    else if (pt === 2) { x *= sc; y = 0.12 + (y - 0.62) * sc + ext * 0.5; z *= sc; }
    else if (pt === 3) { y = 0.05 + (y - 0.05) * Math.max(0.02, ext); }
    P.array[j] = x; P.array[j + 1] = y; P.array[j + 2] = z; N.array[j] = nx; N.array[j + 1] = ny; N.array[j + 2] = nz;
  }
  P.needsUpdate = true; N.needsUpdate = true;
}
export function putAwayBox() { if (!X.on) return false; X.on = false; X.open = false; X.k = 0; X.lookT = 0; if (X.mesh) X.mesh.visible = false; return true; }
export function useBox(okScreen = null) {
  // (okScreen: the box's middle, ~20 px above its foot, must be free to tap)
  build(); X.at = groundSpot([1.2, 1.6, 2.0], 0.3, okScreen ? (q) => okScreen({ x: q.x, y: q.y - 20, on: q.on }) : null); X.room = room(); X.life = LIFE; X.on = true; X.open = false; X.k = 0; X.t = 0; pose(0);
  const p = G().player.pos; X.mesh.position.copy(X.at); X.mesh.rotation.set(0, Math.atan2(p.x - X.at.x, p.z - X.at.z), 0);
  fx('burst', X.at.x, X.at.y + 0.2, X.at.z, 0xd8b0ff, 10, 0.9, 0.5, 0.12, -0.4); sfx('tink', 1);
  return true;
}
function people() {
  const out = [], seen = new Set(), at = X.at;
  const look = (o) => { if (seen.has(o) || !o.visible || !PEOPLE.test(o.name || '')) return; seen.add(o); o.getWorldPosition(_v); const d = Math.hypot(_v.x - at.x, _v.z - at.z); if (d <= LOOK_R) out.push({ o, d, yaw: o.rotation.y, x: _v.x, y: _v.y, z: _v.z }); };
  try { G().scene.traverse(look); } catch { /* ok */ }
  return out.sort((a, b) => a.d - b.d);
}
export function tapBox() {
  if (!X.on) return false;
  if (!X.open) {
    X.open = true; X.t = 0; X.pops++; sfx('pop'); setTimeout(() => sfx('sparkle'), 200);
    fx('burst', X.at.x, X.at.y + 0.5, X.at.z, 0xffe07a, 18, 1.8, 0.8, 0.16, -0.5); fx('burst', X.at.x, X.at.y + 0.5, X.at.z, 0xff9ad8, 10, 1.4, 0.7, 0.14, -0.6);
    X.looks = people(); X.lookT = LOOK_S; X.turned = X.looks.map(p => p.o.name);
    const who = X.looks[0], at = who ? _v.set(who.x, who.y + 2.1, who.z) : _v.set(G().player.pos.x, G().player.pos.y + 2.2, G().player.pos.z);
    X.said = who ? who.o.name : 'harry';
    try { window.HPFun.say(at.clone(), W.haha, 2.6); } catch { /* ok */ }
    return true;
  }
  X.open = false; X.t = 0; X.closes++; sfx('tink', 0); return true;
}
export function tickBox(dt, ok) {
  if (!X.on) return;
  X.life -= dt; if (X.life <= 0 || room() !== X.room) { putAwayBox(); return; }
  X.mesh.visible = ok; X.t += dt;
  const want = X.open ? 1 : 0, k0 = X.k; X.k += Math.sign(want - X.k) * Math.min(Math.abs(want - X.k), dt / (X.open ? 0.25 : 0.4));
  if (X.k !== k0 || (X.open && X.t <= POP + 0.05)) pose(X.k);
  if (X.open && X.t < POP && Math.random() < 0.6) fx('emit', X.at.x, X.at.y + 0.5 + Math.random() * 0.3, X.at.z, (Math.random() - 0.5) * 1.2, 0.8 + Math.random() * 0.6, (Math.random() - 0.5) * 1.2, 0.7, 0.12, [0xffe07a, 0xff9ad8, 0x9ad0ff][(Math.random() * 3) | 0], -0.6);
  if (X.lookT > 0) {
    X.lookT -= dt;
    for (const p of X.looks) {
      p.o.getWorldPosition(_v); const tgt = Math.atan2(X.at.x - _v.x, X.at.z - _v.z);
      let d = tgt - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * Math.min(1, dt * 5); p.o.rotation.y = p.yaw;
    }
  }
}
export const boxAt = () => new Vector3(X.at.x, X.at.y + 0.25, X.at.z);
export function boxScreen() {
  if (!X.on || !X.mesh || !X.mesh.visible) return null; const c = G().adventures && G().adventures._ctx; if (!c) return null;
  return c.screen(_v.set(X.at.x, X.at.y + 0.25, X.at.z), { x: 0, y: 0, on: false });
}
export const boxState = () => (X.on ? { open: X.open, k: +X.k.toFixed(2), pops: X.pops, closes: X.closes, looking: X.lookT > 0, turned: X.turned.slice(), said: X.said, visible: !!(X.mesh && X.mesh.visible),
  x: +X.at.x.toFixed(2), z: +X.at.z.toFixed(2), facing: X.looks.map(p => { p.o.getWorldPosition(_v); let d = Math.atan2(X.at.x - _v.x, X.at.z - _v.z) - p.o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); return { who: p.o.name, off: +Math.abs(d).toFixed(2) }; }) } : null);
