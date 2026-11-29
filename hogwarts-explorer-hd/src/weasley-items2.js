// Fred and George's items in free play, part 2: the fluffy pet (a pink fluffy ball that hops after Harry and squeaks "פוף!";
// "לצאת לטיול" / "הביתה"; out or home is kept over a reload: the wallet's worn flag), the colour-change hat (a toggle: Harry's
// top hat changes colour every 2 s, kept over a reload too) and the dispatcher the backpack calls (useWz / wzLabel / tickWz /
// restoreWz / wzState). Used-up things are taken from the wallet here; the gate (no quest step, lesson, Quidditch, Floo) is
// the backpack's bagBusy().
import { Mesh, SphereGeometry, CylinderGeometry, MeshStandardMaterial, Vector3, Color } from 'three';
import { place, paint, merge } from './adventure-b3-map-build.js';
import { headAt } from './hogsmeade-shop.js';
import { W as GW } from './galleons-words.js';
import { WZ, WZ_ITEM } from './weasley-words.js';
import { I, root, bub, fx, useNose, useEar, useDecoy, useFireworks, useQuill, useBubbles, tickItems, itemsState } from './weasley-items.js';

const G = () => window.__game, H = () => window.HPWallet;
const _v = new Vector3(), _c = new Color(), _d = new Color();
const HAT_COLS = [0xd84a9a, 0xe07a2a, 0x8a4ad8, 0x2ab8b0, 0xe0b830, 0x3aa84a];
const P = { pet: null, out: false, x: 0, z: 0, y: 0, hop: 0, sayT: 6, says: 0, hat: null, hatOn: false, hatT: 0, hatI: 0, hatChanges: 0 };
const shown = () => { const g = G(), c = document.body.classList; return !!(g && g.player.model.visible && !g.takeover && !c.contains('inSpell') && !c.contains('inMatch') && !c.contains('inFloo')); };
const quest = () => { try { return !!G().adventures.state().quest; } catch { return false; } };

