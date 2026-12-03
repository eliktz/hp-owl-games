// Galleons piece 2 (briefs/2026-11-28-galleons-decisions.md): the bouncy ball in free play, the ONE ground-toy slot (the top,
// the ball and the surprise box share it: putting one down puts the previous one away, so the street's extra draw calls stay
// what piece 1 already costs) and the tap dispatch for the ball and the box.
// The ball: "להשתמש" = Harry throws it 3 to 4 m ahead (the first free line among a few directions round his facing: every
// sample of the path is checked against the colliders, so it never passes through one); it bounces three times, lower each
// time, rolls back along the same free line to his feet and waits; a tap on it throws again. If the free-play dog is near he
// runs to it and wags (dog-free.js chase()). 90 s life (from the last throw), gone on leaving the room. One mesh (1 draw).
import { Mesh, SphereGeometry, MeshStandardMaterial, Vector3, Color, BufferAttribute } from 'three';
import { groundSpot, floorY, putAwayTop } from './backpack-toys.js';
import { putAwayBox, useBox, tapBox, tickBox, boxState, boxScreen, boxAt } from './backpack-box.js';

export { groundSpot, floorY };
// a ground toy must be free to tap: when its screen point is off screen, outside the clear box or under a button (the iPhone's
// right-hand column), the lens swings round behind Harry towards it (aimLens); returns whether the lens moved
// free to tap: on screen and the 3D view (not a button) under the point and 22 px round it, above the bottom button row
export function freeAt(q) {
  if (!q || !q.on || q.y > innerHeight - 120 || q.y < 90) return false;
  for (const [dx, dy] of [[0, 0], [22, 0], [-22, 0], [0, 22], [0, -22]]) { const e = document.elementFromPoint(q.x + dx, q.y + dy); if (!e || e.id !== 'view') return false; }
  return true;
}
export function showToy(v) {
  try {
    const c = G().adventures && G().adventures._ctx; if (!c) return false;
    if (freeAt(c.screen(v, { x: 0, y: 0, on: false }))) return false;
    B2.framed++; return aimLens(v);
  } catch { return false; }
}
// the lens behind Harry looking at the toy, a little to one side (the toy shows in front of him, mid-screen: clear of the
// iPhone's button columns, where the shops' frame box edge can land it)
function aimLens(v) {
  try { const pl = G().player, C = pl.cam, a = Math.atan2(v.x - pl.pos.x, v.z - pl.pos.z); C.yaw = a + Math.PI + 0.32; C.pitch = 0.42; C.dist = 3.3; C.userControlled = true; C.idle = 0; return true; } catch { return false; }
}
// where along its free line the ball stops: the nearest point from 1.2 m out whose screen point is free to tap
function restAt() {
  const c = G().adventures && G().adventures._ctx; if (!c) return REST;
  for (let s = REST; s <= Math.max(REST, B.D) + 1e-3; s += 0.3) {   // (from Harry outwards)
 const x = B.ox + B.dx * s, z = B.oz + B.dz * s; if (freeAt(c.screen(_v.set(x, floorY(x, z) + BALL_R, z), { x: 0, y: 0, on: false }))) return s; }
  return REST;
}
const BALL_R = 0.11, LIFE = 90, REST = 1.2, ROLL_V = 1.9;
const SEG = [[0.55, 1.35, 0.75], [0.3, 0.55, 0.5], [0.15, 0.22, 0.32]];   // [share of the throw, arc height m, seconds]: three bounces, lower each time
const _v = new Vector3(), _a = new Vector3(), _c = new Color();
const G = () => window.__game;
const fx = (k, ...a) => { try { const fi = G().freecast && G().freecast._internal; if (fi && fi[k]) fi[k](...a); } catch { /* ok */ } };
const sfx = (k, ...a) => { try { const s = window.HPFun && window.HPFun.sfx; if (s && s[k]) s[k](...a); } catch { /* no audio */ } };
const room = () => { try { return G().interiors.active || 'outdoors'; } catch { return 'outdoors'; } };
export const toyShown = () => { const g = G(), c = document.body.classList; return !!(g && g.player.model.visible && !g.takeover && !c.contains('inSpell') && !c.contains('inMatch') && !c.contains('inFloo') && !c.contains('boStreet')); };   // (quests5: boStreet = long quest C's street steps)
const B2 = { framed: 0 };
const B = { mesh: null, on: false, segS0: 0.35, room: null, life: 0, phase: 'idle', t: 0, seg: 0, ox: 0, oz: 0, dx: 0, dz: 1, D: 3.5, s: 0, y0: 1.2, bounces: 0, throws: 0, taps: 0, dog: 0, x: 0, y: 0, z: 0, blockedHits: 0 };

