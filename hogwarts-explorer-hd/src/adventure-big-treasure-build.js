// "אוצר הקונדסאים": shared 3D helpers. Everything is code-built with vertex colours or one small canvas atlas per prop set,
// so each view adds only a few draw calls: the twins are ONE merged mesh (both figures from the weasley-twins.js builder),
// a QuadSet is ONE mesh of many textured cards (prints, portraits, stars, banners) that move one by one on the CPU.
import { Mesh, BoxGeometry, TorusGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, BufferGeometry, BufferAttribute, MeshBasicMaterial, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, DoubleSide, AdditiveBlending, Matrix4 } from 'three';
import { place, paint, merge, FONT } from './adventure-b3-map-build.js';

export { place, paint, merge, FONT };
let _vc = null;
export const vmat = () => _vc || (_vc = new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }));
export const quiet = (o, name) => { o.name = name; o.raycast = () => {}; o.frustumCulled = false; return o; };
export const vmesh = (parts, name, mat) => quiet(new Mesh(merge(parts), mat || vmat()), name);
export function tex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }
export const glowMat = (hex, op = 0.8) => new MeshBasicMaterial({ color: hex, transparent: true, opacity: op, depthWrite: false, blending: AdditiveBlending });

// ---- the twins: ONE merged low-poly mesh in the weasley-twins.js look (red hair, freckled grin, magenta suits, orange
// waistcoats, George's purple bow tie): the shop's chibi builder costs ~4k triangles and 7 draw calls per twin, far over a
// view's +6 / +4k, so this is a 1-draw, ~1k-triangle pair. Fred left, George right, 0.9 m apart.
let _twinGeo = null;
function twinParts(x0, george) {
  const P = [], SUIT = 0xb02a6a, DARK = 0x8a1e52, SKIN = 0xf2c8a8, HAIR = 0xc8441a, VEST = 0xe07a2a;
  for (const sx of [-1, 1]) { P.push(paint(place(new CylinderGeometry(0.07, 0.08, 0.5, 6), x0 + sx * 0.11, 0.25, 0), DARK)); P.push(paint(place(new BoxGeometry(0.13, 0.07, 0.2), x0 + sx * 0.11, 0.035, 0.04), 0x2a1a14)); }
  P.push(paint(place(new CylinderGeometry(0.2, 0.3, 0.75, 8), x0, 0.8, 0), SUIT));
  P.push(paint(place(new SphereGeometry(0.2, 8, 5), x0, 0.98, 0.05, 0, 0, 0, 1, 1.1, 0.75), VEST));
  for (const sx of [-1, 1]) { P.push(paint(place(new CylinderGeometry(0.06, 0.07, 0.55, 6), x0 + sx * 0.27, 0.92, 0.02, 0, 0, sx * 0.25), SUIT)); P.push(paint(place(new SphereGeometry(0.065, 5, 4), x0 + sx * 0.34, 0.64, 0.04), SKIN)); }
  P.push(paint(place(new SphereGeometry(0.31, 10, 8), x0, 1.5, 0), SKIN));
  for (let i = 0; i < 7; i++) { const a = -1.4 + i * 0.47; P.push(paint(place(new SphereGeometry(0.12, 6, 4), x0 + Math.sin(a) * 0.27, 1.66 + Math.cos(a) * 0.1, Math.cos(a) * 0.12 - 0.08), HAIR)); }
  P.push(paint(place(new SphereGeometry(0.3, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), x0, 1.6, -0.02), HAIR));
  for (const sx of [-1, 1]) { P.push(paint(place(new SphereGeometry(0.035, 5, 4), x0 + sx * 0.1, 1.53, 0.28), 0x2a1a10)); for (const k of [0, 1]) P.push(paint(place(new SphereGeometry(0.014, 3, 2), x0 + sx * (0.13 + k * 0.04), 1.45, 0.285), 0xb8683a)); }
  P.push(paint(place(new TorusGeometry(0.07, 0.016, 3, 8, Math.PI), x0, 1.42, 0.285, 0, 0, Math.PI), 0xa83a3a));
  if (george) for (const sx of [-1, 1]) P.push(paint(place(new ConeGeometry(0.05, 0.09, 5), x0 + sx * 0.05, 1.2, 0.18, 0, 0, sx * Math.PI / 2), 0x6a2a9a));
  return P;
}
export function buildTwins() {
  if (!_twinGeo) _twinGeo = merge([...twinParts(-0.45, false), ...twinParts(0.45, true)]);
  const m = quiet(new Mesh(_twinGeo, new MeshStandardMaterial({ vertexColors: true, roughness: 0.75 })), 'bt-twins');
  m.userData.sharedGeo = true;   // (kept for the next room: the interiors teardown leaves it alone)
  return m;
}