// ---------------- the fluffy pet ----------------
export function petMesh() {
  const PINK = 0xf08ac8, FL = [paint(new SphereGeometry(0.16, 14, 10), PINK)];
  for (let i = 0; i < 14; i++) { const a = i * 2.4, b = Math.acos(1 - 2 * (i + 0.5) / 14); FL.push(paint(place(new SphereGeometry(0.06, 6, 4), Math.sin(b) * Math.cos(a) * 0.15, Math.cos(b) * 0.15, Math.sin(b) * Math.sin(a) * 0.15), i % 3 ? PINK : 0xf8b0dc)); }
  for (const s of [-1, 1]) FL.push(paint(place(new SphereGeometry(0.028, 8, 6), s * 0.06, 0.04, 0.15), 0x1a1018), paint(place(new SphereGeometry(0.009, 4, 3), s * 0.06 - 0.008, 0.052, 0.175), 0xffffff));
  const m = new Mesh(merge(FL), new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); m.name = 'wz-pet'; m.raycast = () => {}; m.frustumCulled = false; m.visible = false; return m;
}
export function petOut(on) {
  root(); if (!P.pet) { P.pet = petMesh(); I.root.add(P.pet); }
  P.out = !!on; if (H()) H().worn('wz_puff', P.out);
  if (P.out) { const pl = G().player; P.x = pl.pos.x - Math.sin(pl.yaw) * 0.8; P.z = pl.pos.z - Math.cos(pl.yaw) * 0.8; P.y = pl.pos.y; P.sayT = 1.2; fx('burst', P.x, P.y + 0.2, P.z, 0xff8ac0, 10, 0.8, 0.6, 0.12, -0.3); }
  return P.out;
}
function tickPet(dt, ok) {
  if (!P.pet) return; const vis = P.out && ok && !quest(); P.pet.visible = vis; if (!vis) return;
  const pl = G().player, y = pl.model ? pl.model.rotation.y : pl.yaw;
  const tx = pl.pos.x - Math.sin(y) * 0.75 + Math.cos(y) * 0.45, tz = pl.pos.z - Math.cos(y) * 0.75 - Math.sin(y) * 0.45, d = Math.hypot(tx - P.x, tz - P.z);
  if (d > 8) { P.x = tx; P.z = tz; }   // (a room change or a teleport: it simply comes along)
  const k = Math.min(1, dt * (d > 1.2 ? 3.2 : 1.6)); P.x += (tx - P.x) * k; P.z += (tz - P.z) * k; P.y += (pl.pos.y - P.y) * Math.min(1, dt * 6);
  P.hop += dt * (d > 0.25 ? 9 : 3.5); const h = Math.abs(Math.sin(P.hop)) * (d > 0.25 ? 0.18 : 0.05), sq = 1 - Math.abs(Math.cos(P.hop)) * (d > 0.25 ? 0.12 : 0.04);
  P.pet.position.set(P.x, P.y + 0.16 + h, P.z); P.pet.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); P.pet.rotation.y = Math.atan2(pl.pos.x - P.x, pl.pos.z - P.z);
  P.sayT -= dt; if (P.sayT <= 0) { P.sayT = 9 + Math.random() * 5; P.says++; bub(_v.set(P.x, P.y + 0.75, P.z), WZ.pet, 1.8); }
}
// ---------------- the colour-change hat ----------------
export function hatOn(on) {
  root(); if (!P.hat) { const m = new Mesh(merge([paint(new CylinderGeometry(0.13, 0.12, 0.26, 14).translate(0, 0.15, 0), 0xffffff), paint(new CylinderGeometry(0.21, 0.21, 0.02, 16).translate(0, 0.02, 0), 0xffffff), paint(new CylinderGeometry(0.132, 0.132, 0.05, 14, 1, true).translate(0, 0.06, 0), 0xe8e0c8)]),
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, color: HAT_COLS[0] })); m.name = 'wz-hat'; m.raycast = () => {}; m.frustumCulled = false; m.visible = false; P.hat = m; I.root.add(m); }
  P.hatOn = !!on; if (H()) H().worn('wz_hat', P.hatOn); P.hatT = 0; return P.hatOn;
}
function tickHat(dt, ok) {
  if (!P.hat) return; const vis = P.hatOn && ok; P.hat.visible = vis; if (!vis) return;
  P.hatT += dt; if (P.hatT >= 2) { P.hatT -= 2; P.hatI = (P.hatI + 1) % HAT_COLS.length; P.hatChanges++; }
  const f = Math.min(1, P.hatT / 0.4); P.hat.material.color.copy(_c.setHex(HAT_COLS[(P.hatI + HAT_COLS.length - 1) % HAT_COLS.length])).lerp(_d.setHex(HAT_COLS[P.hatI]), f);
  headAt(_v); const pl = G().player; P.hat.position.set(_v.x, _v.y + 0.2, _v.z); P.hat.rotation.set(0, pl.model ? pl.model.rotation.y : pl.yaw, 0.1);
}
// ---------------- the dispatcher (backpack.js) ----------------
// returns: 'stay' (a toggle: the panel stays open and re-renders) or true (the panel closes); false = nothing happened
export function useWz(id) {
  const it = WZ_ITEM[id]; if (!it || !H() || H().inv(id) <= 0) return false;
  if (!it.kept && !(id === 'wz_nose' && I.noseT > 0) && !H().useUp(id)) return false;
  if (id === 'wz_nose') { const r = useNose(); bub(_v.set(G().player.pos.x, G().player.pos.y + 2.2, G().player.pos.z), r === 'on' ? WZ.noseOn : WZ.noseOff, 2.2); return true; }
  if (id === 'wz_ear') { useEar(); return true; }
  if (id === 'wz_decoy') { useDecoy(); return true; }
  if (id === 'wz_fireworks') { useFireworks(); return true; }
  if (id === 'wz_quill') { useQuill(); return true; }
  if (id === 'wz_bubbles') { useBubbles(); return true; }
  if (id === 'wz_puff') { const on = petOut(!P.out); try { H().note(on ? WZ.petOut : WZ.petIn, 2000); } catch { /* ok */ } return 'stay'; }
  if (id === 'wz_hat') { const on = hatOn(!P.hatOn); try { H().note(on ? WZ.hatOn : WZ.hatOff, 2000); } catch { /* ok */ } return 'stay'; }
  return false;
}
export function wzLabel(id) {
  if (id === 'wz_puff') return P.out ? WZ.petHome : WZ.petWalk;
  if (id === 'wz_hat') return P.hatOn ? GW.takeOff : GW.wear;
  return GW.use;
}
let _restored = false;
export function tickWz(dt) { if (!_restored) { _restored = true; try { restoreWz(); } catch { /* ok */ } }   // (the game scene exists by the first tick)
  const ok = shown(); tickItems(dt, ok); tickPet(dt, ok); tickHat(dt, ok); }
export function restoreWz() {
  if (!H()) return;
  if (H().inv('wz_puff') > 0 && H().worn('wz_puff')) petOut(true);
  if (H().inv('wz_hat') > 0 && H().worn('wz_hat')) hatOn(true);
}
export const lookAt = () => I.look;   // (the twins turn to the distraction toy)
export const wzState = () => ({ ...itemsState(), pet: { out: P.out, visible: !!(P.pet && P.pet.visible), x: +P.x.toFixed(2), z: +P.z.toFixed(2), says: P.says }, hat: { on: P.hatOn, visible: !!(P.hat && P.hat.visible), changes: P.hatChanges, col: P.hatI } });
