// Galleons piece 2 (briefs/2026-11-28-galleons-decisions.md): the trick wand. "להשתמש" arms it (kept over a reload: the
// wallet's worn flag 'wand'; the bag shows "מוכן! הטיל קסם 🌸"). The next FREE-PLAY cast shows a bunch of flowers popping from
// the wand tip (one small merged mesh for 4 s, 1 draw) + petals from the free-cast particle pool and the bubble
// "הפתעה! פרחים! 🌸"; then the wand is normal again. spells.js / lessons.js / freecast.js are not edited: the hook wraps the
// wand button's own entry point (delight.onWand, which freecast.js sets to its castSelected). While armed and in free play the
// wrapper does NOT call the original: the spell's own effect (incantation, sparks, target action, fall-through delights) is
// skipped cleanly for that one cast. In a quest step, a lesson, a course, Quidditch, the Floo or a modal the wrapper passes
// straight through (the wand stays armed and nothing changes there). Debug: window.HPTrickWand.state().
import { Mesh, SphereGeometry, ConeGeometry, CylinderGeometry, MeshStandardMaterial, Vector3 } from 'three';
import { place, paint, merge } from './adventure-b3-map-build.js';
import { W } from './galleons-words.js';

const SHOW = 4, COLS = [0xf06a9a, 0xffd84a, 0xb88aff, 0xff8a5a, 0x7ab0ff];
const _v = new Vector3();
const G = () => window.__game, H = () => window.HPWallet;
const fx = (k, ...a) => { try { const fi = G().freecast && G().freecast._internal; if (fi && fi[k]) fi[k](...a); } catch { /* ok */ } };
const sfx = (k, ...a) => { try { const s = window.HPFun && window.HPFun.sfx; if (s && s[k]) s[k](...a); } catch { /* no audio */ } };
const F = { mesh: null, t: -1, at: new Vector3(), wrapped: false, orig: null, flowers: 0, passed: 0, last: 0 };

export function wandBusy() {
  const c = document.body.classList;
  if (c.contains('inSpell') || c.contains('inMatch') || c.contains('inFloo') || c.contains('inAdv') || c.contains('modalOn') || c.contains('advBus')) return true;
  try { const g = G(); if (g.takeover || g.modal || g.adventures.state().quest) return true; } catch { /* ok */ }
  return false;
}
export const armed = () => !!(H() && H().inv('wand') > 0 && H().worn('wand'));
export function armWand() { if (!H() || H().inv('wand') <= 0 || wandBusy()) return false; H().worn('wand', true); install(); try { H().note(W.wandReady, 2200); } catch { /* ok */ } return true; }
function bouquet() {
  if (F.mesh) return F.mesh;
  const P = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, tx = Math.cos(a) * 0.07, tz = Math.sin(a) * 0.07, h = 0.2 + (i % 2) * 0.05;
    P.push(paint(place(new CylinderGeometry(0.006, 0.006, h, 4).translate(0, h / 2, 0), 0, 0, 0, tz * 2.2, 0, -tx * 2.2), 0x3a9a3a));
    const hx = tx * 1.6, hy = h, hz = tz * 1.6;
    P.push(paint(place(new SphereGeometry(0.028, 8, 6), hx, hy, hz), 0xffe07a));
    for (let k = 0; k < 5; k++) { const b = (k / 5) * Math.PI * 2; P.push(paint(place(new SphereGeometry(0.03, 6, 4), hx + Math.cos(b) * 0.04, hy, hz + Math.sin(b) * 0.04, 0, 0, 0, 1, 0.45, 1), COLS[i])); }
  }
  P.push(paint(place(new ConeGeometry(0.06, 0.12, 8), 0, -0.02, 0, Math.PI, 0, 0), 0xf4ead0));   // the paper twist round the stems
  const m = new Mesh(merge(P), new MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })); m.name = 'bag-flowers'; m.raycast = () => {}; m.frustumCulled = false; m.visible = false;
  G().scene.add(m); F.mesh = m; return m;
}
function tipAt(out) {
  try { const fi = G().freecast._internal; if (fi && fi.tip) return fi.tip(out); } catch { /* ok */ }
  const pl = G().player, f = pl.yaw; return out.set(pl.pos.x + Math.sin(f) * 0.55, pl.pos.y + 1.25, pl.pos.z + Math.cos(f) * 0.55);
}
function flowers() {
  bouquet(); F.t = 0; F.flowers++; H().worn('wand', false);
  tipAt(F.at); fx('burst', F.at.x, F.at.y, F.at.z, 0xffffff, 8, 1.0, 0.4, 0.2, 0);
  for (let i = 0; i < 18; i++) fx('emit', F.at.x, F.at.y + 0.15, F.at.z, (Math.random() - 0.5) * 1.6, 0.8 + Math.random() * 1.0, (Math.random() - 0.5) * 1.6, 1.4, 0.1, COLS[i % COLS.length], -0.9);
  sfx('pop'); setTimeout(() => sfx('giggle', true), 250);
  const p = G().player.pos; try { window.HPFun.say(_v.set(p.x, p.y + 2.2, p.z).clone(), W.flowers, 2.8); } catch { /* ok */ }
  return true;
}
// wrap the wand button's entry (once the game object exists: the first tick)
function install() {
  if (F.wrapped) return true; const d = G() && G().delight; if (!d || typeof d.onWand !== 'function') return false;
  F.orig = d.onWand; F.wrapped = true;
  d.onWand = function trickWandCast(...a) {
    if (armed() && !wandBusy() && performance.now() - F.last > 800) { F.last = performance.now(); return flowers(); }
    F.passed++; return F.orig.apply(this, a);
  };
  return true;
}
export function tickWand(dt) {
  if (!F.wrapped) install();
  if (F.t < 0 || !F.mesh) return;
  F.t += dt; const t = F.t, m = F.mesh;
  if (t >= SHOW) { F.t = -1; m.visible = false; return; }
  tipAt(F.at); const pl = G().player;
  const s = t < 0.35 ? (t / 0.35) * 1.25 : t < 0.6 ? 1.25 - (t - 0.35) / 0.25 * 0.25 : t > SHOW - 0.4 ? Math.max(0.01, (SHOW - t) / 0.4) : 1;
  m.visible = pl.model.visible; m.position.copy(F.at); m.rotation.set(0.35, pl.yaw, 0); m.scale.setScalar(Math.max(0.01, s) * 1.5);
  if (Math.random() < dt * 4) fx('emit', F.at.x, F.at.y + 0.3, F.at.z, (Math.random() - 0.5) * 0.6, 0.3, (Math.random() - 0.5) * 0.6, 1.2, 0.08, COLS[(Math.random() * 5) | 0], -0.3);
}
export const wandState = () => ({ armed: armed(), wrapped: F.wrapped, flowers: F.flowers, passed: F.passed, showing: F.t >= 0, visible: !!(F.mesh && F.mesh.visible) });
window.HPTrickWand = { state: wandState, arm: armWand };
