// Galleons piece 1: the backpack things that work in free play (briefs/2026-11-28-galleons-decisions.md), in world space on
// the game scene (outdoors or in any room): the confetti popper (a burst + the party hat for 12 s), the spinning top (spins on
// the ground near Harry for 8 s with sparkles; tap it to spin again), the party hat (worn while toggled on), the floating
// balloon (tied to his hand for 60 s). One small mesh each (1 draw while shown).
import { Group, Mesh, ConeGeometry, SphereGeometry, TorusGeometry, CylinderGeometry, LatheGeometry, MeshStandardMaterial, Vector2, Vector3, Color, BufferAttribute } from 'three';
import { place, paint, merge } from './adventure-b3-map-build.js';
import { headAt } from './hogsmeade-shop.js';
import { thingBox } from './hogsmeade-shop-frame.js';

const HAT_S = 12, TOP_S = 8, BALLOON_S = 60, TOP_KEEP = 90;
const COLS = [0xd8402a, 0x2a7ad8, 0xe0b830, 0x3aa84a, 0xd84a9a, 0x8a4ad8];
const _v = new Vector3(), _w = new Vector3(), _c = new Color();
const G = () => window.__game;
const fx = (k, ...a) => { try { const fi = G().freecast && G().freecast._internal; if (fi && fi[k]) fi[k](...a); } catch { /* ok */ } };
function stripe(geo, fn) { const p = geo.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { _c.setHex(fn(p.getX(i), p.getY(i), p.getZ(i))); a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; } geo.setAttribute('color', new BufferAttribute(a, 3)); return geo; }
const mat = () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
const mesh = (parts, name) => { const m = new Mesh(merge(parts), mat()); m.name = name; m.raycast = () => {}; m.frustumCulled = false; m.visible = false; return m; };
const T = { root: null, hat: null, top: null, balloon: null, hatT: 0, worn: false, topT: -1, topAt: null, topLife: 0, topRoom: null, balloonT: 0, ang: 0, uses: { popper: 0, top: 0, balloon: 0, hat: 0 }, topTaps: 0 };

