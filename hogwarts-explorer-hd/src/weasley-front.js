// Fred and George's shop (briefs/2026-11-29-weasleys-decisions.md): the storefront on the High Street, opposite Honeydukes.
// The model hm_weasley_front_01.glb (models.json `hm_weasley_front`; one node Weasley_Front, MAT_Weasley_Paint in COLOR_0 +
// EMI_Weasley_Glow, authored in STREET coordinates: front plane z 12.6 facing -z, x -2.9..2.7) is added to the street group in
// both modes ('street' and behind the Honeydukes window); a missing / failed model gets a code-built orange front (never fatal).
// The giant top-hat figure over the door is built here: 2 meshes (the head and shoulders with a little white rabbit sitting on
// the head under the hat; the arm + the purple top hat, which lifts 0.8 m every 6 s and shows the rabbit, with a soft sparkle).
// Front + figure hide beyond 45 m from the lens. The sign text is painted in the street's sign atlas (hogsmeade-signs.js).
import { Group, Mesh, BoxGeometry, SphereGeometry, CylinderGeometry, ConeGeometry, TorusGeometry, MeshStandardMaterial, MeshBasicMaterial, Color, Vector3 } from 'three';
import { loadModel, modelInfo } from './models.js';
import { place, paint, merge, triCount, drawCount } from './adventure-b3-map-build.js';

export const WZF = {
  door: { x: -0.1, z: 10.6 },                 // the door spot on the far pavement (doorPoint: walk-in at z 11.4)
  col: { x0: -2.9, x1: 2.7, z0: 12.5, z1: 15.8 },
  fig: { x: -0.099, y: 3.7, z: 12.246 },
  signs: { weasley_fascia: { x: -0.1, y: 3.05, z: 12.45, w: 3.6, h: 0.6, ry: Math.PI }, weasley_small: { x: -0.1, y: 2.55, z: 12.5, w: 1.6, h: 0.3, ry: Math.PI } },
  wins: [[-1.735, 1.575, 13.05], [1.535, 1.575, 13.05], [-0.056, 7.225, 12.342], [-0.088, 8.75, 12.125]],
  far: 45, period: 6, lift: 0.8,
};
const LOAD_MS = 30000, LAMP_MAX = 1.3, COLD = 0xb0c0ea;
const FS = { info: null, state: 'none', last: null, tips: 0 };
const _c = new Color(), _w = new Vector3();
const quiet = (o) => { o.raycast = () => {}; return o; };
const mat = () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
const SKIN = 0xf2c6a2, HAIR = 0xe0662a, MAGENTA = 0xc2306e, ORANGE = 0xe8862a, PURPLE = 0x5a2a8a, WHITE = 0xf0eee8, DARK = 0x2a1a14;

