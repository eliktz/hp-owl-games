// "הינשופה האבודה": CSS (every class starts with "bo"), the reward card, the keepsake on the book card and the canvas art
// (the Hogsmeade picture on the letter, prints, the snowman and the cat, the snow marks, the treats). Panels in -ui2.js.
import { FONT } from './adventure-b3-map-build.js';
import { feather } from './adventure-big-owl-build.js';
export { letterJig, treatPanel, flakePanel, envPanel } from './adventure-big-owl-ui2.js';

let css = false;
export function boCss() {
  if (css) return; css = true;
  const s = document.createElement('style'); s.id = 'boCss';
  s.textContent = `
  @media (max-width:700px){html body.boHigh:not(:has(#advTogether.on)) #advHint{top:calc(128px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));transform:none;animation:none;max-width:calc(100vw - 120px);font-size:16px;padding-top:6px;padding-bottom:6px}}
  #bpPanel .boRow{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:4px 0}
  #bpPanel .boSlot{width:64px;height:64px;border-radius:8px;border:3px dashed #a87a3a;background:rgba(255,255,255,.45);padding:0;position:relative}
  #bpPanel .boSlot b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:22px;color:#a87a3a}
  #bpPanel .boSlot.ok{border-style:solid;border-color:#2e6a2a} #bpPanel .boSlot canvas,#bpPanel .boPc canvas{width:58px;height:58px;display:block;margin:auto}
  #bpPanel .boPc{width:66px;height:66px;border-radius:6px;border:2px solid #c8a060;background:#fff4dc;padding:0;box-shadow:0 3px 8px rgba(80,50,10,.35)}
  #bpPanel .boPc.sel{border:4px solid #e0a020;box-shadow:0 0 16px rgba(255,200,60,.95)} #bpPanel .boPc.used{visibility:hidden}
  #bpPanel .boClues{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:2px 0 6px} #bpPanel .boClue{font-size:19px;font-weight:bold;background:#fff8e4;border-radius:12px;padding:3px 10px;border:2px solid #d8b070}
  #bpPanel .boTr{width:80px;height:92px;border-radius:14px;border:3px solid #c8a060;background:#fff8ec;padding:2px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:${FONT}}
  #bpPanel .boTr canvas{width:56px;height:56px} #bpPanel .boTr b{font-size:13px;line-height:1.1;color:#3a2410} #bpPanel .boTr.ok{border-color:#2e7a2a;background:#e8ffd8}
  #bpPanel .boOwl{position:relative;margin:0 auto 4px;width:230px;height:200px}
  #bpPanel .boOwl canvas{position:absolute;left:35px;top:10px;width:160px;height:180px}
  #bpPanel .boFl{position:absolute;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;border:3px solid #9ab8d8;background:rgba(240,248,255,.92);font-size:28px;padding:0;line-height:1}
  #bpPanel .boFl.lit{background:#fff;border-color:#4aa8ff;transform:scale(1.18);box-shadow:0 0 22px rgba(120,200,255,.95)} #bpPanel .boFl:disabled{opacity:.85}
  #bpPanel .boInfo{font-size:18px;font-weight:bold;margin:2px 0}
  #bpPanel .boSign{display:flex;align-items:center;justify-content:center;gap:8px;font-size:17px;font-weight:bold;margin-bottom:4px} #bpPanel .boSign canvas{width:52px;height:52px}
  #bpPanel .boEnv{width:84px;height:66px;border-radius:6px;border:2px solid #b89a6a;background:#f4ead2;padding:0} #bpPanel .boEnv canvas{width:80px;height:62px;display:block}
  #bpPanel .boEnv.ok{border:4px solid #2e7a2a}
  #bpPanel .boBig{font-size:21px;font-weight:bold;padding:10px 22px;border-radius:18px;border:3px solid #7a3a12;background:#7a3a12;color:#ffe9a8;min-height:52px;margin-top:6px}
  #bpPanel .boGl{animation:bpGlow 1s ease-in-out infinite} #bpPanel .boWig{animation:bpWig .5s ease-in-out}`;
  document.head.appendChild(s);
}

