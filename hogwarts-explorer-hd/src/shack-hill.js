// The hill by the Shrieking Shack, 'b3shackhill' (briefs/2026-11-29-shrieking-shack-decisions.md, option b): a small outdoor
// room reached from the High Street's east end (walk past the fingerpost, the button "🚶 לצריף המצווח", or a tap on the post).
// Frame x -14..14, z -10..16: Harry arrives at the bottom (0, 14) facing the house; a snowy path up through the OPEN gate (0, 4)
// to the door (0, -2.4). The house: hm_shack_near (+ its sidecar: colliders, door spot); a code-built house if it fails.
// Dressing: the street's dusk sky + hills, a snow ground, the village's lights below (1 card), the castle far away, falling snow.
// Ways: the Shack door (walk-in / "🚪 היכנסו" / a pending enter retried until Harry is at rest: door-enter.js), back down the
// path (z >= 15.2) or "⬇️ חזרה לכפר" to the fingerpost on the street. Debug: window.__game.shack.hill().
import { Group, Mesh, BoxGeometry, MeshBasicMaterial, Vector3 } from 'three';
import { BUILDERS, FLOOR_Y } from './rooms.js';
import { loadModel, modelInfo, MODELS_BASE } from './models.js';
import { roomLight, triCount, drawCount, FONT } from './adventure-b3-map-build.js';
import { buildSky, buildSnow } from './hogsmeade-street-build.js';
import { buildStars } from './hogsmeade-dusk.js';
import { fallbackHill, buildGround, buildVillage, attachCastle, tickSnow } from './shack-hill-build.js';
import { makeDoorEnter } from './door-enter.js';
import { SK } from './shack-words.js';
import { TUNNEL_API } from './shack-tunnel.js';   // (task 4) the secret tunnel + the frozen willow on the grounds
import { toShack, skBusy, skFade, SHACK_API } from './shack-rooms.js';

export const HILL = 'b3shackhill';
export const HILL_IN = { x: 0, z: 14, yaw: Math.PI };            // arrival at the bottom of the path, facing the house (-z)
export const HILL_DOOR_OUT = { x: 0, z: -0.8, yaw: 0 };          // back out of the Shack: on the porch path, facing down the hill
export const STREET_BACK = { x: 28.0, z: 10.2, yaw: -Math.PI / 2 };   // on the street by the fingerpost, facing back west
const DOWN_Z = 15.2, LOAD_MS = 30000;
const HS = { visits: 0, kind: null, failed: null, errors: 0, lastErr: '', going: false, pend: null, lastEnter: null, cur: null, backs: 0, bubbles: 0, lastBubble: '' };
const G = () => window.__game;
const warn = (w, e) => { HS.errors++; HS.lastErr = w + ': ' + String(e && e.message || e); if (HS.errors < 5) console.warn('[shack-hill]', w, '-', String(e && e.message || e)); };
const tier = () => { try { return window.__game.stats().tier; } catch { return 'high'; } };
function withTimeout(p, ms) { let t; return Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej(new Error('timed out')), ms); })]).finally(() => clearTimeout(t)); }
function bubble(text) { HS.bubbles++; HS.lastBubble = text; try { const p = G().player.pos; window.HPFun.say(new Vector3(p.x, p.y + 2.2, p.z), text, 3.5); } catch { /* ok */ } }

// from the street (door-enter.js 'fingerpost'): true once the room switch has begun
export function goHill(at) {
  if (HS.going) return false; HS.going = true; setTimeout(() => { HS.going = false; }, 2500);
  skFade(); try { G().interiors.enter(HILL, { ...(at || HILL_IN) }); } catch (e) { warn('enter hill', e); return false; }
  return true;
}
function goStreet() {
  if (HS.going) return false; HS.going = true; setTimeout(() => { HS.going = false; }, 2500); HS.backs++;
  skFade(); try { G().interiors.enter('b3hogsmeade', { ...STREET_BACK }); } catch (e) { warn('back to the street', e); return false; }
  return true;
}

