// The secret tunnel (decisions brief): under the loose floor panel downstairs (the hatch, open from the mission's step 3 on,
// and in free play for good once the mission was done once). Walking onto it: a 3 s fade-through tunnel (earth walls, roots,
// a lantern glow moving past; no creatures), out on the castle grounds by a small FROZEN הערבה המפליקה (it never moves) at a
// free spot picked at run time (outside the grounds' keep-out circles, clear of the paths and every outdoor collider), from a
// root hollow beside it. One-way (the hollow says so). Willow <= 1,500 tris, 1 draw; hollow + sign 1 draw.
// Debug: window.__game.shack.tunnel() -> { open, spot, willow, trips, ... }.
import { Mesh, Group, LatheGeometry, ConeGeometry, IcosahedronGeometry, CylinderGeometry, BoxGeometry, CircleGeometry, PlaneGeometry, TubeGeometry, CatmullRomCurve3, MeshStandardMaterial, MeshBasicMaterial, Vector2, Vector3 } from 'three';
import { place, paint, merge, FONT } from './adventure-b3-map-build.js';
import { canvasTex } from './hogsmeade-street-build.js';
import { KEEP, ROUTES } from './grounds-nature.js';
import { SKR, skBusy, GROUND } from './shack-rooms.js';
import { SK } from './shack-words.js';

export const HATCH = { x: 1.3, z: -2.3, r: 0.55 };
const SAVE = 'hpShack1';
const CANDS = [[-26, 52], [26, 54], [-34, 47], [34, 50], [-20, 60], [20, 62], [-40, 40], [40, 42], [-14, 66], [14, 70]];
const T = { open: false, spot: null, willow: null, trips: 0, going: false, said: 0, built: false, why: [], cb: null };
const G = () => window.__game;
try { T.open = !!JSON.parse(localStorage.getItem(SAVE) || '{}').open; } catch { /* ok */ }
export function setOpen(on, keep = false) { T.open = !!on; if (keep) { try { localStorage.setItem(SAVE, JSON.stringify({ open: true })); } catch { /* ok */ } } }
export const tunnelOpen = () => T.open;
export function onTunnel(fn) { T.cb = fn; }   // the mission listens for the walk-out

