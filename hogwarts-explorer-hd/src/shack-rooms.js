// The Shrieking Shack inside (briefs/2026-11-29-shrieking-shack-decisions.md): two rooms, 'b3shack' (ground floor) and
// 'b3shack2' (upstairs), from ONE model hm_shack_int (nodes Shack_Ground / Shack_Upper, each round its own origin; colliders and
// spots from its sidecar, read at run time). The code-built rooms (shack-rooms-build.js) stay until the model is in (and forever
// if it fails). Ways: the ground floor's south door (walk into it, or "🚪 החוצה") back to the hill; the stairs by "⬆️ למעלה" /
// "⬇️ למטה" (within 2 m) or by stepping onto the first step / into the rail gap, with a short fade. Light, motes and shafts:
// shack-light.js; the owl, mouse, closet door, coins: shack-life.js; the mission and the tunnel add hooks (SKR.hooks).
// Free play, plus the Shack's own mission (skBusy lets it through). Debug: window.__game.shack.state().
import { Group, Mesh, BoxGeometry, MeshBasicMaterial, BackSide, Vector3 } from 'three';
import { BUILDERS, FLOOR_Y } from './rooms.js';
import { loadModel, modelInfo, MODELS_BASE } from './models.js';
import { triCount, drawCount, FONT } from './adventure-b3-map-build.js';
import { F, fallbackGround, fallbackUpper } from './shack-rooms-build.js';
import { attachLight, tickLight, lightState } from './shack-light.js';
import { attachLife, tickLife, lifeState, LIFE, tapAt as lifeTap } from './shack-life.js';
import { SK } from './shack-words.js';

export const SK_QUEST = 'shack-secrets';
export const GROUND = 'b3shack', UPPER = 'b3shack2';
const IN_DOOR = { x: 0, z: 2.6, yaw: Math.PI };                 // inside the south door, facing into the room
const OUT_SPOT = { x: 0, z: 3.0, r: 0.5 };                      // walking into the door takes Harry out
const FOOT = { x: 3.4, z: 1.9, r: 0.75 },   /* the foot of the stairs: Harry slides along the bottom step there, so a generous zone */ FOOT_BTN = { x: 3.2, z: 1.9 }, FOOT_ARRIVE = { x: 2.3, z: 1.85, yaw: -Math.PI / 2 };
const TOP = { x: 2.55, z: -2.05, r: 0.55 }, TOP_BTN = { x: 2.6, z: -1.6 }, TOP_ARRIVE = { x: 2.2, z: -1.0, yaw: -Math.PI / 2 };
const BTN_R = 2.0, LOAD_MS = 30000, MOON_MAX = 1.2, MIN_DIST = 1.3;
const ST = { cur: null, going: false, enters: 0, ups: 0, downs: 0, outs: 0, errors: 0, lastErr: '', side: null, sideP: null, kind: {}, failed: null };
export const SKR = { hooks: [], api: ST };   // hooks: (R, dt, busy) per frame in both rooms (the mission, the tunnel)
const G = () => window.__game;
const warn = (w, e) => { ST.errors++; ST.lastErr = w + ': ' + String(e && e.message || e); if (ST.errors < 6) console.warn('[shack]', w, '-', String(e && e.message || e)); };
export const skQuest = () => { try { return G().adventures.state().quest === SK_QUEST; } catch { return false; } };
export function skBusy() {
  const c = document.body.classList;
  if (c.contains('inSpell') || c.contains('inMatch') || c.contains('inFloo') || c.contains('modalOn') || c.contains('mmOn') || c.contains('advBus')) return true;
  try { if (G().takeover) return true; const q = G().adventures.state().quest; if (q && q !== SK_QUEST) return true; if (!q && c.contains('inAdv')) return true; } catch { /* ok */ }
  return false;
}
export function skFade() {
  let d = document.getElementById('skFade');
  if (!d) { d = document.createElement('div'); d.id = 'skFade'; d.style.cssText = 'position:fixed;inset:0;z-index:30;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,#e8ecff,#8a96c8);opacity:0'; document.body.appendChild(d); }
  d.style.transition = 'none'; d.style.opacity = '1'; void d.offsetWidth; d.style.transition = 'opacity 1.1s'; setTimeout(() => { d.style.opacity = '0'; }, 250);
}
// into a Shack room (from the hill, the stairs, the mission); true once the switch has begun
export function toShack(room, at, how = '') {
  if (ST.going) return false; ST.going = true; setTimeout(() => { ST.going = false; }, 1800);
  skFade(); ST.lastHow = how;
  try { G().interiors.enter(room, at ? { ...at } : null); } catch (e) { warn('enter ' + room, e); return false; }
  return true;
}
function toHill() { ST.outs++; if (ST.going) return false; ST.going = true; setTimeout(() => { ST.going = false; }, 1800); skFade(); try { G().interiors.enter('b3shackhill', { x: 0, z: -0.8, yaw: 0 }); } catch (e) { warn('out', e); return false; } return true; }
function sidecar() {
  if (ST.sideP) return ST.sideP;
  ST.sideP = (async () => { const info = await modelInfo('hm_shack_int'); if (!info || !info.file) throw new Error('not in models.json'); const v = info.v ? '?v=' + encodeURIComponent(info.v) : ''; const r = await fetch(MODELS_BASE + (info.sidecar || 'hm_shack_int_01.json') + v, { cache: 'no-cache' }); if (!r.ok) throw new Error('sidecar HTTP ' + r.status); return (ST.side = await r.json()); })();
  ST.sideP.catch(() => { ST.sideP = null; });
  return ST.sideP;
}
const COLS0 = { ground: [{ x: 3.44, z: -0.5, hw: 0.58, hd: 2.03 }, { x: -1.2, z: -3.15, hw: 0.99, hd: 0.35 }, { x: -3.62, z: -0.8, hw: 0.42, hd: 0.97 }, { x: -0.6, z: 0.9, hw: 0.62, hd: 0.62 }, { x: 3.2, z: 2.85, hw: 0.66, hd: 0.6 }],
  upper: [{ x: 3.44, z: -1.24, hw: 0.6, hd: 1.32 }, { x: -1.4, z: -2.1, hw: 0.85, hd: 1.1 }, { x: -3.3, z: 0.6, hw: 0.3, hd: 0.4 }, { x: 0.9, z: -2.9, hw: 0.5, hd: 0.3 }] };