async function loadHill() {
  let info = null; try { info = await modelInfo('hm_shack_near'); } catch { info = null; }
  if (!info || !info.file) throw new Error('not in models.json');
  const v = info.v ? '?v=' + encodeURIComponent(info.v) : '';
  const [side, model] = await withTimeout(Promise.all([
    fetch(MODELS_BASE + (info.sidecar || 'hm_shack_near_01.json') + v, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : Promise.reject(new Error('sidecar HTTP ' + r.status)))),
    loadModel('hm_shack_near')]), LOAD_MS);
  if (!model) throw new Error('the model did not load');
  return { side, model };
}
const SIDE0 = { colliders: [{ x: 0, z: -5.4, hw: 3.65, hd: 3.1 }, { x: -4.6, z: -5.4, hw: 1.15, hd: 2.0 }, { x: -5.2, z: 4, hw: 3.8, hd: 0.15 }, { x: 5.2, z: 4, hw: 3.8, hd: 0.15 }], doorSpot: { x: 0, z: -1.2 }, window: [-1.06, 7.74, -1.907] };

BUILDERS[HILL] = async () => {
  const g = new Group(); g.name = HILL; g.position.y = FLOOR_Y;
  const L = roomLight(g, { amb: 0.95, ambC: 0xd6defe, hemi: 1.05, sky: 0xc8d6f8, ground: 0x9ca2bc, fogC: 0x9ca4ca, fogD: 0.009, bg: 0x8692be });
  const S = { g, L, T: 0, torn: false, arm: {}, armDown: false, btn: null, kind: 'fallback', said: false };
  let side = SIDE0;
  try { const r = await loadHill(); r.model.traverse(o => { if (o.isMesh) { o.userData.sharedGeo = true; o.raycast = () => {}; for (const m of [].concat(o.material)) if (m && !m.vertexColors && o.geometry.attributes.color) { m.vertexColors = true; m.needsUpdate = true; } } }); g.add(r.model); side = r.side; S.kind = 'glb'; }
  catch (e) { HS.failed = String(e && e.message || e); warn('hill model failed, using the code-built house', e); g.add(fallbackHill()); }
  HS.kind = S.kind;
  const sky = buildSky(); g.add(sky.g);
  g.add(buildGround(), buildVillage());
  const low = tier() === 'low';
  if (!low) { try { g.add(buildStars()); } catch { /* ok */ } }
  const n = low ? 0 : (tier() === 'medium' ? 140 : 220); S.snow = buildSnow(n); S.snow.mesh.visible = n > 0; g.add(S.snow.mesh);
  attachCastle(g, low, S);
  // colliders: the sidecar's (house, porch posts, fence, gate leaves, trees), the path corridor below the fence, the yard above it
  const cols = (side.colliders || []).filter(c => [c.x, c.z, c.hw, c.hd].every(Number.isFinite)).map(c => ({ type: 'box', x: c.x, z: c.z, hw: c.hw, hd: c.hd, angle: c.angle || 0 }));
  const B = (x0, x1, z0, z1) => cols.push({ type: 'box', x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, angle: 0 });
  B(-3.5, -2.5, 4.1, 17); B(2.5, 3.5, 4.1, 17); B(-3.5, 3.5, 16.2, 17.2);          // the path's drift edges and the bottom
  B(-7.5, -6.5, -9, 4.2); B(6.5, 7.5, -9, 4.2); B(-7.5, 7.5, -9.5, -8.5);          // the yard round the house
  S.cols = cols; S.door = side.doorSpot || SIDE0.doorSpot;
  // the lens stops on one invisible box round the house (not on the 7k-triangle model)
  const blk = new Mesh(new BoxGeometry(7.6, 12, 6.4), new MeshBasicMaterial()); blk.visible = false; blk.position.set(0, 6, -5.4); blk.name = 'sk-hill-blocker'; g.add(blk);
  S.D = makeDoorEnter({
    st: HS, id: 'skEnter', r: 0.8, near: 3.2, warn,
    doors: () => ({ shack: S.door }), keys: () => ['shack'], point: (d) => ({ x: d.x, z: d.z - 0.5 }),
    can: () => G().interiors.active === HILL && !skBusy(), enter: () => toShack('b3shack', null, 'hill'),
    label: () => SK.enter, aria: () => SK.enter,
  });
  const marker = g.children.find(o => o.name === 'b3-light');
  if (marker) { const r0 = marker.userData.onTeardown; marker.userData.onTeardown = () => { try { r0 && r0(); } finally { S.torn = true; S.D.drop(S); dropBack(S); if (HS.cur === S) HS.cur = null; } }; }
  HS.cur = S; HS.visits++;
  return { group: g, colliders: cols, portals: [], spawn: { ...HILL_IN, y: FLOOR_Y }, update(dt) { try { tick(S, dt); } catch (e) { warn('tick', e); } } };
};

