// "המשחק הגדול": shared 3D bits, all code-built. Light merged figures (the captain and the team: ONE vertex-colour mesh
// each, robe in the house colour), the pitch-gate props (arch + house flag, broom rack, ball crate with the strapped,
// sleeping Bludgers, three low practice hoops, the scoreboard frame): every step merges ONLY the props it needs into ONE
// mesh; one 4 x 4 canvas atlas of cards (kit, balls, grass, glow) drawn as a QuadSet; the Snitch one small mesh.
// Local frame: origin = the gate spot on the ground, +z = the way Harry looks; hy(lx, lz) = the ground height offset there.
import { Sprite, SpriteMaterial, AdditiveBlending, Mesh, Group, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, TorusGeometry, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial, Color, DoubleSide } from 'three';
import { place, paint, merge, quiet, vmesh, quadSet, tex, star } from './adventure-big-treasure-build.js';

export { quadSet, quiet, tex };
const WOOD = 0x6a4426, DARK = 0x2a1a10, GOLD = 0xd8a830, IRON = 0x3a3434, SKIN = [0xf2c8a8, 0xd8a07a, 0x9a6844, 0xf0d0b8], HAIR = [0x3a2414, 0xc8601a, 0x1a1210, 0xe0c070];
const hex = (c) => new Color(c).getHex();