function build() {
  if (T.root) return; const g = new Group(); g.name = 'backpack-toys'; T.root = g;
  T.hat = mesh([stripe(new ConeGeometry(0.14, 0.34, 16).translate(0, 0.17, 0), (x, y) => ((y * 14 | 0) % 2 ? 0x2a7ad8 : 0xe0b830)), paint(place(new SphereGeometry(0.035, 8, 6), 0, 0.35, 0), 0xd84a9a), paint(place(new TorusGeometry(0.135, 0.016, 5, 16), 0, 0.01, 0, Math.PI / 2, 0, 0), 0xd84a9a)], 'bag-hat');
  const pts = [[0, 0], [0.02, 0.01], [0.12, 0.08], [0.13, 0.1], [0.08, 0.14], [0.02, 0.15], [0.015, 0.22], [0, 0.23]].map(([x, y]) => new Vector2(x * 1.4, y * 1.4));
  T.top = mesh([stripe(new LatheGeometry(pts, 20), (x, y) => (y < 0.07 ? 0x8a4ad8 : y < 0.126 ? 0xe0b830 : y < 0.168 ? 0xd84a9a : y < 0.224 ? 0x2ab8b0 : 0xd8402a))], 'bag-top');
  T.balloon = mesh([paint(place(new SphereGeometry(0.2, 16, 12), 0, 0.95, 0, 0, 0, 0, 1, 1.18, 1), 0xd8402a), paint(place(new ConeGeometry(0.03, 0.05, 8), 0, 0.71, 0, Math.PI, 0, 0), 0xb8301a), paint(new CylinderGeometry(0.004, 0.004, 0.7, 4).translate(0, 0.35, 0), 0xf4f0e8)], 'bag-balloon');
  g.add(T.hat, T.top, T.balloon); G().scene.add(g);
}
const room = () => { try { return G().interiors.active || 'outdoors'; } catch { return 'outdoors'; } };
const shown = () => { const g = G(); const c = document.body.classList; return !!(g && g.player.model.visible && !g.takeover && !c.contains('inSpell') && !c.contains('inMatch') && !c.contains('inFloo') && !c.contains('boStreet')); };   // (quests5: hidden during long quest C's street steps)
export function usePopper() {
  build(); T.uses.popper++; const p = G().player.pos; headAt(_v);
  fx('burst', p.x, _v.y + 0.3, p.z, 0xffe07a, 14, 1.6, 0.8, 0.16, -0.5); fx('burst', p.x, _v.y + 0.2, p.z, 0xff80c0, 10, 1.3, 0.7, 0.14, -0.6);
  try { window.HPFun.confetti(['🎉', '🎊', '✨', '⭐'], 26); window.HPFun.sfx.tada && window.HPFun.sfx.tada(); } catch { /* ok */ }
  T.hatT = HAT_S; return true;
}
// a ground toy goes down where the child can see and tap it: a free spot round Harry that shows inside the clear screen box
// (phone: left of the button column, above the bottom row), else just in front of him. (galleons2: shared by the ball and the box)
export function groundSpot(radii = [1.0, 1.4, 1.8], pad = 0.25, okScreen = null) {
  const g = G(), pl = g.player, p = pl.pos, B = thingBox(), c = g.adventures && g.adventures._ctx;
  let best = null, bs = -1e9;
  for (let k = 0; k < 12; k++) for (const r of radii) {
    const a = pl.yaw + k * Math.PI / 6, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
    try { if (pl._blocked(x, z, pad)) continue; } catch { /* ok */ }
    let sc = -k * 0.01 - r * 5;
    if (c) { const q = c.screen(_w.set(x, p.y + 0.15, z), { x: 0, y: 0, on: false }); if (!q.on || (okScreen && !okScreen(q))) continue; const inB = q.x >= B.x0 && q.x <= B.x1 && q.y >= B.y0 && q.y <= B.y1 + 60; sc += (inB ? 1000 : 0) - Math.hypot(q.x - B.ix, q.y - (B.iy + 120)) * 0.5; }
    if (sc > bs) { bs = sc; best = { x, z }; }
  }
  if (!best) best = { x: p.x + Math.sin(pl.yaw) * 0.95, z: p.z + Math.cos(pl.yaw) * 0.95 };
  return new Vector3(best.x, floorY(best.x, best.z), best.z);
}
export function floorY(x, z) { const g = G(); try { if (!g.interiors.active && g.player.heightAt) return g.player.heightAt(x, z); } catch { /* ok */ } return g.player.pos.y; }
export function useTop() {
  build(); T.uses.top++; T.topAt = groundSpot(); T.topRoom = room(); T.topLife = TOP_KEEP; spinTop(); return true;
}
// (galleons2) one ground toy at a time: the ball or the box going down puts the top away
export function putAwayTop() { if (!T.topAt) return false; T.topAt = null; T.topT = -1; if (T.top) T.top.visible = false; return true; }
export function spinTop() { if (!T.topAt) return false; T.topT = 0; T.top.visible = true; try { window.HPFun.sfx.tink && window.HPFun.sfx.tink(2); } catch { /* ok */ } return true; }
export function wearHat(on) { build(); T.worn = !!on; if (on) T.uses.hat++; return T.worn; }
export function useBalloon() { build(); T.uses.balloon++; T.balloonT = BALLOON_S; return true; }
// the top can be tapped (screen point) to spin again
export function topScreen() {
  if (!T.topAt || !T.top.visible) return null; const c = G().adventures && G().adventures._ctx; if (!c) return null;
  return c.screen(_w.set(T.topAt.x, T.topAt.y + 0.15, T.topAt.z), { x: 0, y: 0, on: false });
}
export function tapTop(x, y) {
  const s = topScreen(); if (!s || !s.on) return false;
  if (Math.hypot(s.x - x, s.y - y) > Math.max(56, Math.min(innerWidth, innerHeight) * 0.09)) return false;
  T.topTaps++; return spinTop();
}
export function tickToys(dt) {
  if (!T.root) return; const pl = G().player, ok = shown();
  // the hat: worn (toggle) or the popper's 12 s
  if (T.hatT > 0) T.hatT -= dt;
  const hat = ok && (T.worn || T.hatT > 0); T.hat.visible = hat;
  if (hat) { headAt(_v); T.hat.position.set(_v.x, _v.y + 0.27, _v.z); T.hat.rotation.set(0, pl.model.rotation.y, 0.15); }
  // the top: spins 8 s, then lies still; gone when Harry leaves the room or after 90 s
  if (T.topAt) {
    T.topLife -= dt; if (T.topLife <= 0 || room() !== T.topRoom) { T.topAt = null; T.top.visible = false; }
    else {
      T.top.visible = ok; const t = T.topT;
      if (t >= 0) { T.topT += dt; const w = t < 0.5 ? t / 0.5 : t < TOP_S - 1.5 ? 1 : Math.max(0, (TOP_S - t) / 1.5); T.ang += dt * 26 * w;
        T.top.rotation.set(0, T.ang, (1 - w) * 0.35 * Math.sin(t * 7)); T.top.position.set(T.topAt.x + Math.cos(t * 2) * 0.12 * w, T.topAt.y, T.topAt.z + Math.sin(t * 2) * 0.12 * w);
        if (w > 0.5 && Math.random() < 0.5) fx('emit', T.top.position.x, T.topAt.y + 0.25, T.top.position.z, (Math.random() - 0.5) * 1.6, 0.6 + Math.random() * 0.6, (Math.random() - 0.5) * 1.6, 0.7, 0.14, COLS[(Math.random() * 6) | 0], -0.6);
        if (T.topT >= TOP_S) { T.topT = -1; T.top.rotation.set(0, T.ang, 1.2); T.top.position.y = T.topAt.y + 0.08; } }
    }
  }
  // the balloon: tied to his right hand, bobbing
  if (T.balloonT > 0) {
    T.balloonT -= dt; T.balloon.visible = ok && T.balloonT > 0;
    if (T.balloon.visible) { if (T.hbOf !== pl.model) { T.hbOf = pl.model; T.hb = null; pl.model.traverse(o => { if (!T.hb && o.isBone && /hand_r$|righthand$/i.test(o.name)) T.hb = o; }); } const hb = T.hb;
      if (hb) hb.getWorldPosition(_v); else _v.set(pl.pos.x + Math.cos(pl.yaw) * 0.3, pl.pos.y + 0.8, pl.pos.z - Math.sin(pl.yaw) * 0.3);
      const tm = performance.now() / 1000; T.balloon.position.set(_v.x, _v.y, _v.z); T.balloon.rotation.set(Math.sin(tm * 1.3) * 0.12, 0, Math.cos(tm * 1.1) * 0.12); }
  } else T.balloon.visible = false;
}
export const toysState = () => ({ hat: !!(T.hat && T.hat.visible), worn: T.worn, hatT: +Math.max(0, T.hatT).toFixed(1), top: T.topAt ? { spinning: T.topT >= 0, x: +T.topAt.x.toFixed(2), z: +T.topAt.z.toFixed(2), visible: T.top.visible } : null,
  balloon: !!(T.balloon && T.balloon.visible), balloonT: +Math.max(0, T.balloonT).toFixed(1), uses: { ...T.uses }, topTaps: T.topTaps });