// the letter's picture: Hogsmeade in the snow (roofs, lit windows, the Three Broomsticks' sign, falling snow)
export function drawTown(x, W, H) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a3a6a'); g.addColorStop(1, '#8aa0c8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const cols = ['#8a6a4a', '#6a5a7a', '#9a5a3a', '#5a6a5a', '#7a4a3a', '#8a7a5a'];
  for (let i = 0, px = 0; px < W; i++) { const w = 46 + (i * 37) % 30, h = 46 + (i * 53) % 34, y = H - 18 - h;
    x.fillStyle = cols[i % cols.length]; x.fillRect(px, y, w, h + 18); x.fillStyle = '#f4f8ff'; x.beginPath(); x.moveTo(px - 4, y + 2); x.lineTo(px + w / 2, y - 22); x.lineTo(px + w + 4, y + 2); x.fill();
    x.fillStyle = '#ffd86a'; x.fillRect(px + w * 0.25, y + h * 0.35, 9, 11); x.fillRect(px + w * 0.6, y + h * 0.35, 9, 11); px += w + 6; }
  x.fillStyle = '#5a3a1a'; x.fillRect(W * 0.62, H * 0.3, 4, 26); x.fillStyle = '#d8a830'; x.fillRect(W * 0.6, H * 0.42, 26, 18);
  x.fillStyle = '#fff'; for (let k = 0; k < W / 12; k++) { x.beginPath(); x.arc((k * 61) % W, (k * 37) % (H - 30), 2, 0, 7); x.fill(); }
  x.fillStyle = '#eef4ff'; x.fillRect(0, H - 18, W, 18);
}
// prints atlas (3 x 2): 0 bird (three toes), 1 boot, 2 paw, 3 snowman, 4 cat
export function printArt(x, i, w, h) {
  x.fillStyle = '#26304a'; x.strokeStyle = '#26304a'; x.lineCap = 'round';
  if (i === 0) { x.lineWidth = 9; for (const a of [-0.5, 0, 0.5]) { x.beginPath(); x.moveTo(w / 2, h * 0.62); x.lineTo(w / 2 + Math.sin(a) * h * 0.4, h * 0.62 - Math.cos(a) * h * 0.42); x.stroke(); } x.beginPath(); x.moveTo(w / 2, h * 0.62); x.lineTo(w / 2, h * 0.86); x.stroke(); }
  else if (i === 1) { x.beginPath(); x.ellipse(w / 2, h * 0.34, w * 0.28, h * 0.28, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(w / 2, h * 0.8, w * 0.22, h * 0.15, 0, 0, 7); x.fill(); }
  else if (i === 2) { x.beginPath(); x.ellipse(w / 2, h * 0.62, w * 0.2, h * 0.17, 0, 0, 7); x.fill(); for (const [dx, dy] of [[-0.24, 0.36], [-0.08, 0.26], [0.08, 0.26], [0.24, 0.36]]) { x.beginPath(); x.arc(w * (0.5 + dx), h * dy, w * 0.07, 0, 7); x.fill(); } }
  else if (i === 3) { x.fillStyle = '#fbfdff'; for (const [cy, r] of [[0.76, 0.22], [0.46, 0.16], [0.22, 0.11]]) { x.beginPath(); x.arc(w / 2, h * cy, w * r, 0, 7); x.fill(); } x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(w * 0.46, h * 0.2, 3, 0, 7); x.arc(w * 0.54, h * 0.2, 3, 0, 7); x.fill(); x.fillStyle = '#f08020'; x.beginPath(); x.moveTo(w / 2, h * 0.23); x.lineTo(w * 0.62, h * 0.25); x.lineTo(w / 2, h * 0.27); x.fill(); x.fillStyle = '#c82a2a'; x.fillRect(w * 0.36, h * 0.31, w * 0.28, 7); x.fillStyle = '#2a2a2a'; x.fillRect(w * 0.4, h * 0.02, w * 0.2, h * 0.1); }
  else if (i === 4) { x.fillStyle = '#e8902a'; x.beginPath(); x.ellipse(w / 2, h * 0.68, w * 0.24, h * 0.24, 0, 0, 7); x.fill(); x.beginPath(); x.arc(w / 2, h * 0.36, w * 0.17, 0, 7); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * w * 0.15, h * 0.3); x.lineTo(w / 2 + s * w * 0.14, h * 0.12); x.lineTo(w / 2 + s * w * 0.04, h * 0.23); x.fill(); } x.fillStyle = '#2a2a1a'; x.beginPath(); x.arc(w * 0.45, h * 0.35, 3, 0, 7); x.arc(w * 0.55, h * 0.35, 3, 0, 7); x.fill(); }
}
export function markArt(x, w, h) { x.strokeStyle = 'rgba(255,220,100,.95)'; x.lineWidth = 9; x.shadowColor = '#ffe9a0'; x.shadowBlur = 12; x.beginPath(); x.arc(w / 2, h / 2, w * 0.36, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,240,180,.35)'; x.fill(); }
const TCOL = { brown: '#8a5a2a', pink: '#f08ab8', yellow: '#f0cc40', green: '#4ab84a', white: '#f8f8f8' };
export function treatArt(x, t, w, h) {
  const c = TCOL[t[1]] || '#888'; x.fillStyle = c; x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 3; x.beginPath();
  if (t[2] === 'round') x.arc(w / 2, h / 2, w * 0.3, 0, 7); else if (t[2] === 'long') x.rect(w * 0.18, h * 0.4, w * 0.64, h * 0.2); else x.rect(w * 0.24, h * 0.24, w * 0.52, h * 0.52);
  x.fill(); x.stroke();
  if (t[3]) { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(w * 0.12, h * 0.5); x.lineTo(w * 0.02, h * 0.36); x.lineTo(w * 0.02, h * 0.64); x.fill(); x.beginPath(); x.moveTo(w * 0.88, h * 0.5); x.lineTo(w * 0.98, h * 0.36); x.lineTo(w * 0.98, h * 0.64); x.fill(); for (const [a, b] of [[0.42, 0.42], [0.56, 0.5], [0.46, 0.58]]) { x.fillStyle = ['#ff4a8a', '#4ad8ff', '#ffe04a'][Math.round(a * 10) % 3]; x.fillRect(w * a, h * b, 5, 5); } }
  else if (t[0] === 'כדור זרעים') { x.fillStyle = '#e8d090'; for (let k = 0; k < 9; k++) { x.beginPath(); x.ellipse(w * (0.36 + (k % 3) * 0.14), h * (0.36 + Math.floor(k / 3) * 0.14), 3, 5, k, 0, 7); x.fill(); } }
}
// a little Hedwig for the panels and the card
export function owlArt(x, cx, cy, s) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  x.fillStyle = '#f6f4ee'; x.beginPath(); x.ellipse(0, 20, 44, 52, 0, 0, 7); x.fill(); x.beginPath(); x.arc(0, -38, 34, 0, 7); x.fill();
  x.fillStyle = '#6a6a72'; for (const [a, b] of [[-28, 10], [26, 18], [-20, 34], [18, 40], [0, 52], [-8, 24]]) { x.beginPath(); x.arc(a, b, 3, 0, 7); x.fill(); }
  for (const sx of [-1, 1]) { x.fillStyle = '#f0b020'; x.beginPath(); x.arc(sx * 13, -40, 9, 0, 7); x.fill(); x.fillStyle = '#1a1410'; x.beginPath(); x.arc(sx * 13, -40, 4.5, 0, 7); x.fill(); }
  x.fillStyle = '#3a3430'; x.beginPath(); x.moveTo(-4, -30); x.lineTo(4, -30); x.lineTo(0, -21); x.fill();
  x.restore();
}
function parchment(x, X0, Y0, w, h) { const g = x.createLinearGradient(0, Y0, 0, Y0 + h); g.addColorStop(0, '#eef2fa'); g.addColorStop(1, '#c8d4e8'); x.fillStyle = g; x.fillRect(X0, Y0, w, h); x.strokeStyle = '#6a7a9a'; x.lineWidth = 4; x.strokeRect(X0 + 6, Y0 + 6, w - 12, h - 12); }
export function drawCard(x, cx, cy) {
  parchment(x, cx - 120, cy - 150, 240, 290);
  owlArt(x, cx, cy - 10, 1.2);
  feather(x, cx + 80, cy + 100, 70, '#fbfbf8', '#a8b0c8', 0.5);
  x.save(); x.font = '30px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✉️', cx - 80, cy + 100); x.fillText('❄️', cx - 85, cy - 115); x.fillText('🏰', cx + 85, cy - 115); x.restore();
}
export function drawKeep(x, w, h) {
  parchment(x, 0, 0, w, h);
  const k = Math.min(w / 240, h / 170);
  feather(x, w * 0.5, h * 0.6, 110 * k, '#fbfbf8', '#a8b0c8', -0.6);
  x.save(); x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#2a3a5a'; x.font = 'bold ' + Math.round(15 * k) + 'px ' + FONT; x.fillText('הנוצה של הדוויג', w / 2, h * 0.2); x.restore();
}