// ---- a light figure (~380 triangles): robe colour, trim colour, skin / hair index; facing +z; origin at the feet ----
function figParts(x0, z0, yaw, robe, trim, k, s = 1) {
  const P = [], c = Math.cos(yaw), sn = Math.sin(yaw);
  const at = (g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { place(g, x * s, y * s, z * s, rx, ry, rz, sx * s, sy * s, sz * s); place(g, 0, 0, 0, 0, yaw, 0); place(g, x0, 0, z0); return g; };
  void c; void sn;
  for (const sx of [-1, 1]) { P.push(paint(at(new CylinderGeometry(0.07, 0.08, 0.5, 6), sx * 0.11, 0.25, 0), 0x2a2a34)); P.push(paint(at(new BoxGeometry(0.13, 0.07, 0.2), sx * 0.11, 0.035, 0.04), DARK)); }
  P.push(paint(at(new CylinderGeometry(0.2, 0.34, 0.8, 8), 0, 0.82, 0), robe));
  P.push(paint(at(new CylinderGeometry(0.205, 0.21, 0.08, 8), 0, 1.18, 0), trim));
  for (const sx of [-1, 1]) { P.push(paint(at(new CylinderGeometry(0.06, 0.07, 0.55, 6), sx * 0.27, 0.92, 0.02, 0, 0, sx * 0.25), robe)); P.push(paint(at(new SphereGeometry(0.065, 5, 4), sx * 0.34, 0.64, 0.04), SKIN[k % 4])); }
  P.push(paint(at(new SphereGeometry(0.29, 9, 7), 0, 1.5, 0), SKIN[k % 4]));
  P.push(paint(at(new SphereGeometry(0.3, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0, 1.56, -0.03), HAIR[k % 4]));
  for (const sx of [-1, 1]) P.push(paint(at(new SphereGeometry(0.034, 5, 4), sx * 0.1, 1.53, 0.26), DARK));
  P.push(paint(at(new TorusGeometry(0.07, 0.016, 3, 8, Math.PI), 0, 1.43, 0.265, 0, 0, Math.PI), 0xa83a3a));
  return P;
}
export function buildFigure(robe, trim, k = 0, opt = {}) {
  const P = figParts(0, 0, 0, hex(robe), hex(trim), k);
  if (opt.broom) P.push(...broomParts(0.42, 0.05, 0, 1.3, 0, Math.PI / 2 - 0.15));
  return vmesh(P, opt.name || 'bm-fig', new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
}
// several figures in ONE mesh: list [{ x, z, yaw, k }] (each figure's origin on the ground at its y offset)
export function buildTeam(list, robe, trim, hy) {
  const P = [];
  for (const f of list) { const parts = figParts(f.x, f.z, f.yaw || 0, hex(robe), hex(trim), f.k || 0); const y = hy(f.x, f.z); for (const g of parts) place(g, 0, y, 0); P.push(...parts); }
  return vmesh(P, 'bm-team', new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
}

// ---- a broom: handle along its local +x of length len, bristles at the end; rings gold bands ----
function broomParts(x, y, z, len, ry = 0, rz = 0, rings = 0) {
  const P = [], g = (geo, h) => { place(geo, 0, 0, 0, 0, 0, -Math.PI / 2); place(geo, 0, 0, 0, 0, 0, rz); place(geo, 0, 0, 0, 0, ry, 0); place(geo, x, y, z); P.push(paint(geo, h)); };
  g(place(new CylinderGeometry(0.025, 0.03, len, 6), 0, len / 2, 0), 0x8a5a2a);
  g(place(new ConeGeometry(0.11, 0.42, 7), 0, len + 0.16, 0, Math.PI), 0xc8a050);
  for (let i = 0; i < rings; i++) g(place(new CylinderGeometry(0.034, 0.034, 0.035, 6), 0, len * 0.25 + i * 0.07, 0), GOLD);
  return P;
}
export const BROOM_LEN = (r) => 0.9 + r * 0.14;   // 1 ring = the shortest

// ---- the props: list of { k, x, z, ... } in the local frame; ONE merged mesh ----
export function buildProps(list, hy, house) {
  const P = [], add = (geo, h, x, z) => { place(geo, x, hy(x, z), z); P.push(paint(geo, h)); };
  for (const p of list) {
    const { x, z } = p, ry = p.ry || 0, R = (g) => place(g, 0, 0, 0, 0, ry, 0);
    if (p.k === 'arch') {
      for (const sx of [-1.6, 1.6]) add(R(place(new BoxGeometry(0.24, 3.1, 0.24), sx, 1.55, 0)), WOOD, x, z);
      add(R(place(new BoxGeometry(3.7, 0.3, 0.3), 0, 3.2, 0)), WOOD, x, z);
      add(R(place(new BoxGeometry(1.3, 0.9, 0.04), 0, 2.45, 0.02)), hex(house.col), x, z);
      add(R(place(new BoxGeometry(1.34, 0.14, 0.05), 0, 2.86, 0.02)), hex(house.col2), x, z);
    } else if (p.k === 'rack') {
      for (const sx of [-0.7, 0.7]) add(R(place(new BoxGeometry(0.1, 1.2, 0.1), sx, 0.6, 0)), WOOD, x, z);
      add(R(place(new BoxGeometry(1.6, 0.08, 0.12), 0, 1.1, 0)), WOOD, x, z);
      add(R(place(new BoxGeometry(1.6, 0.06, 0.4), 0, 0.03, 0)), WOOD, x, z);
      (p.up || []).forEach((r, i) => { for (const g of broomParts(0, 0, 0, BROOM_LEN(r), 0, Math.PI / 2 + Math.PI, r)) { place(g, 0, BROOM_LEN(r) + 0.3, 0); place(g, -0.55 + i * (1.1 / Math.max(1, p.up.length - 1)), 0, 0); R(g); place(g, x, hy(x, z), z); P.push(g); } });
      (p.down || []).forEach((r, i) => { for (const g of broomParts(-0.7 + i * 0.12, 0.04, 0.5 + i * 0.22, BROOM_LEN(r), 0.3 * (i % 2 ? 1 : -1), 0, r)) { R(g); place(g, x, hy(x, z), z); P.push(g); } });
    } else if (p.k === 'crate') {
      add(R(place(new BoxGeometry(1.2, 0.08, 0.7), 0, 0.04, 0)), WOOD, x, z);
      for (const sz of [-0.33, 0.33]) add(R(place(new BoxGeometry(1.2, 0.3, 0.06), 0, 0.19, sz)), WOOD, x, z);
      for (const sx of [-0.57, 0.57]) add(R(place(new BoxGeometry(0.06, 0.3, 0.7), sx, 0.19, 0)), WOOD, x, z);
      add(R(place(new BoxGeometry(1.2, 0.06, 0.7), 0, 0.5, 0.62, 1.2, 0, 0)), WOOD, x, z);   // the open lid (behind the crate, seen from Harry)
      for (const sx of [-0.3, 0.3]) { add(R(place(new SphereGeometry(0.2, 9, 6), sx, 0.38, 0)), 0x1c1c22, x, z); add(R(place(new BoxGeometry(0.05, 0.05, 0.72), sx, 0.57, 0)), 0x8a5a2a, x, z); }
      add(R(place(new BoxGeometry(0.16, 0.1, 0.16), 0.0, 0.4, 0.1)), GOLD, x, z);   // the Snitch's little box
    } else if (p.k === 'hoop') {
      const h = p.h || 2.5;
      add(R(place(new CylinderGeometry(0.08, 0.11, h - 0.55, 7), 0, (h - 0.55) / 2, 0)), GOLD, x, z);
      add(R(place(new TorusGeometry(0.55, 0.08, 6, 20), 0, h, 0)), GOLD, x, z);
    } else if (p.k === 'board') {
      for (const sx of [-1.15, 1.15]) add(R(place(new BoxGeometry(0.14, 2.6, 0.14), sx, 1.3, -0.05)), WOOD, x, z);
      add(R(place(new BoxGeometry(2.5, 1.5, 0.08), 0, 1.85, -0.08)), DARK, x, z);
    } else if (p.k === 'broom') { for (const g of broomParts(-0.65, 0, 0, 1.3, 0, 0, 0)) { R(g); place(g, x, hy(x, z) + (p.y || 0), z); P.push(g); } }
  }
  return vmesh(P, 'bm-props', new MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: DoubleSide }));
}
// the scoreboard's face: one canvas quad (drawn by the ui module), 2.3 x 1.3 m
export function boardFace(draw) {
  const t = tex(512, 288, draw), m = quiet(new Mesh(new PlaneGeometry(2.3, 1.3), new MeshBasicMaterial({ map: t })), 'bm-board-face');
  m.userData.redraw = (fn) => { const c = t.image, x = c.getContext('2d'); fn(x, c.width, c.height); t.needsUpdate = true; };
  return m;
}
// the Golden Snitch (and the practice balls use the atlas): ONE mesh, a gold ball with two thin wings
export function buildSnitch() {
  const P = [paint(new SphereGeometry(0.11, 12, 8), 0xf0c040)];   // a 0.22 m gold ball, wings 0.5 m each side
  for (const s of [-1, 1]) P.push(paint(place(new BoxGeometry(0.5, 0.012, 0.2), s * 0.34, 0.04, 0, 0, 0, s * 0.3), 0xf8f4e8));
  const m = vmesh(P, 'bm-snitch', new MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.5, emissive: 0x4a3400 }));
  const t = tex(64, 64, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 1, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,240,170,.9)'); g.addColorStop(0.4, 'rgba(255,210,90,.45)'); g.addColorStop(1, 'rgba(255,200,60,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const glow = quiet(new Sprite(new SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: AdditiveBlending })), 'bm-snitch-glow'); glow.scale.setScalar(1.1); m.add(glow); m.userData.glow = glow;
  return m;
}