function build(id, floor) {
  return async () => {
    const g = new Group(); g.name = id; g.position.y = FLOOR_Y;
    const R = { id, floor, g, T: 0, torn: false, armed: {}, kind: 'fallback', btn: null, stairBtn: null, model: null };
    try { (floor === 'ground' ? fallbackGround : fallbackUpper)(g); } catch (e) { warn('fallback', e); }
    let side = null; try { side = await Promise.race([sidecar(), new Promise(r => setTimeout(() => r(null), 8000))]); } catch (e) { warn('sidecar', e); }
    const list = (side && side[floor] && side[floor].colliders) || COLS0[floor];
    const W = 0.5, cols = [{ type: 'box', x: F.x0 - W / 2, z: 0, hw: W / 2, hd: 4, angle: 0 }, { type: 'box', x: F.x1 + W / 2, z: 0, hw: W / 2, hd: 4, angle: 0 }, { type: 'box', x: 0, z: F.z0 - W / 2, hw: 4.5, hd: W / 2, angle: 0 }, { type: 'box', x: 0, z: F.z1 + W / 2, hw: 4.5, hd: W / 2, angle: 0 }];
    for (const c of list) if ([c.x, c.z, c.hw, c.hd].every(Number.isFinite)) cols.push({ type: 'box', x: c.x, z: c.z, hw: c.hw, hd: c.hd, angle: c.angle || 0 });
    R.cols = cols; R.side = side ? side[floor] : null;
    const shell = new Mesh(new BoxGeometry(F.x1 - F.x0 - 0.36, F.h - 0.1, F.z1 - F.z0 - 0.36), new MeshBasicMaterial({ side: BackSide })); shell.material.visible = false; shell.name = 'sk-shell'; shell.position.set(0, (F.h - 0.1) / 2, 0); g.add(shell);
    if (floor === 'ground') { const b = new Mesh(new BoxGeometry(1.2, 3.1, 4.1), new MeshBasicMaterial({ visible: false })); b.position.set(3.44, 1.55, -0.5); b.name = 'sk-stairs-blocker'; g.add(b); }   // the lens stops in front of the stairs, never inside them
    try { attachLight(R); } catch (e) { warn('light', e); }
    try { attachLife(R); } catch (e) { warn('life', e); }
    const marker = g.children.find(o => o.name === 'b3-light');
    if (marker) { const r0 = marker.userData.onTeardown; marker.userData.onTeardown = () => { try { r0 && r0(); } finally { R.torn = true; dropBtns(R); if (R.minDist0 !== undefined) { try { G().player.cam.minDist = R.minDist0; } catch { /* ok */ } } if (ST.cur === R) ST.cur = null; } }; }
    attachModel(R, floor === 'ground' ? 'Shack_Ground' : 'Shack_Upper');
    ST.cur = R; ST.enters++;
    const sp = floor === 'ground' ? IN_DOOR : TOP_ARRIVE;
    return { group: g, colliders: cols, portals: [], spawn: { ...sp, y: FLOOR_Y }, update(dt) { try { tick(R, dt); } catch (e) { warn('tick', e); } } };
  };
}
function attachModel(R, node) {
  const to = new Promise(r => setTimeout(() => r(null), LOAD_MS));
  (async () => { const info = await modelInfo('hm_shack_int'); if (!info || !info.file) return null; return Promise.race([loadModel('hm_shack_int'), to]); })().then(root => {
    if (R.torn) return; if (!root) { ST.failed = 'no model'; return; }
    const n = root.getObjectByName(node); if (!n) { ST.failed = 'no node ' + node; return; }
    n.removeFromParent(); n.position.set(0, 0, 0);
    n.traverse(o => { if (!o.isMesh) return; o.userData.sharedGeo = true; o.raycast = () => {};
      for (const m of [].concat(o.material)) { if (!m) continue; if (!m.vertexColors && o.geometry.attributes.color) { m.vertexColors = true; m.needsUpdate = true; }
        if (/^EMI_/.test(m.name || '') && !m.userData.skCap) { m.userData.skCap = true; m.emissiveIntensity = Math.min(m.emissiveIntensity || 1, MOON_MAX); } } });
    n.name = 'sk-model-' + R.floor; R.g.add(n); R.model = n; R.kind = 'model'; ST.kind[R.floor] = 'model';
    for (const o of R.g.children.slice()) if (/^sk-(ground|upper)-fallback/.test(o.name)) o.visible = false;
    try { if (R.onModel) R.onModel(R); } catch (e) { warn('onModel', e); }
  }).catch(e => { ST.failed = String(e && e.message || e); warn('interior model failed, keeping the code-built room', e); });
}

