// Fred and George's items in free play, part 1 (briefs/2026-11-29-weasleys-decisions.md): the glowing-nose sweet (20 s; use
// again to stop), the listening ear (a string snakes to the nearest person or door, a funny overheard bubble), the distraction
// toy (a little horn on legs scurries off, a puff of smoke, people nearby turn to look), the magic fireworks (outdoors a star /
// dragon sparkle show in the sky for 6 s, indoors a small fountain; soft sparks, never a flash), the sparkle quill ("הארי" in
// floating gold letters for 6 s, written right to left) and the bubble wand (shiny bubbles that pop into tiny stars).
// World space on the game scene; each thing is one small mesh (1 draw while it shows). Part 2 (pet, hat, the dispatcher): -items2.js.
import { Group, Mesh, InstancedMesh, SphereGeometry, ConeGeometry, CylinderGeometry, PlaneGeometry, TubeGeometry, CatmullRomCurve3, MeshStandardMaterial, MeshBasicMaterial, Object3D, Vector3, Color } from 'three';
import { place, paint, merge, FONT } from './adventure-b3-map-build.js';
import { headAt, canvasTex } from './hogsmeade-shop.js';
import { WZ } from './weasley-words.js';

const G = () => window.__game;
export const fx = (k, ...a) => { try { const fi = G().freecast && G().freecast._internal; if (fi && fi[k]) fi[k](...a); } catch { /* ok */ } };
export const bub = (p, text, sec = 3.2) => { I.last = text; try { window.HPFun.say(p, text, sec); } catch { /* ok */ } };
const _v = new Vector3(), _w = new Vector3(), _o = new Object3D(), _c = new Color();
const SOFT = [0xffd76a, 0xff8ac0, 0x9ad0ff, 0xb88aff, 0x8ae0a0];
export const I = { root: null, last: '', uses: {}, nose: null, noseT: 0, ear: null, decoy: null, fw: null, quill: null, bub: null, look: null };
const quiet = (m, name) => { m.name = name; m.raycast = () => {}; m.frustumCulled = false; m.visible = false; return m; };
export function root() { if (!I.root) { I.root = new Group(); I.root.name = 'wz-items'; G().scene.add(I.root); } return I.root; }
const count = (id) => { I.uses[id] = (I.uses[id] || 0) + 1; };
export const outdoors = () => { try { const a = G().interiors.active; return !a || a === 'b3hogsmeade'; } catch { return true; } };
// Harry's right hand (the rigged hero's hand bone), else beside him
let _hb = null, _hbOf = null;
export function handAt(out) {
  const pl = G().player; if (_hbOf !== pl.model) { _hbOf = pl.model; _hb = null; try { pl.model.traverse(o => { if (!_hb && o.isBone && /hand_r$|righthand$/i.test(o.name)) _hb = o; }); } catch { /* ok */ } }
  if (_hb) { _hb.getWorldPosition(out); return out; }
  return out.set(pl.pos.x + Math.cos(pl.yaw) * 0.3, pl.pos.y + 0.9, pl.pos.z - Math.sin(pl.yaw) * 0.3);
}
const fwd = (d, out) => { const pl = G().player, y = pl.model ? pl.model.rotation.y : pl.yaw; return out.set(pl.pos.x + Math.sin(y) * d, pl.pos.y, pl.pos.z + Math.cos(y) * d); };

