// Galleons piece 1: 12 hidden gold coins (briefs/2026-11-28-galleons-decisions.md) in fixed, easy, visible spots a few steps in
// front of where Harry arrives (castle rooms, the grounds, the High Street, each shop); 2 coins each, once each (no daily
// (galleons2) daily coins: hidden-coins-day.js). ONE instanced mesh for all of them (1 draw): each frame only the current room's coins are written in.
// Walking into a coin collects it (a sparkle, "+2 🪙"). Debug: window.HPHiddenCoins state() spots() at(i).
import { InstancedMesh, CylinderGeometry, TorusGeometry, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial, AdditiveBlending, Color, Object3D, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { softTex } from './adventure-b3-map-build.js';
import { W, PAY } from './galleons-words.js';
import { today, setDay, daySpots, gotToday, markToday, dayState } from './hidden-coins-day.js';

// [id, room ('out' = the grounds), x, z]
export const SPOTS = [
  ['court', 'out', 8, 42], ['field', 'out', -18, 31], ['path', 'out', 24, 36],
  ['hall', 'entrancehall', 1.5, 4.8], ['feast', 'greathall', -1.5, 8.5], ['common', 'commonroom', 1.5, 1.5], ['books', 'library', 4.5, 5.0],
  ['street1', 'b3hogsmeade', 5.6, 8.4], ['street2', 'b3hogsmeade', 8.6, 7.9],
  ['honey', 'b3honey', 0.5, 1.0], ['zonko', 'b3zonko', -2.3, -0.9], ['broom', 'b3broom', 3.9, -1.2],
];
const R_GET = 0.95, LIFT = 0.85;
const _o = new Object3D(), _v = new Vector3();
const S = { im: null, T: 0, got: 0, day: 0, shown: 0, last: null, room: null };
export function initHiddenCoins({ hooks, scene, interiors, player, heightAt }) {
  // (art director, 29 Nov) a small upright coin, about 0.22 m: a disc with a raised rim, slowly turning, a soft glow card behind
  const strip = (g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); return n; };
  const geo = mergeGeometries([new CylinderGeometry(0.1, 0.1, 0.018, 24).rotateX(Math.PI / 2), new TorusGeometry(0.1, 0.012, 6, 24), new CylinderGeometry(0.045, 0.045, 0.026, 6).rotateX(Math.PI / 2)].map(strip), false);
  const mat = new MeshStandardMaterial({ color: 0xf2c440, metalness: 0.75, roughness: 0.28, emissive: new Color(0xb07a10), emissiveIntensity: 0.55 });
  const im = new InstancedMesh(geo, mat, SPOTS.length); im.name = 'hidden-coins'; im.frustumCulled = false; im.count = 0; im.raycast = () => {};
  const glow = new InstancedMesh(new PlaneGeometry(0.62, 0.62), new MeshBasicMaterial({ map: softTex(), color: 0xffd860, transparent: true, opacity: 0.55, depthWrite: false, blending: AdditiveBlending, toneMapped: false }), SPOTS.length);
  glow.name = 'hidden-coins-glow'; glow.frustumCulled = false; glow.count = 0; glow.raycast = () => {};
  scene.add(im, glow); S.im = im; S.glow = glow; const cam = () => window.__game && window.__game.camera;
  const has = (id) => !!(window.HPWallet && window.HPWallet.has('hid:' + id));
  // (galleons2) a spot shows: never found yet (the first-ever coin), or found once and one of today's 4 and not collected today
  let dk = '', dl = []; const daily = (id) => { const d = today(); if (d !== dk) { dk = d; dl = daySpots(SPOTS.map(x => x[0]), d); } return dl.includes(id) && !gotToday(id); };
  const where = (s) => { const room = interiors.active || 'out'; if (s[1] !== room) return null;
    const y = room === 'out' ? heightAt(s[2], s[3]) : (interiors.room && interiors.room.group ? interiors.room.group.position.y : player.pos.y);
    return _v.set(s[2], y + LIFT, s[3]); };
  hooks.push((dt) => {
    S.T += dt; let n = 0; const g = window.__game, busy = !!(g && g.takeover) || !player.model.visible;
    if (document.body.classList.contains('boStreet')) { im.count = 0; glow.count = 0; S.shown = 0; return; }   // (quests5) long quest C's street steps: no coins on the street
    S.room = interiors.active || 'out';
    for (let i = 0; i < SPOTS.length; i++) {
      const s = SPOTS[i]; const first = !has(s[0]); if (!first && !daily(s[0])) continue; const p = where(s); if (!p) continue;
      if (!busy && Math.hypot(player.pos.x - p.x, player.pos.z - p.z) < R_GET && Math.abs(player.pos.y + LIFT - p.y) < 2) { collect(s, p, first); continue; }
      _o.position.set(p.x, p.y + Math.sin(S.T * 2 + i) * 0.08, p.z); _o.rotation.set(0, S.T * 0.9 + i, 0); _o.scale.setScalar(1); _o.updateMatrix();
      im.setMatrixAt(n, _o.matrix);
      const c = cam(); if (c) _o.quaternion.copy(c.quaternion); _o.scale.setScalar(0.85 + Math.sin(S.T * 3 + i) * 0.15); _o.updateMatrix(); glow.setMatrixAt(n, _o.matrix); n++;
      if (Math.floor((S.T + i * 0.37) / 2) !== Math.floor((S.T + i * 0.37 - dt) / 2)) twinkle(p.x, p.y + 0.12, p.z);   // a small twinkle star every 2 s
    }
    im.count = n; glow.count = n; S.shown = n; if (n) { im.instanceMatrix.needsUpdate = true; glow.instanceMatrix.needsUpdate = true; }
    mat.emissiveIntensity = 0.45 + Math.max(0, Math.sin(S.T * 3)) * 0.35;
  });
  window.HPHiddenCoins = API;
}
function twinkle(x, y, z) { try { const fi = window.__game.freecast && window.__game.freecast._internal; if (fi && fi.burst) fi.burst(x + 0.06, y + 0.06, z, 0xfff6c0, 5, 0.35, 0.45, 0.07, 0); } catch { /* ok */ } }
function collect(s, p, first = true) {
  const H = window.HPWallet; if (!H) return;
  let from = null; try { const c = window.__game.adventures._ctx; const q = c.screen(p, { x: 0, y: 0, on: false }); if (q.on) from = { x: q.x, y: q.y }; } catch { /* ok */ }
  if (first) { if (!H.earn('hid:' + s[0], PAY.hidden, { once: true, from })) return; markToday(s[0]); }   // (a first find never comes back the same day)
  else { if (gotToday(s[0])) return; markToday(s[0]); H.earn('hidday', PAY.hidden, { from }); S.day++; }   // (galleons2) a daily coin: 2, once that day
  S.got++; S.last = s[0];
  try { const fi = window.__game.freecast._internal; fi.burst(p.x, p.y, p.z, 0xffe07a, 16, 1.6, 0.7, 0.16, -0.5); } catch { /* ok */ }
  try { window.HPFun.sfx.sparkle && window.HPFun.sfx.sparkle(); } catch { /* ok */ }
  H.note(W.hidden + ' ' + W.plus(PAY.hidden), 2200);
}
const API = {
  state: () => ({ room: S.room, shown: S.shown, got: S.got, last: S.last, total: SPOTS.length, found: SPOTS.filter(s => window.HPWallet && window.HPWallet.has('hid:' + s[0])).map(s => s[0]) }),
  spots: () => SPOTS.map(s => ({ id: s[0], room: s[1], x: s[2], z: s[3] })),
  setDay: (d) => setDay(d), today: () => today(), daySpots: (d) => daySpots(SPOTS.map(s => s[0]), d || today()),
  daily: () => ({ ...dayState(), spots: daySpots(SPOTS.map(s => s[0])), dayGot: S.day }),
};
