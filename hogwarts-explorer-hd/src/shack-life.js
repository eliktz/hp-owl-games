// The Shrieking Shack's friendly life (decisions brief): every "spooky" thing turns out friendly.
//  - ground floor: an owl on the beam that turns its head to watch Harry and hoots a "הוּ-הוּ" bubble (a tap: a kind word)
//  - upstairs: a mouse that peeks from its hole and darts back (only ever 0.35 m out of the wall, never towards Harry);
//    the closet door (the model's Shack_Upper_Door) creaks open by itself, slowly, with a "קְרִיק" bubble, and shows a coin
//  - hidden coins, 1 each, once ever (the wallet): behind the piano, under the four-poster, in the closet, and on the beam
//    (Accio brings it down; a tap works after two tries, so it is never stuck). Walking up to a coin (or a tap) collects it.
// One owl mesh, one mouse mesh, one coin InstancedMesh + one glow (<= 5 draws). Free play and the Shack's own mission.
import { CanvasTexture, SRGBColorSpace, Mesh, Group, InstancedMesh, SphereGeometry, ConeGeometry, CylinderGeometry, TorusGeometry, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial, AdditiveBlending, Color, Object3D, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { place, paint, merge, softTex } from './adventure-b3-map-build.js';
import { SK } from './shack-words.js';

// [key, floor, x, y, z, how] (room frame; y = the coin's centre)
export const COINS = [['piano', 'ground', -3.75, 0.3, -2.05, 'walk'], ['beam', 'ground', 1.2, 2.74, 0.4, 'accio'], ['bed', 'upper', -1.4, 0.14, -1.2, 'walk'], ['closet', 'upper', -4.2, 0.55, 2.4, 'walk']];
const NOTE = { x: 0.95, y: 1.45, z: 3.43 };   // the mission's note, pinned inside by the door (a tap offers it)
const OWL = { x: -1.5, y: 2.6, z: 0.4 }, HOLE = { x: 2.0, z: -3.5 }, HINGE = { x: -4.0, z: 2.8 };
const BEAM_LAND = { x: 1.3, y: 0.25, z: -0.2 }, R_GET = 1.3;
const _o = new Object3D(), _v = new Vector3(), _w = new Vector3();
const G = () => window.__game;
const has = (k) => { try { return !!window.HPWallet.has('shack:' + k); } catch { return false; } };
const sayAt = (x, y, z, t, s = 3.2) => { try { window.HPFun.say(_w.set(x, y, z), t, s); } catch { /* ok */ } };
const sayHarry = (t) => { const p = G().player.pos; sayAt(p.x, p.y + 2.2, p.z, t); };
const L = { got: 0, taps: 0, beamTaps: 0, accio: 0, hoots: 0, peeks: 0, door: 0, tapInstalled: false, target: null };

function owlMesh() {
  const B = [], H = [];
  B.push(paint(place(new SphereGeometry(0.16, 10, 8), 0, 0.17, 0, 0, 0, 0, 1, 1.25, 0.95), 0x8a6a4a));
  B.push(paint(place(new SphereGeometry(0.11, 8, 6), 0, 0.15, 0.08, 0, 0, 0, 1, 1.2, 0.5), 0xd8c8a8));   // the pale chest
  for (const s of [-1, 1]) B.push(paint(place(new ConeGeometry(0.03, 0.06, 4), s * 0.06, 0.01, 0.06), 0xd0a040));   // feet
  H.push(paint(place(new SphereGeometry(0.13, 10, 8), 0, 0, 0), 0x9a7a54));
  H.push(paint(place(new SphereGeometry(0.1, 10, 6), 0, 0, 0.06, 0, 0, 0, 1.15, 0.9, 0.5), 0xe8dcc0));       // the facial disc
  for (const s of [-1, 1]) { H.push(paint(place(new SphereGeometry(0.035, 8, 6), s * 0.045, 0.015, 0.11), 0xf0c040)); H.push(paint(place(new SphereGeometry(0.018, 6, 4), s * 0.045, 0.015, 0.138), 0x1a1208)); H.push(paint(place(new ConeGeometry(0.03, 0.07, 4), s * 0.07, 0.11, 0, 0, 0, -s * 0.3), 0x7a5a3a)); }
  H.push(paint(place(new ConeGeometry(0.018, 0.045, 4), 0, -0.03, 0.13, Math.PI / 2.2, 0, 0), 0xc89030));
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const g = new Group(); g.name = 'sk-owl'; const body = new Mesh(merge(B), mat), head = new Mesh(merge(H), mat);
  head.position.y = 0.42; g.add(body, head); for (const m of [body, head]) m.raycast = () => {};
  return { g, head };
}
function mouseMesh() {
  const P = [paint(place(new SphereGeometry(0.05, 8, 6), 0, 0.04, 0, 0, 0, 0, 1, 0.8, 1.5), 0x8a8078), paint(place(new SphereGeometry(0.035, 8, 6), 0, 0.05, 0.07), 0x9a9088)];
  for (const s of [-1, 1]) { P.push(paint(place(new SphereGeometry(0.022, 6, 4), s * 0.028, 0.085, 0.06, 0, 0, 0, 1, 1, 0.4), 0xd8a0a0)); P.push(paint(place(new SphereGeometry(0.008, 4, 3), s * 0.015, 0.06, 0.1), 0x101010)); }
  P.push(paint(place(new CylinderGeometry(0.006, 0.004, 0.12, 4), 0, 0.03, -0.12, Math.PI / 2.3, 0, 0), 0xc89090));
  const m = new Mesh(merge(P), new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })); m.name = 'sk-mouse'; m.raycast = () => {}; return m;
}
function coinMeshes(n) {
  const strip = (g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); return q; };
  const geo = mergeGeometries([new CylinderGeometry(0.1, 0.1, 0.018, 20).rotateX(Math.PI / 2), new TorusGeometry(0.1, 0.012, 6, 20)].map(strip), false);
  const im = new InstancedMesh(geo, new MeshStandardMaterial({ color: 0xf2c440, metalness: 0.75, roughness: 0.28, emissive: new Color(0xb07a10), emissiveIntensity: 0.6 }), n); im.name = 'sk-coins'; im.frustumCulled = false; im.raycast = () => {};
  const gl = new InstancedMesh(new PlaneGeometry(0.62, 0.62), new MeshBasicMaterial({ map: softTex(), color: 0xffd860, transparent: true, opacity: 0.55, depthWrite: false, blending: AdditiveBlending, toneMapped: false }), n); gl.name = 'sk-coins-glow'; gl.frustumCulled = false; gl.raycast = () => {};
  return { im, gl };
}