// ---------------- the glowing nose ----------------
export function useNose() {
  root(); if (!I.nose) { I.nose = quiet(new Mesh(new SphereGeometry(0.05, 12, 8), new MeshStandardMaterial({ color: 0xd83a3a, emissive: new Color(0xff3a3a), emissiveIntensity: 0.8, roughness: 0.4 })), 'wz-nose'); I.root.add(I.nose); }
  if (I.noseT > 0) { I.noseT = 0; I.nose.visible = false; I.noseOff = (I.noseOff || 0) + 1; return 'off'; }
  count('wz_nose'); I.noseT = 20; return 'on';
}
// ---------------- the listening ear ----------------
const PEOPLE = /^(wz-fred|wz-george|zonko-shopkeeper|broom-rosmerta)$/;
function nearest() {
  const g = G(), p = g.player.pos; let best = null, bd = 14;
  const look = (o) => { if (!o.visible) return; o.getWorldPosition(_w); const d = Math.hypot(_w.x - p.x, _w.z - p.z); if (d < bd && d > 0.6) { bd = d; best = { x: _w.x, y: _w.y + 1.5, z: _w.z, who: o.name }; } };
  try { const r = g.interiors.room; if (r && r.group) r.group.traverse(o => { if (PEOPLE.test(o.name) || /filch/i.test(o.name)) look(o); }); } catch { /* ok */ }
  try { const st = g.hogsmeade.state(); if (st.filch && g.interiors.room) { const oy = g.interiors.room.group.position.y; const d = Math.hypot(st.filch.x - p.x, st.filch.z - p.z); if (d < bd) { bd = d; best = { x: st.filch.x, y: oy + 1.8, z: st.filch.z, who: 'filch' }; } } } catch { /* ok */ }
  if (!best) { fwd(3.2, _w); best = { x: _w.x, y: _w.y + 1.3, z: _w.z, who: 'door' }; }
  return best;
}
export function useEar() {
  root(); count('wz_ear'); const t = nearest();
  if (!I.ear) { I.ear = quiet(new Mesh(new CylinderGeometry(0.01, 0.01, 0.1, 4), new MeshStandardMaterial({ color: 0xe8b090, roughness: 0.6 })), 'wz-ear'); I.root.add(I.ear); }
  I.ear.visible = true; I.earS = { t: 0, to: new Vector3(t.x, t.y, t.z), who: t.who, said: false, line: WZ.overheard[(I.uses.wz_ear - 1) % WZ.overheard.length] };
  return t.who;
}
function earGeo(k, retract) {
  handAt(_v); const E = I.earS, to = E.to, pts = [];
  for (let i = 0; i <= 8; i++) { const u = (i / 8) * k; pts.push(new Vector3(_v.x + (to.x - _v.x) * u + Math.sin(u * 9 + E.t * 4) * 0.12 * (1 - u), _v.y + (to.y - _v.y) * u + Math.sin(u * Math.PI) * 0.25, _v.z + (to.z - _v.z) * u + Math.cos(u * 7 + E.t * 3) * 0.12 * (1 - u))); }
  if (I.ear.geometry) I.ear.geometry.dispose(); I.ear.geometry = new TubeGeometry(new CatmullRomCurve3(pts), 24, 0.012, 4, false);
  return retract;
}
// ---------------- the distraction toy ----------------
export function useDecoy() {
  root(); count('wz_decoy');
  if (!I.decoy) { const P = [paint(place(new ConeGeometry(0.09, 0.26, 10), 0, 0.2, 0, -Math.PI / 2, 0, 0), 0x2a2430), paint(place(new CylinderGeometry(0.11, 0.11, 0.03, 10), 0, 0.2, 0.13, Math.PI / 2, 0, 0), 0xc8a04e)];
    for (const [x, z] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) P.push(paint(place(new CylinderGeometry(0.012, 0.012, 0.14, 4), x, 0.07, z), 0x2a2430));
    I.decoy = quiet(new Mesh(merge(P), new MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })), 'wz-decoy'); I.root.add(I.decoy); }
  const pl = G().player, y = pl.model ? pl.model.rotation.y : pl.yaw; let dir = y;
  for (let k = 0; k < 8; k++) { const a = y + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.6; let ok = true; try { ok = !pl._blocked(pl.pos.x + Math.sin(a) * 2.5, pl.pos.z + Math.cos(a) * 2.5, 0.2); } catch { ok = true; } if (ok) { dir = a; break; } }
  fwd(0.6, _v); I.decoyS = { t: 0, x: _v.x, z: _v.z, y: pl.pos.y, dir, done: false };
  I.decoy.visible = true; fx('burst', _v.x, pl.pos.y + 0.2, _v.z, 0xd8d0d8, 12, 0.8, 0.9, 0.22, 0.1);
  bub(_w.set(pl.pos.x, pl.pos.y + 2.2, pl.pos.z), WZ.decoy, 2.6);
  return true;
}
// ---------------- the magic fireworks ----------------
export function useFireworks() { count('wz_fireworks'); const pl = G().player, out = outdoors(); fwd(out ? 9 : 1.2, _v); I.fw = { t: 0, out, x: _v.x, y: pl.pos.y + (out ? 9 : 0.1), z: _v.z, k: 0, next: 0.3 }; bub(_w.set(pl.pos.x, pl.pos.y + 2.2, pl.pos.z), WZ.fireworks, 2.6); return out ? 'sky' : 'fountain'; }
function star(F, col) { for (let i = 0; i < 30; i++) { const s = i / 30, a = Math.PI / 2 + s * Math.PI * 2, k = Math.floor(s * 10), f = (s * 10) % 1, r0 = k % 2 ? 0.45 : 1, r1 = k % 2 ? 1 : 0.45, r = (r0 + (r1 - r0) * f) * 2.2;
  fx('emit', F.x + Math.cos(a) * r * 0.2, F.y + Math.sin(a) * r * 0.2, F.z, Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, 0, 1.8, 0.2, col, -0.1); } }