// ---- the atlas: 4 x 4 cells of 128 px ----
export const CELL = { gloves: 0, goggles: 1, scarf: 2, flask: 3, knees: 4, sock: 5, cup: 6, quill: 7, red: 8, ball: 9, grass: 10, gold: 11, ring: 12, zzz: 13, spark: 14, wings: 15 };
let _atlas = null;
export function atlas() {
  if (_atlas) return _atlas;
  _atlas = tex(512, 512, (x) => { for (let i = 0; i < 16; i++) { x.save(); x.translate((i % 4) * 128, Math.floor(i / 4) * 128); x.beginPath(); x.rect(0, 0, 128, 128); x.clip(); try { cell(x, i, 128); } catch { /* ok */ } x.restore(); } });
  return _atlas;
}
export const cards = (items, name, opt) => quadSet(items, atlas(), 4, 4, name, opt);
const KEYS = ['gloves', 'goggles', 'scarf', 'flask', 'knees', 'sock', 'cup', 'quill'];
// the kit's pictures (also on the list strip and the team panel): s = the cell size
export function kitArt(x, k, s) {
  const c = s / 2; x.lineWidth = s * 0.04; x.strokeStyle = '#2a1a0a'; x.lineJoin = 'round';
  const blob = (f) => { x.fillStyle = f; x.fill(); x.stroke(); };
  if (k === 'gloves') { for (const d of [-1, 1]) { x.beginPath(); x.roundRect(c + d * s * 0.2 - s * 0.14, s * 0.3, s * 0.28, s * 0.42, s * 0.1); blob('#8a4a1a'); x.beginPath(); x.roundRect(c + d * s * 0.2 - s * 0.15, s * 0.66, s * 0.3, s * 0.12, 4); blob('#d8a830'); } }
  else if (k === 'goggles') { x.beginPath(); x.moveTo(s * 0.1, c); x.lineTo(s * 0.9, c); x.lineWidth = s * 0.06; x.strokeStyle = '#5a3a1a'; x.stroke(); x.lineWidth = s * 0.04; x.strokeStyle = '#2a1a0a'; for (const d of [-1, 1]) { x.beginPath(); x.arc(c + d * s * 0.17, c, s * 0.15, 0, 7); blob('#8ad0f0'); } }
  else if (k === 'scarf') { x.beginPath(); x.roundRect(s * 0.2, s * 0.2, s * 0.6, s * 0.18, 8); blob('#a01e28'); x.beginPath(); x.roundRect(s * 0.52, s * 0.3, s * 0.18, s * 0.5, 8); blob('#a01e28'); x.fillStyle = '#e0b030'; for (let i = 0; i < 3; i++) x.fillRect(s * 0.52, s * (0.42 + i * 0.12), s * 0.18, s * 0.05); }
  else if (k === 'flask') { x.beginPath(); x.roundRect(s * 0.34, s * 0.3, s * 0.32, s * 0.55, 14); blob('#4a90d0'); x.beginPath(); x.rect(s * 0.42, s * 0.16, s * 0.16, s * 0.14); blob('#e8e8e8'); }
  else if (k === 'knees') { for (const d of [-1, 1]) { x.beginPath(); x.ellipse(c + d * s * 0.19, c, s * 0.14, s * 0.24, 0, 0, 7); blob('#5a6a7a'); x.beginPath(); x.arc(c + d * s * 0.19, c, s * 0.07, 0, 7); blob('#c8d0d8'); } }
  else if (k === 'sock') { x.beginPath(); x.moveTo(s * 0.4, s * 0.15); x.lineTo(s * 0.6, s * 0.15); x.lineTo(s * 0.6, s * 0.6); x.quadraticCurveTo(s * 0.62, s * 0.84, s * 0.36, s * 0.82); x.lineTo(s * 0.26, s * 0.8); x.quadraticCurveTo(s * 0.2, s * 0.64, s * 0.4, s * 0.62); x.closePath(); blob('#8ac040'); }
  else if (k === 'cup') { x.beginPath(); x.roundRect(s * 0.28, s * 0.36, s * 0.36, s * 0.38, 10); blob('#f0e8d8'); x.beginPath(); x.arc(s * 0.7, s * 0.52, s * 0.09, -1.4, 1.4); x.stroke(); }
  else if (k === 'quill') { x.beginPath(); x.moveTo(s * 0.3, s * 0.85); x.quadraticCurveTo(s * 0.4, s * 0.3, s * 0.78, s * 0.14); x.quadraticCurveTo(s * 0.7, s * 0.6, s * 0.3, s * 0.85); blob('#f4f4ff'); }
  else if (k === 'bat') { x.save(); x.translate(c, c); x.rotate(-0.6); x.beginPath(); x.roundRect(-s * 0.06, -s * 0.05, s * 0.12, s * 0.42, 6); blob('#6a4426'); x.beginPath(); x.roundRect(-s * 0.13, -s * 0.4, s * 0.26, s * 0.38, 12); blob('#8a5a2a'); x.restore(); }
  else if (k === 'wings') { for (const d of [-1, 1]) { x.beginPath(); x.ellipse(c + d * s * 0.2, c - s * 0.05, s * 0.2, s * 0.09, d * -0.4, 0, 7); blob('#f4f0e0'); } x.beginPath(); x.arc(c, c, s * 0.12, 0, 7); blob('#f0c040'); }
  else if (k === 'red') { x.beginPath(); x.arc(c, c, s * 0.3, 0, 7); blob('#c8282a'); x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.arc(c - s * 0.1, c - s * 0.1, s * 0.08, 0, 7); x.fill(); }
}
function cell(x, i, s) {
  const c = s / 2;
  if (i < 8) { kitArt(x, KEYS[i], s); return; }
  if (i === CELL.red) kitArt(x, 'red', s);
  else if (i === CELL.ball) { x.beginPath(); x.arc(c, c, s * 0.28, 0, 7); x.fillStyle = '#9a6a3a'; x.fill(); x.strokeStyle = '#4a2a10'; x.lineWidth = 5; x.stroke(); x.beginPath(); x.moveTo(c - s * 0.2, c); x.lineTo(c + s * 0.2, c); x.stroke(); }
  else if (i === CELL.grass) { x.strokeStyle = '#3a7a2a'; x.lineCap = 'round'; for (let k = 0; k < 13; k++) { const bx = s * 0.12 + k * s * 0.06; x.lineWidth = 7; x.beginPath(); x.moveTo(bx, s); x.quadraticCurveTo(bx + 4, s * 0.6, bx + (k % 2 ? 12 : -10), s * (0.18 + (k % 3) * 0.1)); x.stroke(); } }
  else if (i === CELL.gold || i === CELL.wings) { for (const d of [-1, 1]) { x.beginPath(); x.ellipse(c + d * s * 0.26, c - s * 0.06, s * 0.22, s * 0.1, d * -0.4, 0, 7); x.fillStyle = i === CELL.gold ? 'rgba(250,240,210,.95)' : '#fff'; x.fill(); x.strokeStyle = '#a08040'; x.lineWidth = 3; x.stroke(); } x.beginPath(); x.arc(c, c, s * 0.15, 0, 7); x.fillStyle = '#f0c040'; x.fill(); x.strokeStyle = '#8a6a1a'; x.stroke(); }
  else if (i === CELL.ring) { const g = x.createRadialGradient(c, c, 2, c, c, s * 0.36); g.addColorStop(0, 'rgba(255,250,210,.75)'); g.addColorStop(1, 'rgba(255,220,90,.35)'); x.fillStyle = g; x.beginPath(); x.arc(c, c, s * 0.36, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,244,170,1)'; x.lineWidth = 16; x.shadowColor = '#fff2b0'; x.shadowBlur = 18; x.beginPath(); x.arc(c, c, s * 0.38, 0, 7); x.stroke(); }
  else if (i === CELL.zzz) { x.fillStyle = '#e8f0ff'; x.strokeStyle = '#2a3a6a'; x.lineWidth = 5; x.font = 'bold 44px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText('z', c - 24, c + 22); x.fillText('z', c - 24, c + 22); x.font = 'bold 62px sans-serif'; x.strokeText('Z', c + 16, c - 12); x.fillText('Z', c + 16, c - 12); }
  else if (i === CELL.spark) star(x, c, c, s * 0.4, 'rgba(255,240,160,.95)', 4);
}
export { Group };