function mesh() {
  if (B.mesh) return B.mesh;
  const g = new SphereGeometry(BALL_R, 16, 12), p = g.attributes.position, a = new Float32Array(p.count * 3), C = [0xd8402a, 0xece0c8, 0x2a7ad8, 0xe0b830];
  for (let i = 0; i < p.count; i++) { const q = Math.floor(((Math.atan2(p.getZ(i), p.getX(i)) + Math.PI) / (Math.PI * 2)) * 4) % 4; _c.setHex(C[q]); a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
  g.setAttribute('color', new BufferAttribute(a, 3));
  const m = new Mesh(g, new MeshStandardMaterial({ vertexColors: true, roughness: 0.45 })); m.name = 'bag-ball'; m.raycast = () => {}; m.frustumCulled = false; m.visible = false;
  G().scene.add(m); B.mesh = m; return m;
}
// ---------------- the slot ----------------
export function slotTake(id) {
  if (id !== 'top') putAwayTop();
  if (id !== 'ball') putAwayBall();
  if (id !== 'box') putAwayBox();
}
export function putAwayBall() { if (!B.on) return false; B.on = false; B.phase = 'idle'; if (B.mesh) B.mesh.visible = false; return true; }
// ---------------- the ball ----------------
// a free straight line from Harry: every 0.2 m from 0.4 m out to D clear of the colliders (pad = the ball's radius + a little)
function lineFree(px, pz, dx, dz, D) {
  const pl = G().player;
  for (let s = 0.4; s <= D + 1e-3; s += 0.2) { try { if (pl._blocked(px + dx * s, pz + dz * s, 0.16)) return false; } catch { return true; } }
  return true;
}
// the throw line: free of colliders all the way; preferred where the ball, back at rest 1.2 m out, shows on screen clear of
// Harry's body (the lens is usually behind him: straight ahead it would rest hidden behind his legs)
function pickLine() {
  const g = G(), pl = g.player, p = pl.pos, c = g.adventures && g.adventures._ctx, yaw = pl.model ? pl.model.rotation.y : pl.yaw;
  const hs = c ? c.screen(_v.set(p.x, p.y + 0.9, p.z), { x: 0, y: 0, on: false }) : null, half = Math.max(90, innerHeight * 0.12);
  let best = null, bs = -1e9;
  for (const off of [0.5, -0.5, 0.8, -0.8, 0.25, -0.25, 1.1, -1.1, 0, 1.5, -1.5]) for (const D of [4.0, 3.5, 3.0, 2.5, 2.0, 1.6]) {
    const dx = Math.sin(yaw + off), dz = Math.cos(yaw + off);
    if (!lineFree(p.x, p.z, dx, dz, D)) continue;
    let sc = D * 10 - Math.abs(off) * 4 + (D >= 3 ? 350 : 0);   // (3 to 4 m first: where it then stops along the line keeps it tappable)
    if (c) {
      const q = c.screen(_v.set(p.x + dx * REST, p.y + 0.1, p.z + dz * REST), { x: 0, y: 0, on: false });
      if (!q.on) sc -= 500; else { if (hs && Math.abs(q.x - hs.x) < half) sc -= 200; if (freeAt(q)) sc += 300; }
      const l = c.screen(_v.set(p.x + dx * D * 0.6, p.y + 0.4, p.z + dz * D * 0.6), { x: 0, y: 0, on: false }); if (!l.on) sc -= 150;   // (the bounces seen too)
    }
    if (sc > bs) { bs = sc; best = { dx, dz, D }; }
    break;   // (the longest free D for this direction)
  }
  return best;
}
export function throwBall() {
  if (!toyShown()) return false;
  const pl = G().player, L = pickLine();
  slotTake('ball'); mesh();
  B.room = room(); B.life = LIFE; B.on = true; B.throws++;
  if (!L) { B.blockedHits++; const v = groundSpot([0.8, 1.0], 0.16); B.ox = v.x; B.oz = v.z; B.dx = 0; B.dz = 1; B.D = 0; B.phase = 'rest'; B.x = v.x; B.z = v.z; B.y = v.y + BALL_R; place(); return 'rest'; }   // (boxed in: it simply lies by his feet)
  B.ox = pl.pos.x; B.oz = pl.pos.z; B.dx = L.dx; B.dz = L.dz; B.D = L.D; B.y0 = 1.2; B.s = 0.35; B.segS0 = 0.35; B.seg = 0; B.t = 0; B.phase = 'fly'; B.bounces = 0;
  try { pl.play('Wave'); } catch { /* ok */ }
  sfx('whoosh');
  // the dog (free play, outdoors) runs to where it lands and wags
  try { const d = G().dog; const st = d && d.state(); if (st && st.visible && st.dist !== null && st.dist < 16 && d.chase) { if (d.chase(B.ox + B.dx * B.D * 0.85, B.oz + B.dz * B.D * 0.85)) B.dog++; } } catch { /* ok */ }
  return 'throw';
}
function place() { B.mesh.position.set(B.x, B.y, B.z); }
function tickBall(dt, ok) {
  if (!B.on) return;
  B.life -= dt; if (B.life <= 0 || room() !== B.room) { putAwayBall(); return; }
  B.mesh.visible = ok; B.t += dt;
  const px = (s) => B.ox + B.dx * s, pz = (s) => B.oz + B.dz * s;
  if (B.phase === 'fly') {
    const S = SEG[B.seg], s0 = B.segS0, len = (B.D - 0.35) * S[0], u = Math.min(1, B.t / S[2]), s = s0 + len * u;
    const ya = B.seg === 0 ? B.y0 : 0, x = px(s), z = pz(s), gy = floorY(x, z);
    B.x = x; B.z = z; B.y = gy + BALL_R + ya * (1 - u) + 4 * S[1] * u * (1 - u);
    B.mesh.rotation.x += dt * 9;
    if (u >= 1) {
      B.bounces++; B.s = s; B.segS0 = s; B.t = 0; B.seg++;
      sfx('boing'); fx('burst', x, gy + 0.05, z, 0xfff0c0, 6, 0.7, 0.4, 0.09, -0.4);
      if (B.seg >= SEG.length) { B.phase = 'roll'; B.s = B.D; B.rest = undefined; }
    }
  } else if (B.phase === 'roll') {
    if (B.rest === undefined) B.rest = restAt();
    const gap = B.rest - B.s, s = B.s + Math.sign(gap) * Math.min(Math.abs(gap), ROLL_V * dt * Math.min(1, 0.35 + Math.abs(gap) / 1.2)), x = px(s), z = pz(s);
    _a.set(B.dz, 0, -B.dx); B.mesh.rotateOnWorldAxis(_a, -(B.s - s) / BALL_R);
    B.s = s; B.x = x; B.z = z; B.y = floorY(x, z) + BALL_R;
    if (Math.abs(s - B.rest) < 1e-3) { B.phase = 'rest'; B.t = 0; B.rest = undefined; B.chk = 0; showToy(_v.set(B.x, B.y, B.z)); }
  } else if (B.phase === 'rest') {
    B.y = floorY(B.x, B.z) + BALL_R;
    // every second: still free to tap? (the lens may have moved) else roll along its free line to a spot that is, else frame it
    B.chk = (B.chk || 0) + dt;
    if (B.chk > 1 && ok) { B.chk = 0; const c = G().adventures && G().adventures._ctx; if (c && !freeAt(c.screen(_v.set(B.x, B.y, B.z), { x: 0, y: 0, on: false }))) { const r = B.D > 0 ? restAt() : B.s; if (Math.abs(r - B.s) > 0.05) { B.rest = r; B.phase = 'roll'; } else if (B.t > 4) { B.t = 0; showToy(_v.set(B.x, B.y, B.z)); } } }
  }
  place();
}
export function ballScreen() {
  if (!B.on || !B.mesh || !B.mesh.visible) return null; const c = G().adventures && G().adventures._ctx; if (!c) return null;
  return c.screen(_v.set(B.x, B.y, B.z), { x: 0, y: 0, on: false });
}
const tapRad = () => Math.max(66, Math.min(innerWidth, innerHeight) * 0.09);
// a tap on the 3D view (backpack.js): the ball (throw again once it waits), then the box (open / close); true = taken
export function tapToys2(x, y) {
  const s = ballScreen(); B2.lastTap = { x: Math.round(x), y: Math.round(y), ball: s ? [Math.round(s.x), Math.round(s.y)] : null, box: (() => { const b = boxScreen(); return b ? [Math.round(b.x), Math.round(b.y), b.on] : null; })(), r: tapRad() };
  if (s && s.on && Math.hypot(s.x - x, s.y - y) <= tapRad()) { if (B.phase !== 'rest') return true; B.taps++; return !!throwBall(); }
  const b = boxScreen();
  if (b && b.on && Math.hypot(b.x - x, b.y - y) <= tapRad() * 1.15) return tapBox();
  return false;
}
export function useBall() { return throwBall(); }
export function putBox() { if (!toyShown()) return false; slotTake('box'); const r = useBox(freeAt); if (r) showToy(boxAt()); return r; }
export function tickToys2(dt) {
  const ok = toyShown(); tickBall(dt, ok); tickBox(dt, ok);
  // the box: once a second, still free to tap? else the lens comes round to it (at most every 4 s)
  B2.bt = (B2.bt || 0) + dt; B2.bw = (B2.bw || 9) + dt;
  if (B2.bt > 1 && ok) { B2.bt = 0; const b = boxScreen(); if (b && !freeAt(b) && B2.bw > 4) { B2.bw = 0; showToy(boxAt()); } }
}
export const toys2State = () => ({ ball: B.on ? { phase: B.phase, bounces: B.bounces, throws: B.throws, taps: B.taps, dog: B.dog, D: +B.D.toFixed(2), x: +B.x.toFixed(2), y: +B.y.toFixed(2), z: +B.z.toFixed(2), visible: !!(B.mesh && B.mesh.visible), life: +B.life.toFixed(1), boxed: B.blockedHits } : null,
  ballThrows: B.throws, framed: B2.framed, lastTap: B2.lastTap || null, box: boxState() });
export const toys2Screens = () => ({ ball: ballScreen(), box: boxScreen() });