function tick(R, dt) {
  R.T += dt; const g = G(), p = g.player.pos, busy = skBusy();
  if (!R.framed) { R.framed = true; try { const C = g.player.cam, ph = innerWidth / innerHeight < 0.8; if (R.minDist0 === undefined) { R.minDist0 = C.minDist; C.minDist = MIN_DIST; }
    const atDoor = R.floor === 'ground' && p.z > 2; C.yaw = R.floor === 'upper' ? 0.25 : atDoor ? Math.PI - 0.6 : -Math.PI / 2 + 0.3;   /* the lens on the open room side, never squeezed against a wall (Harry would fade) */ C.pitch = ph ? 0.42 : 0.34; C.dist = ph ? 3.2 : 3.0; C.userControlled = false; } catch { /* ok */ } }
  try { tickLight(R, dt); } catch (e) { warn('light tick', e); }
  try { tickLife(R, dt, busy); } catch (e) { warn('life tick', e); }
  for (const h of SKR.hooks) { try { h(R, dt, busy); } catch (e) { warn('hook', e); } }
  const q = skQuest(); if (q !== R.qOn) { R.qOn = q; dropBtns(R); }   // (the quest's bar sits at the top: the buttons move below it)
  if (R.floor === 'ground') {
    if (!busy && !R.btn) R.btn = button('skOut', SK.out, 'top', () => toHill()); else if (busy && R.btn) { R.btn.remove(); R.btn = null; }
    if (trig(R, 'out', OUT_SPOT, p, busy)) { toHill(); return; }
    if (trig(R, 'up', FOOT, p, busy)) { up(); return; }
    stairBtn(R, busy, FOOT_BTN, SK.up, up);
  } else {
    if (trig(R, 'down', TOP, p, busy)) { down(); return; }
    stairBtn(R, busy, TOP_BTN, SK.down, down);
  }
}
function trig(R, k, s, p, busy) { const d = Math.hypot(p.x - s.x, p.z - s.z); if (d > s.r + 1.3) R.armed[k] = true; if (R.armed[k] && d < s.r && !busy && !R.hold) { R.armed[k] = false; return true; } return false; }
function up() { if (toShack(UPPER, TOP_ARRIVE, 'up')) ST.ups++; }
function down() { if (toShack(GROUND, FOOT_ARRIVE, 'down')) ST.downs++; }
function stairBtn(R, busy, s, label, fn) {
  const p = G().player.pos, d = Math.hypot(p.x - s.x, p.z - s.z), want = !busy && d < (R.stairBtn ? BTN_R + 0.5 : BTN_R);
  if (want && !R.stairBtn) R.stairBtn = button('skStair', label, 'mid', fn); else if (!want && R.stairBtn) { R.stairBtn.remove(); R.stairBtn = null; }
}
function button(id, label, where, fn) {
  const old = document.getElementById(id); if (old) old.remove();
  const ph = innerWidth < 560, b = document.createElement('button'); b.id = id; b.textContent = label; b.setAttribute('aria-label', label);
  const top = (where === 'top' ? (ph ? 124 : 10) : (ph ? 196 : 84)) + (skQuest() ? 92 : 0);
  b.style.cssText = `position:fixed;left:50%;transform:translateX(-50%);top:calc(${top}px + env(safe-area-inset-top));z-index:15;padding:12px 24px;min-height:60px;border-radius:28px;border:3px solid #ffd76a;background:${where === 'top' ? 'rgba(40,60,120,.9)' : 'rgba(150,70,20,.94)'};color:#fff3c8;font:bold ${ph ? 21 : 26}px ${FONT};cursor:pointer;touch-action:manipulation;box-shadow:0 4px 16px rgba(0,0,0,.5);white-space:nowrap`;
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) b.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  b.addEventListener('click', (e) => { e.stopPropagation(); if (!skBusy()) fn(); });
  document.body.appendChild(b); return b;
}
function dropBtns(R) { for (const k of ['btn', 'stairBtn']) { try { if (R[k]) R[k].remove(); } catch { /* ok */ } R[k] = null; } }
BUILDERS[GROUND] = build(GROUND, 'ground');
BUILDERS[UPPER] = build(UPPER, 'upper');

export const SHACK_API = {
  state: () => { const R = ST.cur, on = !!(R && G().interiors.active === R.id); return { room: G().interiors.active, floor: on ? R.floor : null, kind: on ? R.kind : null, failed: ST.failed, draws: on ? drawCount(R.g) : 0, tris: on ? triCount(R.g) : 0, colliders: on ? R.cols.length : 0, enters: ST.enters, ups: ST.ups, downs: ST.downs, outs: ST.outs, outBtn: !!document.getElementById('skOut'), stairBtn: (document.getElementById('skStair') || {}).textContent || null, busy: skBusy(), light: on ? lightState(R) : null, life: on ? lifeState(R) : null, errors: ST.errors, lastErr: ST.lastErr }; },
  coinW: (k) => LIFE.coinW(ST.cur, k), owlW: () => (ST.cur ? LIFE.owlW(ST.cur) : null), tap: (x, y) => (ST.cur ? lifeTap(ST.cur, x, y) : null),
  cur: () => ST.cur, go: (room, at) => toShack(room || GROUND, at), hold: (on) => { if (ST.cur) ST.cur.hold = !!on; return !!on; },
};