// ---------------- the frozen willow + the root hollow (code-built, one mesh each) ----------------
function buildWillow() {
  const P = [], BARK = 0x5a4632, BARK2 = 0x4a3a2a, LEAF = 0x5a7a4e, LEAF2 = 0x6a8a5a, SNOW = 0xdfe4ee;
  const trunk = new LatheGeometry([[1.4, 0], [1.05, 0.6], [0.85, 1.8], [0.9, 3.2], [0.7, 4.8], [0.45, 6.2]].map(([r, y]) => new Vector2(r, y)), 8);
  const p = trunk.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 0.5) * 0.25); } trunk.computeVertexNormals(); P.push(paint(trunk, BARK));
  for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.4; P.push(paint(place(new ConeGeometry(0.35, 2.2, 5), Math.cos(a) * 1.2, 0.2, Math.sin(a) * 1.2, Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25), BARK2)); }
  const limb = (pts, r) => new TubeGeometry(new CatmullRomCurve3(pts.map(([x, y, z]) => new Vector3(x, y, z))), 6, r, 5, false);
  P.push(paint(limb([[0, 5, 0], [-1.8, 6.4, -0.3], [-3.4, 6.2, -0.6], [-4.2, 4.8, -0.5]], 0.22), BARK));   // branches resting, drooping down
  P.push(paint(limb([[0, 5.4, 0], [1.8, 6.6, -0.5], [3.4, 6.4, -0.3], [4.1, 5.0, 0]], 0.2), BARK));
  P.push(paint(limb([[0, 5.8, 0], [0.3, 7.4, -1.0], [-0.4, 7.8, -2.0]], 0.18), BARK));
  for (const [x, y, z, s] of [[-3.6, 6.0, -0.6, 1.3], [3.6, 6.2, -0.2, 1.3], [0, 7.6, -1.6, 1.5], [-1.5, 7.0, 0.6, 1.1], [1.6, 6.9, 0.7, 1.0]]) {
    P.push(paint(place(new IcosahedronGeometry(1, 0), x, y, z, 0, 0, 0, s, s * 0.85, s), x > 0 ? LEAF : LEAF2));
    P.push(paint(place(new IcosahedronGeometry(1, 0), x, y + s * 0.45, z, 0, 0, 0, s * 0.8, s * 0.35, s * 0.8), SNOW));
    for (let k = 0; k < 2; k++) P.push(paint(place(new ConeGeometry(0.35, 1.8, 4), x + (k - 0.5) * s * 0.7, y - s - 0.4, z, Math.PI, 0, 0), LEAF2));
  }
  for (const sx of [-1, 1]) P.push(paint(place(new IcosahedronGeometry(1, 0), sx * 0.3, 3.0, 0.9, 0, 0, 0, 0.13, 0.17, 0.08), 0x2a1e14));   // the knot "face": two knot eyes
  P.push(paint(place(new BoxGeometry(0.4, 0.06, 0.06), 0, 2.55, 0.92), 0x2a1e14));
  const m = new Mesh(merge(P), new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.name = 'sk-willow'; m.raycast = () => {};
  return m;
}
function buildHollow() {
  const P = [paint(place(new CircleGeometry(0.9, 12).rotateX(-Math.PI / 2), 0, 0.05, 0), 0x1a1410)];
  for (let k = 0; k < 5; k++) { const a = k * 1.26; P.push(paint(place(new CylinderGeometry(0.12, 0.18, 1.5, 5), Math.cos(a) * 0.95, 0.25, Math.sin(a) * 0.95, Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3), 0x4a3a2a)); }
  P.push(paint(place(new BoxGeometry(0.08, 1.1, 0.08), 1.2, 0.55, 0.6), 0x5a4636));
  const m = new Mesh(merge(P), new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.name = 'sk-hollow'; m.raycast = () => {};
  const t = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#5a4434'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 12); c.fill(); c.strokeStyle = '#c8a04e'; c.lineWidth = 4; c.stroke(); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 30px ' + FONT; c.fillStyle = '#f0e2bc'; c.fillText(SK.hollow, w / 2, h / 2 + 2); });
  const s = new Mesh(new PlaneGeometry(1.0, 0.38), new MeshBasicMaterial({ map: t, toneMapped: false })); s.position.set(1.2, 1.2, 0.66); s.name = 'sk-hollow-sign'; s.raycast = () => {};
  const g = new Group(); g.add(m, s); return g;
}
// a free spot: outside the keep-outs (+3 m), >= 6 m from every route, no outdoor collider within 4.5 m, a gentle slope
function segD(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); return Math.hypot(x - a[0] - u * dx, z - a[1] - u * dz); }
function pickSpot(cols, hAt) {
  for (const [x, z] of CANDS) {
    if (KEEP.some(k => Math.hypot(x - k.x, z - k.z) < k.r + 3)) { T.why.push([x, z, 'keep']); continue; }
    if (Object.values(ROUTES).some(r => r.some((q, i) => i > 0 && segD(x, z, r[i - 1], q) < 6))) { T.why.push([x, z, 'route']); continue; }
    if (cols.some(c => (c.type === 'circle' ? Math.hypot(x - c.x, z - c.z) - (c.r || 0) : Math.hypot(x - c.x, z - c.z) - Math.hypot(c.hw || 0, c.hd || 0)) < 4.5)) { T.why.push([x, z, 'collider']); continue; }
    const h = [hAt(x, z), hAt(x + 3, z), hAt(x - 3, z), hAt(x, z + 3), hAt(x, z - 3)]; if (Math.max(...h) - Math.min(...h) > 1.6) { T.why.push([x, z, 'slope']); continue; }
    return { x, z, y: h[0] };
  }
  return null;
}
// once, outdoors (the outdoor colliders are the player's then)
function buildGrounds() {
  const g = G(); if (!g || T.built || g.interiors.active) return; T.built = true;
  const hAt = (x, z) => { try { return g.player.heightAt(x, z); } catch { return g.heightAt(x, z); } };
  const cols = g.player.colliders || []; const s = pickSpot(cols, hAt); T.spot = s; if (!s) return;
  const root = new Group(); root.name = 'sk-willow-root'; root.position.set(s.x, s.y - 0.1, s.z);
  const w = buildWillow(); root.add(w); T.willow = w;
  const ho = buildHollow(); ho.position.set(2.6, 0.1, 1.2); root.add(ho);
  g.scene.add(root); try { g.registerOutdoor(root); } catch { /* ok */ }
  cols.push({ type: 'circle', x: s.x, z: s.z, r: 1.5 });
  T.exit = { x: s.x + 4.4, z: s.z + 2.4, yaw: Math.atan2(4.4, 2.4) };   // beside the hollow, facing away from the tree (the lens then looks past Harry at it)
}
// ---------------- the walk through ----------------
function tunnelFx(ms) {
  const d = document.createElement('div'); d.id = 'skTunnel';
  d.style.cssText = 'position:fixed;inset:0;z-index:31;pointer-events:none;overflow:hidden;background:radial-gradient(ellipse at 50% 55%,#6a4a2e 0%,#3e2a1a 45%,#24180e 100%);opacity:0;transition:opacity .5s;display:flex;align-items:center;justify-content:center';
  d.innerHTML = '<div style="position:absolute;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,#ffd890 0%,rgba(255,200,120,.35) 45%,rgba(255,200,120,0) 70%);animation:skLan ' + (ms / 1000) + 's linear"></div>'
    + '<div style="position:absolute;inset:0;font-size:56px;opacity:.75;animation:skRoots ' + (ms / 1000) + 's linear"><span style="position:absolute;left:8%;top:10%">🌿</span><span style="position:absolute;right:10%;top:18%">🌱</span><span style="position:absolute;left:14%;bottom:16%">🍂</span><span style="position:absolute;right:16%;bottom:12%">🌿</span></div>'
    + '<div style="position:absolute;bottom:18%;width:100%;text-align:center;font:bold 26px ' + FONT + ';color:#ffe9b8;direction:rtl;text-shadow:0 2px 6px #000">' + SK.tunnelIn + '</div>'
    + '<style>@keyframes skLan{0%{transform:translateX(-40vw) scale(.6)}100%{transform:translateX(40vw) scale(1.4)}}@keyframes skRoots{0%{transform:scale(.8)}100%{transform:scale(1.6)}}</style>';
  document.body.appendChild(d); void d.offsetWidth; d.style.opacity = '1';
  setTimeout(() => { d.style.opacity = '0'; }, ms - 500); setTimeout(() => d.remove(), ms + 200);
}
export function goTunnel(how = 'walk') {
  const g = G(); if (T.going || !g) return false; T.going = true; T.trips++; T.lastHow = how;
  tunnelFx(3000);
  setTimeout(() => {
    try { g.interiors.exit(); } catch { /* ok */ }
    buildGrounds();
    const e = T.exit || { x: 4, z: 46, yaw: 0 };
    try { g.player.yaw = e.yaw; g.player.teleport(e.x, e.z); const C = g.player.cam; C.yaw = e.yaw; C.pitch = 0.22; C.dist = 5.5; C.userControlled = false; } catch { /* ok */ }
    setTimeout(() => { T.going = false; try { const p = g.player.pos; window.HPFun.say(new Vector3(p.x, p.y + 2.2, p.z), T.spot ? SK.outHere : SK.hollow, 3.5); } catch { /* ok */ } if (T.cb) try { T.cb(); } catch { /* ok */ } }, 900);
  }, 1500);
  return true;
}
// per frame in the Shack rooms: the open hatch (a dark hole card) and its walk-in trigger
let hatchMesh = null;
SKR.hooks.push((R, dt, busy) => {
  if (R.floor !== 'ground') return;
  if (!R.hatch) { const m = new Mesh(new PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: 0x0e0a08 })); m.position.set(HATCH.x, 0.012, HATCH.z); m.name = 'sk-hatch-hole'; m.raycast = () => {}; R.g.add(m); R.hatch = m; hatchMesh = m; }
  R.hatch.visible = T.open;
  const p = G().player.pos, d = Math.hypot(p.x - HATCH.x, p.z - HATCH.z);
  if (d > HATCH.r + 1.2) R.hatchArmed = true;
  if (T.open && R.hatchArmed && d < HATCH.r && !busy) { R.hatchArmed = false; goTunnel('walk'); }
});
// outdoors: build the willow once, a kind word near the hollow / on a tap of the tree
const _v = new Vector3();
function outdoorTick() {
  const g = G(); if (!g || !g.interiors || g.interiors.active) return; buildGrounds(); if (!T.spot) return;
  const p = g.player.pos, d = Math.hypot(p.x - T.spot.x - 2.6, p.z - T.spot.z - 1.2);
  if (d < 1.8 && performance.now() - T.said > 12000 && !skBusy()) { T.said = performance.now(); try { window.HPFun.say(_v.set(p.x, p.y + 2.2, p.z), SK.hollow, 3); } catch { /* ok */ } }
}
setInterval(() => { try { outdoorTick(); } catch { /* ok */ } }, 500);
function installTap() {
  const view = document.getElementById('view'); if (!view) { setTimeout(installTap, 1000); return; } let down = null;
  view.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { passive: true });
  view.addEventListener('pointerup', (e) => { const d0 = down; down = null; try {
    const g = G(); if (!d0 || !T.spot || g.interiors.active || Math.hypot(e.clientX - d0.x, e.clientY - d0.y) > 18 || performance.now() - d0.t > 900) return;
    const c = g.adventures && g.adventures._ctx; if (!c || Math.hypot(g.player.pos.x - T.spot.x, g.player.pos.z - T.spot.z) > 16) return;
    const s = c.screen(_v.set(T.spot.x, T.spot.y + 3, T.spot.z)); if (s.on && Math.hypot(s.x - e.clientX, s.y - e.clientY) < 120) { T.taps = (T.taps || 0) + 1; window.HPFun.say(_v.set(T.spot.x, T.spot.y + 7.5, T.spot.z), SK.willowTap, 3.2); }
  } catch { /* never break the game's own taps */ } }, { passive: true });
}
installTap();
export const TUNNEL_API = { state: () => ({ open: T.open, spot: T.spot, exit: T.exit || null, willow: !!(T.willow && T.willow.parent), tris: T.willow ? T.willow.geometry.index ? T.willow.geometry.index.count / 3 : T.willow.geometry.attributes.position.count / 3 : 0, trips: T.trips, going: T.going, lastHow: T.lastHow || null, why: T.why.slice(0, 12), taps: T.taps || 0, hatch: !!hatchMesh }), go: (h) => goTunnel(h || 'debug'), open: (on) => { setOpen(on); return T.open; }, willowW: () => (T.spot ? new Vector3(T.spot.x, T.spot.y + 3, T.spot.z) : null), room: GROUND };