// ---------------- the figure (local frame: +z faces the street; turned 180 degrees in place) ----------------
function figureBody() {
  const P = [];
  P.push(paint(place(new CylinderGeometry(0.62, 1.05, 0.95, 10, 1, true), 0, 0.48, 0), MAGENTA));          // the jacket
  P.push(paint(place(new SphereGeometry(0.62, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0, 0.95, 0, 0, 0, 0, 1, 0.45, 0.9), MAGENTA));   // shoulders
  for (const s of [-1, 1]) P.push(paint(place(new ConeGeometry(0.2, 0.42, 3), s * 0.2, 1.0, 0.42, -0.5, 0, s * 0.6), ORANGE));   // the collar points
  P.push(paint(place(new SphereGeometry(0.6, 8, 5), 0, 1.55, 0.05), SKIN));                                  // the head
  for (const [x, y, z, r] of [[0, 2.05, -0.05, 0.36], [-0.42, 1.85, -0.05, 0.28], [0.42, 1.85, -0.05, 0.28], [0, 1.95, 0.32, 0.26]]) P.push(paint(place(new SphereGeometry(r, 4, 3), x, y, z), HAIR));   // orange tufts
  for (const s of [-1, 1]) {
    P.push(paint(place(new SphereGeometry(0.075, 5, 3), s * 0.2, 1.65, 0.56), DARK));                          // eyes
    P.push(paint(place(new SphereGeometry(0.11, 4, 2), s * 0.34, 1.42, 0.5, 0, 0, 0, 1, 0.6, 0.4), 0xe88a84));   // rosy cheeks
    for (const k of [0, 1]) P.push(paint(place(new SphereGeometry(0.03, 4, 2), s * (0.22 + k * 0.1), 1.5 - k * 0.04, 0.6), 0xc0703a));   // freckles
  }
  P.push(paint(place(new TorusGeometry(0.2, 0.035, 3, 6, Math.PI), 0, 1.36, 0.55, 0, 0, Math.PI), 0x8a2a2a));   // a big smile
  P.push(paint(place(new CylinderGeometry(0.11, 0.12, 0.7, 6, 1, true), -0.82, 0.55, 0.25, 0.4, 0, -0.25), MAGENTA), paint(place(new SphereGeometry(0.13, 5, 3), -0.9, 0.22, 0.42), SKIN));   // the resting arm
  // the little white rabbit on the head, under the hat (shows when the hat lifts)
  P.push(paint(place(new SphereGeometry(0.17, 5, 3), 0, 2.32, 0, 0, 0, 0, 1, 1.15, 1), WHITE), paint(place(new SphereGeometry(0.035, 4, 2), 0, 2.37, 0.16), 0xe890a0));
  for (const s of [-1, 1]) P.push(paint(place(new ConeGeometry(0.05, 0.3, 4), s * 0.07, 2.6, 0, 0, 0, -s * 0.15), WHITE));
  return quiet(Object.assign(new Mesh(merge(P), mat()), { name: 'wz-figure-body' }));
}
// the arm + the hat (pivot at the right shoulder; the arm reaches down into the jacket so a lift never shows its root)
const PIV = { x: 0.8, y: 0.85 };
function figureArmHat() {
  const P = [];
  P.push(paint(place(new CylinderGeometry(0.12, 0.13, 1.7, 6, 1, true), -0.086, 0.439, 0.15, 0, 0, 0.194), MAGENTA));   // the raised arm
  P.push(paint(place(new SphereGeometry(0.13, 6, 4), -0.25, 1.3, 0.15), SKIN));                 // the hand on the brim
  P.push(paint(place(new CylinderGeometry(0.62, 0.62, 0.06, 10), -PIV.x, 2.12 - PIV.y, 0), PURPLE));         // brim
  P.push(paint(place(new CylinderGeometry(0.42, 0.4, 0.78, 10), -PIV.x, 2.54 - PIV.y, 0), PURPLE));           // crown (over the rabbit)
  P.push(paint(place(new CylinderGeometry(0.425, 0.425, 0.14, 10, 1, true), -PIV.x, 2.22 - PIV.y, 0), ORANGE));   // the band
  const m = quiet(Object.assign(new Mesh(merge(P), mat()), { name: 'wz-figure-hat' }));
  const g = new Group(); g.name = 'wz-figure-arm'; g.position.set(PIV.x, PIV.y, 0); g.add(m); return g;
}
function buildFigure() {
  const g = new Group(); g.name = 'wz-figure'; g.position.set(WZF.fig.x, WZF.fig.y, WZF.fig.z); g.rotation.y = Math.PI; g.scale.setScalar(1.0);
  const arm = figureArmHat(); g.add(figureBody(), arm);
  return { g, arm };
}

// ---------------- the code-built front (the permanent fallback) ----------------
function codeFront() {
  const P = [], E = [], C = WZF.col, w = C.x1 - C.x0, cx = (C.x0 + C.x1) / 2, z = 12.6;
  P.push(paint(place(new BoxGeometry(w, 9.5, 3.2), cx, 4.75, z + 1.6), ORANGE));
  for (const x of [C.x0 + 0.15, cx - 0.85, cx + 0.85, C.x1 - 0.15]) P.push(paint(place(new BoxGeometry(0.3, 2.8, 0.2), x, 1.4, z - 0.1), MAGENTA));   // pilasters
  P.push(paint(place(new BoxGeometry(w + 0.2, 0.25, 0.3), cx, 3.45, z - 0.12), PURPLE), paint(place(new BoxGeometry(1.2, 2.2, 0.08), -0.1, 1.1, z - 0.04), PURPLE));
  P.push(paint(place(new BoxGeometry(3.7, 0.7, 0.08), -0.1, 3.05, z - 0.1), 0x3a2418), paint(place(new BoxGeometry(1.7, 0.36, 0.06), -0.1, 2.55, z - 0.07), 0x3a2418));   // the blank boards
  P.push(paint(place(new BoxGeometry(w + 0.3, 0.3, 3.4), cx, 9.62, z + 1.6), 0xe8ecf4));   // snow on the top
  for (const [x, y] of WZF.wins.map(v => [v[0], v[1]])) E.push(paint(place(new BoxGeometry(y > 3 ? 0.9 : 1.6, y > 3 ? 0.9 : 1.7, 0.04), x, y, z - 0.03), 0xffb05a));
  const m = quiet(new Mesh(merge(P), mat())); m.name = 'wz-front-code';
  const e = quiet(new Mesh(merge(E), new MeshBasicMaterial({ vertexColors: true }))); e.name = 'wz-front-code-glow';
  const g = new Group(); g.name = 'Weasley_Front'; g.add(m, e); return g;
}

// ---------------- attach to a street group ----------------
const tint = (root, cold) => root.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (!m || !m.color || /^EMI_/.test(m.name || '')) continue; if (m.userData.wzBase === undefined) m.userData.wzBase = m.color.getHex(); m.color.setHex(m.userData.wzBase); if (cold) m.color.multiply(_c.setHex(COLD)); } });
export function attachFront(streetGroup, mode) {
  const F = { g: new Group(), mode, front: null, kind: 'loading', fig: buildFigure(), T: 0, lift: 0, tips: 0, hidden: false, torn: false };
  F.g.name = 'wz-front'; streetGroup.add(F.g); F.g.add(F.fig.g);
  if (mode === 'window') tint(F.fig.g, true);
  const done = (root, kind) => { if (F.torn) return; if (F.front) F.g.remove(F.front); F.front = root; F.kind = kind; FS.state = kind; F.g.add(root); tint(root, mode === 'window'); };
  const timeout = new Promise(res => setTimeout(() => res(null), LOAD_MS));
  (async () => { let info = null; try { info = await modelInfo('hm_weasley_front'); } catch { info = null; } if (!info || !info.file) { FS.last = 'not in models.json'; return null; } return Promise.race([loadModel('hm_weasley_front'), timeout]); })()
    .then(model => {
      if (!model) { done(codeFront(), 'fallback'); return; }
      model.traverse(o => { if (!o.isMesh) return; o.userData.sharedGeo = true; o.raycast = () => {};
        for (const m of [].concat(o.material)) { if (!m) continue; if (!m.vertexColors && o.geometry.attributes.color) { m.vertexColors = true; m.needsUpdate = true; } if (/^EMI_/.test(m.name || '') && !m.userData.wzLamp) { m.userData.wzLamp = true; m.emissiveIntensity = Math.min(m.emissiveIntensity || 1, LAMP_MAX); } } });
      done(model, 'glb');
    })
    .catch(e => { FS.last = String(e && e.message || e); done(codeFront(), 'fallback'); });
  return F;
}
// the window glows as warm dots in the street's glow cards (0 extra draws)
export const frontGlows = () => WZF.wins.map(p => ({ p, s: 1.0, c: 0xffa850, k: 0.7 }));
// per frame: hide beyond 45 m (camera in the street frame: cx, cy, cz); the hat tip every 6 s; a sparkle when the rabbit shows
export function tickFront(F, dt, cx, cy, cz, fx) {
  if (!F) return; F.T += dt;
  const far = Math.hypot(cx - WZF.fig.x, cz - 13.5) > WZF.far;
  if (far !== F.hidden) { F.hidden = far; F.g.visible = !far; }
  if (far) return;
  const t = F.T % WZF.period, up = t < 0.8 ? t / 0.8 : t < 2.0 ? 1 : t < 2.8 ? 1 - (t - 2.0) / 0.8 : 0, e = up * up * (3 - 2 * up);
  const a = F.fig.arm; a.position.y = PIV.y + e * 0.62; a.rotation.z = -e * 0.22; F.lift = e;
  if (t >= 0.8 && t - dt < 0.8) { F.tips++; FS.tips++; try { F.fig.g.getWorldPosition(_w); fx && fx('burst', _w.x, _w.y + 2.7, _w.z - 0.3, 0xfff0b0, 10, 1.0, 0.7, 0.14, -0.4); } catch { /* ok */ } }
  F.fig.g.rotation.z = Math.sin(F.T * 0.9) * 0.02;
}
export function frontState(F) {
  if (!F) return { state: FS.state, last: FS.last };
  return { kind: F.kind, mode: F.mode, visible: F.g.visible && !!F.g.parent, hidden: F.hidden, lift: +F.lift.toFixed(2), tips: F.tips, figTris: triCount(F.fig.g), figDraws: drawCount(F.fig.g), frontTris: F.front ? triCount(F.front) : 0, frontDraws: F.front ? drawCount(F.front) : 0, last: FS.last };
}
export const dropFront = (F) => { if (F) F.torn = true; };