// ---- a QuadSet: N textured cards in ONE mesh; each card has its own atlas cell, place, size and live pose ----
// q: { x, y, z, w, h, yaw, flat, cell } (room-local). pose(i, { s, rz, bow, dy, dz, tint }) moves / tints one card.
export function quadSet(items, atlas, cols, rows, name, opt = {}) {
  const n = items.length, pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), col = new Float32Array(n * 12), idx = [];
  items.forEach((q, i) => { const c = q.cell % cols, r = Math.floor(q.cell / cols), u0 = c / cols, u1 = (c + 1) / cols, v1 = 1 - r / rows, v0 = 1 - (r + 1) / rows;
    uv.set([u0, v0, u1, v0, u1, v1, u0, v1], i * 8); col.fill(1, i * 12, i * 12 + 12); const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); });
  const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(pos, 3)); geo.setAttribute('uv', new BufferAttribute(uv, 2)); geo.setAttribute('color', new BufferAttribute(col, 3)); geo.setIndex(idx);
  const mat = new MeshBasicMaterial({ map: atlas, vertexColors: true, transparent: true, alphaTest: 0.05, side: DoubleSide, depthWrite: opt.depthWrite !== false, polygonOffset: !!opt.offset, polygonOffsetFactor: opt.offset ? -2 : 0 });
  const m = quiet(new Mesh(geo, mat), name); m.renderOrder = opt.order || 0;
  const P = items.map(() => ({ s: 1, rz: 0, bow: 0, dy: 0, dz: 0, tint: 1 }));
  function write(i) {
    const q = items[i], p = P[i], cs = Math.cos(q.yaw || 0), sn = Math.sin(q.yaw || 0), cr = Math.cos(p.rz), sr = Math.sin(p.rz), cb = Math.cos(p.bow), sb = Math.sin(p.bow);
    const corners = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
    corners.forEach(([a, b], k) => {
      let u = a * q.w * p.s, v = b * q.h * p.s; const u2 = u * cr - v * sr, v2 = u * sr + v * cr; u = u2; v = v2;
      let lx, ly, lz;
      if (q.flat) { lx = u; ly = 0; lz = -v; } else { const hv = v + q.h * p.s / 2; ly = hv * cb - q.h * p.s / 2; lz = hv * sb; lx = u; }
      lz += p.dz; ly += p.dy;
      pos.set([q.x + lx * cs + lz * sn, q.y + ly, q.z - lx * sn + lz * cs], i * 12 + k * 3);
    });
    col.fill(p.tint, i * 12, i * 12 + 12);
  }
  for (let i = 0; i < n; i++) write(i);
  geo.computeBoundingSphere();
  m.userData.items = items; m.userData.P = P;
  m.userData.pose = (i, o) => { Object.assign(P[i], o); write(i); geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; };
  m.userData.tintRGB = (i, r, g, b) => { for (let k = 0; k < 4; k++) col.set([r, g, b], i * 12 + k * 3); geo.attributes.color.needsUpdate = true; };
  return m;
}
// an atlas: cols x rows cells of px size, fn(x, cellIndex, w, h) draws one cell (translated)
export function atlas(cols, rows, px, fn) {
  return tex(cols * px, rows * px, (x) => { for (let i = 0; i < cols * rows; i++) { x.save(); x.translate((i % cols) * px, Math.floor(i / cols) * px); x.beginPath(); x.rect(0, 0, px, px); x.clip(); fn(x, i, px, px); x.restore(); } });
}
// canvas drawing bits
export function star(x, cx, cy, r, fill, n = 5) { x.beginPath(); for (let k = 0; k < n * 2; k++) { const a = -Math.PI / 2 + k * Math.PI / n, rr = k % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fillStyle = fill; x.fill(); }
export function candle(x, cx, cy, h) { x.fillStyle = '#f6eed8'; x.fillRect(cx - h * 0.12, cy - h * 0.6, h * 0.24, h * 0.6); x.fillStyle = '#ffb030'; x.beginPath(); x.ellipse(cx, cy - h * 0.75, h * 0.11, h * 0.18, 0, 0, 7); x.fill(); x.fillStyle = '#fff4a0'; x.beginPath(); x.ellipse(cx, cy - h * 0.72, h * 0.05, h * 0.09, 0, 0, 7); x.fill(); }
// the rune glyphs (code-drawn strokes: no runic font needed on iPad)
export const RUNES = [
  [[[0.5, 0.1], [0.5, 0.9]], [[0.5, 0.3], [0.8, 0.12]], [[0.5, 0.5], [0.8, 0.32]]],
  [[[0.3, 0.9], [0.3, 0.1], [0.7, 0.35], [0.7, 0.9]]],
  [[[0.25, 0.1], [0.25, 0.9]], [[0.25, 0.25], [0.7, 0.5], [0.25, 0.75]]],
  [[[0.5, 0.1], [0.5, 0.9]], [[0.2, 0.3], [0.5, 0.5], [0.8, 0.3]]],
  [[[0.2, 0.2], [0.8, 0.8]], [[0.8, 0.2], [0.2, 0.8]]],
];
export function rune(x, k, cx, cy, s, col = '#2a1a0a', lw = 0.1) {
  x.save(); x.strokeStyle = col; x.lineWidth = s * lw; x.lineCap = 'round'; x.lineJoin = 'round';
  for (const st of RUNES[k % RUNES.length]) { x.beginPath(); st.forEach(([a, b], j) => (j ? x.lineTo : x.moveTo).call(x, cx + (a - 0.5) * s, cy + (b - 0.5) * s)); x.stroke(); }
  x.restore();
}
// the three key shapes (step 9) and the keys' icons: drawn into a canvas of size s at (0, 0)
export function shape(x, kind, s, fill, stroke) {
  x.save(); x.beginPath();
  if (kind === 'star') { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * 0.18 : s * 0.42; x.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r); } x.closePath(); }
  else if (kind === 'bottle') { x.moveTo(s * 0.42, s * 0.1); x.lineTo(s * 0.58, s * 0.1); x.lineTo(s * 0.58, s * 0.34); x.quadraticCurveTo(s * 0.8, s * 0.42, s * 0.78, s * 0.62); x.lineTo(s * 0.76, s * 0.9); x.lineTo(s * 0.24, s * 0.9); x.lineTo(s * 0.22, s * 0.62); x.quadraticCurveTo(s * 0.2, s * 0.42, s * 0.42, s * 0.34); x.closePath(); }
  else { x.moveTo(s * 0.5, s * 0.08); x.lineTo(s * 0.86, s * 0.5); x.lineTo(s * 0.5, s * 0.92); x.lineTo(s * 0.14, s * 0.5); x.closePath(); }
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.lineWidth = s * 0.06; x.strokeStyle = stroke; x.stroke(); }
  if (kind === 'rune') rune(x, 0, s / 2, s / 2, s * 0.42, stroke || '#3a2410', 0.09);
  x.restore();
}
// a key with a little shape on its bow (vertex colours), lying along +x
export function keyParts(hex = 0xe8c040) {
  const P = [];
  P.push(paint(place(new BoxGeometry(0.36, 0.035, 0.04), 0.18, 0, 0), hex));
  P.push(paint(place(new TorusGeometry(0.07, 0.02, 6, 14), -0.06, 0, 0, Math.PI / 2, 0, 0), hex));
  P.push(paint(place(new BoxGeometry(0.04, 0.035, 0.08), 0.3, 0, 0.05), hex)); P.push(paint(place(new BoxGeometry(0.04, 0.035, 0.06), 0.36, 0, 0.04), hex));
  return P;
}
export const ident = new Matrix4();
