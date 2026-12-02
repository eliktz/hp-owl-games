// The Shrieking Shack's light (decisions brief: "never fully dark"): a cool blue moon fill that is ALWAYS on (ambient 0.62 with a
// blue tint, never lower) so Harry and the room read clearly; Lumos (the existing spell: freecast's lumos toggle) eases the room
// warm and bright over 1.2 s and holds until Nox or 60 s, then eases back to the moon fill (never below it). Also: moonlight
// shafts through the window gaps and the ceiling hole (one additive mesh per room, a slow shimmer) and ~40 glowing dust motes
// from the shared particle pool (freecast emit) that drift, and gather round Harry's wand while Lumos is on.
import { Mesh, PlaneGeometry, MeshBasicMaterial, AdditiveBlending, DoubleSide, Vector3, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { roomLight, softTex } from './adventure-b3-map-build.js';
import { canvasTex } from './hogsmeade-street-build.js';
import { SK } from './shack-words.js';

export const MOON = { amb: 0.62, ambC: 0xa8b8f0, hemi: 0.8, sky: 0xb4c4f4, ground: 0x6a6070 };
const WARM = { amb: 1.2, ambC: 0xffe6c4, hemi: 1.05, sky: 0xfff0d8, ground: 0x8a6a50 };
const EASE = 1.2, HOLD = 60, MOTES = 40;
const _a = new Color(), _b = new Color(), _v = new Vector3();
const G = () => window.__game;
const fx = (k, ...a) => { try { const fi = G().freecast && G().freecast._internal; if (fi && fi[k]) fi[k](...a); } catch { /* ok */ } };
export const lumosOn = () => { try { return !!G().freecast._internal.SP.lumos.state().on; } catch { return false; } };
const say = (t) => { try { const p = G().player.pos; window.HPFun.say(_v.set(p.x, p.y + 2.2, p.z), t, 3.2); } catch { /* ok */ } };

function shaftTex() { return canvasTex(32, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); const s = x.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(0.3, 'rgba(0,0,0,0)'); s.addColorStop(0.7, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = s; x.fillRect(0, 0, w, h); }); }
// a slanted beam: from (x, y, z) into the room along (dx, dz), length L, width w, dropping `drop` metres
function beam(x, y, z, dx, dz, L, w, drop) {
  const g = new PlaneGeometry(w, L), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = 0.5 - p.getY(i) / L, s = p.getX(i); p.setXYZ(i, x + dx * u * L + -dz * s, y - drop * u, z + dz * u * L + dx * s); }
  g.computeVertexNormals(); return g;
}
function shafts(floor, side) {
  const P = [];
  if (floor === 'ground') {
    const wins = (side && side.windows) || [{ wall: 'W', x: -4, z: -2.6 }, { wall: 'W', x: -4, z: 1.9 }, { wall: 'N', x: 1.2, z: -3.5 }];
    for (const w of wins) { const W = w.wall === 'W'; P.push(beam(W ? -3.95 : w.x, 1.6, W ? w.z : -3.45, W ? 1 : 0, W ? 0 : 1, 3.2, 0.9, 1.5)); }
    P.push(beam(0.4, 2.2, 3.4, -0.1, -1, 2.6, 0.5, 2.0));   // a thin one through the door's gaps
  } else {
    for (const a of [0, Math.PI / 2]) { const g = new PlaneGeometry(0.8, 3.2); g.rotateY(a); g.translate(1.2, 1.6, 1.6); P.push(g); }   // the ceiling hole's moonbeam
    P.push(beam(0, 1.65, 3.45, 0, -1, 3.0, 1.4, 1.6));      // the window
  }
  return mergeGeometries(P.map(g => g.toNonIndexed()), false);
}
export function attachLight(R) {
  R.L = roomLight(R.g, { ...MOON, fogC: 0x283050, fogD: 0.018, bg: 0x1c2240 });
  const m = new Mesh(shafts(R.floor, R.side), new MeshBasicMaterial({ map: shaftTex(), color: 0x9ab4ff, transparent: true, opacity: 0.32, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, toneMapped: false }));
  m.name = 'sk-shafts'; m.frustumCulled = false; m.raycast = () => {}; R.g.add(m);
  const glow = new Mesh(new PlaneGeometry(2.2, 2.2), new MeshBasicMaterial({ map: softTex(), color: 0xffd890, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
  glow.name = 'sk-lumos-glow'; glow.frustumCulled = false; glow.raycast = () => {}; R.g.add(glow);
  R.lt = { k: 0, on: false, onT: 0, shafts: m, glow, mote: 0, motes: 0, lights: null, said: {}, lumos: 0, nox: 0 };
}
function lights(R) { const sc = R.g.parent; if (!sc) return []; const out = []; for (const o of sc.children) if (o.isAmbientLight || o.isHemisphereLight) out.push(o); return out; }
export function tickLight(R, dt) {
  const S = R.lt; if (!S) return; R.L.apply();
  const on = lumosOn();
  if (on && !S.on) { S.onT = 0; S.lumos++; if (S.lumos === 1 || S.said.n !== 'on') { S.said.n = 'on'; say(SK.lumosOn); } }
  if (!on && S.on) { S.nox++; if (S.k > 0.3) say(SK.noxOn); S.said.n = 'off'; }
  S.on = on; if (on) S.onT += dt;
  const want = on && S.onT < HOLD ? 1 : 0;
  S.k += Math.sign(want - S.k) * Math.min(Math.abs(want - S.k), dt / EASE);
  const e = S.k * S.k * (3 - 2 * S.k);
  if (!S.lights) S.lights = lights(R);
  for (const o of S.lights) {
    if (o.isHemisphereLight) { o.intensity = MOON.hemi + (WARM.hemi - MOON.hemi) * e; o.color.copy(_a.setHex(MOON.sky).lerp(_b.setHex(WARM.sky), e)); o.groundColor.copy(_a.setHex(MOON.ground).lerp(_b.setHex(WARM.ground), e)); }
    else { o.intensity = MOON.amb + (WARM.amb - MOON.amb) * e; o.color.copy(_a.setHex(MOON.ambC).lerp(_b.setHex(WARM.ambC), e)); }
  }
  const T = R.T, cam = G().camera, p = G().player.pos, y0 = R.g.position.y;
  S.shafts.material.opacity = (0.3 + 0.06 * Math.sin(T * 0.7)) * (1 - 0.45 * e);
  S.glow.material.opacity = 0.55 * e; S.glow.position.set(p.x, p.y - y0 + 1.3, p.z); S.glow.quaternion.copy(cam.quaternion);
  // dust motes: a soft drift all the time; with Lumos they swirl in towards the wand
  S.mote += dt; const every = 3.2 / MOTES;
  while (S.mote > every) {
    S.mote -= every; S.motes++;
    if (e > 0.4 && Math.random() < 0.6) { const a = Math.random() * 6.28, r = 1.2 + Math.random() * 1.2, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, y = p.y + 0.6 + Math.random() * 1.6;
      fx('emit', x, y, z, (p.x - x) * 0.45 - Math.sin(a) * 0.4, (p.y + 1.4 - y) * 0.4, (p.z - z) * 0.45 + Math.cos(a) * 0.4, 2.2, 0.07, 0xfff0c0, 0, 0.2); }
    else fx('emit', -3.6 + Math.random() * 7.2, y0 + 0.3 + Math.random() * 2.6, -3.1 + Math.random() * 6.2, (Math.random() - 0.5) * 0.12, 0.03 + Math.random() * 0.05, (Math.random() - 0.5) * 0.12, 3.2, 0.06, 0xd8e4ff, 0, 0);
  }
}
export const lightState = (R) => { const S = R.lt; if (!S) return null; let amb = null; try { const a = S.lights && S.lights.find(o => o.isAmbientLight); amb = a ? +a.intensity.toFixed(3) : null; } catch { /* ok */ } return { k: +S.k.toFixed(3), on: S.on, amb, lumos: S.lumos, nox: S.nox, motes: S.motes, shafts: !!S.shafts.parent }; };
