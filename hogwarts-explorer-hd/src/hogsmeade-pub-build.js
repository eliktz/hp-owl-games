// Galleons piece 1: the Three Broomsticks as a pub, its code-built parts (briefs/2026-11-28-galleons-decisions.md).
// buildMenu: the menu board by the bar (one canvas plane, 1 draw); buildTreats: a plate with a cake slice / a pie wedge /
// a cookie (one mesh each, only the served one shows: 1 draw) and the three drink liquids for the existing glass mug;
// buildFace: orange lips, rosy cheeks and a crunch star (one material; each shows only during its effect).
import { Group, Mesh, PlaneGeometry, CylinderGeometry, SphereGeometry, ExtrudeGeometry, Shape, MeshStandardMaterial, MeshBasicMaterial } from 'three';
import { place, paint, merge, FONT } from './adventure-b3-map-build.js';
import { canvasTex } from './hogsmeade-shop.js';
import { PUB, W } from './galleons-words.js';

export const MENU_AT = { x: -3.75, y: 1.9, z: 4.4, ry: Math.PI, w: 1.15, h: 1.45 };
const quiet = (m, name) => { m.name = name; m.raycast = () => {}; m.frustumCulled = false; return m; };
function coin(x, cx, cy, r) {
  const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 1, cx, cy, r); g.addColorStop(0, '#fff2a8'); g.addColorStop(0.6, '#e8b830'); g.addColorStop(1, '#a8781a');
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = '#8a5a10'; x.lineWidth = 3; x.stroke();
}
export function buildMenu() {
  const tex = canvasTex(512, 646, (x, w, h) => {
    x.fillStyle = '#5a3a22'; x.fillRect(0, 0, w, h); x.fillStyle = '#26302a'; x.fillRect(18, 18, w - 36, h - 36);
    x.strokeStyle = '#c8a050'; x.lineWidth = 4; x.strokeRect(28, 28, w - 56, h - 56);
    x.direction = 'rtl'; x.textBaseline = 'middle'; x.fillStyle = '#f4e8c8'; x.textAlign = 'center';
    x.font = 'bold 64px ' + FONT; x.fillText(W.menu, w / 2, 84);
    x.fillStyle = '#c8a050'; x.fillRect(110, 124, w - 220, 4);
    PUB.forEach((it, i) => {
      const y = 180 + i * 76; x.fillStyle = '#ece6d4'; x.textAlign = 'right'; x.font = 'bold 44px ' + FONT; x.fillText(it.name, w - 52, y);
      x.textAlign = 'left'; x.direction = 'ltr'; x.fillStyle = '#ffe08a'; x.font = 'bold 50px ' + FONT; x.fillText(String(it.price), 58, y + 2); coin(x, 118, y, 18); x.direction = 'rtl';
    });
  });
  const m = new Mesh(new PlaneGeometry(MENU_AT.w, MENU_AT.h), new MeshBasicMaterial({ map: tex, color: 0xe0d8c8 }));
  m.position.set(MENU_AT.x, MENU_AT.y, MENU_AT.z); m.rotation.y = MENU_AT.ry; return quiet(m, 'pub-menu');
}
const mat = () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
function plate() { return [paint(new CylinderGeometry(0.13, 0.11, 0.018, 20).translate(0, 0.009, 0), 0xf4f0e6), paint(new CylinderGeometry(0.135, 0.135, 0.006, 20).translate(0, 0.019, 0), 0xe8e0d0)]; }
function wedge(r, h, ang, col, topCol) {
  const s = new Shape(); s.moveTo(0, 0); s.absarc(0, 0, r, -ang / 2, ang / 2, false); s.lineTo(0, 0);
  const g = new ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(-r * 0.45, 0.022, 0);
  const t = new ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 8 }); t.rotateX(-Math.PI / 2); t.translate(-r * 0.45, 0.022 + h, 0);
  return [paint(g, col), paint(t, topCol)];
}
export function buildTreats() {
  const g = new Group(); g.name = 'pub-treat'; g.visible = false; g.rotation.order = 'YXZ';
  const food = {
    cake: [...plate(), ...wedge(0.12, 0.07, 0.9, 0x5a321c, 0xf0e4d0), paint(place(new SphereGeometry(0.018, 8, 6), 0.02, 0.115, 0), 0xc8202a)],
    pie: [...plate(), ...wedge(0.12, 0.05, 0.9, 0xd88a30, 0xe8a850)],
    cookie: [...plate(), paint(new CylinderGeometry(0.06, 0.06, 0.016, 16).translate(0, 0.03, 0), 0xc89050), ...[[0.02, 0.01], [-0.025, 0.02], [0.005, -0.03], [-0.02, -0.015]].map(([a, b]) => paint(place(new SphereGeometry(0.009, 6, 4), a, 0.039, b), 0x3a2010))],
  };
  const meshes = {}; for (const k of Object.keys(food)) { meshes[k] = quiet(new Mesh(merge(food[k]), mat()), 'pub-' + k); meshes[k].visible = false; g.add(meshes[k]); }
  return { g, meshes, show(k) { for (const n of Object.keys(meshes)) meshes[n].visible = n === k; } };
}
// the drink liquids for the existing glass mug (buildMug's liq group): one mesh per drink, only the ordered one shows
export function buildLiquids(liq) {
  const out = {};
  for (const it of PUB.filter(i => i.kind === 'drink')) {
    const L = [paint(new CylinderGeometry(0.066, 0.062, 0.15, 14).translate(0, 0.075, 0), it.liq), paint(place(new SphereGeometry(0.072, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0, 0.15, 0, 0, 0, 0, 1, it.id === 'butterbeer' ? 0.55 : 0.2, 1), it.top)];
    if (it.id === 'butterbeer') for (let i = 0; i < 4; i++) L.push(paint(place(new SphereGeometry(0.025, 6, 4), Math.cos(i * 1.6) * 0.07, 0.15 - i * 0.012, Math.sin(i * 1.6) * 0.07), it.top));
    out[it.id] = quiet(new Mesh(merge(L), new MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })), 'pub-liq-' + it.id); out[it.id].visible = false; liq.add(out[it.id]);
  }
  for (const o of liq.children) if (!o.name.startsWith('pub-liq-')) o.visible = false;   // (the live butterbeer liquid: replaced by the per-drink ones)
  return { show(k) { for (const n of Object.keys(out)) out[n].visible = n === k; } };
}
function star(r) { const s = new Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; if (i) s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } return new ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false }); }
export function buildFace() {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
  const lips = quiet(new Mesh(merge([paint(place(new SphereGeometry(0.03, 10, 6), 0, 0.008, 0, 0, 0, 0, 1.5, 0.45, 0.6), 0xf07818), paint(place(new SphereGeometry(0.028, 10, 6), 0, -0.012, 0, 0, 0, 0, 1.4, 0.45, 0.6), 0xe86410)]), m), 'pub-lips');
  const cheeks = quiet(new Mesh(merge([-1, 1].map(s => paint(place(new SphereGeometry(0.04, 10, 6), s * 0.085, 0, 0, 0, 0, 0, 1, 0.65, 0.35), 0xf08a9a))), m), 'pub-cheeks');
  const crunch = quiet(new Mesh(merge([paint(star(0.07), 0xffe060)]), new MeshBasicMaterial({ vertexColors: true })), 'pub-crunch');
  for (const o of [lips, cheeks, crunch]) o.visible = false;
  const g = new Group(); g.name = 'pub-face'; g.add(lips, cheeks, crunch);
  return { g, lips, cheeks, crunch };
}