export function attachLife(R) {
  const S = R.life = { T: 0, coins: COINS.filter(c => c[1] === R.floor).map(c => ({ k: c[0], x: c[2], y: c[3], z: c[4], how: c[5], fall: 0, down: false })), owl: null, mouse: null, doorK: 0, doorOn: false, peekT: 5, hootT: 6, said: {} };
  const cm = coinMeshes(Math.max(1, S.coins.length)); R.g.add(cm.im, cm.gl); S.cm = cm;
  if (R.floor === 'ground') { const t = document.createElement('canvas'); t.width = 96; t.height = 120; const x = t.getContext('2d'); x.fillStyle = '#e8dcb8'; x.fillRect(6, 6, 84, 108); x.fillStyle = '#7a5a3a'; for (let i = 0; i < 6; i++) x.fillRect(16, 26 + i * 13, 64 - (i % 3) * 12, 4); x.fillStyle = '#b03030'; x.beginPath(); x.arc(48, 14, 6, 0, 7); x.fill();
    const tex = new CanvasTexture(t); tex.colorSpace = SRGBColorSpace; const n = new Mesh(new PlaneGeometry(0.32, 0.4), new MeshBasicMaterial({ map: tex })); n.position.set(NOTE.x, NOTE.y, NOTE.z); n.rotation.y = Math.PI; n.name = 'sk-note'; n.raycast = () => {}; R.g.add(n);
    S.owl = owlMesh(); S.owl.g.position.set(OWL.x, OWL.y, OWL.z); R.g.add(S.owl.g); addAccio(R, S); }
  else { S.mouse = mouseMesh(); S.mouse.position.set(HOLE.x, 0, HOLE.z + 0.02); S.mouse.visible = false; R.g.add(S.mouse); }
  R.onModel = (R2) => { S.door = R2.model.getObjectByName('Shack_Upper_Door') || null; };
  installTap();
}
// Accio fetches the beam coin (the quests' cast path: freecast's TARGETS); removed when the room goes
function addAccio(R, S) {
  const FI = (() => { try { return G().freecast._internal; } catch { return null; } })(); if (!FI || !Array.isArray(FI.TARGETS)) return;
  const c = S.coins.find(q => q.k === 'beam'); if (!c) return;
  if (L.target) { const i = FI.TARGETS.indexOf(L.target); if (i >= 0) FI.TARGETS.splice(i, 1); }
  L.target = { id: 'shack-beam-coin', spells: ['accio'], overhead: true, at: (o) => o.set(c.x, R.g.position.y + c.y, c.z), ok: () => !R.torn && G().interiors.active === R.id && !c.down && !has('beam'), cast: (k) => { if (k === 'accio') { L.accio++; drop(c); } } };
  FI.TARGETS.push(L.target);
}
function drop(c) { if (c.down) return; c.down = true; c.fall = 0.001; sayHarry(SK.beamTap); }
function collect(R, c) {
  if (has(c.k)) return; let ok = false; try { ok = window.HPWallet.earn('shack:' + c.k, 1, { once: true }); } catch { ok = false; }
  if (ok) { L.got++; try { window.HPWallet.note(SK.coin, 2200); } catch { /* ok */ } try { const fi = G().freecast._internal; fi.burst(c.x, R.g.position.y + c.y + 0.1, c.z, 0xffd860, 14, 1.2, 0.7, 0.14, -0.5); } catch { /* ok */ } }
}
export function tickLife(R, dt, busy) {
  const S = R.life; if (!S) return; S.T += dt; const T = S.T, g = G(), p = g.player.pos, y0 = R.g.position.y, cam = g.camera;
  // coins
  let n = 0;
  for (const c of S.coins) {
    if (has(c.k)) continue;
    let y = c.y, x = c.x, z = c.z;
    if (c.k === 'beam' && c.down) { c.fall = Math.min(1, c.fall + dt / 0.9); const u = c.fall; x = c.x + (BEAM_LAND.x - c.x) * u; z = c.z + (BEAM_LAND.z - c.z) * u; y = c.y + (BEAM_LAND.y - c.y) * u * u + Math.sin(u * Math.PI) * 0.4; if (u >= 1) { c.x = x; c.y = y; c.z = z; c.k === 'beam' && (c.landed = true); } }
    const reach = c.k === 'closet' ? S.doorK > 0.6 : (c.k !== 'beam' || c.landed);
    if (reach && !busy && Math.hypot(p.x - x, p.z - z) < R_GET) { collect(R, c); continue; }
    const vis = c.k !== 'closet' || S.doorK > 0.3;
    _o.position.set(x, y + Math.sin(T * 2 + n) * 0.04, z); _o.rotation.set(0, T * 0.9 + n, 0); _o.scale.setScalar(vis ? 1 : 0.0001); _o.updateMatrix(); S.cm.im.setMatrixAt(n, _o.matrix);
    _o.position.set(x, y, z); _o.quaternion.copy(cam.quaternion); _o.scale.setScalar(vis ? 1 : 0.0001); _o.updateMatrix(); S.cm.gl.setMatrixAt(n, _o.matrix); n++;
  }
  S.cm.im.count = n; S.cm.gl.count = n; S.cm.im.instanceMatrix.needsUpdate = true; S.cm.gl.instanceMatrix.needsUpdate = true;
  // the owl watches Harry (head only, gently), hoots now and then when he is near
  if (S.owl) {
    const want = Math.atan2(p.x - OWL.x, p.z - OWL.z), h = S.owl.head; let d = want - h.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); h.rotation.y += d * Math.min(1, dt * 2.5);
    h.rotation.z = Math.sin(T * 0.8) * 0.12; S.owl.g.position.y = OWL.y + Math.abs(Math.sin(T * 0.6)) * 0.01;
    S.hootT -= dt; if (S.hootT < 0 && !busy && Math.hypot(p.x - OWL.x, p.z - OWL.z) < 4) { S.hootT = 22; L.hoots++; sayAt(OWL.x, y0 + OWL.y + 0.8, OWL.z, SK.owl, 2.4); }
  }
  // the mouse peeks out and darts back (when Harry is not right there)
  if (S.mouse) {
    S.peekT -= dt; const far = Math.hypot(p.x - HOLE.x, p.z - HOLE.z) > 1.6;
    if (S.peekT < 0 && far) { S.peekT = 9 + Math.random() * 4; S.peek = 0; L.peeks++; if (!S.said.mouse && !busy) { S.said.mouse = 1; sayAt(HOLE.x, y0 + 0.9, HOLE.z + 0.6, SK.mouse, 2.6); } }
    if (S.peek !== undefined) { S.peek += dt; const u = S.peek < 1.2 ? Math.min(1, S.peek / 0.4) : Math.max(0, 1 - (S.peek - 1.2) / 0.25); S.mouse.visible = u > 0.02; S.mouse.position.z = HOLE.z + 0.02 + u * 0.35; S.mouse.rotation.y = Math.sin(S.peek * 9) * 0.2 * u; if (S.peek > 1.6 || !far) { S.peek = undefined; S.mouse.visible = false; } }
  }
  // the closet door creaks open by itself: 4 s after Harry comes up, if he is within 4.5 m of it (or after 10 s)
  if (R.floor === 'upper') {
    const dd = Math.hypot(p.x - HINGE.x, p.z - (HINGE.z - 0.4));
    if (!S.doorOn && !busy && ((T > 4 && dd < 4.5) || T > 10)) { S.doorOn = true; L.door++; sayAt(HINGE.x + 0.5, y0 + 2.2, HINGE.z - 0.4, SK.door, 3.5); }
    if (S.doorOn && S.doorK < 1) { S.doorK = Math.min(1, S.doorK + dt / 3.2); if (S.door) S.door.rotation.y = (100 * Math.PI / 180) * (S.doorK * S.doorK * (3 - 2 * S.doorK)); }
  }
}
// taps in the Shack: the owl (a kind word), the beam coin (two tries, then it falls), any coin within reach
function installTap() {
  if (L.tapInstalled) return; const view = document.getElementById('view'); if (!view) return; L.tapInstalled = true; let down = null;
  view.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; }, { passive: true });
  view.addEventListener('pointerup', (e) => { const d0 = down; down = null; try {
    if (!d0 || d0.id !== e.pointerId || Math.hypot(e.clientX - d0.x, e.clientY - d0.y) > 18 || performance.now() - d0.t > 900) return;
    const R = window.__shackApi && window.__shackApi.cur(); if (!R || R.torn || G().interiors.active !== R.id || !R.life) return;
    tapAt(R, e.clientX, e.clientY);
  } catch { /* never break the game's own taps */ } }, { passive: true });
}
export function tapAt(R, x, y) {
  const S = R.life, c = G().adventures && G().adventures._ctx; if (!S || !c) return null; const y0 = R.g.position.y, p = G().player.pos;
  const rad = Math.max(46, Math.min(innerWidth, innerHeight) * 0.08) * 1.6, near = (v) => { const s = c.screen(v); return s.on ? Math.hypot(s.x - x, s.y - y) : 1e9; };
  for (const q of S.coins) { if (has(q.k) || (q.k === 'closet' && S.doorK < 0.6)) continue; if (near(_v.set(q.x, y0 + q.y, q.z)) < rad) {
    L.taps++; if (q.k === 'beam' && !q.down) { L.beamTaps++; if (L.beamTaps >= 2) drop(q); else sayHarry(SK.beam); return 'beam'; }
    if (Math.hypot(p.x - q.x, p.z - q.z) < 3.2) { collect(R, q); return q.k; } return null; } }
  if (R.floor === 'ground' && near(_v.set(NOTE.x, y0 + NOTE.y, NOTE.z)) < rad) { L.taps++; L.note = (L.note || 0) + 1; try { const A = G().adventures; if (A && !A.state().quest) A.start('shack-secrets'); } catch { /* ok */ } return 'note'; }
  if (S.owl && near(_v.set(OWL.x, y0 + OWL.y + 0.3, OWL.z)) < rad) { L.taps++; sayAt(OWL.x, y0 + OWL.y + 0.8, OWL.z, SK.owlHi, 2.8); return 'owl'; }
  return null;
}
export const lifeState = (R) => { const S = R.life; if (!S) return null; return { coins: S.coins.map(c => ({ k: c.k, got: has(c.k), down: !!c.down })), got: L.got, taps: L.taps, beamTaps: L.beamTaps, accio: L.accio, hoots: L.hoots, peeks: L.peeks, door: +S.doorK.toFixed(2), doorNode: !!S.door, owl: !!S.owl }; };
export const LIFE = { L, coinW: (R, k) => { const c = R && R.life && R.life.coins.find(q => q.k === k); return c ? new Vector3(c.x, R.g.position.y + c.y, c.z) : null; }, owlW: (R) => new Vector3(OWL.x, R.g.position.y + OWL.y + 0.3, OWL.z) };
