// Fred and George's shop: the twins behind the round counter (the figure builder shared with Madam Rosmerta and Zonko's
// shopkeeper: red hair, freckles, magenta suits, orange waistcoats; Fred wears a badge "פ", George a badge "ג'" and a small
// purple bow tie). They finish each other's sentences in two bubbles, one after the other. A tap on Fred, the counter or the
// till opens the shop panel (shop-ui.js) with the eight items; a tap on George offers the mini-mission (weasley-mission.js).
import { Mesh, PlaneGeometry, SphereGeometry, TorusGeometry, ConeGeometry, MeshBasicMaterial, Vector3 } from 'three';
import { place, paint, FONT } from './adventure-b3-map-build.js';
import { say, sfx, roomY, canvasTex, shopBusy } from './hogsmeade-shop.js';
import { buildChibi, animateChibi } from './chibi.js';
import { mergeFigure } from './hogsmeade-broom-build.js';
import { openShop } from './shop-ui.js';
import { W as GW } from './galleons-words.js';
import { WZ, WZ_ITEMS } from './weasley-words.js';
import { lookAt } from './weasley-items2.js';

export const TWINS = { fred: { x: 1.9, z: 1.9, yaw: -2.3 }, george: { x: 2.7, z: 0.9, yaw: -2.04 } };
const SPOT = { x: 0.85, z: 0.15, yaw: 1.02 };   // in front of the counter, facing it
const HEAD_Y = 2.45, _v = new Vector3();
const G = () => window.__game, H = () => window.HPWallet;
let _badgeTex = null;
const badgeTex = () => _badgeTex || (_badgeTex = canvasTex(256, 128, (x) => {
  [WZ.badgeF, WZ.badgeG].forEach((t, i) => { const cx = 64 + i * 128; x.fillStyle = '#d4b42e'; x.beginPath(); x.arc(cx, 64, 60, 0, 7); x.fill(); x.fillStyle = '#7a1e4c'; x.beginPath(); x.arc(cx, 64, 50, 0, 7); x.fill();
    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 66px ' + FONT; x.fillStyle = '#f0e0b0'; x.fillText(t, cx, 68); });
}));
function buildTwin(george) {
  const fig = buildChibi({ robe: 0xb02a6a, trim: 0x8a1e52, skin: 0xf2c8a8, hair: 0xc8441a, house: 0xe07a2a, scale: 1.1 });
  const HAIR = 0xc8441a, Hd = [], B = [];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; Hd.push(paint(place(new SphereGeometry(0.1, 7, 5), Math.sin(a) * 0.29, 0.1 + Math.abs(Math.cos(a)) * 0.08, Math.cos(a) * 0.25 - 0.05), HAIR)); }
  for (let i = 0; i < 4; i++) Hd.push(paint(place(new SphereGeometry(0.09, 7, 5), (i - 1.5) * 0.11, 0.24, 0.17), HAIR));   // the fringe
  Hd.push(paint(place(new TorusGeometry(0.07, 0.014, 5, 10, Math.PI), 0, -0.12, 0.285, 0, 0, Math.PI), 0xa83a3a));   // the grin
  for (const sx of [-1, 1]) { Hd.push(paint(place(new SphereGeometry(0.05, 8, 6), sx * 0.17, -0.07, 0.24, 0, 0, 0, 1, 0.6, 0.4), 0xe8a090));
    for (const k of [0, 1, 2]) Hd.push(paint(place(new SphereGeometry(0.012, 4, 3), sx * (0.08 + k * 0.035), -0.02 - (k % 2) * 0.025, 0.285), 0xb8683a)); }   // freckles
  B.push(paint(place(new SphereGeometry(0.27, 12, 8), 0, 1.1, 0.06, 0, 0, 0, 1, 1.05, 0.9), 0xe07a2a));   // the orange waistcoat
  if (george) for (const sx of [-1, 1]) B.push(paint(place(new ConeGeometry(0.05, 0.09, 6), sx * 0.05, 1.33, 0.25, 0, 0, sx * Math.PI / 2), 0x6a2a9a));   // the bow tie
  mergeFigure(fig, { head: Hd, body: B, noFringe: true });
  const g = new PlaneGeometry(0.17, 0.17), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (george ? 0.5 : 0) + uv.getX(k) * 0.5);
  const badge = new Mesh(g, new MeshBasicMaterial({ map: badgeTex(), transparent: true, alphaTest: 0.4 })); badge.position.set(0.11, 1.17, 0.31); badge.raycast = () => {}; fig.add(badge);
  fig.name = george ? 'wz-george' : 'wz-fred'; return fig;
}
export function attachTwins(R) {
  const T = { opens: 0, bought: [], last: null, pairs: [], greeted: false, fred: buildTwin(false), george: buildTwin(true), lastPair: null, missionAsks: 0 };
  for (const k of ['fred', 'george']) { const f = T[k], s = TWINS[k]; f.position.set(s.x, 0, s.z); f.rotation.y = s.yaw; R.g.add(f); }
  R.twins = T;
}
const head = (k, o) => o.set(TWINS[k].x, roomY() + HEAD_Y, TWINS[k].z);
// Fred starts, George finishes (1.5 s later)
export function pair(R, lines) {
  const T = R.twins; if (!T) return false; T.lastPair = lines.slice(); T.pairs.push(lines[0]);
  // (art, 29 Nov) never two bubbles at once: a pair waits for the one before it; Fred 1.6 s, then George 2.4 s
  // (game time, not wall time: on a slow frame rate a bubble lives longer in wall time)
  const now = R.T, at = Math.max(now, T.until || 0); T.until = at + 1.9 + 2.6;
  T.q = (T.q || []).concat([{ at, k: 'fred', text: lines[0], sec: 1.6 }, { at: at + 1.9, k: 'george', text: lines[1], sec: 2.4 }]);
  return at - now + 4.5;
}
export function wzOpen(R) {
  const T = R.twins; T.opens++; sfx('tink', 1);
  openShop({ title: WZ.title, who: WZ.who, greet: WZ.uxGreet || WZ.greet,
    items: WZ_ITEMS.map(it => ({ ...it, owned: it.kept && H() && H().inv(it.id) > 0, multi: !it.kept && !it.single })),
    onBuy: (it, q) => { if (!H()) return; H().add(it.id, it.kept ? 1 : q); T.bought.push(it.id + '×' + (it.kept ? 1 : q)); T.last = it.id;
      try { H().note(GW.bought(it.name) + ' ' + GW.inBag, 2800); window.HPFun.confetti(['🎉', '✨', '🪙'], 12); } catch { /* ok */ }
      setTimeout(() => { if (!R.torn) pair(R, WZ.thanks); }, 300); } });
  return true;
}
// a tap on the twins: the two "wow" bubbles first, then the panel
// (hotfix) a tap on Fred / the counter: the panel RIGHT AWAY, the two "wow" bubbles play alongside (no 3 s wait)
// The panel comes 0.3 s after the touch, not in the same instant: the touch's own click would otherwise land on whichever
// item tile appears under the finger and pick it.
function tapFred(R) { const T = R.twins; T.q = []; T.until = R.T; T.openAt = 0; pair(R, WZ.wow); setTimeout(() => { if (!R.torn && !shopBusy()) wzOpen(R); }, 300); return true; }
// (hotfix) a tap on George: the adventure, or a kind line saying why not now (never silently the shop)
function tapGeorge(R) { const T = R.twins; T.missionAsks++; try { window.__wzUxAdv && window.__wzUxAdv(R); } catch { /* ok */ } return true; }
export function tickTwins(R, dt) {
  const T = R.twins; if (!T) return; const L = lookAt(), p = L || G().player.pos;   // (they turn to look at the distraction toy)
  if (!T.greeted && R.T > 1.4 && !shopBusy()) { T.greeted = true; pair(R, WZ.hello); }
  while (T.q && T.q.length && R.T >= T.q[0].at) { const b = T.q.shift(); say(head(b.k, _v), b.text, b.sec, 'wz-twins'); }   // (one shared bubble: fun.js keeps any bubble at least 3 s, so two separate ones overlapped; this one hops from Fred to George)
  if (T.openAt && R.T >= T.openAt) { T.openAt = 0; if (!shopBusy()) wzOpen(R); }
  for (const k of ['fred', 'george']) {
    const f = T[k], s = TWINS[k]; animateChibi(f.userData.rig, dt, { moving: false });
    const dx = p.x - s.x, dz = p.z - s.z, want = Math.hypot(dx, dz) < 6 ? Math.atan2(dx, dz) : s.yaw;
    let dy = want - f.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); f.rotation.y += dy * Math.min(1, dt * 3); f.rotation.z = Math.sin(R.T * 1.2 + (k === 'fred' ? 0 : 1.6)) * 0.03;
  }
}
export const twinTaps = (R) => [
  { id: 'fred', on: () => !!R.twins, w: (o) => o.set(TWINS.fred.x, roomY() + 1.5, TWINS.fred.z), spot: SPOT, fn: () => tapFred(R) },
  { id: 'george', on: () => !!R.twins, w: (o) => o.set(TWINS.george.x, roomY() + 1.5, TWINS.george.z), spot: SPOT, fn: () => tapGeorge(R) },
  { id: 'counter', r: 1.4, w: (o) => o.set(1.75, roomY() + 1.1, 0.75), spot: SPOT, fn: () => tapFred(R) },   // (hotfix) the middle of the counter top (the old point by its near edge fell at Harry's feet, low on a phone screen), a generous radius
];
export const twinState = (R) => (R.twins ? { twins: { opens: R.twins.opens, bought: R.twins.bought.slice(), last: R.twins.last, greeted: R.twins.greeted, lastPair: R.twins.lastPair, pairs: R.twins.pairs.length, missionAsks: R.twins.missionAsks } } : {});
