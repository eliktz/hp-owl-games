// "יום החיות של האגריד": shared 3D bits, all code-built. Two light merged creature figures (ONE vertex-colour mesh each:
// the hatchling, a baby hippogriff, <= 600 tris; the shiny-lover, a round dark-furred digger with a long snout and a belly
// pocket, <= 500 tris), the props of each step merged into ONE mesh (basket, hook, nest, lantern posts, log, boxes, scales,
// flower gates, cart), and one 4 x 4 canvas atlas of cards (feed, shiny things, glow, flame, sun, star) drawn as a QuadSet.
// Positions are world x / z; every builder takes hAt(x, z) for the ground.
import { Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, TorusGeometry, MeshStandardMaterial, DoubleSide } from 'three';
import { place, paint, quiet, vmesh, quadSet, tex, star } from './adventure-big-treasure-build.js';

export { quadSet, quiet, tex };
export const WOOD = 0x7a5232, DARK = 0x2a1a10, STRAW = 0xd8b45a, IRON = 0x3a3434;
const mat = () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });

// ---- the hatchling (baby hippogriff): grey fluff, big eyes, a yellow beak; facing +z, origin at the feet, ~0.5 m ----
export function buildChick(name = 'bcr-chick') {
  const P = [], G = 0xb8b4b0, L = 0xd8d4cc;
  P.push(paint(place(new SphereGeometry(0.2, 10, 7), 0, 0.2, 0, 0, 0, 0, 1, 0.9, 1.05), G));
  P.push(paint(place(new SphereGeometry(0.15, 9, 7), 0, 0.42, 0.08), L));
  for (const s of [-1, 1]) {
    P.push(paint(place(new SphereGeometry(0.055, 6, 5), s * 0.065, 0.46, 0.2), 0xffffff));
    P.push(paint(place(new SphereGeometry(0.032, 5, 4), s * 0.068, 0.46, 0.245), DARK));
    P.push(paint(place(new SphereGeometry(0.1, 6, 4), s * 0.17, 0.24, -0.02, 0, 0, s * 0.5, 0.35, 0.8, 1), 0x9a9690));   // little wings
    P.push(paint(place(new CylinderGeometry(0.018, 0.018, 0.08, 4), s * 0.07, 0.03, 0.04), 0xd8a030));
  }
  P.push(paint(place(new ConeGeometry(0.045, 0.12, 6), 0, 0.4, 0.26, Math.PI / 2 + 0.3), 0xf0c030));
  P.push(paint(place(new ConeGeometry(0.03, 0.1, 4), 0, 0.58, 0.04, -0.3), L));   // a tuft
  return vmesh(P, name, mat());
}
// ---- the shiny-lover: round dark fur, long snout, a lighter belly pocket, small paws; ~0.45 m ----
export function buildShiny(name = 'bcr-shiny') {
  const P = [], F = 0x2a2420, B = 0x6a5a4a;
  P.push(paint(place(new SphereGeometry(0.2, 10, 7), 0, 0.2, 0, 0, 0, 0, 1, 0.92, 1.1), F));
  P.push(paint(place(new SphereGeometry(0.12, 8, 6), 0, 0.15, 0.13, 0, 0, 0, 1, 1, 0.5), B));   // the belly pocket
  P.push(paint(place(new CylinderGeometry(0.035, 0.06, 0.2, 6), 0, 0.27, 0.26, Math.PI / 2 - 0.2), F));
  P.push(paint(place(new SphereGeometry(0.035, 5, 4), 0, 0.25, 0.37), 0xd88a9a));   // pink nose tip
  for (const s of [-1, 1]) {
    P.push(paint(place(new SphereGeometry(0.032, 5, 4), s * 0.08, 0.33, 0.17), 0xffffff));
    P.push(paint(place(new SphereGeometry(0.02, 4, 3), s * 0.082, 0.335, 0.195), 0x000000));
    P.push(paint(place(new SphereGeometry(0.045, 5, 3), s * 0.12, 0.38, 0.02), F));   // ears
    P.push(paint(place(new SphereGeometry(0.045, 5, 3), s * 0.13, 0.04, 0.12, 0, 0, 0, 1, 0.6, 1.3), B));   // paws
  }
  return vmesh(P, name, mat());
}
export const triCount = (o) => { let n = 0; o.traverse(m => { if (m.isMesh) { const g = m.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return Math.round(n); };

// ---- props: list of { k, x, z, ry, ... } in WORLD x / z; ONE merged mesh ----
export function buildProps(list, hAt, name = 'bcr-props') {
  const P = [];
  for (const p of list) {
    const { x, z } = p, ry = p.ry || 0, y0 = hAt(x, z) + (p.y || 0);
    const add = (geo, h) => { place(geo, 0, 0, 0, 0, ry, 0); place(geo, x, y0, z); P.push(paint(geo, h)); };
    if (p.k === 'basket') {
      add(place(new CylinderGeometry(0.42, 0.32, 0.4, 10, 1, true), 0, 0.2, 0), 0xb08040); add(place(new CylinderGeometry(0.32, 0.32, 0.03, 10), 0, 0.02, 0), 0x8a6030);
      add(place(new TorusGeometry(0.42, 0.03, 4, 12), 0, 0.4, 0, Math.PI / 2), 0x8a6030); add(place(new TorusGeometry(0.36, 0.025, 4, 10, Math.PI), 0, 0.4, 0), 0x8a6030);
    } else if (p.k === 'hook') {   // a peg on the hut wall at height p.h, facing ry
      add(place(new BoxGeometry(0.5, 0.12, 0.08), 0, p.h, 0), WOOD); add(place(new CylinderGeometry(0.025, 0.025, 0.22, 5), 0, p.h - 0.02, 0.1, Math.PI / 2), IRON);
    } else if (p.k === 'nest') {
      add(place(new TorusGeometry(0.55, 0.2, 5, 12), 0, 0.16, 0, Math.PI / 2, 0, 0, 1, 1, 0.8), STRAW); add(place(new CylinderGeometry(0.55, 0.6, 0.1, 10), 0, 0.06, 0), 0xb89040);
      for (let i = 0; i < 6; i++) add(place(new BoxGeometry(0.5, 0.025, 0.025), Math.cos(i) * 0.6, 0.3, Math.sin(i) * 0.6, 0, i * 1.1, 0.5), 0xe8c870);
    } else if (p.k === 'post') {   // a lantern post: pole, arm, lantern box
      add(place(new CylinderGeometry(0.04, 0.05, p.h || 1.3, 6), 0, (p.h || 1.3) / 2, 0), WOOD);
      add(place(new BoxGeometry(0.22, 0.26, 0.22), 0, (p.h || 1.3) + 0.06, 0), IRON); add(place(new ConeGeometry(0.18, 0.14, 4), 0, (p.h || 1.3) + 0.26, 0, 0, Math.PI / 4), IRON);
    } else if (p.k === 'log') {   // the hollow log along ry
      add(place(new CylinderGeometry(0.45, 0.5, 2.2, 10, 1, true), 0, 0.45, 0, 0, 0, Math.PI / 2), 0x6a4a2a);
      add(place(new CylinderGeometry(0.3, 0.3, 0.05, 10), 1.08, 0.45, 0, 0, 0, Math.PI / 2), 0x140c06); add(place(new TorusGeometry(0.38, 0.08, 4, 12), 1.1, 0.45, 0, 0, Math.PI / 2, 0), 0x9a7a4a);
      add(place(new SphereGeometry(0.16, 6, 4), -0.3, 0.92, 0.1, 0, 0, 0, 1.4, 0.5, 1), 0x4a7a2a);   // a moss tuft
    } else if (p.k === 'box') {   // Hagrid's open sorting box, coloured band p.col
      add(place(new BoxGeometry(0.62, 0.05, 0.46), 0, 0.03, 0), WOOD);
      for (const s of [-1, 1]) { add(place(new BoxGeometry(0.62, 0.3, 0.04), 0, 0.18, s * 0.21), WOOD); add(place(new BoxGeometry(0.04, 0.3, 0.46), s * 0.29, 0.18, 0), WOOD); }
      add(place(new BoxGeometry(0.64, 0.07, 0.02), 0, 0.28, 0.235), p.col || 0xd8a830);
    } else if (p.k === 'gate') {   // a flower gate: two posts and an arch with blossoms
      for (const s of [-1, 1]) add(place(new CylinderGeometry(0.05, 0.06, 1.9, 5), s * 0.85, 0.95, 0), 0x5a8a3a);
      add(place(new TorusGeometry(0.85, 0.06, 4, 10, Math.PI), 0, 1.9, 0), 0x5a8a3a);
      for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI; add(place(new SphereGeometry(0.11, 5, 3), Math.cos(a) * 0.85, 1.9 + Math.sin(a) * 0.85, 0.02), [0xff8ab0, 0xffe070, 0xffffff, 0xd890ff][i % 4]); }
    } else if (p.k === 'cart') {   // Hagrid's basket-cart (the hatchling rides in it)
      add(place(new BoxGeometry(0.7, 0.3, 0.5), 0, 0.42, 0), 0xb08040); for (const s of [-1, 1]) add(place(new CylinderGeometry(0.2, 0.2, 0.05, 8), s * 0.3, 0.2, 0.27, Math.PI / 2), WOOD);
      add(place(new CylinderGeometry(0.02, 0.02, 0.7, 4), 0, 0.6, -0.5, 0.9), WOOD);
    } else if (p.k === 'stand') {   // the scales' stand
      add(place(new BoxGeometry(0.7, 0.1, 0.5), 0, 0.05, 0), WOOD); add(place(new CylinderGeometry(0.06, 0.08, 1.3, 6), 0, 0.7, 0), WOOD); add(place(new ConeGeometry(0.12, 0.2, 4), 0, 1.4, 0), 0xd8a830);
    } else if (p.k === 'wall') {   // a small window frame on the hut wall (the shutter swings in front of it)
      add(place(new BoxGeometry(0.8, 0.7, 0.05), 0, p.h || 1.6, -0.03), 0x3a2a1a);
    }
  }
  return vmesh(P, name, new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: DoubleSide }));
}
// one small mesh with its own pivot (the shutter, the cradle, the scale beam, the mobile, the egg): parts list -> mesh
export const piece = (parts, name) => vmesh(parts, name, mat());
export { place, paint, Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, TorusGeometry };

