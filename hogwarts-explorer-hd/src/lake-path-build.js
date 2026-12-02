// Walking to the lake (briefs/2026-12-01-lake-path-decisions.md): the art of lake-path.js, all code-built.
//  - signAtlas(): ONE canvas (1024 x 1024): each sign label twice (arrow to the right / to the left), wood, stone, lantern glass
//  - buildSigns(): the fingerposts + the lantern stones as ONE merged mesh (1 draw)
//  - buildLights(): the blue-white glow dots along the route + the lantern glows as ONE instanced mesh (1 draw)
// A board is a box with a painted face on each side: the front face (normal n) reads left-to-right along u = the pointing
// direction, so it shows the "arrow right" art; the back face shows the "arrow left" art: the arrow always points the way.
import { CanvasTexture, SRGBColorSpace, BoxGeometry, PlaneGeometry, Mesh, MeshLambertMaterial, MeshBasicMaterial, InstancedMesh,
  AdditiveBlending, Color, Matrix4, Quaternion, Euler, Vector3, BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { signBoard, signText } from './hogsmeade-signs.js';
import { softTex } from './adventure-b3-map-build.js';
import { LP } from './lake-path-words.js';

const AW = 1024, AH = 1024, CW = 512, CH = 144;
export const LABELS = ['toLake', 'lake', 'toCastle', 'toGlass'];
const ICON = { toLake: 'wave', lake: 'wave', toCastle: 'castle', toGlass: 'leaf' };
// cell of label k, arrow side (0 = right, 1 = left): label rows 0..3, columns = side
const cell = (k, side) => ({ x: side * CW, y: LABELS.indexOf(k) * CH, w: CW, h: CH });
const PATCH = { wood: { x: 0, y: 4 * CH + 8, w: 256, h: 120 }, stone: { x: 256, y: 4 * CH + 8, w: 256, h: 120 }, glass: { x: 512, y: 4 * CH + 8, w: 128, h: 120 } };

function icon(x, kind, cx, cy, s) {
  x.save(); x.lineWidth = s * 0.16; x.lineCap = 'round'; x.lineJoin = 'round';
  if (kind === 'wave') {   // two blue waves
    x.strokeStyle = '#7cc8ff';
    for (const dy of [-0.22, 0.22]) { x.beginPath(); for (let i = 0; i <= 16; i++) { const t = i / 16; x.lineTo(cx - s * 0.6 + t * s * 1.2, cy + dy * s + Math.sin(t * Math.PI * 2.4) * s * 0.14); } x.stroke(); }
  } else if (kind === 'castle') {   // a little grey castle with a gold flag
    x.fillStyle = '#d8d0c0'; x.strokeStyle = 'rgba(30,16,10,.7)'; x.lineWidth = 3;
    x.beginPath(); x.rect(cx - s * 0.55, cy - s * 0.1, s * 1.1, s * 0.55); x.rect(cx - s * 0.62, cy - s * 0.42, s * 0.3, s * 0.9); x.rect(cx + s * 0.32, cy - s * 0.42, s * 0.3, s * 0.9); x.rect(cx - s * 0.16, cy - s * 0.6, s * 0.32, s * 1.05); x.fill(); x.stroke();
    x.fillStyle = '#ffd76a'; x.beginPath(); x.moveTo(cx, cy - s * 0.6); x.lineTo(cx, cy - s * 0.9); x.lineTo(cx + s * 0.3, cy - s * 0.8); x.lineTo(cx, cy - s * 0.7); x.fill();
  } else {   // a green leaf
    x.fillStyle = '#8ccf6a'; x.strokeStyle = 'rgba(20,40,10,.7)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(cx - s * 0.5, cy + s * 0.4); x.quadraticCurveTo(cx - s * 0.5, cy - s * 0.6, cx + s * 0.55, cy - s * 0.45); x.quadraticCurveTo(cx + s * 0.4, cy + s * 0.5, cx - s * 0.5, cy + s * 0.4); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(cx - s * 0.45, cy + s * 0.35); x.lineTo(cx + s * 0.4, cy - s * 0.35); x.stroke();
  }
  x.restore();
}
function arrow(x, r, right) {
  const ay = r.y + r.h / 2, tip = right ? r.x + r.w - 22 : r.x + 22, d = right ? -1 : 1;
  x.fillStyle = '#ffd76a'; x.strokeStyle = 'rgba(30,16,10,.75)'; x.lineWidth = 3; x.beginPath();
  x.lineWidth = 4; x.moveTo(tip, ay); x.lineTo(tip + d * 56, ay - 50); x.lineTo(tip + d * 56, ay - 20); x.lineTo(tip + d * 96, ay - 20);
  x.lineTo(tip + d * 96, ay + 20); x.lineTo(tip + d * 56, ay + 20); x.lineTo(tip + d * 56, ay + 50); x.closePath(); x.fill(); x.stroke();
}
let _atlas = null;
export function signAtlas() {
  if (_atlas) return _atlas;
  const c = document.createElement('canvas'); c.width = AW; c.height = AH; const x = c.getContext('2d');
  LABELS.forEach((k, i) => {
    const words = LP[k].replace(/\s*[\u{1F300}-\u{1FAFF}]\s*/gu, ' ').trim();   // the emoji is painted as an icon (emoji fonts vary per device)
    for (const side of [0, 1]) {
      const r = cell(k, side); signBoard(x, r, '#5a4434', '#46342a', 21 + i * 2 + side); arrow(x, r, side === 0);
      // text in the middle, the icon on the side away from the arrow
      // (art director, 2 Dec) big bold cream lettering, a big icon and arrow: icon 64 px | text ~300 px | arrow 100 px
      const ix = side === 0 ? r.x + 58 : r.x + r.w - 58, tx = side === 0 ? r.x + 100 + (r.w - 220) / 2 : r.x + 120 + (r.w - 220) / 2;
      icon(x, ICON[k], ix, r.y + r.h / 2, 54); signText(x, words, tx, r.y + r.h / 2 + 5, r.w - 226, 92, '#fff0c4');
    }
  });
  let r = PATCH.wood; { const g = x.createLinearGradient(r.x, r.y, r.x + r.w, r.y); g.addColorStop(0, '#5a4636'); g.addColorStop(1, '#4a3828'); x.fillStyle = g; x.fillRect(r.x, r.y, r.w, r.h);
    x.lineWidth = 2; for (let i = 0; i < 26; i++) { const yy = r.y + ((i * 37) % r.h); x.strokeStyle = i % 2 ? 'rgba(0,0,0,.2)' : 'rgba(170,140,110,.12)'; x.beginPath(); x.moveTo(r.x, yy); x.lineTo(r.x + r.w, yy + ((i * 13) % 7) - 3); x.stroke(); } }
  r = PATCH.stone; { x.fillStyle = '#9a9184'; x.fillRect(r.x, r.y, r.w, r.h); for (let i = 0; i < 60; i++) { x.fillStyle = i % 3 ? 'rgba(60,50,40,.18)' : 'rgba(230,220,200,.16)'; x.beginPath(); x.arc(r.x + (i * 53) % r.w, r.y + (i * 29) % r.h, 3 + (i % 5) * 2, 0, 7); x.fill(); } }
  r = PATCH.glass; { const g = x.createRadialGradient(r.x + r.w / 2, r.y + r.h / 2, 4, r.x + r.w / 2, r.y + r.h / 2, r.w / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#cfeaff'); g.addColorStop(1, '#7cb8e8'); x.fillStyle = g; x.fillRect(r.x, r.y, r.w, r.h); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; _atlas = t; return t;
}

// ---------------- geometry ----------------
const _m = new Matrix4(), _q = new Quaternion(), _e = new Euler(), _v = new Vector3(), _s = new Vector3(1, 1, 1);
function uvTo(g, r, pad = 3) { const uv = g.attributes.uv; const u0 = (r.x + pad) / AW, u1 = (r.x + r.w - pad) / AW, v0 = 1 - (r.y + r.h - pad) / AH, v1 = 1 - (r.y + pad) / AH; for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0)); return g; }
const put = (g, x, y, z, ry = 0) => g.applyMatrix4(_m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s));
export const BOARD = { w: 1.5, h: 0.42, d: 0.06, post: 0.14, top: 2.6 };   // (art director, 2 Dec) ~1.6x the first boards
// signs: [{ x, z, y, boards: [{ k, dx, dz }] }] (dx, dz: the unit pointing direction); stones: [{ x, z, y }]
// returns { geo, faces } (faces: per sign, per board: the board centre, its pointing direction, the two face normals)
export function signGeometry(signs, stones) {
  const parts = [], faces = [], B = BOARD;
  for (const s of signs) {
    const f = [];
    parts.push(put(uvTo(new BoxGeometry(B.post, B.top + 0.2, B.post), PATCH.wood), s.x, s.y + (B.top + 0.2) / 2 - 0.2, s.z));
    parts.push(put(uvTo(new BoxGeometry(B.post * 1.5, 0.08, B.post * 1.5), PATCH.wood), s.x, s.y + B.top + 0.02, s.z));   // a little cap
    s.boards.forEach((b, i) => {
      const ry = Math.atan2(-b.dz, b.dx), cx = s.x + b.dx * (B.w / 2 + B.post / 2), cz = s.z + b.dz * (B.w / 2 + B.post / 2), cy = s.y + B.top - 0.25 - i * 0.5;
      parts.push(put(uvTo(new BoxGeometry(B.w, B.h, B.d), PATCH.wood), cx, cy, cz, ry));
      const nx = Math.sin(ry), nz = Math.cos(ry), off = B.d / 2 + 0.004;
      parts.push(put(uvTo(new PlaneGeometry(B.w * 0.98, B.h * 0.94), cell(b.k, 0)), cx + nx * off, cy, cz + nz * off, ry));
      parts.push(put(uvTo(new PlaneGeometry(B.w * 0.98, B.h * 0.94), cell(b.k, 1)), cx - nx * off, cy, cz - nz * off, ry + Math.PI));
      f.push({ k: b.k, x: +cx.toFixed(2), y: +cy.toFixed(2), z: +cz.toFixed(2), dir: [b.dx, b.dz], n: [+nx.toFixed(3), +nz.toFixed(3)] });
    });
    faces.push(f);
  }
  for (const st of stones) {   // a squat stone block with a glowing glass cap
    parts.push(put(uvTo(new BoxGeometry(0.34, 0.42, 0.34), PATCH.stone), st.x, st.y + 0.17, st.z, st.ry || 0));
    parts.push(put(uvTo(new BoxGeometry(0.2, 0.14, 0.2), PATCH.glass), st.x, st.y + 0.45, st.z, st.ry || 0));
  }
  const geo = mergeGeometries(parts.map(g => g.index ? g.toNonIndexed() : g), false);
  return { geo, faces };
}
export function buildSigns(signs, stones) {
  const { geo, faces } = signGeometry(signs, stones);
  const map = signAtlas();
  const mat = new MeshLambertMaterial({ map, emissive: new Color(0xffffff), emissiveMap: map, emissiveIntensity: 0.22 }); mat.name = 'lakepath-signs';
  const mesh = new Mesh(geo, mat); mesh.name = 'lakepath-signs'; mesh.castShadow = false; mesh.receiveShadow = true; mesh.raycast = () => {};
  geo.computeBoundingSphere();
  return { mesh, mat, faces, tris: geo.attributes.position.count / 3 };
}

// one glow light: a soft flat card on the ground (dimmer) + a small crossed sparkle floating above it
export function lightGeometry() {
  const ground = new PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2).translate(0, 0.07, 0);
  const a = new PlaneGeometry(0.4, 0.4).translate(0, 0.45, 0), b = new PlaneGeometry(0.4, 0.4).rotateY(Math.PI / 2).translate(0, 0.45, 0);
  const parts = [ground, a, b].map(g => g.toNonIndexed());
  parts.forEach((g, i) => { const n = g.attributes.position.count, c = new Float32Array(n * 3).fill(i === 0 ? 0.32 : 1.0); g.setAttribute('color', new BufferAttribute(c, 3)); });
  return mergeGeometries(parts, false);
}
export function buildLights(n) {
  const mat = new MeshBasicMaterial({ map: softTex(), color: 0xbfe4ff, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
  mat.name = 'lakepath-lights';
  const im = new InstancedMesh(lightGeometry(), mat, Math.max(1, n)); im.name = 'lakepath-lights'; im.count = n; im.raycast = () => {}; im.renderOrder = 3; im.castShadow = false; im.receiveShadow = false;
  return { im, mat, tris: 6 * n };
}
