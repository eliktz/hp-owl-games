// Galleons piece 1: Zonko's as a real joke shop (briefs/2026-11-28-galleons-decisions.md). The shopkeeper behind the counter
// (the figure builder shared with Madam Rosmerta: a round man, purple waistcoat, tall striped hat; the panel says "המוכר של
// זונקו"), price tags by the five demo toys and on the shelves (one atlas mesh), and the shop panel (shop-ui.js) from the
// shopkeeper, the counter or any price tag. Bought things go into the backpack (wallet inv). The demo toys stay free to try.
import { Mesh, PlaneGeometry, MeshBasicMaterial, DoubleSide, Vector3 } from 'three';
import { place, FONT } from './adventure-b3-map-build.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { say, sfx, roomY, canvasTex } from './hogsmeade-shop.js';
import { animateChibi } from './chibi.js';
import { buildShopkeeper } from './hogsmeade-broom-build.js';
import { openShop } from './shop-ui.js';
import { W, ZONKO, ITEM } from './galleons-words.js';

const KEEP = { x: 4.05, z: -0.9, yaw: -Math.PI / 2 }, SPOT = { x: 2.15, z: -0.9, yaw: Math.PI / 2 };
// tag: [item, x, y, z, ry] (y = the tag's middle; ry faces it into the shop)
const P1 = Math.PI;   // (the tags by the toys face the door side, -z: read from the room, never mirrored)
const TAGS = [['box', -1.55, 0.86, 1.0, 0.6 + P1], ['ball', 0.75, 0.12, -0.45, 0.2 + P1], ['top', 2.8, 1.16, 0.55, -1.57], ['popper', -0.05, 0.98, -1.17, 0.3 + P1],
  ['wand', 1.35, 0.86, 1.25, 0.4 + P1], ['balloon', -1.2, 1.62, 3.0, Math.PI], ['hat', 2.8, 1.16, -1.25, -1.57]];
const TW = 0.26, TH = 0.15, _v = new Vector3();
const G = () => window.__game, H = () => window.HPWallet;
function coin(x, cx, cy, r) { const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 1, cx, cy, r); g.addColorStop(0, '#fff2a8'); g.addColorStop(0.6, '#e8b830'); g.addColorStop(1, '#a8781a'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = '#7a4a10'; x.lineWidth = 3; x.stroke(); }
function buildTags() {
  const CW = 160, CH = 92, AW = 1024, cols = 6, rows = Math.ceil(TAGS.length / cols), AH = 128 * rows;
  const tex = canvasTex(AW, AH, (x) => {
    TAGS.forEach(([id], i) => { const ox = (i % cols) * 170, oy = Math.floor(i / cols) * 128;
      x.fillStyle = '#f4ead0'; x.fillRect(ox, oy, CW, CH); x.strokeStyle = '#7a3ab8'; x.lineWidth = 8; x.strokeRect(ox + 4, oy + 4, CW - 8, CH - 8);
      x.fillStyle = '#3a1a5a'; x.font = 'bold 66px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(ITEM[id].price), ox + 58, oy + CH / 2 + 4); coin(x, ox + 112, oy + CH / 2, 24); });
  });
  const geos = TAGS.map(([, tx, ty, tz, ry], i) => { const g = new PlaneGeometry(TW, TH), uv = g.attributes.uv, ox = (i % cols) * 170, oy = Math.floor(i / cols) * 128;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (ox + uv.getX(k) * CW) / AW, 1 - (oy + (1 - uv.getY(k)) * CH) / AH);
    return place(g, tx, ty, tz, 0, ry, 0); });
  const m = new Mesh(mergeGeometries(geos.map(g => g.toNonIndexed()), false), new MeshBasicMaterial({ map: tex, side: DoubleSide, color: 0xe8e0d0 }));
  m.name = 'zonko-tags'; m.raycast = () => {}; m.frustumCulled = false; return m;
}
export function attachZonkoShop(R) {
  const k = buildShopkeeper(); k.position.set(KEEP.x, 0, KEEP.z); k.rotation.y = KEEP.yaw; R.g.add(k);
  R.zshop = { keeper: k, opens: 0, bought: [], last: null }; R.g.add(buildTags());
}
const keeperHead = (o) => o.set(KEEP.x, roomY() + 2.75, KEEP.z);
export function zonkoOpen(R) {
  const Z = R.zshop; Z.opens++; sfx('tink', 1);
  say(keeperHead(_v), W.zonkoGreet, 3.2);
  openShop({ title: W.zonkoTitle, who: W.seller, greet: W.zonkoGreet,
    items: ZONKO.map(it => ({ ...it, owned: it.kept && H() && H().inv(it.id) > 0, multi: !it.kept })),
    onBuy: (it, q) => { if (!H()) return; H().add(it.id, it.kept ? 1 : q); Z.bought.push(it.id + '×' + (it.kept ? 1 : q)); Z.last = it.id;
      say(keeperHead(_v), W.zonkoThanks, 3.0); try { H().note(W.bought(it.name) + ' ' + W.inBag, 2800); window.HPFun.confetti(['🎉', '✨', '🪙'], 12); } catch { /* ok */ } } });
  return true;
}
export function tickZonkoShop(R, dt) {
  const Z = R.zshop; if (!Z) return; const k = Z.keeper, p = G().player.pos;
  animateChibi(k.userData.rig, dt, { moving: false });
  const dx = p.x - KEEP.x, dz = p.z - KEEP.z, want = Math.hypot(dx, dz) < 5 ? Math.atan2(dx, dz) : KEEP.yaw;
  let dy = want - k.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); k.rotation.y += dy * Math.min(1, dt * 3); k.rotation.z = Math.sin(R.T * 1.1) * 0.03;
}
export const zonkoShopTaps = (R) => [
  { id: 'seller', on: () => !!R.zshop, w: (o) => o.set(KEEP.x, roomY() + 1.9, KEEP.z), spot: SPOT, fn: () => zonkoOpen(R) },
  { id: 'counter', r: 0.8, w: (o) => o.set(2.75, roomY() + 0.75, -1.5), spot: SPOT, fn: () => zonkoOpen(R) },
  ...TAGS.map(([id, x, y, z]) => ({ id: 'tag-' + id, r: 0.7, w: (o) => o.set(x, roomY() + y, z), spot: null, frame: false, fn: () => zonkoOpen(R) })),
];
export const zonkoShopState = (R) => (R.zshop ? { zshop: { opens: R.zshop.opens, bought: R.zshop.bought.slice(), last: R.zshop.last, keeper: { x: KEEP.x, z: KEEP.z } } } : {});
