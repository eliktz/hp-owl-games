// Galleons piece 1: the Three Broomsticks as a real pub (briefs/2026-11-28-galleons-decisions.md). Tap Madam Rosmerta, the bar
// or the menu board -> she greets -> the shop panel (shop-ui.js). After buying: a 1.5 s serve (the mug fills with a little
// steam, or a plate slides out) and the treat slides along the bar -> "🪑 לשבת" (or tap the treat): Harry walks to the
// nearest table, sits on a stool (a simple sit pose), the treat on the table -> tap it: 3 sips / bites, each with its effect
// (butterbeer: the foam moustache; pumpkin juice: orange lips + a hiccup hop; hot chocolate: rosy cheeks + steam; cake / pie:
// crumbs + a sparkle; cookie: a crunch star) -> "טעים! 😋" and he stands up. The very first butterbeer ever is on the house.
import { Vector3, PerspectiveCamera } from 'three';
import { sayHarry, sfx, fx, reward, roomY, headAt, walkTo } from './hogsmeade-shop.js';
import { frameThing } from './hogsmeade-shop-frame.js';
import { openShop } from './shop-ui.js';
import { W, PUB } from './galleons-words.js';
import { buildMenu, buildTreats, buildLiquids, buildFace, MENU_AT } from './hogsmeade-pub-build.js';
import { sitPose } from './sit-pose.js';

const TABLES = [[-2.6, -1.95], [0.4, -2.4], [-3.2, 2.4], [1.6, 0.0]], TOP_Y = 0.765, SEAT_Y = 0.475;
const FREE_KEY = 'pub:freeButterbeer';
const _v = new Vector3(), _w = new Vector3(), _a = new Vector3();
const G = () => window.__game, H = () => window.HPWallet;
// Rosmerta's lines share one bubble (a new line replaces the old one, never two on top of each other)
const rsay = (P, text, sec) => { try { window.HPFun.say(P.rosHead(new Vector3()), text, sec, 'pubRos'); } catch { /* ok */ } };
const freeLeft = () => !(H() && H().has(FREE_KEY));

export function attachPub(R, MUG, rosHead) {
  R.g.add(buildMenu());
  const T = buildTreats(); R.g.add(T.g);
  const liq = buildLiquids(R.mug.liq); const face = buildFace(); R.g.add(face.g);
  R.pub = { st: 'idle', t: 0, item: null, sips: 0, seat: null, T, liq, face, MUG, rosHead, again: 0, lipsT: 0, cheeksT: 0, crunchT: 0, hop: 0, served: 0, sat: 0, sipsTotal: 0, eaten: 0, frees: 0, fxLog: [] };
  sitButton(R);
}
function sitButton(R) {
  let b = document.getElementById('gSit');
  if (!b) {
    const st = document.createElement('style');
    st.textContent = `#gSit{position:fixed;left:50%;bottom:calc(120px + env(safe-area-inset-bottom));transform:translateX(-50%);display:none;align-items:center;padding:12px 28px;min-height:72px;
      border-radius:28px;border:4px solid #ffd76a;background:rgba(40,25,90,.88);color:#ffe9a8;font:bold 28px 'Rubik','Arial Hebrew',sans-serif;z-index:13;cursor:pointer;
      text-shadow:0 2px 0 #000;box-shadow:0 4px 16px rgba(0,0,0,.5);direction:rtl;touch-action:manipulation} body.gSitOn #gSit{display:flex} body.gShopOn #gSit,body.inAdv #gSit{display:none !important}`;
    document.head.appendChild(st);
    b = document.createElement('button'); b.id = 'gSit'; b.textContent = W.sit; document.body.appendChild(b);
    for (const ev of ['pointerdown', 'pointerup', 'touchstart']) b.addEventListener(ev, (e) => e.stopPropagation());
  }
  b.onclick = (e) => { e.stopPropagation(); if (!R.torn) sit(R); };
}
const sitBtn = (on) => document.body.classList.toggle('gSitOn', !!on);