function tick(S, dt) {
  S.L.apply(); S.T += dt;
  const g = G(), cam = g.camera, p = g.player.pos, oy = S.g.position.y;
  if (!S.framed) { S.framed = true; try { const C = g.player.cam, ph = innerWidth / innerHeight < 0.8, out = p.z < 3; C.yaw = out ? 0.35 : 0;   /* the lens always on the downhill (+z) side: behind it is open snow, never the house */ C.pitch = ph ? 0.2 : 0.24; C.dist = ph ? 4.4 : 5.0; C.userControlled = false; } catch { /* ok */ } }
  tickSnow(S.snow, dt, S.T, cam, cam.position.x, cam.position.y - oy, cam.position.z);
  if (!S.said && S.T > 1.2 && p.z > 8) { S.said = true; bubble(SK.hillHello); }
  const busy = skBusy();
  if (!busy && !S.btn) makeBack(S); else if (busy && S.btn) dropBack(S);
  S.D.tick(S, dt, busy);
  if (p.z < DOWN_Z - 1.2) S.armDown = true;
  if (S.armDown && p.z >= DOWN_Z && !busy) { S.armDown = false; goStreet(); }
}
function makeBack(S) {
  const b = document.createElement('button'); b.id = 'skBack'; b.textContent = SK.back; b.setAttribute('aria-label', SK.back);
  b.style.cssText = `position:fixed;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:15;padding:10px 22px;min-height:60px;border-radius:24px;border:3px solid #ffd76a;background:rgba(40,60,120,.9);color:#ffe9a8;font:bold ${innerWidth < 560 ? 19 : 24}px ${FONT};cursor:pointer;touch-action:manipulation;box-shadow:0 4px 14px rgba(0,0,0,.45);white-space:nowrap`;
  if (innerWidth < 560) b.style.top = 'calc(124px + env(safe-area-inset-top))';
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) b.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  b.addEventListener('click', (e) => { e.stopPropagation(); if (!skBusy()) goStreet(); });
  document.body.appendChild(b); S.btn = b;
}
function dropBack(S) { try { if (S.btn) S.btn.remove(); } catch { /* ok */ } S.btn = null; }

export const HILL_API = {
  state: () => { const S = HS.cur, on = !!(S && G().interiors.active === HILL); return { room: G().interiors.active, kind: HS.kind, failed: HS.failed, visits: HS.visits, backs: HS.backs, draws: on ? drawCount(S.g) : 0, tris: on ? triCount(S.g) : 0, castle: !!(S && S.castle), door: S ? S.door : null, enterBtn: (document.getElementById('skEnter') || { dataset: {} }).dataset.k || null, backBtn: !!document.getElementById('skBack'), pend: HS.pend ? HS.pend.k : null, lastEnter: HS.lastEnter, enterRefused: HS.enterRefused || 0, lastBubble: HS.lastBubble, errors: HS.errors, lastErr: HS.lastErr }; },
  go: () => goHill(), back: () => goStreet(),
};
window.__shackApi = Object.assign({}, SHACK_API, { hill: () => HILL_API.state(), hillGo: () => goHill(), hillBack: () => goStreet(), tunnel: () => TUNNEL_API.state(), tunnelApi: TUNNEL_API });