function dragon(F, u, col) { const x = F.x - 4 + u * 8, y = F.y + Math.sin(u * 9) * 1.2; for (let i = 0; i < 3; i++) fx('emit', x, y + (i - 1) * 0.15, F.z, 0, 0.1, 0, 1.6, 0.22, col, -0.05); if (u > 0.95) for (const s of [-1, 1]) fx('emit', x + 0.3, y + 0.3 * s, F.z, 0.6, 0.4 * s, 0, 1.4, 0.2, 0xffd76a, 0); }
// ---------------- the sparkle quill ----------------
function quillTex(k) { return canvasTex(512, 160, (x, w, h) => { x.clearRect(0, 0, w, h); x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.font = 'bold 120px ' + FONT;
  x.shadowColor = 'rgba(255,200,80,.9)'; x.shadowBlur = 18; x.fillStyle = '#ffd76a'; x.fillText(WZ.quillName.slice(0, k), w - 40, h / 2 + 6); }); }
export function useQuill() {
  root(); count('wz_quill');
  if (!I.quill) { I.quill = quiet(new Mesh(new PlaneGeometry(1.5, 0.47), new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })), 'wz-quill'); I.root.add(I.quill); }
  I.quillS = { t: 0, k: -1 }; I.quill.visible = true; return true;
}
// ---------------- the bubble wand ----------------
const NB = 24;
export function useBubbles() {
  root(); count('wz_bubbles');
  if (!I.bub) { I.bub = quiet(new InstancedMesh(new SphereGeometry(0.07, 10, 8), new MeshStandardMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.5, metalness: 0.3, roughness: 0.05, depthWrite: false }), NB), 'wz-bubbles'); I.root.add(I.bub); }
  I.bubS = { t: 0, list: [], next: 0, popped: 0 }; I.bub.visible = true; I.bub.count = NB;
  const p = G().player.pos; bub(_w.set(p.x, p.y + 2.2, p.z), WZ.bubbles, 2.2); return true;
}
// ---------------- per frame ----------------
export function tickItems(dt, shown) {
  if (!I.root) return; const pl = G().player, cam = G().camera;
  if (I.nose) { if (I.noseT > 0) I.noseT -= dt; const on = I.noseT > 0 && shown; I.nose.visible = on;
    if (on) { headAt(_v); const y = pl.model ? pl.model.rotation.y : pl.yaw; I.nose.position.set(_v.x + Math.sin(y) * 0.13, _v.y - 0.03, _v.z + Math.cos(y) * 0.13); I.nose.material.emissiveIntensity = 0.75 + Math.sin(performance.now() / 600) * 0.15; } }
  if (I.earS && I.ear.visible) { const E = I.earS; E.t += dt;
    if (E.t < 1.2) earGeo(E.t / 1.2); else if (E.t < 5) { earGeo(1); if (!E.said) { E.said = true; bub(_w.copy(E.to).setY(E.to.y + 0.6), E.line, 3.6); } } else if (E.t < 5.8) earGeo(1 - (E.t - 5) / 0.8); else { I.ear.visible = false; } }
  if (I.decoyS && I.decoy.visible) { const D = I.decoyS; D.t += dt;
    if (D.t < 3) { const a = D.dir + Math.sin(D.t * 7) * 0.5, nx = D.x + Math.sin(a) * 1.4 * dt, nz = D.z + Math.cos(a) * 1.4 * dt; let ok = true; try { ok = !pl._blocked(nx, nz, 0.15); } catch { ok = true; } if (ok) { D.x = nx; D.z = nz; } else D.dir += 2;
      I.decoy.position.set(D.x, D.y + Math.abs(Math.sin(D.t * 14)) * 0.04, D.z); I.decoy.rotation.set(0, a, Math.sin(D.t * 20) * 0.1); I.look = { x: D.x, z: D.z, t: 1.5 }; }
    else if (!D.done) { D.done = true; I.decoy.visible = false; fx('burst', D.x, D.y + 0.2, D.z, 0xd8d0d8, 16, 1.0, 1.0, 0.26, 0.15); fx('burst', D.x, D.y + 0.3, D.z, 0xffd76a, 6, 0.8, 0.6, 0.12, -0.3); bub(_w.set(D.x, D.y + 0.9, D.z), WZ.look, 2.4); } }
  if (I.look) { I.look.t -= dt; if (I.look.t <= 0) I.look = null; }
  if (I.fw) { const F = I.fw; F.t += dt;
    if (F.out) { if (F.t >= F.next) { const k = F.k++; if (k === 0) star(F, 0xffd76a); else if (k === 1) star({ ...F, x: F.x + 3, y: F.y + 1 }, 0xff8ac0); else if (k === 2) star({ ...F, x: F.x - 3, y: F.y + 0.5 }, 0x9ad0ff); F.next = k < 2 ? F.t + 1.1 : 1e9; }
      if (F.t > 3.0 && F.t < 4.6) dragon(F, (F.t - 3.0) / 1.6, 0xff9a4a); if (F.t > 4.8 && !F.end) { F.end = true; star({ ...F, y: F.y + 1.5 }, 0xb88aff); } }
    else if ((F.acc = (F.acc || 0) + dt) > 0.07) { F.acc = 0; const a = Math.random() * 6.28; fx('emit', F.x, F.y, F.z, Math.cos(a) * 0.4, 1.6 + Math.random() * 0.6, Math.sin(a) * 0.4, 1.1, 0.12, SOFT[(Math.random() * 5) | 0], -1.6); }
    if (F.t > 6) I.fw = null; }
  if (I.quillS && I.quill.visible) { const Q = I.quillS; Q.t += dt; const k = Math.min(WZ.quillName.length, Math.floor(Q.t / 0.35) + 1);
    if (k !== Q.k) { Q.k = k; if (I.quill.material.map) I.quill.material.map.dispose(); I.quill.material.map = quillTex(k); I.quill.material.needsUpdate = true; }
    headAt(_v); fwd(1.1, _w); I.quill.position.set(_w.x, _v.y + 0.75, _w.z); I.quill.quaternion.copy(cam.quaternion);
    I.quill.material.opacity = Math.min(1, Q.t / 0.4, (6 - Q.t) / 0.6); if (Math.random() < 0.3) fx('emit', I.quill.position.x + (Math.random() - 0.5) * 1.4, I.quill.position.y + (Math.random() - 0.5) * 0.4, I.quill.position.z, 0, 0.2, 0, 0.8, 0.1, 0xffd76a, -0.2);
    if (Q.t > 6) I.quill.visible = false; }
  if (I.bubS && I.bub.visible) { const B = I.bubS; B.t += dt;
    if (B.t < 4 && B.t >= B.next && B.list.length < NB) { B.next = B.t + 0.16; handAt(_v); const y = pl.model ? pl.model.rotation.y : pl.yaw; B.list.push({ x: _v.x, y: _v.y + 0.1, z: _v.z, vx: Math.sin(y) * 0.5 + (Math.random() - 0.5) * 0.3, vz: Math.cos(y) * 0.5 + (Math.random() - 0.5) * 0.3, life: 1.8 + Math.random(), s: 0.7 + Math.random() * 0.7 }); }
    for (let i = 0; i < NB; i++) { const b = B.list[i];
      if (b && b.life > 0) { b.life -= dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += 0.35 * dt; if (b.life <= 0) { B.popped++; fx('burst', b.x, b.y, b.z, SOFT[i % 5], 5, 0.5, 0.5, 0.1, 0); } }
      _o.position.set(b ? b.x : 0, b ? b.y : -99, b ? b.z : 0); _o.scale.setScalar(b && b.life > 0 ? b.s : 0.0001); _o.updateMatrix(); I.bub.setMatrixAt(i, _o.matrix); }
    I.bub.instanceMatrix.needsUpdate = true; if (B.t > 4 && B.list.every(b => b.life <= 0)) I.bub.visible = false; }
}
export const itemsState = () => ({ uses: { ...I.uses }, nose: I.noseT > 0, noseT: +Math.max(0, I.noseT).toFixed(1), noseOff: I.noseOff || 0, ear: !!(I.ear && I.ear.visible), earWho: I.earS ? I.earS.who : null, earLine: I.earS ? I.earS.line : null,
  decoy: !!(I.decoy && I.decoy.visible), look: !!I.look, fireworks: I.fw ? (I.fw.out ? 'sky' : 'fountain') : null, quill: !!(I.quill && I.quill.visible), quillK: I.quillS ? I.quillS.k : 0, bubbles: !!(I.bub && I.bub.visible), popped: I.bubS ? I.bubS.popped : 0, last: I.last });