// ---- the atlas: 4 x 4 cells of 128 px ----
export const CELL = { carrot: 0, apple: 1, fish: 2, lettuce: 3, seeds: 4, boot: 5, teapot: 6, spoon: 7, button: 8, bell: 9, key: 10, snail: 11, daisy: 12, ring: 13, flame: 14, star: 15 };
let _atlas = null;
export function atlas() {
  if (_atlas) return _atlas;
  _atlas = tex(512, 512, (x) => { for (let i = 0; i < 16; i++) { x.save(); x.translate((i % 4) * 128, Math.floor(i / 4) * 128); x.beginPath(); x.rect(0, 0, 128, 128); x.clip(); try { cell(x, i, 128); } catch { /* ok */ } x.restore(); } });
  _atlas.userData.keep = true;
  return _atlas;
}
export const cards = (items, name, opt) => quadSet(items, atlas(), 4, 4, name, opt);
const KEYS = Object.keys(CELL);
// a picture of a thing (also on the strip and the panels): s = the cell size; shiny things are drawn pale (tinted per metal)
export function thingArt(x, k, s, metal) {
  const c = s / 2; x.lineWidth = s * 0.04; x.strokeStyle = '#2a1a0a'; x.lineJoin = 'round';
  const blob = (f) => { x.fillStyle = f; x.fill(); x.stroke(); };
  const M = metal ? { gold: '#f0c040', silver: '#d8dce4', copper: '#d07a40' }[metal] : '#eef0f4';
  if (k === 'carrot') { x.beginPath(); x.moveTo(c - s * 0.12, s * 0.3); x.lineTo(c + s * 0.12, s * 0.3); x.lineTo(c, s * 0.88); x.closePath(); blob('#f08020'); x.fillStyle = '#3a9a2a'; for (const d of [-1, 0, 1]) { x.beginPath(); x.ellipse(c + d * s * 0.08, s * 0.2, s * 0.04, s * 0.12, d * 0.4, 0, 7); x.fill(); } }
  else if (k === 'apple') { x.beginPath(); x.arc(c, c + s * 0.05, s * 0.28, 0, 7); blob('#d8282a'); x.fillStyle = '#3a9a2a'; x.beginPath(); x.ellipse(c + s * 0.1, s * 0.22, s * 0.1, s * 0.05, -0.5, 0, 7); x.fill(); }
  else if (k === 'fish') { x.beginPath(); x.ellipse(c - s * 0.05, c, s * 0.3, s * 0.15, 0, 0, 7); blob('#6aa8d8'); x.beginPath(); x.moveTo(c + s * 0.22, c); x.lineTo(c + s * 0.42, c - s * 0.14); x.lineTo(c + s * 0.42, c + s * 0.14); x.closePath(); blob('#6aa8d8'); x.fillStyle = '#000'; x.beginPath(); x.arc(c - s * 0.22, c - s * 0.03, s * 0.035, 0, 7); x.fill(); }
  else if (k === 'lettuce') { for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(c + Math.cos(i * 1.3) * s * 0.1, c + Math.sin(i * 1.3) * s * 0.08, s * 0.24, s * 0.18, i, 0, 7); blob(i % 2 ? '#7ac850' : '#5aa83a'); } }
  else if (k === 'seeds') { x.beginPath(); x.moveTo(s * 0.3, s * 0.3); x.lineTo(s * 0.7, s * 0.3); x.lineTo(s * 0.76, s * 0.86); x.lineTo(s * 0.24, s * 0.86); x.closePath(); blob('#c8a060'); x.beginPath(); x.moveTo(s * 0.32, s * 0.3); x.lineTo(s * 0.4, s * 0.16); x.lineTo(s * 0.6, s * 0.16); x.lineTo(s * 0.68, s * 0.3); blob('#b08a50'); x.fillStyle = '#5a3a1a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(s * (0.38 + (i % 3) * 0.12), s * (0.52 + Math.floor(i / 3) * 0.14), s * 0.03, s * 0.05, 0.4, 0, 7); x.fill(); } }
  else if (k === 'boot') { x.beginPath(); x.moveTo(s * 0.36, s * 0.16); x.lineTo(s * 0.6, s * 0.16); x.lineTo(s * 0.6, s * 0.62); x.lineTo(s * 0.84, s * 0.7); x.lineTo(s * 0.84, s * 0.84); x.lineTo(s * 0.36, s * 0.84); x.closePath(); blob('#6a4426'); }
  else if (k === 'teapot') { x.beginPath(); x.ellipse(c, c + s * 0.06, s * 0.26, s * 0.22, 0, 0, 7); blob('#8ab0e0'); x.beginPath(); x.moveTo(c + s * 0.22, c); x.lineTo(c + s * 0.42, c - s * 0.14); x.stroke(); x.beginPath(); x.arc(c - s * 0.28, c + s * 0.04, s * 0.09, 1.6, 4.7); x.stroke(); x.beginPath(); x.arc(c, c - s * 0.18, s * 0.06, 0, 7); blob('#8ab0e0'); }
  else if (k === 'spoon') { x.beginPath(); x.ellipse(c, s * 0.3, s * 0.12, s * 0.16, 0, 0, 7); blob(M); x.beginPath(); x.roundRect(c - s * 0.035, s * 0.44, s * 0.07, s * 0.44, 4); blob(M); }
  else if (k === 'button') { x.beginPath(); x.arc(c, c, s * 0.28, 0, 7); blob(M); x.fillStyle = '#2a1a0a'; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { x.beginPath(); x.arc(c + dx * s * 0.07, c + dy * s * 0.07, s * 0.035, 0, 7); x.fill(); } }
  else if (k === 'bell') { x.beginPath(); x.moveTo(c - s * 0.26, s * 0.72); x.quadraticCurveTo(c - s * 0.22, s * 0.22, c, s * 0.22); x.quadraticCurveTo(c + s * 0.22, s * 0.22, c + s * 0.26, s * 0.72); x.closePath(); blob(M); x.beginPath(); x.arc(c, s * 0.76, s * 0.07, 0, 7); blob(M); x.beginPath(); x.arc(c, s * 0.18, s * 0.05, 0, 7); x.stroke(); }
  else if (k === 'key') { x.beginPath(); x.arc(c - s * 0.2, c, s * 0.14, 0, 7); blob(M); x.beginPath(); x.rect(c - s * 0.08, c - s * 0.04, s * 0.42, s * 0.08); blob(M); x.beginPath(); x.rect(c + s * 0.22, c, s * 0.06, s * 0.14); blob(M); x.beginPath(); x.rect(c + s * 0.1, c, s * 0.06, s * 0.1); blob(M); }
  else if (k === 'snail') { x.beginPath(); x.ellipse(c, s * 0.74, s * 0.36, s * 0.08, 0, 0, 7); blob('#c8b090'); x.beginPath(); x.arc(c - s * 0.04, s * 0.54, s * 0.2, 0, 7); blob('#d89a50'); x.beginPath(); x.arc(c - s * 0.04, s * 0.54, s * 0.09, 0, 7); x.stroke(); }
  else if (k === 'daisy') { for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse(c + Math.cos(i * 0.785) * s * 0.18, c + Math.sin(i * 0.785) * s * 0.18, s * 0.12, s * 0.06, i * 0.785, 0, 7); blob('#ffffff'); } x.beginPath(); x.arc(c, c, s * 0.1, 0, 7); blob('#f0c030'); }
}
function cell(x, i, s) {
  const c = s / 2, k = KEYS[i];
  if (i <= CELL.daisy) { thingArt(x, k, s); return; }
  if (i === CELL.ring) { const g = x.createRadialGradient(c, c, 2, c, c, s * 0.36); g.addColorStop(0, 'rgba(255,250,210,.75)'); g.addColorStop(1, 'rgba(255,220,90,.35)'); x.fillStyle = g; x.beginPath(); x.arc(c, c, s * 0.36, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,244,170,1)'; x.lineWidth = 14; x.shadowColor = '#fff2b0'; x.shadowBlur = 18; x.beginPath(); x.arc(c, c, s * 0.38, 0, 7); x.stroke(); }
  else if (i === CELL.flame) { const g = x.createRadialGradient(c, c + s * 0.1, 2, c, c, s * 0.42); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.35, 'rgba(255,190,70,.9)'); g.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = g; x.beginPath(); x.arc(c, c, s * 0.45, 0, 7); x.fill(); }
  else if (i === CELL.star) star(x, c, c, s * 0.4, 'rgba(255,236,140,.98)', 5);
}