export function pubOrder(R) {
  const P = R.pub; if (P.st !== 'idle' || P.again > 0) return false;
  P.st = 'panel'; const free = freeLeft();
  rsay(P, free ? W.pubFree : W.pubGreet, 3.4); sfx('tink', 1);
  openShop({ title: W.pubTitle, who: W.rosmerta, greet: free ? W.pubFree : W.pubGreet,
    items: PUB.map(it => (it.id === 'butterbeer' && free ? { ...it, price: 0, note: '0 ' + W.ico + ' · ' + W.free } : { ...it })),
    onBuy: (it) => serve(R, it), onClose: () => { if (P.st === 'panel') { P.st = 'idle'; P.again = 1.5; } } });
  return true;
}
function serve(R, it) {
  const P = R.pub; if (R.torn) return;
  if (it.id === 'butterbeer' && it.price === 0) { H() && H().mark(FREE_KEY); P.frees++; }
  P.item = PUB.find(p => p.id === it.id); P.st = 'serve'; P.t = 0; P.sips = 0; P.served++;
  const M = R.mug, m = P.MUG;
  if (P.item.kind === 'drink') { P.liq.show(P.item.id); M.g.visible = true; M.g.rotation.set(0, 0, 0); M.liq.scale.set(1, 0.02, 1); M.g.position.set(m.x0, m.y, m.z); P.obj = M.g; }
  else { P.T.show(P.item.id); P.T.g.visible = true; P.T.g.rotation.set(0, 0, 0); P.T.g.position.set(m.x0 + 0.5, m.y, m.z + 0.25); P.obj = P.T.g; }
  rsay(P, W.pubServe, 2.6);
}
export function sit(R) {
  const P = R.pub; if (P.st !== 'ready') return false;
  const p = G().player.pos; let best = null, bs = -1e9;   // (art director, 29 Nov) the stool whose side-front view is clear wins; nearer is better
  for (const [tx, tz] of TABLES) for (let k = 0; k < 3; k++) {
    const a = k * 2.094 + tx, sx = tx + Math.cos(a) * 0.78, sz = tz + Math.sin(a) * 0.78, c = { tx, tz, sx, sz, yaw: Math.atan2(tx - sx, tz - sz) };
    const v = sideFront(c, { x: tx + (sx - tx) * 0.42, z: tz + (sz - tz) * 0.42 }, false), sc = (v ? v.score : -1e6) - Math.hypot(sx - p.x, sz - p.z) * 12;
    if (sc > bs) { bs = sc; best = { tx, tz, sx, sz }; }
  }
  const dx = best.sx - best.tx, dz = best.sz - best.tz, L = Math.hypot(dx, dz);
  best.yaw = Math.atan2(-dx, -dz); best.ax = best.tx + dx / L * 1.42; best.az = best.tz + dz / L * 1.42;
  P.seat = best; P.st = 'walk'; P.t = 0; sitBtn(false); P.obj.visible = false;
  walkTo(R, { x: best.ax, z: best.az, yaw: best.yaw }, () => seatDown(R));
  return true;
}
function seatDown(R) {
  const P = R.pub; if (P.st !== 'walk') return;
  const s = P.seat; P.st = 'seated'; P.t = 0; P.sat++; P.sitT = 0; const pp = G().player.pos; P.back = { x: pp.x, z: pp.z };
  P.obj.visible = true; P.obj.rotation.set(0, 0, 0); P.obj.position.set(s.tx + (s.sx - s.tx) * 0.42, TOP_Y, s.tz + (s.sz - s.tz) * 0.42);
  if (P.item.kind === 'drink') R.mug.liq.scale.set(1, 1, 1);
  G().player.pos.x = s.sx; G().player.pos.z = s.sz;
  try { const C = G().player.cam; if (P.headY0 === undefined) { P.headY0 = C.headY; C.headY = C.headY - 0.7; } } catch { /* ok */ }   // the lens aims at the seated Harry and his table, not at a standing head
  sideFront(s, P.obj.position);
}
// the lens from the side-front (art director, 29 Nov): his face, the treat on the table and its effect in view, the arm never
// shortened by a wall; on a phone the treat and his head sit left of the button column, above the bottom row (x < 270, y < 470)
let _pc = null; const LAST = { cam: null };
function sideFront(s, item, apply = true) {
  try {
    const g = G(), P = g.player, C = P.cam, gc = g.camera, ph = innerWidth / innerHeight < 0.8;
    if (!_pc) _pc = new PerspectiveCamera(); _pc.fov = gc.fov; _pc.aspect = gc.aspect; _pc.near = gc.near; _pc.far = gc.far; _pc.updateProjectionMatrix();
    const head = new Vector3(s.sx, roomY() + (apply ? C.headY : C.headY - 0.7), s.sz), d = new Vector3(), it = new Vector3(item.x, roomY() + TOP_Y + 0.08, item.z), face = new Vector3(s.sx, roomY() + SEAT_Y + 0.75, s.sz);
    let best = null;
    for (const side of [1.6, 1.9, 2.2, 2.5, -1.6, -1.9, -2.2, -2.5]) for (const pitch of apply ? [0.3, 0.42, 0.54, 0.66] : [0.48]) for (const dist of apply ? [2.4, 2.8, 3.2, 3.6] : [2.8]) {   // (choosing a stool: a quick look; seated: the full search)
      const yaw = s.yaw + Math.PI + side, cp = Math.cos(pitch);
      d.set(Math.sin(yaw) * cp, Math.sin(pitch) + C.eyeLift / Math.max(dist, 1), Math.cos(yaw) * cp).normalize();
      const L = Math.min(dist, C._castArm(head, d, dist)); _pc.position.copy(head).addScaledVector(d, L); _pc.lookAt(head); _pc.updateMatrixWorld();
      const a = it.clone().project(_pc), f = face.clone().project(_pc); if (a.z > 1 || f.z > 1) continue;
      const ax = (a.x + 1) / 2 * innerWidth, ay = (1 - a.y) / 2 * innerHeight, fx = (f.x + 1) / 2 * innerWidth, fy = (1 - f.y) / 2 * innerHeight;
      const okA = ph ? ax > 110 && ax < 270 && ay > 150 && ay < 470 : ax > 0.12 * innerWidth && ax < 0.8 * innerWidth && ay > 0.12 * innerHeight && ay < 0.7 * innerHeight;
      const okF = ph ? fx > 110 && fx < 270 && fy > 120 && fy < 470 : fy > 0.08 * innerHeight && fy < 0.62 * innerHeight;
      const score = (L >= dist - 0.01 ? 200 : -2000 * (dist - L)) + (okA ? 120 : 0) + (okF ? 120 : 0) - Math.abs(Math.abs(side) - 2.2) * 60 - Math.abs(dist - 2.6) * 20;
      if (!best || score > best.score) best = { yaw, pitch, dist: L, want: dist, score: Math.round(score), okA, okF, ax: Math.round(ax), ay: Math.round(ay) };
    }
    if (best && apply) { LAST.cam = best; C.yaw = best.yaw; C.pitch = best.pitch; C.dist = best.dist; C.curDist = best.dist; C.userControlled = true; C.idle = 0; }
    return best;
  } catch { return null; }
}
function sip(R) {
  const P = R.pub; if (P.st !== 'seated') return false;
  P.st = 'sip'; P.t = 0; P.fxDone = false; return true;
}
function effect(R) {
  const P = R.pub, it = P.item, pl = G().player; P.sipsTotal++; P.fxLog.push(it.fx); if (P.fxLog.length > 10) P.fxLog.shift();
  headAt(_w); const fx0 = Math.sin(P.seat.yaw), fz = Math.cos(P.seat.yaw), mx = _w.x + fx0 * 0.17, my = _w.y - 0.04, mz = _w.z + fz * 0.17;
  if (it.fx === 'foam') { R.bar.foamT = 10; sfx('munch'); }
  else if (it.fx === 'lips') { P.lipsT = 9; P.hop = 0.45; sayHarry(W.hic, 1.6); sfx('tink', 3); }
  else if (it.fx === 'cheeks') { P.cheeksT = 9; for (let i = 0; i < 6; i++) fx('emit', mx + (Math.random() - 0.5) * 0.1, my + 0.1, mz, 0, 0.35, 0, 1.2, 0.08, 0xffffff, 0); }
  else if (it.fx === 'crumbs') { for (let i = 0; i < 10; i++) fx('emit', mx, my - 0.04, mz, (Math.random() - 0.5) * 0.6, 0.2, (Math.random() - 0.5) * 0.6, 0.9, 0.035, 0x8a5a2a, -2.2); fx('burst', mx, my + 0.15, mz, 0xfff080, 10, 1.0, 0.5, 0.1, -0.3); sfx('munch'); }
  else if (it.fx === 'crunch') { P.crunchT = 0.8; fx('burst', mx, my, mz, 0xffe060, 8, 0.9, 0.4, 0.1, -0.4); sfx('munch'); }
  void pl;
}
const ease = (u) => u * u * (3 - 2 * u);
export function pubTick(R, dt) {
  const P = R.pub; if (!P) return; const pl = G().player, m = P.MUG; P.t += dt; if (P.again > 0) P.again -= dt;
  if (P.st === 'serve') {
    const t = P.t, o = P.obj;
    if (P.item.kind === 'drink') { if (t < 1.0) { R.mug.liq.scale.y = Math.max(0.02, t); if (Math.random() < dt * 8) fx('emit', m.x0, roomY() + m.y + 0.22, m.z, 0, 0.3, 0, 1.0, 0.07, 0xfff4e0, 0); } else { R.mug.liq.scale.y = 1; const u = Math.min(1, (t - 1.0) / 0.5); o.position.x = m.x0 + (m.x1 - m.x0) * ease(u); } }
    else { const u = Math.min(1, t / 1.5); o.position.set(m.x0 + 0.5 + (m.x1 - m.x0 - 0.5) * ease(u), m.y, m.z + 0.25 * (1 - ease(u))); }
    if (t >= 1.5) { P.st = 'ready'; P.t = 0; o.position.set(m.x1, m.y, m.z); sitBtn(true); }   // (no new framing: the order view already shows the bar; a reframe put a chandelier in front of the lens)
  }
  if (P.st === 'ready' && P.item.kind === 'drink' && P.item.id !== 'pumpkin' && Math.random() < dt * 2) fx('emit', m.x1, roomY() + m.y + 0.24, m.z, 0, 0.25, 0, 1.0, 0.07, 0xfff4e0, 0);
  if (P.st === 'walk' && !R.walk && P.t > 0.3) seatDown(R);
  const seated = P.st === 'seated' || P.st === 'sip' || (P.st === 'done' && P.t < 1.2);
  if (seated && P.seat) {
    const s = P.seat, ax = G().input.axis(); P.sitT = (P.sitT || 0) + dt;
    if (P.sitT > 1.0 && !R.walk && Math.hypot(ax.x, ax.y) > 0.5) { stand(R); return; }   // (the joystick: he stands up; not in the first second, while the walk's own push fades)
    pl.pos.x = s.sx; pl.pos.z = s.sz;   // (the lens follows him onto the stool; stand() puts him back beside the table)
    sitPose(pl, s.sx, roomY() + SEAT_Y, s.sz, s.yaw, P.hop > 0 ? Math.sin((0.45 - P.hop) / 0.45 * Math.PI) * 0.12 : 0);
    if (P.hop > 0) P.hop -= dt;
  }
  if (P.st === 'seated' && P.item.id === 'cocoa' && Math.random() < dt * 2) fx('emit', P.obj.position.x, roomY() + TOP_Y + 0.24, P.obj.position.z, 0, 0.25, 0, 1.0, 0.07, 0xfff4e0, 0);
  if (P.st === 'sip') {
    const t = P.t, o = P.obj, s = P.seat; headAt(_w); const fx0 = Math.sin(s.yaw), fz = Math.cos(s.yaw);
    _v.set(_w.x + fx0 * 0.2, _w.y - roomY() - 0.14, _w.z + fz * 0.2); _a.set(s.tx + (s.sx - s.tx) * 0.42, TOP_Y, s.tz + (s.sz - s.tz) * 0.42);
    const drink = P.item.kind === 'drink';
    if (t < 0.5) { o.position.lerpVectors(_a, _v, ease(t / 0.5)); o.rotation.set(0, s.yaw, 0); }
    else if (t < 1.3) { o.position.copy(_v); o.rotation.set(drink ? -1.0 * Math.min(1, (t - 0.5) / 0.3) : 0.3, s.yaw, 0); if (drink) R.mug.liq.scale.y = Math.max(0.05, 1 - (P.sips + (t - 0.5) / 0.8) / 3); }
    else if (t < 1.8) { o.position.lerpVectors(_v, _a, ease((t - 1.3) / 0.5)); o.rotation.set(0, s.yaw, 0); }
    if (t >= 0.8 && !P.fxDone) { P.fxDone = true; P.sips++; effect(R); if (!drink) o.scale.setScalar(Math.max(0.35, 1 - P.sips * 0.22)); }
    if (t >= 1.8) {
      if (P.sips >= 3) { P.st = 'done'; P.t = 0; P.eaten++; o.visible = false; o.scale.setScalar(1); sayHarry(W.yum, 3.0); if (P.eaten === 1) P.paid = reward('broom'); }
      else { P.st = 'seated'; P.t = 0; }
    }
  }
  if (P.st === 'done' && P.t >= 1.2) stand(R);
  // the face effects ride on his head
  headAt(_w); const yaw = P.seat && seated ? P.seat.yaw : pl.yaw, fx0 = Math.sin(yaw), fz = Math.cos(yaw), F = P.face;
  if (P.lipsT > 0) P.lipsT -= dt; if (P.cheeksT > 0) P.cheeksT -= dt; if (P.crunchT > 0) P.crunchT -= dt;
  F.lips.visible = P.lipsT > 0; F.cheeks.visible = P.cheeksT > 0; F.crunch.visible = P.crunchT > 0;
  if (F.lips.visible) { F.lips.position.set(_w.x + fx0 * 0.16, _w.y - roomY() - 0.07, _w.z + fz * 0.16); F.lips.rotation.set(0, yaw, 0); }
  if (F.cheeks.visible) { F.cheeks.position.set(_w.x + fx0 * 0.13, _w.y - roomY() - 0.01, _w.z + fz * 0.13); F.cheeks.rotation.set(0, yaw, 0); }
  if (F.crunch.visible) { const k = Math.sin((0.8 - P.crunchT) / 0.8 * Math.PI) * 1.6; F.crunch.scale.setScalar(Math.max(0.01, k)); F.crunch.position.set(_w.x + fx0 * 0.3, _w.y - roomY() + 0.05, _w.z + fz * 0.3); F.crunch.rotation.set(0, yaw + P.t * 4, 0); }
}
function stand(R) {
  const P = R.pub; P.st = 'idle'; P.t = 0; P.again = 2; if (P.obj) { P.obj.visible = false; P.obj.scale.setScalar(1); } sitBtn(false);
  restoreLens(P);
  try { const pl = G().player; if (P.back) { pl.teleport(P.back.x, P.back.z); P.back = null; } pl.model.position.copy(pl.pos); } catch { /* ok */ }
}
export function pubTeardown(R) { sitBtn(false); if (R.pub) { R.pub.st = 'idle'; restoreLens(R.pub); } }
function restoreLens(P) { if (P.headY0 === undefined) return; try { G().player.cam.headY = P.headY0; } catch { /* ok */ } P.headY0 = undefined; }
export const pubTaps = (R) => { const P = R.pub, m = P.MUG, idle = () => P.st === 'idle' && P.again <= 0, spot = { x: 1.4, z: 2.0, yaw: 0 }; return [
  { id: 'rosmerta', on: idle, w: (o) => o.set(1.4, roomY() + 1.9, 3.75), spot, fn: () => pubOrder(R) },
  { id: 'bar', r: 0.8, on: idle, w: (o) => o.set(-0.6, roomY() + 1.0, 2.6), spot, fn: () => pubOrder(R) },
  { id: 'menu', r: 1.2, on: idle, w: (o) => o.set(MENU_AT.x, roomY() + MENU_AT.y, MENU_AT.z), spot, fn: () => pubOrder(R) },
  { id: 'mug', r: 1.4, on: () => P.st === 'ready', w: (o) => o.set(m.x1, roomY() + m.y + 0.12, m.z), spot: null, frame: false, fn: () => sit(R) },
  { id: 'treat', r: 1.4, on: () => P.st === 'seated', w: (o) => o.set(P.obj.position.x, roomY() + TOP_Y + 0.1, P.obj.position.z), spot: null, frame: false, fn: () => sip(R) },
]; };
export const pubState = (R) => { const P = R.pub; return { pub: { st: P.st, item: P.item ? P.item.id : null, sips: P.sips, served: P.served, sat: P.sat, eaten: P.eaten, frees: P.frees, freeLeft: freeLeft(), sipsTotal: P.sipsTotal, fx: P.fxLog.slice(),
  lips: P.face.lips.visible, cheeks: P.face.cheeks.visible, crunch: P.face.crunch.visible, sitBtn: document.body.classList.contains('gSitOn'), cam: LAST.cam, seat: P.seat ? { x: P.seat.sx, z: P.seat.sz } : null } }; };
